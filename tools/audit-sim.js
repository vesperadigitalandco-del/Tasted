const L=require("./legacy.js");
let seed=1; const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
const pick=a=>a[Math.floor(rnd()*a.length)];
function randomStudent(){
  const st={intake:{cls:pick([8,9,10,11,12]),subjects:[]},interest:{},aptitude:{},personality:{},learning:{},values:{sort:{},rank:[],risk:{}},times:[]};
  const R=["R","I","A","S","E","C"]; const a=pick(R); let b=pick(R); while(b===a)b=pick(R); st.interest.top2=[a,b];
  L.INTEREST_PAIRS.forEach(p=>st.interest[p.id]=rnd()<.5?p.a[0]:p.b[0]);
  let it; while((it=L.nextAptitudeItem(st.aptitude,st.intake.cls))) st.aptitude[it.id]={choice:Math.floor(rnd()*4)};
  L.PERSONALITY_ITEMS.forEach(p=>st.personality[p.id]=pick(p.o)[2]);
  L.LEARNING_ITEMS.forEach(p=>st.learning[p.id]=pick(p.o)[2]);
  L.VALUES.forEach(v=>st.values.sort[v.id]=Math.floor(rnd()*3));
  const vs=L.VALUES.map(v=>v.id).sort(()=>rnd()-.5); st.values.rank=vs.slice(0,3);
  for(let i=0;i<40;i++) st.times.push(1500+rnd()*4000);
  return st;
}
const N=3000, stream={}, top={}, cl={}, val={};
for(let i=0;i<N;i++){const R=L.computeReport(randomStudent()); stream[R.stream.verdict]=(stream[R.stream.verdict]||0)+1; const t=R.top3[0]; top[t.stream]=(top[t.stream]||0)+1; cl[t.name]=(cl[t.name]||0)+1; val[R.validity.band]=(val[R.validity.band]||0)+1;}
console.log("random tappers stream verdict",stream,"top1 career stream",top,"validity",val);
console.log("distinct #1 careers",Object.keys(cl).length,"of 72; top5",Object.entries(cl).sort((a,b)=>b[1]-a[1]).slice(0,5), "never #1:", L.careerProfiles().filter(p=>!cl[p.name]).length);
// pure business kid
const biz=randomStudent(); biz.interest.top2=["E","C"]; L.INTEREST_PAIRS.forEach(p=>{const s=[p.a[0],p.b[0]]; biz.interest[p.id]= s.includes("E")?"E": s.includes("C")?"C": p.b[0];});
const RB=L.computeReport(biz); console.log("biz kid code",RB.interest.code,"validity",RB.validity.score,RB.validity.flags.map(f=>f.id),"sides:",L.INTEREST_PAIRS.map(p=>biz.interest[p.id]===p.a[0]?"a":"b").join(""));
console.log("pair sides a:",L.INTEREST_PAIRS.map(p=>p.a[0]).join(""),"b:",L.INTEREST_PAIRS.map(p=>p.b[0]).join(""));
// determinism
const s1=randomStudent(); console.log("deterministic", JSON.stringify(L.computeReport(s1).top3.map(c=>c.pct))===JSON.stringify(L.computeReport(s1).top3.map(c=>c.pct)));
// all-empty
const e={intake:{cls:10},interest:{},aptitude:{},personality:{},learning:{},values:{}}; const RE=L.computeReport(e); console.log("empty answers ->",RE.top3.map(c=>c.name+" "+c.pct),"validity",RE.validity.band);
// aptitude SE after 3 items
const ap=L.scoreAptitude(s1.aptitude,null,null,10); console.log("aptitude SE per domain",ap.se, "all wrong pct:", L.scoreAptitude(Object.fromEntries(Object.entries(s1.aptitude).map(([k,v])=>[k,{choice:-1}])),null,null,10).mcq);
// interest coverage
const cnt={}; L.INTEREST_PAIRS.forEach(p=>{cnt[p.a[0]]=(cnt[p.a[0]]||0)+1;cnt[p.b[0]]=(cnt[p.b[0]]||0)+1}); console.log("interest opportunities per type (pairs+top2)",cnt);
// pct spread of top3
let sp=[];for(let i=0;i<500;i++){const R=L.computeReport(randomStudent()); sp.push(R.top3[0].pct-R.careers[9].pct);} sp.sort((a,b)=>a-b); console.log("gap #1 vs #10 median",sp[250],"p10",sp[50]);
