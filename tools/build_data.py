"""Builds the engine's data files from the live site + the career tables in tools/.
Outputs: data/question_bank.json, data/careers.json, data/career_mapping.csv, src/engine/careerMeta.json, src/engine/siteContent.json
Run: python3 tools/build_data.py   (needs node)"""
import json, csv, re, subprocess, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
from new_careers import NEW
from existing_map import EXISTING

site = json.loads(subprocess.check_output(["node", str(ROOT / "tools/dump-site.mjs")], cwd=ROOT))
onet = {}
onet_file = pathlib.Path("/mnt/project-files/tasted-dna/onet_interest_codes.jsonl")
cache = ROOT / "data/onet_interest_codes.jsonl"
if onet_file.exists():
    cache.write_text(onet_file.read_text())
for line in cache.read_text().splitlines():
    if line.strip():
        r = json.loads(line); onet[r["soc"]] = r

# ---------- question bank (existing items only, unchanged wording) ----------
I = site["items"]; RN = {"R":"Realistic","I":"Investigative","A":"Artistic","S":"Social","E":"Enterprising","C":"Conventional"}
TN = {"O":"Openness","C":"Conscientiousness","E":"Extraversion","A":"Agreeableness","N":"Emotional stability"}
AN = {"V":"Verbal","N":"Numerical","S":"Spatial","L":"Logical"}
bank = {"version": "live-4e5cfca", "note": "Every Career DNA item exactly as it appears on the live site. Scoring keys are what the engine uses. No item was added, removed or reworded.", "ageBand": "Class 8 to 12-pass", "items": []}
t2 = I["top2"]; bank["items"].append({"id":"top2","section":1,"layer":"interest","subtrait":"all RIASEC types","answerType":"pick 2 of 6","direction":"normal","text":t2["q"],"options":[{"text":o[2],"key":o[0]} for o in t2["options"]],"scoring":"each type picked = 2 points out of 2 possible"})
for p in I["pairs"]:
    bank["items"].append({"id":p["id"],"section":1,"layer":"interest","subtrait":f'{RN[p["a"][0]]} vs {RN[p["b"][0]]}',"answerType":"forced choice","direction":"normal","text":p["q"],"options":[{"text":p["a"][2],"key":p["a"][0],"side":"left"},{"text":p["b"][2],"key":p["b"][0],"side":"right"}],"scoring":"chosen type = 2 points; both types get one chance"})
for a in I["aptitude"]:
    bank["items"].append({"id":a["id"],"section":2,"layer":"aptitude","subtrait":AN[a["dim"]],"answerType":"timed MCQ (45 s), right/wrong","direction":"normal","text":a["q"],"options":a["options"],"answer":a["answer"],"difficulty_b":a["b"],"difficultySource":"expert estimate (Rasch logits), recalibrated from real answers once each item has 200+ responses","scoring":"Rasch EAP ability per skill; skipped or timed-out = not counted"})
bank["items"].append({"id":"memory","section":2,"layer":"aptitude","subtrait":"Working memory (30% of Spatial)","answerType":"sequence-span game","direction":"normal","scoring":"best span 3..7 → 0..100"})
bank["items"].append({"id":"tower","section":2,"layer":"aptitude","subtrait":"Planning (30% of Logical)","answerType":"tower puzzle","direction":"normal","scoring":"7 / moves × 0.85 + planning-time bonus"})
for p in I["personality"]:
    bank["items"].append({"id":p["id"],"section":3,"layer":"personality","subtrait":TN[p["trait"]],"answerType":"3-option scenario","direction":"reverse (low pole listed first)" if p.get("rev") else "normal","consistencyPair":p.get("pair"),"text":p["q"],"options":[{"text":o[1],"value":o[2]} for o in p["o"]],"scoring":"+1 / 0 / −1 per option; trait % = (mean + 1) / 2 × 100"})
for p in I["learning"]:
    bank["items"].append({"id":"learn_"+p["id"],"siteId":p["id"],"section":4,"layer":"learning style (report only, not in career match)","subtrait":"theory ↔ hands-on" if p["axis"]=="x" else "solo ↔ group","answerType":"2-option","direction":"normal","text":p["q"],"options":[{"text":o[1],"value":o[2]} for o in p["o"]]})
for v in I["values"]:
    bank["items"].append({"id":"value_"+v["id"],"section":5,"layer":"values","subtrait":v["id"],"answerType":"3-bucket sort + top-3 rank","direction":"normal","text":v["text"],"scoring":"bucket 0/1/2 + rank bonus 1.5/1/0.5, divided by 3.5"})
for r in I["readiness"]:
    bank["items"].append({"id":"ready_"+r["id"],"section":5,"layer":"career readiness (report only)","subtrait":r["id"],"answerType":"Yes / Sometimes / Not yet","direction":"normal","text":r["text"]})
(ROOT/"data").mkdir(exist_ok=True)
json.dump(bank, open(ROOT/"data/question_bank.json","w"), ensure_ascii=False, indent=1)
json.dump(site["content"], open(ROOT/"src/engine/siteContent.json","w"), ensure_ascii=False)

# ---------- careers ----------
EXAMS = ["JEE Main","JEE Advanced","JEE","NEET-UG","NEET","CUET","CLAT","AILET","NID DAT","NIFT","UCEED","CEED","UPSC","CA Foundation","CS Executive","CSEET","CMA","CFA","FRM","IMU-CET","NDA","CDS","AFCAT","IBPS","SBI PO","NCHMCT","NATA","JAM","GATE","CAT","XAT","IIMC","FTII","NSD","ICAR","NISM","GPAT","IAT","ISI","BITSAT","MHT-CET","IPMAT","DGCA"]
def exams_in(text):
    found = []
    for e in EXAMS:
        if re.search(r"(?<![A-Za-z])" + re.escape(e) + r"(?![A-Za-z])", text or "") and not any(e in f for f in found):
            found.append(e)
    return found
def years_in(text):
    m = re.search(r"≈\s*([\d.]+)(?:\s*[-–]\s*([\d.]+))?\s*(?:yrs|years)", text or "")
    return float(m.group(2) or m.group(1)) if m else None
CLUSTER_NAME = {"stem":"STEM & Research","health":"Health & Medicine","biz":"Business & Finance","creative":"Creative & Design","social":"Social & Human Services","lead":"Entrepreneurship & Leadership","law":"Law & Governance","gov":"Government & Defence","media":"Media & Communication","sports":"Sports & Fitness","vocational":"Skilled Trades & Vocational"}
def riasec6(code):
    w = [1.0, 0.67, 0.5]
    return {d: (round(w[code.index(d)], 2) if d in code else 0.0) for d in "RIASEC"}
def slug(n): return re.sub(r"[^a-z0-9]+","-",n.lower()).strip("-")
VERB = {}
careers, rows = [], []
for c in site["careers"]:
    cl, soc, subj = EXISTING[c["name"]]
    o = onet.get(soc, {})
    raw = c["raw"]; ex = exams_in(raw.get("route",""))
    yrs = years_in(raw.get("route",""))
    sal = raw.get("salary")
    rec = {"id": slug(c["name"]), "name": c["name"], "onSite": True, "cluster": cl, "clusterName": CLUSTER_NAME[cl], "stream": c["stream"],
      "riasec": {"code": c["code"], "scores": riasec6(c["code"]), "source": "TastED career profile (index.html), expert estimate", "onetCode": o.get("interest_code") or o.get("successor_interest_code"), "onetSoc": soc, "onetTitle": o.get("title") or o.get("successor_title")},
      "aptitudeNeeds": {"verbal": c["need"]["V"], "numerical": c["need"]["N"], "spatial": c["need"]["S"], "logical": c["need"]["L"], "scale": "1-5", "source": "TastED career profile, expert estimate"},
      "valuesFit": {"top3": c["values"], "source": "TastED career profile, expert estimate"},
      "personalityFit": {"derivedFrom": "RIASEC code × Barrick, Mount & Gupta (2003) correlations (config/riasec_bigfive.json)"},
      "workspace": c["ws"], "subjects": subj, "entranceExams": ex, "yearsToQualify": yrs, "yearsSource": "route text on the career page" if yrs else None,
      "salaryLPA": {"entry": sal, "mid": round(sal*2.2,1) if sal else None, "senior": round(sal*4,1) if sal else None, "entrySource": "TastED early-career benchmark (0-3 yrs), set by TastED Dec 2026", "midSeniorSource": "expert estimate (entry × 2.2 and × 4)"},
      "dayInTheLife": c["line"], "route": raw.get("route"), "tasteTestLink": f"#career-{slug(c['name'])}",
      "confidence": "medium"}
    careers.append(rec)
for (name, stream, cl, code, V, N, S, L, vals, ws, exams, yrs, sal, soc, subj, day) in NEW:
    o = onet.get(soc, {})
    rec = {"id": slug(name), "name": name, "onSite": False, "cluster": cl, "clusterName": CLUSTER_NAME[cl], "stream": stream,
      "riasec": {"code": code, "scores": riasec6(code), "source": "expert estimate, checked against O*NET interest code", "onetCode": o.get("interest_code") or o.get("successor_interest_code"), "onetSoc": soc, "onetTitle": o.get("title") or o.get("successor_title")},
      "aptitudeNeeds": {"verbal": V, "numerical": N, "spatial": S, "logical": L, "scale": "1-5", "source": "expert estimate"},
      "valuesFit": {"top3": vals, "source": "expert estimate"},
      "personalityFit": {"derivedFrom": "RIASEC code × Barrick, Mount & Gupta (2003) correlations (config/riasec_bigfive.json)"},
      "workspace": ws, "subjects": subj, "entranceExams": exams_in(exams) or [exams], "examNote": exams, "yearsToQualify": yrs, "yearsSource": "expert estimate",
      "salaryLPA": {"entry": sal if sal else None, "mid": round(sal*2.2,1) if sal else None, "senior": round(sal*4,1) if sal else None, "entrySource": "expert estimate (public job-listing ranges, not verified per career)" if sal else "varies too widely to state", "midSeniorSource": "expert estimate (entry × 2.2 and × 4)"},
      "dayInTheLife": day, "route": exams, "tasteTestLink": None, "confidence": "low"}
    careers.append(rec)
assert len({c["id"] for c in careers}) == len(careers), "duplicate career ids"
json.dump({"version": "2026-12-20", "count": len(careers), "onSite": sum(c["onSite"] for c in careers),
  "attribution": "Interest codes cross-checked against O*NET OnLine (onetonline.org), O*NET 30, U.S. Department of Labor/Employment and Training Administration, used under CC BY 4.0. O*NET is a trademark of USDOL/ETA. TastED adapted the occupations to Indian equivalents.",
  "careers": careers}, open(ROOT/"data/careers.json","w"), ensure_ascii=False, indent=1)

def agree(a, b):
    if not a or not b: return None
    return a[0] == b[0]
with open(ROOT/"data/career_mapping.csv","w",newline="") as f:
    w = csv.writer(f)
    w.writerow(["career_id","career","on_site","stream","cluster","tasted_riasec","onet_soc","onet_title","onet_interest_code","first_letter_agrees","riasec_source","onet_url","salary_entry_lpa","salary_source","confidence"])
    for c in careers:
        r = c["riasec"]; o = onet.get(r["onetSoc"], {})
        w.writerow([c["id"], c["name"], c["onSite"], c["stream"], c["cluster"], r["code"], r["onetSoc"], r["onetTitle"] or "", r["onetCode"] or "", agree(r["code"], r["onetCode"]), r["source"], o.get("url") or o.get("successor_url") or "", c["salaryLPA"]["entry"], c["salaryLPA"]["entrySource"], c["confidence"]])
meta = {c["name"]: {"subjects": c["subjects"], "cluster": c["cluster"], "onet": c["riasec"]["onetCode"]} for c in careers}
json.dump(meta, open(ROOT/"src/engine/careerMeta.json","w"), ensure_ascii=False)
on = [c for c in careers if c["riasec"]["onetCode"]]
print("careers", len(careers), "onSite", sum(c["onSite"] for c in careers), "with O*NET code", len(on), "first-letter agreement", sum(agree(c["riasec"]["code"], c["riasec"]["onetCode"]) for c in on))
print("site careers first-letter agreement", sum(agree(c["riasec"]["code"], c["riasec"]["onetCode"]) for c in on if c["onSite"]), "/", sum(1 for c in on if c["onSite"]))
