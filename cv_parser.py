import os
import re
import shutil
import subprocess
import tempfile
import threading
import unicodedata
import zipfile
from datetime import date
from pathlib import Path
from xml.etree import ElementTree

from job_parser import DEGREES, SKILLS, clean, find_months, find_skills, has

SECTIONS = {
    "experience": ["experience", "experiences", "work experience", "professional experience",
                   "employment history", "expérience professionnelle",
                   "expériences professionnelles", "parcours professionnel", "stages"],
    "education": ["education", "formation", "formations", "études", "diplômes",
                  "parcours académique", "academic background"],
    "other": ["skills", "compétences", "compétences techniques", "technical skills",
              "languages", "langues", "projects", "projets", "interests", "loisirs",
              "centres d'intérêt", "profile", "profil", "summary", "certifications"],
}
MONTHS = {  # prefixes of month names, accents already removed
    "jan": 1, "feb": 2, "fev": 2, "mar": 3, "apr": 4, "avr": 4, "may": 5, "mai": 5,
    "jun": 6, "juin": 6, "jul": 7, "juil": 7, "aug": 8, "aou": 8, "sep": 9,
    "oct": 10, "nov": 11, "dec": 12,
}
MONTH_NAME = (r"(?:january|february|march|april|may|june|july|august|september|october|"
              r"november|december|janvier|fevrier|mars|avril|mai|juin|juillet|aout|"
              r"septembre|octobre|novembre|decembre|jan|feb|fev|mar|apr|avr|jun|jul|"
              r"juil|aug|sept|sep|oct|nov|dec)\b\.?")
DATE = rf"(?:{MONTH_NAME}\s+|\d{{1,2}}[/.]\s*)?(?:19|20)\d{{2}}"
NOW = r"(?:present|current|now|today|aujourd'hui|actuellement|a ce jour|en cours)"
RANGE = re.compile(rf"\b({DATE})\s*(?:-|–|—|to|a|au|jusqu'a)\s*({DATE}|{NOW})")
SINCE = re.compile(rf"\b(?:since|depuis)\s+({DATE})")

EMAIL_RE = re.compile(r"[\w.+\-]+@[\w\-]+\.[\w.\-]*\w")
PHONE_RE = re.compile(r"(?<!\w)(?:\+|00|0|\()[\d ().\-]{7,18}\d")
LINK_RE = re.compile(
    r"(?i)(?:https?://)?(?:www\.)?(?:linkedin\.com|github\.com|gitlab\.com|"
    r"bitbucket\.org|behance\.net)/[\w\-./?=&%]+"
)
NAME_LABEL_RE = re.compile(r"(?im)^\s*(?:full name|name|nom complet|nom)\s*:\s*(.+)$")
NAME_HEADINGS = (
    "curriculum", "resume", "profil", "profile", "experience", "education",
    "formation", "competences", "skills", "contact", "developer", "engineer",
    "ingenieur", "developpeur", "data", "analyst", "manager", "designer",
    "architect", "consultant", "scientist", "intern", "stage", "summary",
    "bachelor", "master", "licence", "doctorat", "phd", "bts", "dut", "bac",
    "diplome", "degree", "email", "phone", "telephone", "linkedin", "github",
    "university", "universite", "ecole", "school", "college",
)
STATED_EXP_RE = re.compile(r"\b(?:experience|exp\.?|anciennete)\b")

MUPDF = threading.Lock()  # PyMuPDF is not thread safe


def ocr(path, page_no, notes):
    """OCR one page: Tesseract first, then PyMuPDF. Problems are added to notes."""
    import pymupdf
    with MUPDF, pymupdf.open(path) as doc:
        page = doc[page_no]
        embedded = str(page.get_text())
        zoom = {} if path.suffix.lower() != ".pdf" else {"dpi": 300}
        pix = page.get_pixmap(colorspace=pymupdf.csGRAY, **zoom)
    try:
        import pytesseract
        from PIL import Image
        if not shutil.which("tesseract"):  # Windows installers often skip PATH
            for base in (r"C:\Program Files\Tesseract-OCR",
                         os.path.expandvars(r"%LOCALAPPDATA%\Programs\Tesseract-OCR")):
                exe = Path(base) / "tesseract.exe"
                if exe.is_file():
                    pytesseract.pytesseract.tesseract_cmd = str(exe)
                    os.environ.setdefault("TESSDATA_PREFIX", str(Path(base) / "tessdata"))
        image = Image.frombytes("L", (pix.width, pix.height), pix.samples)
        return str(pytesseract.image_to_string(image, lang="fra+eng"))
    except Exception as error:
        reason = str(error).splitlines()[0][:120]
    try:  # MuPDF has its own OCR engine; it only needs the language files
        with MUPDF, pymupdf.open(path) as doc:
            page = doc[page_no]
            tp = page.get_textpage_ocr(language="fra+eng", dpi=300, full=True)
            text = str(page.get_text(textpage=tp))
        notes.append(f"Tesseract failed ({reason}). Read with PyMuPDF OCR instead.")
        return text
    except Exception:
        if not embedded.strip():
            raise ValueError(f"scan could not be read: Tesseract failed ({reason}) "
                             "and PyMuPDF found no text")
        notes.append(f"Tesseract failed ({reason}). Used PyMuPDF's embedded text, "
                     "which may be incomplete.")
        return embedded


OFFICE = threading.Lock()  # LibreOffice cannot run twice with one profile


def read_plain(path):
    data = path.read_bytes()
    if data.startswith((b"\xff\xfe", b"\xfe\xff")):
        return data.decode("utf-16")
    try:
        return data.decode("utf-8-sig")
    except UnicodeDecodeError:  # typical of older Windows text files
        return data.decode("cp1252", errors="replace")


def read_zipped(path):
    """Text of a .docx or .odt: both are zip files holding XML."""
    with zipfile.ZipFile(path) as doc:
        if path.suffix.lower() == ".odt":
            names = ["content.xml"]
        else:  # headers often hold the profile or contact block
            names = sorted(n for n in doc.namelist()
                           if re.fullmatch(r"word/(header\d*|document|footer\d*)\.xml", n))
        lines = []
        for name in names:
            for node in ElementTree.fromstring(doc.read(name)).iter():
                tag = node.tag.rsplit("}", 1)[-1]
                if path.suffix.lower() == ".odt":
                    if tag in ("p", "h"):
                        lines.append("".join(node.itertext()))
                elif tag == "p":
                    parts = {"t": None, "tab": " ", "br": "\n"}
                    lines.append("".join(
                        (x.text or "") if x.tag.endswith("}t") else parts[x.tag.rsplit("}", 1)[-1]]
                        for x in node.iter() if x.tag.rsplit("}", 1)[-1] in parts))
    return "\n".join(lines)


def read_office(path):
    """Old .doc and .rtf files are converted by LibreOffice."""
    program = shutil.which("soffice") or shutil.which("libreoffice")
    windows = Path("C:/Program Files/LibreOffice/program/soffice.exe")
    program = program or (str(windows) if windows.is_file() else None)
    if not program:
        raise ValueError(f"{path.suffix} files need LibreOffice. Install it, "
                         "or save the file as .docx or .pdf")
    with OFFICE, tempfile.TemporaryDirectory() as out:
        subprocess.run([program, "--headless", "--convert-to", "txt:Text (encoded):UTF8",
                        "--outdir", out, str(path)], check=True, capture_output=True, timeout=120)
        return read_plain(Path(out) / f"{path.stem}.txt")


def read_file(path, notes=None):
    """Return the text of a text, Word, OpenDocument, PDF or image CV."""
    path, notes = Path(path), [] if notes is None else notes
    suffix = path.suffix.lower()
    if suffix in (".txt", ".md"):
        return read_plain(path)
    if suffix in (".docx", ".odt"):
        return read_zipped(path)
    if suffix in (".doc", ".rtf"):
        return read_office(path)
    if suffix != ".pdf":
        return ocr(path, 0, notes)
    import pymupdf
    with MUPDF, pymupdf.open(path) as doc:
        pages = [str(page.get_text()) for page in doc]
    for i, text in enumerate(pages):
        if len(text.strip()) < 50:  # probably a scan
            pages[i] = ocr(path, i, notes)
    return "\n".join(pages)


def split_sections(text):
    sections = {name: [] for name in SECTIONS}
    current = "other"
    for line in text.splitlines():
        title = line.strip(" :-•*#|\t")
        header = next((name for name, titles in SECTIONS.items()
                       if title in [clean(t) for t in titles]), None)
        if header:
            current = header
        else:
            sections[current].append(line)
    return {name: "\n".join(lines) for name, lines in sections.items()}


def to_month(value, today):
    """Turn a date into a month number: year * 12 + month - 1."""
    if re.fullmatch(NOW, value):
        return today.year * 12 + today.month - 1
    year = int(value[-4:])
    head = value[:-4].strip(" ./")
    if not head:
        month = 1
    elif head.isdigit():
        month = int(head)
    else:
        month = next(n for prefix, n in sorted(MONTHS.items(), key=lambda x: -len(x[0]))
                     if head.startswith(prefix))
    return year * 12 + month - 1


def experience_months(text, today, review):
    worked = set()  # a set counts overlapping jobs only once
    ranges = RANGE.findall(text) + [(start, "present") for start in SINCE.findall(text)]
    for start, end in ranges:
        first, last = to_month(start, today), to_month(end, today)
        year_only = start.isdigit() or end.isdigit()
        if year_only:
            review.append(f"year-only dates, check duration: {start} - {end}")
        else:
            last += 1  # March to May is 3 months
        if last < first:
            review.append(f"end before start: {start} - {end}")
        worked |= set(range(first, min(last, today.year * 12 + today.month)))
    return len(worked) if ranges else None


def _normalize_link(raw):
    trimmed = raw.rstrip(".,;:)")
    if re.match(r"(?i)^https?://", trimmed):
        href = trimmed
        label = re.sub(r"(?i)^https?://(?:www\.)?", "", trimmed)
    else:
        clean_url = re.sub(r"(?i)^www\.", "", trimmed)
        href = f"https://{trimmed}"
        label = clean_url
    return {"label": label, "href": href, "raw": trimmed}


def extract_contact_info(raw_text):
    """Extract name, emails, phones, and normalized profile links from raw CV text."""
    lines = [x.strip(" #*•|\t") for x in raw_text.splitlines() if x.strip()]
    label = NAME_LABEL_RE.search(raw_text)
    name = label[1].strip() if label else next(
        (x for x in lines[:8]
         if re.fullmatch(r"[^\W\d_]+(?:[ '\-][^\W\d_]+){1,3}", x)
         and not any(h in clean(x) for h in NAME_HEADINGS)),
        None,
    )
    emails = list(dict.fromkeys(EMAIL_RE.findall(raw_text)))
    phones = list(dict.fromkeys(
        p.strip() for p in PHONE_RE.findall(raw_text)
        if 9 <= sum(c.isdigit() for c in p) <= 15
    ))
    seen_hrefs = set()
    links, raw_links = [], []
    for m in LINK_RE.findall(raw_text):
        info = _normalize_link(m)
        raw_links.append(info["raw"])
        key = info["href"].lower().rstrip("/")
        if key not in seen_hrefs:
            seen_hrefs.add(key)
            links.append({"label": info["label"], "href": info["href"]})
    raw_links = list(dict.fromkeys(raw_links))
    return {
        "name": name,
        "emails": emails,
        "phones": phones,
        "links": links,
        "raw_links": raw_links,
    }


def _fold_with_map(text):
    """Return (folded_text, index_map) mapping each folded char back to raw index."""
    folded, mapping = [], []
    for idx, ch in enumerate(text):
        rep = "'" if ch == "’" else ch.lower()
        for dc in unicodedata.normalize("NFKD", rep):
            if not unicodedata.combining(dc):
                folded.append(dc)
                mapping.append(idx)
    return "".join(folded), mapping


def _find_raw_matches(raw_text, pattern):
    """Return unique original substrings in raw_text matching pattern on folded text."""
    folded, idx_map = _fold_with_map(raw_text)
    out, seen = [], set()
    for m in re.finditer(pattern, folded):
        start, end = m.span()
        if end <= start or end > len(idx_map):
            continue
        raw_start = idx_map[start]
        raw_end = idx_map[end - 1] + 1
        snippet = raw_text[raw_start:raw_end].strip()
        key = snippet.lower()
        if snippet and key not in seen:
            seen.add(key)
            out.append(snippet)
    return out


def find_evidence(raw_text, skills_map=None):
    """Redact PII from raw CV text and collect matched evidence terms for review."""
    table = SKILLS if skills_map is None else skills_map
    info = extract_contact_info(raw_text)
    redacted = raw_text
    counts = {"name": 0, "email": 0, "phone": 0, "link": 0}

    # Redact emails first so email local-parts aren't disturbed
    for email in sorted(info["emails"], key=len, reverse=True):
        redacted, n = re.subn(re.escape(email), "[REDACTED EMAIL]", redacted)
        counts["email"] += n

    # Redact links longest-first
    for raw_link in sorted(info["raw_links"], key=len, reverse=True):
        redacted, n = re.subn(re.escape(raw_link), "[REDACTED LINK]", redacted)
        counts["link"] += n

    # Redact phone numbers
    for phone in sorted(info["phones"], key=len, reverse=True):
        redacted, n = re.subn(re.escape(phone), "[REDACTED PHONE]", redacted)
        counts["phone"] += n

    # Redact detected name (exact / case-insensitive)
    if info["name"]:
        name_pattern = re.compile(rf"(?<!\w){re.escape(info['name'])}(?!\w)", re.IGNORECASE)
        redacted, n = name_pattern.subn("[REDACTED NAME]", redacted)
        counts["name"] += n
        if n == 0:
            redacted, n = re.subn(re.escape(info["name"]), "[REDACTED NAME]", redacted, flags=re.IGNORECASE)
            counts["name"] += n

    # Collect evidence terms from redacted text
    folded_redacted = clean(redacted)
    matched_skills = []
    for canonical, variants in sorted(table.items()):
        found_variants = []
        for variant in variants:
            if has(variant, folded_redacted):
                raw_hits = _find_raw_matches(redacted, rf"(?<!\w){re.escape(clean(variant))}(?!\w)")
                for h in raw_hits:
                    if h not in found_variants:
                        found_variants.append(h)
        if found_variants:
            matched_skills.append({"skill": canonical, "variants": found_variants})

    matched_degrees = []
    seen_deg = set()
    for deg in sorted(DEGREES.keys(), key=len, reverse=True):
        if has(deg, folded_redacted):
            for h in _find_raw_matches(redacted, rf"(?<!\w){re.escape(clean(deg))}(?!\w)"):
                if h.lower() not in seen_deg:
                    seen_deg.add(h.lower())
                    matched_degrees.append(h)

    matched_dates = []
    seen_dates = set()
    for pat in (RANGE.pattern, SINCE.pattern):
        for h in _find_raw_matches(redacted, pat):
            if h.lower() not in seen_dates:
                seen_dates.add(h.lower())
                matched_dates.append(h)

    return {
        "redacted_text": redacted,
        "redaction_counts": counts,
        "matches": {
            "skills": matched_skills,
            "degrees": matched_degrees,
            "dates": matched_dates,
        },
    }


def parse_cv(text, today=None, skills_map=None):
    today = today or date.today()  # fix this date when ranking a batch
    text = clean(text)
    sections = split_sections(text)
    review = []

    levels = [n for d, n in DEGREES.items() if has(d, sections["education"])]
    degree = max(levels) if levels else None
    if degree is None:
        # Fallback for two-column PDFs where section headings may get scrambled
        fallback_levels = [n for d, n in DEGREES.items() if has(d, text)]
        if fallback_levels:
            degree = max(fallback_levels)
            review.append("degree found outside education section")
        else:
            review.append("degree not found")
    elif re.search(NOW, sections["education"]):
        review.append("a degree may still be in progress")

    months = experience_months(sections["experience"], today, review)
    if months is None:  # no date ranges: look for a stated total
        stated = [
            find_months(l)
            for l in text.splitlines()
            if "experience" in l or STATED_EXP_RE.search(l)
        ]
        months = next((m for m in stated if m is not None), None)
    if months is None:
        review.append("experience not found")

    # only job-related fields: no name, age, sex or photo
    return {"skills": find_skills(text, skills_map), "degree": degree,
            "months": months, "review": review}
