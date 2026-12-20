"""Generates ml/train.ipynb (clean -> train -> evaluate -> export). Run: python3 tools/make_notebook.py"""
import nbformat as nbf
nb = nbf.v4.new_notebook(); C = []
md = lambda s: C.append(nbf.v4.new_markdown_cell(s)); code = lambda s: C.append(nbf.v4.new_code_cell(s))
md("""# TastED Career DNA — training notebook (Stage B / C)
Runs on Google Colab (free) or locally. **Clean → train → evaluate → export `models/vN.json`.**

* **Data:** set `SUPABASE_URL` and `SUPABASE_SERVICE_KEY` to read the `ml_export` view (consented, anonymised rows only). Without them the notebook uses `ml/synthetic_export.jsonl` (simulated students) so the pipeline can be tested end-to-end. **Synthetic results say nothing about real accuracy.**
* **Labels:** fit rating 4–5 → 1, 1–2 → 0 (3 ignored); the 30/90-day check-in choice is the ground truth for the top-3 hit rate.
* **Rule:** a new model is exported as *live* only if it beats the current model on the held-out test set (top-3 hit rate, by at least 1 point, with n ≥ 100). Every metric is printed with its n.""")
code("""import os, json, math, hashlib, datetime, pathlib
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
ROOT = pathlib.Path('.').resolve()
if not (ROOT / 'ml').exists() and (ROOT.parent / 'ml').exists(): ROOT = ROOT.parent
SEED = 2026
STAGE_B_MIN, STAGE_C_MIN = 1000, 10000
CURRENT = json.load(open(ROOT / 'config/weights.json'))
print('current model', CURRENT['version'], CURRENT['fitWeights'])""")
md("## 1. Load")
code("""def load_rows():
    url, key = os.environ.get('SUPABASE_URL'), os.environ.get('SUPABASE_SERVICE_KEY')
    if url and key:
        import urllib.request
        rows, start = [], 0
        while True:
            req = urllib.request.Request(f"{url}/rest/v1/ml_export?select=*", headers={'apikey': key, 'Authorization': f'Bearer {key}', 'Range': f'{start}-{start+999}'})
            batch = json.load(urllib.request.urlopen(req))
            rows += batch; start += 1000
            if len(batch) < 1000: break
        return rows, 'supabase'
    return [json.loads(l) for l in open(ROOT / 'ml/synthetic_export.jsonl') if l.strip()], 'synthetic'
rows, SOURCE = load_rows()
if SOURCE == 'supabase':   # aggregate health metrics are built from this file by tools/health.ts; it is never committed
    with open(os.environ.get('EXPORT_PATH', '/tmp/ml_export.jsonl'), 'w') as f: f.writelines(json.dumps(r) + '\n' for r in rows)
print(SOURCE, 'rows:', len(rows))""")
md("## 2. Clean & validate\nSame rules as `tools/clean-data.ts`: valid ids/class, allowed fields only, no personal data, drop attempts the engine marked Low confidence.")
code("""import re
ALLOWED = {'anon_id','class_band','board','city_tier','answers','times_ms','quality_band','model_version','top3','careers','feedback','events'}
def problems(r):
    p = []
    if set(r) - ALLOWED: p.append('unexpected fields')
    if str(r.get('class_band')) not in {'8','9','10','10.5','11','12','13'}: p.append('bad class')
    if not r.get('anon_id'): p.append('no anon_id')
    if re.search(r'@[a-z0-9-]+\\.[a-z]{2,}|\\b[6-9]\\d{9}\\b', json.dumps(r), re.I): p.append('personal data')
    return p
valid = [r for r in rows if not problems(r)]
usable = [r for r in valid if r.get('quality_band') != 'Low']
print(f"validation pass rate: {len(valid)/max(1,len(rows)):.1%} (n = {len(rows)}); usable after quality filter: {len(usable)}")""")
md("## 3. Build student × career training pairs")
code("""PART = ['interest','aptitude','values','personality']
def pairs(r):
    parts = {c[0]: dict(zip(['stream','pct']+PART+['env'], c[1:])) for c in r['careers']}
    out = []
    for f in (r.get('feedback') or []):
        if f.get('kind') != 'fit_rating' or f.get('rating') is None or f['career'] not in parts: continue
        if f['rating'] == 3: continue
        p = parts[f['career']]
        out.append({'anon_id': r['anon_id'], 'class_band': r['class_band'], 'career': f['career'], **{k: p[k]/100 for k in PART}, 'env': p['env'], 'label': int(f['rating'] >= 4)})
    return out
D = pd.DataFrame([x for r in usable for x in pairs(r)])
def top_stream(r): return r['careers'][0][1] if r['careers'] else 'na'
STREAM = {r['anon_id']: top_stream(r) for r in usable}
print('labelled pairs:', len(D), '| positive share:', round(D.label.mean(), 3) if len(D) else None)""")
md("## 4. Split 70 / 15 / 15, stratified by class and stream (deterministic)")
code("""def bucket(anon):
    return int(hashlib.sha1(anon.encode()).hexdigest(), 16) % 10_000 / 10_000
students = pd.DataFrame({'anon_id': [r['anon_id'] for r in usable], 'class_band': [r['class_band'] for r in usable], 'stream': [STREAM[r['anon_id']] for r in usable]})
students['h'] = students.anon_id.map(bucket)
students['rank'] = students.groupby(['class_band','stream']).h.rank(pct=True)
students['split'] = np.where(students['rank'] <= .70, 'train', np.where(students['rank'] <= .85, 'validation', 'test'))
SPLIT = dict(zip(students.anon_id, students.split))
D['split'] = D.anon_id.map(SPLIT)
print(students.split.value_counts().to_dict())""")
md("## 5. Stage B: train (logistic regression; LightGBM when n ≥ 1,000 pairs)")
code("""tr, va, te = (D[D.split == s] for s in ['train','validation','test'])
X = lambda d: d[PART].values
lr = LogisticRegression(max_iter=1000, random_state=SEED).fit(X(tr), tr.label)
coef = np.clip(lr.coef_[0], 0.01, None); w_new = dict(zip(PART, np.round(coef / coef.sum(), 3)))
print('learned weights (normalised, positive):', w_new)
lgb_model = None
if len(tr) >= STAGE_B_MIN:
    try:
        import lightgbm as lgb
        lgb_model = lgb.LGBMClassifier(n_estimators=200, learning_rate=0.05, num_leaves=15, random_state=SEED, verbose=-1).fit(X(tr), tr.label)
        print('LightGBM trained on', len(tr), 'pairs')
    except ImportError:
        print('LightGBM not installed; logistic regression only')
else:
    print(f'LightGBM skipped: {len(tr)} training pairs < {STAGE_B_MIN}')""")
md("## 6. Evaluate on the held-out test set (every metric with n)")
code("""def auc(model_fn, d):
    return (round(roc_auc_score(d.label, model_fn(d)), 3) if d.label.nunique() == 2 else None, len(d))
cur_w = np.array([CURRENT['fitWeights'][k] for k in PART])
metrics = {'source': SOURCE, 'n_pairs': {'train': len(tr), 'validation': len(va), 'test': len(te)}}
metrics['auc_current'] = auc(lambda d: X(d) @ cur_w, te)
metrics['auc_logreg'] = auc(lambda d: lr.predict_proba(X(d))[:, 1], te)
if lgb_model is not None: metrics['auc_lightgbm'] = auc(lambda d: lgb_model.predict_proba(X(d))[:, 1], te)

def top3_hit(weights):
    hits = n = 0
    for r in usable:
        if SPLIT.get(r['anon_id']) != 'test': continue
        chosen = [f['career'] for f in (r.get('feedback') or []) if f.get('chosen')]
        if not chosen: continue
        sc = sorted(r['careers'], key=lambda c: -(sum(w * c[3 + i] for i, w in enumerate(weights)) * (1 - 0.08 + 0.08 * c[7])))
        n += 1; hits += chosen[0] in [c[0] for c in sc[:3]]
    return (round(hits / n, 3) if n else None, n)
metrics['top3_hit_current'] = top3_hit(cur_w)
metrics['top3_hit_new'] = top3_hit(np.array([w_new[k] for k in PART]))
print(json.dumps(metrics, indent=1, default=str))""")
md("## 7. Champion / challenger gate and export")
code("""cur_hit, n_cur = metrics['top3_hit_current']; new_hit, n_new = metrics['top3_hit_new']
promote = n_new >= 100 and new_hit is not None and (cur_hit is None or new_hit >= cur_hit + 0.01)
reason = f"new {new_hit} vs current {cur_hit} on n = {n_new}"
version = f"3.{datetime.date.today():%Y%m%d}" + ('-synthetic' if SOURCE == 'synthetic' else '')
model = {'version': version, 'fitWeights': w_new if promote else CURRENT['fitWeights'], 'trainedOn': SOURCE, 'metrics': metrics, 'promoted': bool(promote and SOURCE != 'synthetic'), 'reason': reason}
out = ROOT / 'models' / f'v{version}.json'
out.parent.mkdir(exist_ok=True); json.dump(model, open(out, 'w'), indent=1, default=str)
print('promote' if promote else 'keep current', '|', reason, '| wrote', out.relative_to(ROOT))
if SOURCE == 'synthetic': print('Synthetic data: the exported file is a pipeline test and must never be used as the live model.')""")
md("## 8. Stage C (n ≥ 10,000): \"students like you\" collaborative filtering\nItem-item co-occurrence of careers that students rated 4–5. Runs on any data for testing; only exported for use once n ≥ 10,000 students.")
code("""pos = D[D.label == 1].groupby('anon_id').career.apply(set)
co = {}
for s in pos:
    for a in s:
        for b in s:
            if a != b: co.setdefault(a, {}).setdefault(b, 0); co[a][b] += 1
pop = D[D.label == 1].career.value_counts()
sim = {a: sorted(((b, round(c / math.sqrt(pop[a] * pop[b]), 3)) for b, c in v.items()), key=lambda x: -x[1])[:5] for a, v in co.items()}
n_students = len(usable)
print('students:', n_students, '| careers with neighbours:', len(sim))
if n_students >= STAGE_C_MIN:
    json.dump({'version': version, 'n': n_students, 'neighbours': sim}, open(ROOT / 'models' / f'cf-{version}.json', 'w'), indent=1)
else:
    print(f'Stage C not exported: n = {n_students} < {STAGE_C_MIN}')""")
nb['cells'] = C
nb['metadata'] = {"kernelspec": {"name": "python3", "display_name": "Python 3", "language": "python"}, "language_info": {"name": "python"}}
nbf.write(nb, 'ml/train.ipynb'); print('wrote ml/train.ipynb')
