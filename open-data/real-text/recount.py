"""Second, separate count of the real-text totals. Run: python3 -I open-data/real-text/recount.py

Written from PLAN.md and the data files only, without reading the first script.
Prints its own numbers, then compares them with results.json. Exits 1 on any FAIL.
"""
import json
import random
import sys
from collections import Counter, defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
STRONG = "too_strong"
ROUNDS = 10000


def load(name):
    return json.loads((HERE / name).read_text(encoding="utf-8"))


def need(ok, what):
    if not ok:
        sys.exit("FAIL data files do not fit together: " + what)


def wilson(k, n, z=1.959963984540054):
    p, z2 = k / n, z * z
    mid = (p + z2 / (2 * n)) / (1 + z2 / n)
    half = z * (p * (1 - p) / n + z2 / (4 * n * n)) ** 0.5 / (1 + z2 / n)
    return [mid - half, mid + half]


def middle_95(values):
    values = sorted(values)

    def at(q):
        x = q * (len(values) - 1)
        i = int(x)
        j = min(i + 1, len(values) - 1)
        return values[i] + (values[j] - values[i]) * (x - i)

    return [at(0.025), at(0.975)]


def agreement(pairs):
    n = len(pairs)
    same = sum(a == b for a, b in pairs)
    first, second = Counter(a for a, _ in pairs), Counter(b for _, b in pairs)
    chance = sum(first[c] * second[c] for c in first) / (n * n)
    return {"same": same, "n": n, "share": same / n, "kappa": (same / n - chance) / (1 - chance)}


def count():
    sentences = load("sentences.json")
    answer_rows = load("answers.json")["rows"]
    label_rows = load("labels.json")["rows"]
    draw = load("draw.json")
    answers = {r["id"]: r for r in answer_rows}
    labels = {r["id"]: r for r in label_rows}
    ids = [s["id"] for s in sentences]
    rand, extra = set(draw["random_150"]), set(draw["extra_flagged"])
    flagged = {i for i in ids if answers[i]["label"] == STRONG}

    need(len(set(ids)) == len(ids) == len(answer_rows) and set(answers) == set(ids), "answers")
    need(len(rand) == len(draw["random_150"]) == 150 and rand <= set(ids), "random 150")
    need(not rand & extra and extra <= flagged, "extra flagged")
    need(len(labels) == len(label_rows) and set(labels) == rand | extra, "labels")
    need(len(flagged - set(labels)) == draw["flagged_not_labelled"], "flags left out")

    out = {"sentences": len(ids), "pages": len({s["link"] for s in sentences})}

    def share(rows):
        k = sum(s["id"] in flagged for s in rows)
        return {"k": k, "n": len(rows), "share": k / len(rows), "range": wilson(k, len(rows))}

    by_source, by_area = defaultdict(list), defaultdict(list)
    for s in sentences:
        by_source[s["source"]].append(s)
        for area in set(s["areas"]):
            by_area[area].append(s)
    out["flagged"] = share(sentences)
    out["by_source"] = {k: share(v) for k, v in by_source.items()}
    out["by_area"] = {k: share(v) for k, v in by_area.items() if len(v) >= 20}

    strong = {i for i, r in labels.items() if r["label"] == STRONG}
    out["random_labels"] = dict(Counter(labels[i]["label"] for i in rand))
    out["random_flagged"] = len(rand & flagged)
    out["random_false_alarms"] = len((rand & flagged) - strong)
    out["random_misses"] = len((rand & strong) - flagged)
    out["random_right"] = len(rand & flagged & strong)
    out["random_precision"] = out["random_right"] / out["random_flagged"]

    checked = flagged & set(labels)
    false = checked - strong
    out["checked_flags"] = len(checked)
    out["false_alarms"] = len(false)
    out["precision"] = len(checked & strong) / len(checked)
    out["precision_range"] = wilson(len(checked & strong), len(checked))

    # Headline: every false alarm, over the not-too-strong sentences the random 150 implies.
    # PLAN.md leaves the method open. The simple way scales up the random 150. RESULTS.md splits by flagged or not,
    # because every flag is labelled: known false alarms, plus the unflagged ones scaled up. This script had only the
    # simple way until its first comparison (1,151 against 1,146); the split way was added then, from RESULTS.md.
    out["est_not_strong_simple"] = len(ids) * len(rand - strong) / len(rand)
    quiet = {i for i in ids if i not in flagged}
    out["est_not_strong"] = len(false) + len(quiet) * len((rand & quiet) - strong) / len(rand & quiet)
    out["headline"] = len(false) / out["est_not_strong"]

    # Whole pages drawn again with replacement.
    pages = defaultdict(lambda: [0, 0, 0, 0, 0])
    for s in sentences:
        i, p = s["id"], pages[s["link"]]
        p[0] += 1
        p[1] += i in flagged
        p[2] += i in false
        p[3] += i in rand
        p[4] += i in rand and i not in strong
    rows = list(pages.values())
    rng = random.Random(7411)
    heads, shares = [], []
    for _ in range(ROUNDS):
        n, k, f, r, ns = map(sum, zip(*rng.choices(rows, k=len(rows))))
        shares.append(k / n)
        heads.append(f / (n * ns / r))
    out["headline_range"] = middle_95(heads)
    out["flagged_page_range"] = middle_95(shares)

    for name, group in (("all", labels), ("random", rand)):
        out["agree_" + name] = agreement([(labels[i]["label"], labels[i]["second"]) for i in group])

    # PLAN.md: reported claims are marked, and the numbers are also given without them.
    kept = {i for i, r in labels.items() if "reported" not in r["note"]}
    out["without_reported"] = {
        "random_labels": dict(Counter(labels[i]["label"] for i in rand & kept)),
        "right_flags": len(checked & strong & kept),
        "flags": len(checked & kept),
    }
    second = {i for i, r in labels.items() if r["second"] == STRONG}
    out["second_labels"] = {
        "random_labels": dict(Counter(labels[i]["second"] for i in rand)),
        "right_flags": len(checked & second),
        "misses": len((rand & second) - flagged),
    }
    right = sum(answers[i]["label"] == labels[i]["label"] for i in rand)
    out["three_way"] = {"k": right, "n": len(rand), "share": right / len(rand),
                        "range": wilson(right, len(rand))}
    out["false_by_rule"] = dict(Counter(answers[i]["rule"] for i in false).most_common())
    out["flags_by_rule"] = dict(Counter(answers[i]["rule"] for i in flagged).most_common())
    return out


def compare(mine, theirs):
    """Added only after the numbers above had been printed once."""
    fails = 0

    def check(name, a, b, tol=0.0):
        nonlocal fails
        if isinstance(a, (list, tuple)):
            ok = len(a) == len(b) and all(abs(x - y) <= tol + 1e-12 for x, y in zip(a, b))
        elif isinstance(a, dict):
            ok = a == b
        else:
            ok = abs(a - b) <= tol + 1e-12
        fails += not ok
        print(("PASS " if ok else "FAIL ") + name + ("" if ok else f": recount {a}, results.json {b}"))

    def check_share(name, a, b):
        check(name + " count", [a["k"], a["n"]], [b["count"], b["of"]])
        check(name + " share", a["share"], b["share"], 0.0001)
        check(name + " 95% range", a["range"], [b["low"], b["high"]], 0.0001)

    main, head, agree = theirs["main"], theirs["headline"], theirs["agreement"]
    check("sentences", mine["sentences"], theirs["sentences"])
    check("pages", mine["pages"], theirs["pages"])
    check_share("flagged, all", mine["flagged"], theirs["flagged_all"])
    check("flagged, all: range resampling pages", mine["flagged_page_range"],
          theirs["flagged_all"]["range_resampling_pages"], 0.004)
    for part, key in (("by_source", "flagged_by_source"), ("by_area", "flagged_by_area")):
        check(part + ": same groups", sorted(mine[part]) == sorted(theirs[key]), True)
        for k in sorted(set(mine[part]) & set(theirs[key])):
            check_share("flagged, " + k, mine[part][k], theirs[key][k])

    check("random 150 labels", mine["random_labels"], main["random_labels"])
    check("random 150 false alarms", mine["random_false_alarms"], main["random_false_alarms"]["count"])
    check("random 150 misses", mine["random_misses"], main["random_misses"]["count"])
    check("random 150 precision count", [mine["random_right"], mine["random_flagged"]],
          [main["random_precision"]["count"], main["random_precision"]["of"]])
    check("random 150 precision", mine["random_precision"], main["random_precision"]["share"], 0.0001)
    check_share("random 150 right label", mine["three_way"], theirs["three_way_right_random_150"])
    flags = main["precision_all_labelled_flags"]
    check_share("precision, all labelled flags", {
        "k": mine["checked_flags"] - mine["false_alarms"], "n": mine["checked_flags"],
        "share": mine["precision"], "range": mine["precision_range"]}, flags)

    check("headline: false alarms", mine["false_alarms"], head["false_alarms"])
    check("headline: sentences not too strong", mine["est_not_strong"], head["not_too_strong"], 0.5)
    check("headline: share", mine["headline"], head["share"], 0.0001)
    check("headline: range resampling pages", mine["headline_range"], head["range_resampling_pages"], 0.004)

    a = mine["agree_all"]
    check("agreement", [a["same"], a["n"]], [agree["same"], agree["of"]])
    check("kappa", a["kappa"], agree["kappa"], 0.0005)  # published to 3 places
    rules = theirs["flags_by_rule"]
    check("flags by rule", mine["flags_by_rule"], {k: v["flags"] for k, v in rules.items()})
    check("false alarms by rule", mine["false_by_rule"],
          {k: v["false_alarms"] for k, v in rules.items() if v["false_alarms"]})

    w, t = mine["without_reported"], theirs["without_reported_claims"]
    check("without reported claims: labels", w["random_labels"], t["random_labels"])
    check("without reported claims: precision count", [w["right_flags"], w["flags"]],
          [t["precision_all_labelled_flags"]["count"], t["precision_all_labelled_flags"]["of"]])
    w, t = mine["second_labels"], theirs["with_second_labels"]
    check("second labels: labels", w["random_labels"], t["random_labels"])
    check("second labels: right flags", w["right_flags"], t["precision_all_labelled_flags"]["count"])
    check("second labels: misses", w["misses"], t["random_misses"]["count"])
    return fails


if __name__ == "__main__":
    mine = count()
    print(json.dumps(mine, indent=1))
    print()
    failed = compare(mine, load("results.json"))
    print(f"\n{failed} FAIL" if failed else "\nAll PASS")
    sys.exit(1 if failed else 0)
