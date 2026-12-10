"use strict";
function calculate(data,phase,options={}){
  const valid=(n,name,positive=false)=>{if(typeof n!=="number"||!Number.isFinite(n)||(positive?n<=0:n<0))throw new Error("Ungültiger Wert: "+name);return n};
  const L=valid(options.L??10,"Volumen",true);
  const acid=valid(options.acid??phase.acid,"Säure je 10 L");
  const density=valid(options.density??data.acid.density,"Dichte",true);
  const strength=valid(options.strength??data.acid.massFraction*100,"Säurekonzentration");
  if(strength>100)throw new Error("Säurekonzentration maximal 100 %");
  const water={...data.water,...options.water};
  Object.entries(water).forEach(([k,v])=>valid(v,"Wasser "+k));
  const acidP=acid*density*strength/100*data.acid.molarRatio*100;
  const goal=options.goal===undefined?phase.pGoal:options.goal;
  if(goal!==null)valid(goal,"P-Ziel");
  const factor=phase.micro;
  const balanced=options.micro!=="simple";
  const g={ca:phase.ca,mag:phase.mag,eps:phase.eps,sop:phase.sop,mkp:goal===null?0:Math.max(0,(goal-water.P-acidP)/data.salts.find(s=>s.id==="mkp").pct.P),micro:(balanced?.20:.23)*factor,fe:(balanced?.17:.16)*factor,mn:balanced?.02*factor:0,zn:balanced?.01*factor:0,...options.override};
  const totals={...water,P:water.P+acidP};const added={P:acidP};let nh4=0,cost=0;const rows=[];
  const step=options.step??0;
  if(step!==0)valid(step,"Waagenauflösung",true);
  for(const s of data.salts){
    const planned=valid(g[s.id]??0,s.name)*L/10;
    const grams=step?Math.round(planned/step)*step:planned;
    const pct={...s.pct};if(s.id==="micro")pct.Mn=valid(options.mnPct??s.pct.Mn,"Mn-Deklaration");
    for(const [k,v] of Object.entries(pct)){const a=grams*v*10/L;totals[k]=(totals[k]??0)+a;added[k]=(added[k]??0)+a}
    nh4+=(s.nh4||0)*grams*10/L;
    const price=valid(options.prices?.[s.id]?.price??s.price,"Preis "+s.name);
    const pack=valid(options.prices?.[s.id]?.pack??s.pack,"Gebinde "+s.name,true);
    const c=grams/pack*price;cost+=c;rows.push({id:s.id,grams,planned,g10:g[s.id],cost:c,pct,pack,price});
  }
  const ranges=phase.range?{...data.ranges[phase.range],...data.ranges.micro}:{};
  const assessments=Object.entries(totals).map(([k,v])=>{
    const range=ranges[k];const upper=data.waterMeta.upper[k]??0;
    const unknown=data.waterMeta.unknown.includes(k)&&!(options.knownWater||[]).includes(k);
    const high=v+((options.knownWater||[]).includes(k)?0:upper);
    let status=!range?"none":v<range[0]?"low":v>range[1]?"high":high>range[1]?"uncertain":unknown?"unknown":"ok";
    if(range&&status==="low"&&high>=range[0])status="uncertain";
    return {k,v,high,unknown,range,status};
  });
  const acidPrice=valid(options.acidPrice??0,"Säurepreis");
  const acidPack=valid(options.acidPack??1000,"Säuregebinde",true);
  const acidML=acid*L/10,acidCost=acidML/acidPack*acidPrice;
  return {L,acidP,acidML,acidCost,goal,totals,added,water,nh4,no3:totals.N-nh4,ratio:totals.Mg?totals.Ca/totals.Mg:null,cost,costWithAcid:cost+acidCost,rows,ranges,assessments,acidExceeds:goal!==null&&acidP+water.P>goal};
}
function selfTest(data){
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 const close=(a,b)=>Math.abs(a-b)<1e-8;
 let n=0;const test=(ok,msg)=>{assert(ok,msg);n++};
 for(const p of data.phases){
  const a=calculate(data,p),b=calculate(data,p,{L:100});
  test(close(a.totals.N,b.totals.N)&&close(a.cost*10,b.cost),"Volumenskalierung "+p.id);
  test(Object.entries(a.ranges).every(([k,[lo,hi]])=>a.totals[k]>=lo&&a.totals[k]<=hi),"Nomineller Zielbereich "+p.id);
  test(close(a.nh4+a.no3,a.totals.N),"N-Bilanz "+p.id);
  if(p.pGoal!==null)test(close(a.totals.P,p.pGoal),"P-Bilanz "+p.id);
 }
 const p=data.phases.find(p=>p.id==="veg");
 const high=calculate(data,p,{acid:2});
 test(high.acidExceeds&&high.rows.find(r=>r.id==="mkp").grams===0,"Säureüberschuss");
 const lo=calculate(data,p,{mnPct:2.57}),hi=calculate(data,p,{mnPct:2.74});
 test(hi.totals.Mn>lo.totals.Mn,"Mn-Deklaration");
 test(lo.assessments.find(x=>x.k==="Mo").unknown,"Unbekannter Wasserwert");
 test(calculate(data,p,{L:1,step:.01}).rows.every(r=>close(r.grams/.01,Math.round(r.grams/.01))),"Waagenrundung");
 test(calculate(data,p,{water:{N:10}}).totals.N>lo.totals.N,"Wasseränderung");
 test(calculate(data,p,{micro:"simple"}).rows.find(r=>r.id==="mn").grams===0,"Mikrovariante");
 test(calculate(data,p,{override:{ca:0}}).totals.Ca<lo.totals.Ca,"Manuelle Einwaage");
 test(calculate(data,p,{acidPrice:10,acidPack:100}).acidCost>0,"Säurekosten");
 let rejected=false;try{calculate(data,p,{L:0})}catch(e){rejected=true}test(rejected,"Ungültiges Volumen");
 return n;
}
if(typeof module!=="undefined"&&module.exports)module.exports={calculate,selfTest};
else globalThis.SalzCalc={calculate,selfTest};
