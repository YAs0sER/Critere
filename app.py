"""Web interface: python app.py, then open http://127.0.0.1:5000

The app has no login: it only listens on this computer.
"""
import csv
import io
import json
import os
import threading
import webbrowser
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timezone
from functools import lru_cache
from pathlib import Path
from urllib.parse import urlsplit

from flask import Flask, Response, jsonify, render_template, request
from waitress import serve
from werkzeug.utils import secure_filename

from cv_parser import extract_contact_info, find_evidence, parse_cv, read_file
from job_parser import SKILL_PACKS, SKILLS, clean, has, parse_job
from main import CRITERIA, FILE_TYPES, make_cv_id, report_rows, safe_row
from score import SCORING_CONFIG, WEIGHTS, compare

DATA = Path(__file__).parent / "data"
for _kind in ("cvs", "jobs"):
    (DATA / _kind).mkdir(parents=True, exist_ok=True)

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 100 * 1024 * 1024
# refuse other host names, so a website cannot reach the app through DNS rebinding
app.config["TRUSTED_HOSTS"] = ["127.0.0.1", "localhost"]


@app.before_request
def block_other_sites():
    """Stop web pages open in the same browser from reading or changing data."""
    if not request.path.startswith(("/api/", "/export")):
        return None
    origin = request.headers.get("Origin")
    if (request.headers.get("Sec-Fetch-Site") == "cross-site"
            or (origin and urlsplit(origin).netloc != request.host)):
        return jsonify(error="Request from another site refused."), 403
    return None

CACHE = DATA / "cache.json"          # extracted text survives restarts
TITLES = DATA / "titles.json"        # custom job titles
SETTINGS = DATA / "settings.json"    # weights, synonyms, partial_degree
OVERRIDES = DATA / "overrides.json"  # human-in-the-loop overrides by cv_id
SHORTLIST = DATA / "shortlist.json"  # per-job candidate stages & notes
AUDIT_LOG = DATA / "audit_log.json"  # append-only audit trail (latest 500)

AUDIT_MAX = 500
VALID_STAGES = {"", "shortlist", "hold", "pass"}
VALID_DEGREES = {None, 2, 3, 5, 8}


def _load_json(path, fallback):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return fallback


def _save_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    # write a copy then swap it in, so a crash never leaves a half-written file
    temp = path.with_suffix(".tmp")
    temp.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    os.replace(temp, path)


cache = _load_json(CACHE, {})
titles = _load_json(TITLES, {})
overrides = _load_json(OVERRIDES, {})
shortlist = _load_json(SHORTLIST, {})
audit_log = _load_json(AUDIT_LOG, [])
if not isinstance(audit_log, list):
    audit_log = []

jobs_running, failed, lock = {}, {}, threading.Lock()
settings_version = 0

DEFAULTS = json.dumps({
    "weights": [dict(w) for w in WEIGHTS.values()],
    "synonyms": {k: list(v) for k, v in SKILLS.items()},
    "partial_degree": False,
})


def apply_settings(data):
    """Update the in-memory scoring config dictionaries (caller holds lock)."""
    for target, values in zip(WEIGHTS.values(), data["weights"]):
        target.update({c: int(values[c]) for c in CRITERIA})
    SKILLS.clear()
    SKILLS.update({k: list(v) for k, v in data["synonyms"].items()})
    SCORING_CONFIG["partial_degree"] = bool(data.get("partial_degree", False))


def _skills_snapshot():
    with lock:
        return {k: list(v) for k, v in SKILLS.items()}, settings_version, bool(SCORING_CONFIG["partial_degree"])


def _append_audit(action, target="", detail=""):
    entry = {
        "ts": datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"),
        "action": str(action)[:60],
        "target": str(target)[:120],
        "detail": str(detail)[:300],
    }
    with lock:
        audit_log.append(entry)
        if len(audit_log) > AUDIT_MAX:
            del audit_log[:-AUDIT_MAX]
        _save_json(AUDIT_LOG, audit_log)
    return entry


try:
    _saved_settings = _load_json(SETTINGS, None)
    if _saved_settings:
        apply_settings(_saved_settings)
except (OSError, ValueError, KeyError, TypeError):
    pass

pool = ThreadPoolExecutor(min(4, os.cpu_count() or 1))


def extract(path, key):
    try:
        notes = []
        text = read_file(path, notes)
        if not text.strip():
            raise ValueError("no text found")
        with lock:
            cache[key] = {"text": text, "notes": notes}
            _save_json(CACHE, cache)
    except Exception as error:
        with lock:
            failed[key] = str(error)
    finally:
        with lock:
            jobs_running.pop(key, None)


def load(kind):
    """Return (texts, file statuses) at once; slow reading happens in the background."""
    texts, files = {}, []
    folder = DATA / kind
    folder.mkdir(parents=True, exist_ok=True)
    for path in sorted(folder.iterdir()):
        if not path.is_file() or path.suffix.lower() not in FILE_TYPES:
            continue
        stat = path.stat()
        key = f"{kind}/{path.name}:{stat.st_mtime_ns}:{stat.st_size}"
        item = {
            "kind": kind,
            "name": path.name,
            "key": key,
            "size": stat.st_size,
            "ext": path.suffix[1:].upper(),
            "notes": [],
            "status": "reading",
        }
        with lock:
            if key in cache:
                texts[path.name] = cache[key]["text"]
                item.update(status="ready", notes=list(cache[key]["notes"]))
            elif key in failed:
                item.update(status="error", notes=[failed[key]])
            else:
                if key not in jobs_running:
                    jobs_running[key] = pool.submit(extract, path, key)
        files.append(item)
    return texts, files


def job_title(name, text):
    """Saved title, else one found in the text, else a tidied file name."""
    with lock:
        saved = titles.get(name)
    if saved:
        return saved
    lines = [x.strip(" #*-•\t") for x in text.splitlines() if x.strip()][:5]
    for line in lines:
        label, sep, value = line.partition(":")
        if sep and clean(label).strip() in ("job title", "title", "position", "poste",
                                            "intitule du poste") and value.strip():
            return value.strip()[:70]
    if lines and len(lines[0]) <= 60 and not any(c in lines[0] for c in ":.,"):
        return lines[0]
    return Path(name).stem.replace("_", " ").replace("-", " ").strip().capitalize()


def save_title(name, title):
    with lock:
        titles[name] = title[:70]
        _save_json(TITLES, titles)


@lru_cache(maxsize=2000)
def _parsed_cached(text, today, version):
    with lock:
        snap = {k: list(v) for k, v in SKILLS.items()}
    return parse_cv(text, today, skills_map=snap)


def parse_all(texts, job_name=None):
    """Parse all ready CVs using thread-safe skills snapshot and apply overrides."""
    today = date.today()
    _, version, _ = _skills_snapshot()
    files = {make_cv_id(name): name for name in texts}
    raw_cvs = {cv_id: _parsed_cached(texts[name], today, version) for cv_id, name in files.items()}
    return apply_overrides(raw_cvs, job_name=job_name), files


def apply_overrides(cvs, job_name=None):
    """Return copies of parsed CV dicts with human overrides and optional stage applied."""
    with lock:
        ov_copy = json.loads(json.dumps(overrides))
        job_stages = dict(shortlist.get(job_name, {})) if job_name else {}
    out = {}
    for cv_id, cv in cvs.items():
        orig = {
            "degree": cv["degree"],
            "months": cv["months"],
            "skills": sorted(cv["skills"]),
        }
        entry = {
            "skills": set(cv["skills"]),
            "degree": cv["degree"],
            "months": cv["months"],
            "review": list(cv.get("review", [])),
            "parsed": orig,
            "override": None,
            "stage": "",
            "note": "",
        }
        ov = ov_copy.get(cv_id)
        if ov and isinstance(ov.get("fields"), dict) and ov["fields"]:
            fields = ov["fields"]
            if "degree" in fields:
                entry["degree"] = fields["degree"]
            if "months" in fields:
                entry["months"] = fields["months"]
            if "skills" in fields:
                entry["skills"] = {str(s).strip().lower() for s in fields["skills"] if str(s).strip()}
            entry["override"] = ov
        st = job_stages.get(cv_id)
        if isinstance(st, dict):
            entry["stage"] = st.get("status", "")
            entry["note"] = st.get("note", "")
        out[cv_id] = entry
    return out


def chips(skills, text, skills_map):
    """Show which spelling in the CV matched each skill."""
    folded, out = clean(text), []
    for skill in sorted(skills):
        variants = skills_map.get(skill, [skill])
        other = [v for v in variants if v != skill and has(v, folded)]
        if other and not has(skill, folded):
            out.append(f"{skill} (written “{other[0]}”)")
        else:
            out.append(skill)
    return out


def _persist_settings_locked(weights, synonyms, partial_degree):
    """Save settings, apply in memory, and bump settings_version (caller holds lock)."""
    global settings_version
    new = {
        "weights": weights,
        "synonyms": synonyms,
        "partial_degree": bool(partial_degree),
    }
    apply_settings(new)
    settings_version += 1
    _parsed_cached.cache_clear()
    _save_json(SETTINGS, new)
    return new


def _current_weights_copy():
    with lock:
        return [dict(w) for w in WEIGHTS.values()]


@app.post("/api/settings")
def settings():
    data = request.get_json(silent=True) or {}

    if data.get("reset"):
        default_data = json.loads(DEFAULTS)
        with lock:
            _persist_settings_locked(
                default_data["weights"],
                default_data["synonyms"],
                default_data.get("partial_degree", False),
            )
        _append_audit("settings_reset", "settings", "Restored default weights, skills, and scoring mode")
        return jsonify(ok=True)

    # Mode 2: add a single skill (one-click discovery from unknown job skills)
    if "add_skill" in data:
        skill = str(data.get("add_skill", "")).strip().lower()
        if not skill:
            return jsonify(error="Skill name cannot be empty."), 400
        raw_variants = data.get("variants") or []
        if isinstance(raw_variants, str):
            raw_variants = raw_variants.split(",")
        clean_variants = [v.strip().lower() for v in raw_variants if str(v).strip()]
        with lock:
            existing = list(SKILLS.get(skill, []))
            merged = list(dict.fromkeys([skill] + existing + clean_variants))
            new_synonyms = {k: list(v) for k, v in SKILLS.items()}
            new_synonyms[skill] = merged
            _persist_settings_locked(
                [dict(w) for w in WEIGHTS.values()],
                new_synonyms,
                SCORING_CONFIG["partial_degree"],
            )
        _append_audit("skill_added", skill, f"Variants: {', '.join(merged)}")
        return jsonify(ok=True, skill=skill, variants=merged)

    # Mode 3: merge a built-in starter pack
    if "add_pack" in data:
        pack_name = str(data.get("add_pack", "")).strip()
        pack = SKILL_PACKS.get(pack_name)
        if not pack:
            return jsonify(error="Unknown skill pack."), 400
        added = 0
        with lock:
            new_synonyms = {k: list(v) for k, v in SKILLS.items()}
            for skill, variants in pack.items():
                sk = skill.strip().lower()
                if sk not in new_synonyms:
                    added += 1
                merged = list(dict.fromkeys([sk] + new_synonyms.get(sk, []) + [v.strip().lower() for v in variants if v.strip()]))
                new_synonyms[sk] = merged
            _persist_settings_locked(
                [dict(w) for w in WEIGHTS.values()],
                new_synonyms,
                SCORING_CONFIG["partial_degree"],
            )
        _append_audit("pack_added", pack_name, f"Added {added} new skill(s) ({len(pack)} in pack)")
        return jsonify(ok=True, pack=pack_name, added=added)

    # Mode 4: full settings save
    try:
        weights = [{c: int(w[c]) for c in CRITERIA} for w in data["weights"]]
        if (len(weights) != 2
                or any(not 0 <= v <= 100 for w in weights for v in w.values())
                or any(sum(w.values()) <= 0 for w in weights)):
            raise ValueError("invalid weights")
        synonyms = {}
        for skill, words in data["synonyms"].items():
            skill = str(skill).strip().lower()
            if skill:
                if isinstance(words, str):
                    words = words.split(",")
                synonyms[skill] = list(dict.fromkeys(
                    [skill] + [str(w).strip().lower() for w in words if str(w).strip()]
                ))
        if not synonyms:
            raise ValueError("no skills")
        partial_degree = bool(data.get("partial_degree", SCORING_CONFIG["partial_degree"]))
    except (KeyError, TypeError, ValueError, AttributeError):
        return jsonify(error="Weights must be 0 to 100 (sum > 0), with at least one skill."), 400

    with lock:
        _persist_settings_locked(weights, synonyms, partial_degree)
    _append_audit("settings_saved", "settings", f"partial_degree={partial_degree}, skills={len(synonyms)}")
    return jsonify(ok=True)


@app.route("/api/evidence/<cv_id>")
def evidence(cv_id):
    texts = load("cvs")[0]
    files = {make_cv_id(name): name for name in texts}
    if cv_id not in files:
        return jsonify(error="This CV is not readable."), 404
    raw_text = texts[files[cv_id]]
    skills_map, version, _ = _skills_snapshot()
    ev = find_evidence(raw_text, skills_map=skills_map)
    parsed_cv = _parsed_cached(raw_text, date.today(), version)
    with lock:
        ov = overrides.get(cv_id)
    # Never return the filename or raw unredacted PII
    return jsonify(
        id=cv_id,
        redacted_text=ev["redacted_text"],
        redaction_counts=ev["redaction_counts"],
        matches=ev["matches"],
        review=parsed_cv.get("review", []),
        parsed={
            "degree": parsed_cv["degree"],
            "months": parsed_cv["months"],
            "skills": sorted(parsed_cv["skills"]),
        },
        override=ov,
    )


@app.post("/api/override/<cv_id>")
def save_override(cv_id):
    texts = load("cvs")[0]
    files = {make_cv_id(name): name for name in texts}
    if cv_id not in files:
        return jsonify(error="Candidate not found."), 404
    data = request.get_json(silent=True) or {}
    reason = str(data.get("reason", "")).strip()
    if len(reason) < 3:
        return jsonify(error="Please enter a short reason (at least 3 characters)."), 400
    raw_fields = data.get("fields")
    if not isinstance(raw_fields, dict) or not raw_fields:
        return jsonify(error="No override fields provided."), 400

    clean_fields = {}
    if "degree" in raw_fields:
        deg = raw_fields["degree"]
        if deg in ("", None):
            clean_fields["degree"] = None
        else:
            try:
                deg_int = int(deg)
            except (TypeError, ValueError):
                return jsonify(error="Invalid degree value."), 400
            if deg_int not in VALID_DEGREES:
                return jsonify(error="Degree must be 2, 3, 5, 8, or empty."), 400
            clean_fields["degree"] = deg_int

    if "months" in raw_fields:
        mo = raw_fields["months"]
        if mo in ("", None):
            clean_fields["months"] = None
        else:
            try:
                mo_int = int(mo)
            except (TypeError, ValueError):
                return jsonify(error="Experience months must be a whole number."), 400
            if not 0 <= mo_int <= 600:
                return jsonify(error="Experience months must be between 0 and 600."), 400
            clean_fields["months"] = mo_int

    if "skills" in raw_fields:
        sk = raw_fields["skills"]
        if not isinstance(sk, list):
            return jsonify(error="Skills must be a list."), 400
        clean_fields["skills"] = sorted({str(s).strip().lower() for s in sk if str(s).strip()})

    if not clean_fields:
        return jsonify(error="No valid override fields provided."), 400

    record = {
        "fields": clean_fields,
        "reason": reason[:300],
        "updated_at": datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"),
    }
    with lock:
        overrides[cv_id] = record
        _save_json(OVERRIDES, overrides)
    _append_audit("override_saved", cv_id, f"{', '.join(sorted(clean_fields))}: {reason[:160]}")
    return jsonify(ok=True, override=record)


@app.delete("/api/override/<cv_id>")
def delete_override(cv_id):
    with lock:
        existed = overrides.pop(cv_id, None) is not None
        if existed:
            _save_json(OVERRIDES, overrides)
    if existed:
        _append_audit("override_removed", cv_id, "Reverted to automatic parser output")
    return jsonify(ok=True, removed=existed)


@app.post("/api/shortlist")
def save_shortlist():
    data = request.get_json(silent=True) or {}
    job_name = str(data.get("job", "")).strip()
    cv_id = str(data.get("id", "")).strip()
    status = str(data.get("status", "")).strip().lower()
    note = str(data.get("note", "")).strip()[:500]
    if not job_name or not cv_id:
        return jsonify(error="Job and candidate ID are required."), 400
    if status not in VALID_STAGES:
        return jsonify(error="Invalid stage status."), 400
    with lock:
        bucket = shortlist.setdefault(job_name, {})
        if not status and not note:
            bucket.pop(cv_id, None)
            if not bucket:
                shortlist.pop(job_name, None)
        else:
            bucket[cv_id] = {"status": status, "note": note}
        _save_json(SHORTLIST, shortlist)
    return jsonify(ok=True, status=status, note=note)


@app.route("/api/contact/<cv_id>")
def contact(cv_id):
    texts = load("cvs")[0]
    files = {make_cv_id(name): name for name in texts}
    if cv_id not in files:
        return jsonify(error="This CV is not readable."), 404
    raw_text = texts[files[cv_id]]
    info = extract_contact_info(raw_text)
    reason = request.args.get("reason", "").strip()
    detail = f"Revealed contact info{f' — {reason}' if reason else ''}"
    _append_audit("reveal_contact", cv_id, detail)
    return jsonify(
        name=info["name"],
        file=files[cv_id],
        emails=info["emails"],
        phones=info["phones"],
        links=info["links"],
    )


@app.get("/api/audit")
def get_audit():
    with lock:
        entries = list(reversed(audit_log[-50:]))
    return jsonify(entries=entries, total=len(audit_log))


@app.post("/api/audit")
def post_audit():
    data = request.get_json(silent=True) or {}
    action = str(data.get("action", "")).strip()
    target = str(data.get("target", "")).strip()
    detail = str(data.get("detail", "")).strip()
    if not action:
        return jsonify(error="Action is required."), 400
    entry = _append_audit(action, target, detail)
    return jsonify(ok=True, entry=entry)


@app.post("/api/title")
def rename():
    data = request.get_json(silent=True) or {}
    name, title = secure_filename(str(data.get("name", ""))), str(data.get("title", "")).strip()
    if not title or not (DATA / "jobs" / name).is_file():
        return jsonify(error="Enter a title for an existing job."), 400
    save_title(name, title)
    return jsonify(ok=True)


@app.post("/api/retry")
def retry():
    with lock:
        failed.clear()
    return jsonify(ok=True)


@app.route("/api/text/<kind>/<name>")
def extracted(kind, name):
    text = load(kind)[0].get(name) if kind in ("cvs", "jobs") else None
    return Response(text or "Not readable yet.", mimetype="text/plain")


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/state")
def state():
    cv_texts, cv_files = load("cvs")
    job_texts, job_files = load("jobs")
    name = request.args.get("job")
    if name not in job_texts:
        name = next(iter(job_texts), None)

    skills_map, _, partial_degree = _skills_snapshot()
    cvs, files = parse_all(cv_texts, job_name=name)
    job = parse_job(job_texts[name], skills_map=skills_map) if name else None
    if job and all(job[c] in (None, set()) for c in CRITERIA):
        job = None

    candidates = []
    if job and cvs:
        first, second, _ = compare(job, cvs, partial_degree=partial_degree)
        other = {r["id"]: r for r in second}
        for r in first:
            cv = cvs[r["id"]]
            cv_file = files[r["id"]]
            candidates.append({
                "id": r["id"],
                "degree": cv["degree"],
                "months": cv["months"],
                "skills": sorted(cv["skills"]),
                "review": cv["review"],
                "chips": chips(cv["skills"], cv_texts[cv_file], skills_map),
                "type": Path(cv_file).suffix[1:].upper(),
                "parsed": cv["parsed"],
                "override": cv["override"],
                "stage": cv["stage"],
                "note": cv["note"],
                "presets": [
                    {k: x[k] for k in ("rank", "score", "details")}
                    for x in (r, other[r["id"]])
                ],
            })

    if job:
        job = {
            **job,
            "required": sorted(job["required"]),
            "preferred": sorted(job["preferred"]),
        }

    ids = {n: i for i, n in files.items()}
    for f in cv_files:
        f["id"] = ids.get(f["name"])

    all_files = cv_files + job_files
    reading_count = sum(1 for f in all_files if f["status"] == "reading")
    packs_meta = [
        {"name": pname, "count": len(pskills), "skills": sorted(pskills.keys())}
        for pname, pskills in SKILL_PACKS.items()
    ]
    with lock:
        audit_count = len(audit_log)

    return jsonify(
        job=job,
        jobName=name,
        jobs=list(job_texts),
        titles={n: job_title(n, t) for n, t in job_texts.items()},
        candidates=candidates,
        files=all_files,
        weights=_current_weights_copy(),
        synonyms=skills_map,
        partialDegree=partial_degree,
        skillPacks=packs_meta,
        readingCount=reading_count,
        auditCount=audit_count,
    )


@app.post("/api/upload/<kind>")
def upload(kind):
    if kind not in ("cvs", "jobs"):
        return jsonify(error="Unknown upload type"), 404
    saved, rejected = 0, []
    title = request.form.get("title", "").strip()
    target_dir = DATA / kind
    target_dir.mkdir(parents=True, exist_ok=True)
    for file in request.files.getlist("files"):
        name = secure_filename(file.filename or "")
        if Path(name).suffix.lower() in FILE_TYPES:
            file.save(target_dir / name)
            saved += 1
            if kind == "jobs" and title:
                save_title(name, title)
        elif file.filename:
            rejected.append(file.filename)
    text = request.form.get("text", "").strip()
    if kind == "jobs" and text:
        stem, n = secure_filename(title) or "job", 2
        path = target_dir / f"{stem}.txt"
        while path.exists():  # never overwrite an earlier job
            path, n = target_dir / f"{stem}-{n}.txt", n + 1
        path.write_text(text, encoding="utf-8")
        if title:
            save_title(path.name, title)
        saved += 1
    return jsonify(saved=saved, rejected=rejected)


@app.delete("/api/files/<kind>/<name>")
def delete(kind, name):
    if kind in ("cvs", "jobs"):
        safe = secure_filename(name)
        (DATA / kind / safe).unlink(missing_ok=True)
        prefix = f"{kind}/{safe}:"
        with lock:
            # Prune stale cache and failure entries
            stale_cache = [k for k in cache if k.startswith(prefix)]
            for k in stale_cache:
                cache.pop(k, None)
            if stale_cache:
                _save_json(CACHE, cache)
            for k in [k for k in failed if k.startswith(prefix)]:
                failed.pop(k, None)

            if kind == "jobs":
                if titles.pop(safe, None) is not None:
                    _save_json(TITLES, titles)
                if shortlist.pop(safe, None) is not None:
                    _save_json(SHORTLIST, shortlist)
            elif kind == "cvs":
                cv_id = make_cv_id(safe)
                if overrides.pop(cv_id, None) is not None:
                    _save_json(OVERRIDES, overrides)
    return jsonify(ok=True)


@app.errorhandler(413)
def too_large(_):
    return jsonify(error="Upload is over 100 MB. Send fewer files at once."), 413


@app.route("/export")
def export():
    job_name = request.args.get("job")
    skills_map, _, partial_degree = _skills_snapshot()
    cvs, _ = parse_all(load("cvs")[0], job_name=job_name)
    text = load("jobs")[0].get(job_name)
    cv_id = request.args.get("id")
    wanted = set(filter(None, request.args.get("ids", "").split(",")))
    rows = [
        r for r in report_rows(parse_job(text, skills_map=skills_map), cvs, partial_degree=partial_degree)
        if (cv_id in (None, r["id"])) and (not wanted or r["id"] in wanted)
    ] if text and cvs else []
    if not rows:
        return "Nothing to export yet.", 404
    out = io.StringIO()
    writer = csv.DictWriter(out, fieldnames=list(rows[0]))
    writer.writeheader()
    writer.writerows(map(safe_row, rows))
    return Response(
        "\ufeff" + out.getvalue(),
        mimetype="text/csv",
        headers={"Content-Disposition": "attachment; filename=audit_report.csv"},
    )


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    url = f"http://127.0.0.1:{port}"
    print(f"Critère: {url}  (Ctrl+C to stop)")
    if os.environ.get("CRITERE_OPEN_BROWSER"):  # set by the start scripts
        threading.Timer(1.5, webbrowser.open, [url]).start()
    serve(app, host="127.0.0.1", port=port)
