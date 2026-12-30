"""Rank every CV against every job and export CSV reports."""
import argparse
import csv
import hashlib
from datetime import date
from pathlib import Path

from cv_parser import parse_cv, read_file
from job_parser import parse_job
from score import WEIGHTS, compare

FILE_TYPES = {".txt", ".md", ".docx", ".doc", ".odt", ".rtf", ".pdf", ".png", ".jpg", ".jpeg"}
CRITERIA = ["required", "preferred", "degree", "months"]


def make_cv_id(name):
    """Deterministic anonymous ID derived from filename."""
    return "CV-" + hashlib.sha1(name.encode()).hexdigest()[:6].upper()


def load_folder(folder):
    """Return ({file name: text}, [errors]). One bad file does not stop the run."""
    texts, errors = {}, []
    for path in sorted(Path(folder).iterdir()):
        if not path.is_file() or path.suffix.lower() not in FILE_TYPES:
            continue
        try:
            text = read_file(path)
            if not text.strip():
                raise ValueError("no text found")
            texts[path.name] = text
        except Exception as error:
            errors.append((path.name, str(error)))
    return texts, errors


def parse_cvs(texts, today):
    """Return (cvs by anonymous ID, {ID: file name})."""
    cvs, files = {}, {}
    for name, text in texts.items():
        # anonymous, and unchanged when other CVs are added or removed
        cv_id = make_cv_id(name)
        cvs[cv_id] = parse_cv(text, today)
        files[cv_id] = name
    return cvs, files


def report_rows(job, cvs, partial_degree=None):
    """One row per CV and per weighting, with every contribution and audit fields."""
    a, b, moves = compare(job, cvs, partial_degree=partial_degree)
    unused = [c for c in CRITERIA if job[c] in (None, set())]
    rows = []
    for label, ranking in zip(WEIGHTS, (a, b)):
        for result in ranking:
            cv_data = cvs.get(result["id"], {})
            ov = result.get("override") or cv_data.get("override")
            ov_fields = ", ".join(sorted(ov.get("fields", {}).keys())) if ov else ""
            ov_reason = ov.get("reason", "") if ov else ""
            row = {
                "weighting": label,
                "rank": result["rank"],
                "id": result["id"],
                "score": result["score"],
                "places_gained_A_to_B": moves[result["id"]],
                "stage": cv_data.get("stage", ""),
            }
            for name in CRITERIA:
                points, explanation = result["details"].get(name, ("", "not in job"))
                row[f"{name}_points"] = points
                row[f"{name}_details"] = explanation
            row["criteria_not_in_job"] = ", ".join(unused)
            row["override_fields"] = ov_fields
            row["override_reason"] = ov_reason
            row["cv_review"] = " | ".join(result["review"])
            row["job_review"] = " | ".join(job["review"])
            rows.append(row)
    return rows


def safe_row(row):
    """Stop spreadsheets from running text taken from a CV or a file name as a formula."""
    return {key: f"'{value}" if isinstance(value, str) and value.startswith(("=", "+", "-", "@", "\t", "\r"))
            else value for key, value in row.items()}


def write_csv(path, rows):
    # utf-8-sig so Excel shows French accents correctly
    with open(path, "w", newline="", encoding="utf-8-sig") as file:
        writer = csv.DictWriter(file, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(map(safe_row, rows))


def run(cv_folder, job_folder, out_folder, today=None):
    today = today or date.today()  # one date for the whole batch
    cv_texts, cv_errors = load_folder(cv_folder)
    job_texts, job_errors = load_folder(job_folder)
    if not cv_texts or not job_texts:
        raise SystemExit(f"Need at least one readable CV and job. Errors: {cv_errors + job_errors}")
    out = Path(out_folder)
    out.mkdir(parents=True, exist_ok=True)
    cvs, files = parse_cvs(cv_texts, today)

    for name, text in job_texts.items():
        job = parse_job(text)
        if all(job[c] in (None, set()) for c in CRITERIA):
            job_errors.append((name, "no criteria found, not ranked"))
            continue
        report = out / f"ranking_{name.replace('.', '_')}.csv"
        write_csv(report, report_rows(job, cvs))
        print(f"{name}: {len(cvs)} CVs -> {report}")

    # kept apart from the rankings: file names often contain the candidate's name
    write_csv(out / "id_mapping.csv", [{"id": i, "file": f} for i, f in files.items()])
    for name, error in cv_errors + job_errors:
        print(f"SKIPPED {name}: {error}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cvs", default="data/cvs")
    parser.add_argument("--jobs", default="data/jobs")
    parser.add_argument("--out", default="reports")
    args = parser.parse_args()
    for folder in (args.cvs, args.jobs):
        if not Path(folder).is_dir():
            parser.error(f"folder not found: {folder}")
    run(args.cvs, args.jobs, args.out)
