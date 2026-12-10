"use strict";
function calculate(data,phase,options={}){
 const valid=(n,name,positive=false)=>{if(typeof n!=="number"||!Number.isFinite(n)||(positive?n<=0:n<0))throw Error("Ungültiger Wert: "+name);return n};
 const L=valid(options.L??10,"Volumen",true),acid=valid(options.acid??phase.acid,"Säure je 10 L"),density=valid(options.density??data.acid.density,"Dichte",true),strength=valid(options.strength??data.acid.massFraction*100,"Säurekonzentration");
 if(strength>100)throw Error("Säurekonzentration maximal 100 %");
 const water={...data.water,...options.water};Object.entries(water).forEach(([k,v])=>valid(v,"Wasser "+k));
 const acidP=acid*density*strength/100*data.acid.molarRatio*100,goal=options.goal===undefined?phase.pGoal:options.goal;if(goal!==null)valid(goal,"P-Ziel");
 const g={ca:phase.ca,mag:phase.mag,eps:phase.eps,sop:phase.sop,mkp:goal===null?0:Math.max(0,(goal-water.P-acidP)/data.salts.find(s=>s.id==="mkp").pct.P),micro:phase.microG,fe:phase.feG,...options.override};
 const totals={...water,P:water.P+acidP},added={P:acidP},rows=[];let nh4=0,cost=0;
 const step=options.step??.01;if(step!==0)valid(step,"Waagenauflösung",true);
 for(const s of data.salts){
  const planned=valid(g[s.id]??0,s.name)*L/10,grams=step?+(Math.round(planned/step)*step).toFixed(8):planned;
  const pct={...s.pct};if(s.id==="micro")pct.Mn=valid(options.mnPct??s.pct.Mn,"Mn-Deklaration");
  for(const [k,v] of Object.entries(pct)){const a=grams*v*10/L;totals[k]=(totals[k]??0)+a;added[k]=(added[k]??0)+a}
  nh4+=(s.nh4||0)*grams*10/L;
  const price=valid(options.prices?.[s.id]?.price??s.price,"Preis "+s.name),pack=valid(options.prices?.[s.id]?.pack??s.pack,"Gebinde "+s.name,true),c=grams/pack*price;cost+=c;rows.push({id:s.id,grams,planned,g10:grams*10/L,idealG10:g[s.id],cost:c,pct,pack,price});
 }
 const ranges=phase.range?{...data.ranges[phase.range],...data.ranges.micro}:{};
 const assessments=Object.entries(totals).map(([k,v])=>{
  const range=ranges[k],upper=data.waterMeta.upper[k]??0,unknown=data.waterMeta.unknown.includes(k)&&!(options.knownWater||[]).includes(k),high=v+((options.knownWater||[]).includes(k)?0:upper);
  let status=!range?"none":v<range[0]?"low":v>range[1]?"high":high>range[1]?"uncertain":unknown?"unknown":"ok";
  if(range&&status==="low"&&(high>=range[0]||unknown))status="uncertain";
  return{k,v,high,unknown,range,status};
 });
 const acidPrice=valid(options.acidPrice??0,"Säurepreis"),acidPack=valid(options.acidPack??1000,"Säuregebinde",true),acidML=acid*L/10,acidCost=acidML/acidPack*acidPrice;
 return{L,acidP,acidML,acidCost,goal,totals,added,water,nh4,no3:totals.N-nh4,ratio:totals.Mg?totals.Ca/totals.Mg:null,cost,costWithAcid:cost+acidCost,rows,ranges,assessments,acidExceeds:goal!==null&&acidP+water.P>goal};
}
function selfTest(data){
 let n=0;const test=(ok,msg)=>{if(!ok)throw Error(msg);n++};const close=(a,b)=>Math.abs(a-b)<1e-8;
 for(const p of data.phases){
  const a=calculate(data,p),b=calculate(data,p,{L:100,step:0}),c=calculate(data,p,{step:0});
  test(close(c.totals.N,b.totals.N)&&close(c.cost*10,b.cost),"Volumenskalierung "+p.id);
  test(a.rows.every(r=>close(r.grams*100,Math.round(r.grams*100))),"0,01-g-Schritte "+p.id);
  test(close(a.nh4+a.no3,a.totals.N),"N-Bilanz "+p.id);
  test(Object.entries(a.ranges).filter(([k])=>["N","P","K","Ca","Mg","S"].includes(k)).every(([k,[lo,hi]])=>a.totals[k]>=lo&&a.totals[k]<=hi),"Makro-Planungsbereiche "+p.id);
  if(p.pGoal!==null)test(Math.abs(a.totals.P-Math.max(p.pGoal,a.acidP+a.water.P))<=.114,"Gerundete P-Bilanz "+p.id);
 }
 const p=data.phases.find(p=>p.id==="veg"),a=calculate(data,p),h=calculate(data,p,{acid:2});
 test(h.acidExceeds&&h.rows.find(r=>r.id==="mkp").grams===0,"Säureüberschuss");
 test(calculate(data,p,{mnPct:2.74}).totals.Mn>a.totals.Mn,"Mn-Deklaration");
 test(a.assessments.find(x=>x.k==="Mo").unknown,"Unbekannter Wasserwert");
 test(a.totals.Mn<data.ranges.micro.Mn[0]&&a.totals.Zn<data.ranges.micro.Zn[0],"Alte Referenzabweichungen sichtbar");
 test(calculate(data,p,{L:1,step:.01}).rows.every(r=>close(r.grams*100,Math.round(r.grams*100))),"Waagenrundung");
 test(calculate(data,p,{water:{N:10}}).totals.N>a.totals.N,"Wasseränderung");
 test(calculate(data,p,{override:{ca:0}}).totals.Ca<a.totals.Ca,"Manuelle Einwaage");
 test(calculate(data,p,{acid:1,acidPrice:10,acidPack:100}).acidCost>0,"Säurekosten");
 let rejected=false;try{calculate(data,p,{L:0})}catch{rejected=true}test(rejected,"Ungültiges Volumen");
 return n;
}
if(typeof module!=="undefined"&&module.exports)module.exports={calculate,selfTest};else globalThis.SalzCalc={calculate,selfTest};
