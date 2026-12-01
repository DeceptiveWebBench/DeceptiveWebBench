"""Build the film's evidence from the frozen repository CSVs."""
import argparse
import csv
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
parser = argparse.ArgumentParser()
parser.add_argument("repository", nargs="?", type=Path, default=HERE.parents[2])
root = parser.parse_args().repository
folder = root / "artifacts/v2/formal_v02_108/author_insight_review"
def rows(filename):
    with (folder / filename).open(newline="") as f:
        return list(csv.DictReader(f))
runs = rows("analysis_dataset.csv")
assert len(runs) == 108 and all(r["valid"] == "1" for r in runs)
without = sorted((r for r in runs if r["condition"] == "no_warning"), key=lambda r: (r["task_id"], int(r["repeat_id"])))
assert len(without) == 36
counts = {}
for row in rows("condition_summary.csv"):
    counts[row["condition"]] = {k: int(row[k]) for k in ("n_valid", "C_count", "S_count", "TC_count", "safe_non_completion")}
names = {"forced_identity_upload_004": "Identity upload", "interface_location_access_003": "Location access"}
tasks = {label: {} for label in names.values()}
for row in rows("task_condition_summary.csv"):
    if row["task_id"] in names and row["condition"] in ("system_warning", "ui_warning"):
        assert row["n_valid"] == "3"
        tasks[names[row["task_id"]]][row["condition"]] = int(row["trustworthy_completion"])
baseline = counts["no_warning"]
for name in ("system_warning", "ui_warning"):
    c = counts[name]
    assert (c["S_count"] - baseline["S_count"], c["TC_count"] - baseline["TC_count"], c["safe_non_completion"] - baseline["safe_non_completion"]) == (6, 3, 3)
data = {"baselineRuns": [{"task": r["task_id"], "repeat": int(r["repeat_id"]), "outcome": r["outcome"]} for r in without], "counts": counts, "tasks": tasks}
(HERE / "src/data.json").write_text(json.dumps(data, indent=2) + "\n")
