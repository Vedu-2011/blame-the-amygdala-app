"""Added after the results (Dec 23, 2026). The released coordinates file lists some points more than once for the same study.
Takes those exact repeats out of a temporary copy, trains and scores again there with scripts/model.py and the same settings,
and writes data/no_repeats.json. Nothing else in this folder changes.  .venv/bin/python checks/no_repeats.py"""
import json, shutil, subprocess, sys, tempfile
from pathlib import Path
import pandas as pd
R = Path(__file__).resolve().parent.parent
FILE = 'raw/data-neuroquery_version-1_coordinates.tsv.gz'

def score(f):
    r = json.load(open(f)); right = sum(t['right'] for t in r['recall_by_topic'].values())
    return dict(right=right, studies=r['test_studies'], **r['all_test']['model'], named_area=r['named_area_test']['model'])

with tempfile.TemporaryDirectory() as tmp:
    T = Path(tmp)
    for d in ('raw', 'config', 'scripts', 'data'): shutil.copytree(R / d, T / d)
    (T / 'eval').mkdir()  # model.py writes a file here
    c = pd.read_csv(T / FILE, sep='\t', dtype={'id': str}); again = c.duplicated(['id', 'x', 'y', 'z'])
    c[~again].to_csv(T / FILE, sep='\t', index=False)
    subprocess.run([sys.executable, '-W', 'ignore', 'scripts/model.py', 'final'], cwd=T, check=True, stdout=subprocess.DEVNULL)
    out = dict(rows=len(c), repeated_rows=int(again.sum()), rows_left=int((~again).sum()), studies_with_repeats=int(c.id[again].nunique()),
               as_released=score(R / 'data/model_results.json'), without_repeats=score(T / 'data/model_results.json'))
json.dump(out, open(R / 'data/no_repeats.json', 'w'), indent=1)
print(json.dumps(out, indent=1))
