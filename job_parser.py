import re
import unicodedata

# canonical skill -> English and French variants
SKILLS = {
    "python": ["python"],
    "sql": ["sql"],
    "docker": ["docker"],
    "git": ["git"],
    "javascript": ["javascript", "js"],
    "machine learning": ["machine learning", "ml", "apprentissage automatique"],
    "data analysis": ["data analysis", "analyse de données", "analyse des données"],
    "database": ["database", "databases", "base de données", "bases de données"],
    "image processing": ["image processing", "traitement d'images", "traitement d'image"],
    "project management": ["project management", "gestion de projet", "gestion de projets"],
    "communication": ["communication"],
    "teamwork": ["teamwork", "travail en équipe", "esprit d'équipe"],
}

# Bilingual starter skill packs that can be merged in one click
SKILL_PACKS = {
    "Web & Frontend": {
        "html": ["html", "html5"],
        "css": ["css", "css3"],
        "typescript": ["typescript", "ts"],
        "react": ["react", "reactjs", "react.js"],
        "vue": ["vue", "vuejs", "vue.js"],
        "angular": ["angular"],
        "node.js": ["node.js", "nodejs", "node"],
        "rest api": ["rest api", "api rest", "restful", "apis rest"],
        "graphql": ["graphql"],
        "tailwind": ["tailwind", "tailwindcss", "tailwind css"],
    },
    "Backend & Systems": {
        "java": ["java"],
        "c#": ["c#", "csharp", "c-sharp"],
        "c++": ["c++", "cpp"],
        "go": ["golang"],
        "rust": ["rust"],
        "php": ["php"],
        "spring": ["spring", "spring boot"],
        "django": ["django"],
        "fastapi": ["fastapi", "fast api"],
        "flask": ["flask"],
        "postgresql": ["postgresql", "postgres", "psql"],
        "mongodb": ["mongodb", "mongo"],
        "redis": ["redis"],
    },
    "Data & AI": {
        "pandas": ["pandas"],
        "numpy": ["numpy"],
        "scikit-learn": ["scikit-learn", "sklearn", "scikit learn"],
        "pytorch": ["pytorch"],
        "tensorflow": ["tensorflow"],
        "deep learning": ["deep learning", "apprentissage profond"],
        "nlp": ["nlp", "natural language processing", "traitement du langage naturel", "taln"],
        "computer vision": ["computer vision", "vision par ordinateur"],
        "power bi": ["power bi", "powerbi"],
        "tableau": ["tableau"],
        "spark": ["spark", "pyspark", "apache spark"],
        "etl": ["etl", "data pipeline", "pipelines de données"],
        "statistics": ["statistics", "statistiques", "stats"],
    },
    "DevOps & Cloud": {
        "kubernetes": ["kubernetes", "k8s"],
        "aws": ["aws", "amazon web services"],
        "azure": ["azure", "microsoft azure"],
        "gcp": ["gcp", "google cloud", "google cloud platform"],
        "ci/cd": ["ci/cd", "cicd", "intégration continue", "deploiement continu"],
        "terraform": ["terraform"],
        "linux": ["linux", "unix"],
        "bash": ["bash", "shell", "scripting shell"],
        "ansible": ["ansible"],
        "monitoring": ["monitoring", "supervision", "prometheus", "grafana", "observabilité"],
    },
    "Product & Soft Skills": {
        "agile": ["agile", "méthodes agiles", "méthode agile"],
        "scrum": ["scrum"],
        "jira": ["jira"],
        "ux/ui": ["ux/ui", "ui/ux", "ux design", "ui design", "ergonomie"],
        "figma": ["figma"],
        "leadership": ["leadership", "encadrement", "management d'équipe"],
        "client relations": ["client relations", "relation client", "gestion client", "relations clients"],
        "technical writing": ["technical writing", "rédaction technique", "documentation technique"],
        "english": ["english", "anglais", "fluent english", "anglais courant"],
    },
}

DEGREES = {  # years after the bac
    "bac+2": 2, "bts": 2, "dut": 2, "deug": 2, "deust": 2,
    "bac+3": 3, "licence": 3, "bachelor": 3,
    "bac+5": 5, "master": 5, "ingénieur": 5, "engineer degree": 5,
    "bac+8": 8, "doctorat": 8, "phd": 8,
}
CUES = {  # checked in this order: negation first
    "ignore": ["not required", "not needed", "not mandatory", "pas requis",
               "pas nécessaire", "pas obligatoire", "pas exigé"],
    "preferred": ["a plus", "preferred", "nice to have", "un plus", "un atout",
                  "souhaité", "souhaitée", "apprécié", "appréciée"],
    "required": ["required", "must", "mandatory", "requis", "requise", "requises",
                 "obligatoire", "obligatoires", "exigé", "exigée", "exigés"],
}
LABELS = {  # template field -> accepted labels
    "required": ["required skills", "compétences requises", "compétences obligatoires"],
    "preferred": ["preferred skills", "compétences souhaitées", "compétences appréciées"],
    "degree": ["degree", "diplôme"],
    "months": ["experience", "expérience"],
}


def clean(text):
    """Lowercase, remove accents, unify apostrophes."""
    text = unicodedata.normalize("NFKD", text.lower().replace("’", "'"))
    return "".join(c for c in text if not unicodedata.combining(c))


def has(word, text):
    return re.search(rf"(?<!\w){re.escape(clean(word))}(?!\w)", text) is not None


def find_skills(text, skills_map=None):
    table = SKILLS if skills_map is None else skills_map
    return {name for name, variants in table.items()
            if any(has(v, text) for v in variants)}


def find_degree(text):
    levels = [n for d, n in DEGREES.items() if has(d, text)]
    return min(levels) if levels else None


def find_months(text):
    """'1.5 years' -> 18, '2 ans et 6 mois' -> 30."""
    m = re.search(r"(\d+(?:[.,]\d+)?)\s*(years?|ans?|months?|mois)\b"
                  r"(?:\s*(?:and|et|,)?\s*(\d+)\s*(?:months?|mois)\b)?", text)
    if not m:
        return None
    factor = 1 if m[2].startswith("m") else 12
    return round(float(m[1].replace(",", ".")) * factor) + int(m[3] or 0)


def read_template(text):
    """Return {field: value} for every 'Label: value' line."""
    fields = {}
    for line in clean(text).splitlines():
        label, sep, value = line.partition(":")
        for field, names in LABELS.items():
            if sep and label.strip(" -*•") in [clean(n) for n in names]:
                fields[field] = value.strip()
    return fields


def parse_template(fields, job, skills_map=None):
    seen_unknown = set(job["unknown_skills"])
    for bucket in ("required", "preferred"):
        for item in re.split(r"[,;]", fields.get(bucket, "")):
            item = item.strip(" .")
            found = find_skills(item, skills_map)
            job[bucket] |= found
            if item and not found:
                job["review"].append(f"unknown skill: {item}")
                norm = item.strip().lower()
                if norm and norm not in seen_unknown:
                    seen_unknown.add(norm)
                    job["unknown_skills"].append(norm)
    for field, finder in (("degree", find_degree), ("months", find_months)):
        value = fields.get(field, "")
        job[field] = finder(value)
        if value and job[field] is None:
            job["review"].append(f"unreadable {field}: {value}")


def cue(part):
    return next((name for name, words in CUES.items()
                 if any(has(w, part) for w in words)), None)


def parse_paragraph(text, job, skills_map=None):
    for sentence in re.split(r"[.!?;]\s+|\n|\bbut\b|\bmais\b", clean(text)):
        parts = re.split(r",(?!\d)|(?<!\d),", sentence)  # keep "1,5"
        tags = [cue(p) for p in parts]
        for i, part in enumerate(parts):
            tag = (next((t for t in tags[i:] if t), None)
                   or next((t for t in reversed(tags[:i]) if t), None))
            found = find_skills(part, skills_map)
            if found and tag is None:
                job["review"].append(f"required or preferred? {part.strip()}")
            if found and tag != "ignore":
                job[tag or "required"] |= found
            if tag in ("ignore", "preferred"):
                continue
            degree = find_degree(part)
            if degree is not None:
                job["degree"] = min(degree, job["degree"] or degree)
            if "experience" in sentence and find_months(part) is not None:
                job["months"] = find_months(part)


def parse_job(text, skills_map=None):
    job = {"format": "paragraph", "required": set(), "preferred": set(),
           "degree": None, "months": None, "review": [], "unknown_skills": []}
    fields = read_template(text)
    if "required" in fields:  # the one label a template must have
        job["format"] = "template"
        parse_template(fields, job, skills_map)
    else:
        parse_paragraph(text, job, skills_map)
    job["preferred"] -= job["required"]
    return job
