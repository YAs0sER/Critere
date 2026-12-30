from fractions import Fraction  # exact like sympy, far faster

WEIGHTS = {
    "A (skills)": {"required": 50, "preferred": 10, "degree": 15, "months": 25},
    "B (experience)": {"required": 35, "preferred": 5, "degree": 10, "months": 50},
}

SCORING_CONFIG = {
    "partial_degree": False,
}


def coverage(name, job, cv, partial_degree=None):
    """Return (value from 0 to 1, explanation) for one criterion."""
    partial = SCORING_CONFIG["partial_degree"] if partial_degree is None else bool(partial_degree)
    wanted = job[name]
    if name in ("required", "preferred"):
        found = wanted & cv["skills"]
        explanation = (f"found: {', '.join(sorted(found)) or '-'}; "
                       f"missing: {', '.join(sorted(wanted - found)) or '-'}")
        return Fraction(len(found), len(wanted)), explanation
    have = cv[name]
    if have is None:
        return Fraction(0), "not stated"
    if name == "degree":
        if have >= wanted:
            return Fraction(1), f"bac+{have}, required bac+{wanted}"
        if partial and wanted > 0:
            return Fraction(have, wanted), f"bac+{have}, required bac+{wanted} (partial)"
        return Fraction(0), f"bac+{have}, required bac+{wanted}"
    value = min(Fraction(have, wanted), 1) if wanted else Fraction(1)
    return value, f"{have} of {wanted} months"


def score(job, cv, weights, partial_degree=None):
    """Score one CV out of 100. Only skills, degree and months are read."""
    # leave out criteria that the job does not mention or that have 0 weight
    used = [n for n in weights if job[n] not in (None, set()) and weights[n] > 0]
    total_weight = sum(weights[n] for n in used)
    if not used or total_weight <= 0:
        return Fraction(0), {}
    total, details = Fraction(0), {}
    for name in used:
        value, explanation = coverage(name, job, cv, partial_degree=partial_degree)
        points = 100 * weights[name] * value / total_weight
        total += points
        details[name] = (round(float(points), 2), explanation)
    return total, details  # total stays exact, so ties are real ties


def rank(job, cvs, weights, partial_degree=None):
    """cvs is {anonymous_id: parsed_cv}. Best first, ties ordered by ID."""
    rows = [
        (cv_id, *score(job, cv, weights, partial_degree=partial_degree))
        for cv_id, cv in cvs.items()
    ]
    rows.sort(key=lambda row: (-row[1], row[0]))
    return [{
        "rank": i,
        "id": cv_id,
        "score": round(float(total), 2),
        "details": details,
        "review": cvs[cv_id].get("review", []),
        "override": cvs[cv_id].get("override"),
    } for i, (cv_id, total, details) in enumerate(rows, 1)]


def compare(job, cvs, partial_degree=None):
    """Both rankings, plus places gained (+) or lost (-) from A to B."""
    a, b = (rank(job, cvs, w, partial_degree=partial_degree) for w in WEIGHTS.values())
    rank_a = {row["id"]: row["rank"] for row in a}
    moves = {row["id"]: rank_a[row["id"]] - row["rank"] for row in b}
    return a, b, moves
