"use strict";
(function main(){
"use strict";
const $=id=>{const el=document.getElementById(id);if(!el)throw Error("Fehlendes Seitenelement: "+id);return el};
const fmt=(n,d=2)=>Number.isFinite(n)?n.toLocaleString("de-DE",{maximumFractionDigits:d}):"–";
const eur=n=>Number.isFinite(n)?n.toLocaleString("de-DE",{style:"currency",currency:"EUR",minimumFractionDigits:2,maximumFractionDigits:3}):"–";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const load=(key,fallback)=>{try{return JSON.parse(localStorage.getItem("salz-hfw:"+key))??fallback}catch{return fallback}};
const save=(key,value)=>{try{localStorage.setItem("salz-hfw:"+key,JSON.stringify(value))}catch{}};
const num=id=>$(id).value.trim()===""?NaN:Number($(id).value);
const row=arr=>"<tr>"+arr.map(x=>"<td>"+x+"</td>").join("")+"</tr>";
const kpi=(title,value,note="")=>`<div class="kpi"><span class="label">${esc(title)}</span><strong>${esc(value)}</strong><small>${esc(note)}</small></div>`;
const names={N:"Stickstoff",P:"Phosphor",K:"Kalium",Ca:"Calcium",Mg:"Magnesium",S:"Schwefel",B:"Bor",Cu:"Kupfer",Fe:"Eisen",Mn:"Mangan",Mo:"Molybdän",Zn:"Zink",Na:"Natrium",Cl:"Chlorid",Si:"Silizium",Ni:"Nickel"};
const labels={ok:"Im Bereich",low:"Unter Ziel",high:"Über Ziel",uncertain:"Grenzbereich",unknown:"Wasser unbekannt",none:"Kein Ziel definiert"};
const classes={ok:"ok",low:"danger",high:"danger",uncertain:"warning",unknown:"warning",none:"muted"};
const keys=["N","P","K","Ca","Mg","S","B","Cu","Fe","Mn","Mo","Zn","Na","Cl","Si","Ni"];
let data,water,known,prices,log,last=null,previousL=10,overrides={},activeTab="rechner",acidProfiles={};
const acidDefault=p=>Number.isFinite(acidProfiles[p.id])&&acidProfiles[p.id]>=0?acidProfiles[p.id]:p.acid;
const acidSource=p=>Object.hasOwn(acidProfiles,p.id)?"Gespeicherter eigener Wert":p.acidSource||"Historischer Richtwert";
const phase=()=>data.phases.find(p=>p.id===$("phase").value)||data.phases[0];
function initial(){
 acidProfiles=load("acidProfiles",{});if(!acidProfiles||typeof acidProfiles!=="object"||Array.isArray(acidProfiles))acidProfiles={};
 water={...data.water,...load("water",{})};known=load("known",[]).filter(k=>keys.includes(k));prices=load("prices",{});log=load("measurements",[]);
 if(!Array.isArray(log))log=[];
 $("phase").innerHTML=data.phases.map(p=>`<option value="${esc(p.id)}">${esc(p.name)}</option>`).join("");
 $("m-phase").innerHTML=$("phase").innerHTML;
 $("phase").value=data.phases.some(p=>p.id===load("phase","veg"))?load("phase","veg"):"veg";
 $("mn").value=load("mn","2.57")==="2.74"?"2.74":"2.57";
 $("acid-pack").value=load("acidPack",1000);$("acid-price").value=load("acidPrice",0);
 $("version").textContent="v"+data.version;
 $("m-date").value=new Date().toLocaleDateString("sv-SE"); 
 renderWater();renderProducts();renderSources();renderOld();renderLog();
 resetPhase();bind();
 $("load-status").hidden=true;
}
function resetPhase(){
 const p=phase();const L=num("volume");previousL=Number.isFinite(L)&&L>0?L:10;
 $("acid").value=+(acidDefault(p)*previousL/10).toFixed(4);
 $("density").value=data.acid.density;$("strength").value=data.acid.massFraction*100;
 $("pgoal").value=p.pGoal??"";$("manual").checked=false;overrides={};save("phase",p.id);render();
}
function opts(L=num("volume"),acid=num("acid")){
 const knownAcid=Number.isFinite(acid);return {L,acid:knownAcid?acid*10/L:0,density:num("density"),strength:num("strength"),goal:!knownAcid||$("pgoal").value===""?null:num("pgoal"),mnPct:num("mn"),step:.01,water,knownWater:known,prices,override:$("manual").checked?overrides:{},acidPrice:num("acid-price"),acidPack:num("acid-pack")};
}
function render(){
 if(!data)return;
 try{
  const p=phase(),r=SalzCalc.calculate(data,p,opts());last=r;
  $("error").hidden=true;$("phase-note").textContent=p.note;
  const warns=[];const acidKnown=$("acid").value.trim()!=="";
  if(!acidKnown)warns.push("Säurefeld leer. Phosphorbilanz unvollständig; Phasenwerte zurücksetzen, um den Richtwert zu laden.");
  $("acid-source").textContent=acidSource(p)+" · "+fmt(acidDefault(p),3)+" ml / 10 L. Beim ersten Ansatz messen und bei unveränderter Mischung als Richtwert speichern.";
  if(r.acidExceeds&&r.ranges.P&&r.totals.P>r.ranges.P[1])warns.push("Säure-P überschreitet den P-Planungsbereich. MKP entfällt im automatischen Modus; tatsächlichen Säurebedarf prüfen.");
  const outside=r.assessments.filter(a=>["low","high","uncertain"].includes(a.status)&&(acidKnown||a.k!=="P"));
  if(outside.length)warns.push("Abweichung oder Unsicherheit gegenüber Planungsreferenz: "+outside.map(a=>a.k).join(", ")+". Mn und Zn: alte Referenzwerte, keine bestätigten Mangelschwellen.");

  if(r.rows.some(a=>a.planned>0&&a.grams===0))warns.push("Mindestens eine Einwaage fällt durch die Waagenrundung auf null. Größeren Ansatz wählen.");
  const tiny=r.rows.filter(a=>["micro","fe"].includes(a.id)&&a.planned>0&&a.grams<.1);
  if(tiny.length)warns.push("Kleine Mikronährstoff-Einwaagen: "+tiny.map(a=>data.salts.find(s=>s.id===a.id).name+" "+fmt(a.grams,2)+" g").join(", ")+". Ohne Stammlösung ist ein größerer Ansatz praktikabler; 0,1 g ist eine Komfortgrenze, keine garantierte Messgenauigkeit.");
  if($("manual").checked)warns.push("Manueller Modus: MKP wird nicht automatisch an die Säure angepasst.");

  $("warnings").innerHTML=warns.map(s=>`<div class="note">${esc(s)}</div>`).join("");
  const macros=r.assessments.filter(a=>["N","P","K","Ca","Mg","S"].includes(a.k)&&a.range);
  const hits=macros.filter(a=>a.status==="ok").length;
  $("kpis").innerHTML=[kpi("Ca:Mg",fmt(r.ratio,3)+":1","Massenverhältnis"),kpi("P aus Säure",acidKnown?fmt(r.acidP,2)+" mg/L":"offen",acidKnown?fmt(r.acidML,3)+" ml im Ansatz":"Säurewert eingeben"),kpi("Nitrat-N / NH₄-N",fmt(r.no3,2)+" / "+fmt(r.nh4,2),"mg/L · deklarierte N-Formen"),kpi("Kosten / Ansatz",eur(r.costWithAcid),acidKnown?"Salze "+eur(r.cost):"Vorläufig, ohne MKP/Säure"),kpi("Kosten / 100 L",eur(r.costWithAcid*100/r.L),"Ohne Versand / Wasser"),kpi("EC / pH","Messen","Keine Modellprognose")].join("");
  if(!$("manual").checked||!$("doses").querySelector("input")){
   $("doses").innerHTML=r.rows.map(a=>{const s=data.salts.find(s=>s.id===a.id);return row([esc(s.name),$("manual").checked?`<input type="number" aria-label="${esc(s.name)} in g pro 10 L" data-dose="${esc(a.id)}" min="0" step=".01" value="${a.g10.toFixed(3)}">`:(a.id==="mkp"&&!acidKnown?"offen":fmt(a.g10,2)),`<strong>${a.id==="mkp"&&!acidKnown?"offen":fmt(a.grams,2)}</strong>`,eur(a.cost)])}).join("");
  }else{
   r.rows.forEach((a,i)=>{const cells=$("doses").rows[i].cells;cells[2].innerHTML="<strong>"+fmt(a.grams,2)+"</strong>";cells[3].textContent=eur(a.cost)});
  }
  $("nutrients").innerHTML=keys.map(k=>{
   const a=r.assessments.find(a=>a.k===k);if(!a)return row([esc(k+" · "+names[k]),"unbekannt","–","–","–","Nicht bilanziert","–"]);
   const digits=["B","Cu","Fe","Mn","Mo","Zn"].includes(k)?4:2;
   const val=k==="P"&&!acidKnown?"offen":a.unknown? "≥ "+fmt(a.v,digits):a.high>a.v?fmt(a.v,digits)+"–<"+fmt(a.high,digits):fmt(a.v,digits);
   const target=a.range?a.range.map(x=>fmt(x,4)).join("–"):"–";
   const bar=a.range?`<div class="bar" title="Skala bis ${a.range[1]} mg/L"><i class="${a.status}" style="width:${Math.min(100,a.v/a.range[1]*100)}%"></i></div>`:"–";
   return row([esc(k+" · "+names[k]),esc(waterLabel(k,r.water[k])),fmt(r.added[k]??0,digits),`<strong>${esc(val)}</strong>`,target,k==="P"&&!acidKnown?"Säurebilanz offen":`<span class="${classes[a.status]}">${labels[a.status]}</span>`,k==="P"&&!acidKnown?"–":bar]);
  }).join("");
  $("macro-summary").innerHTML="<table><thead><tr><th>Makronährstoff</th><th>mg/L</th><th>Planungsbereich</th></tr></thead><tbody>"+["N","P","K","Ca","Mg","S"].map(k=>row([esc(names[k]),k==="P"&&!acidKnown?"offen":fmt(r.totals[k],1),r.ranges[k]?r.ranges[k].map(x=>fmt(x)).join("–"):"–"])).join("")+"</tbody></table>";
  renderPhaseTable();renderShop();save("mn",$("mn").value);
  $("m-phase").value=p.id;$("m-volume").value=r.L;$("m-acid").value=acidKnown?+r.acidML.toFixed(4):"";
 }catch(e){last=null;$("error").hidden=false;$("error").textContent=e.message;$("kpis").innerHTML="";$("nutrients").innerHTML="";$("warnings").innerHTML="";$("macro-summary").innerHTML="";if(!$("manual").checked)$("doses").innerHTML="";}
}
function waterLabel(k,v){
 if(known.includes(k))return fmt(v,4);
 if(data.waterMeta.unknown.includes(k))return v>0?fmt(v,4)+" (Annahme)":"unbekannt";
 if(data.waterMeta.upper[k]!==undefined)return "<"+fmt(data.waterMeta.upper[k],4);
 return fmt(v,4);
}
function renderPhaseTable(){
 const knownAcid=true;let results=data.phases.map(p=>({p,r:SalzCalc.calculate(data,p,{...opts(10,acidDefault(p)),goal:p.pGoal,override:{},step:.01})}));
 $("phase-table").innerHTML=results.map(({p,r})=>row([`<button data-select-phase="${esc(p.id)}">${esc(p.name)}</button>`,...["N","P","K","Ca","Mg","S"].map(k=>k==="P"&&!knownAcid?"offen":fmt(r.totals[k],2)),fmt(r.ratio,3),esc(p.ec),esc(p.ph),eur(r.costWithAcid)])).join("");
 $("phase-doses").innerHTML="<thead><tr>"+["Salz",...results.map(x=>x.p.name)].map(x=>"<th>"+esc(x)+"</th>").join("")+"</tr></thead><tbody>"+data.salts.map((s,i)=>row([esc(s.name),...results.map(({r})=>s.id==="mkp"&&!knownAcid?"offen":fmt(r.rows[i].grams,2))])).join("")+"</tbody>";
}
function renderWater(){
 const m=data.waterMeta;$("water-meta").textContent=`Probenahme ${m.sample} · Bericht ${m.report} · EC ${fmt(m.EC)} mS/cm · pH ${fmt(m.pH)} · HCO₃ ${fmt(m.HCO3)} mg/L · Säurekapazität ${fmt(m.alkalinity)} mmol/L · Härte ${fmt(m.hardness)} °dH. ${m.note}`;
 $("water-inputs").innerHTML=keys.map(k=>{const uncertain=m.unknown.includes(k)||m.upper[k]!==undefined;const orig=m.unknown.includes(k)?"unbekannt":m.upper[k]!==undefined?"<"+fmt(m.upper[k],4):fmt(data.water[k],4);return row([esc(k+" · "+names[k]),esc(orig),`<input type="number" aria-label="${esc(k)} mg/L" min="0" step="any" data-water="${k}" value="${water[k]??0}">`,uncertain?`<input type="checkbox" aria-label="${k} gemessen" data-known="${k}" ${known.includes(k)?"checked":""}>`:"–"])}).join("");
}
function renderProducts(){
 $("products").innerHTML=data.salts.map(s=>{const p=prices[s.id]??s;return row([`<strong>${esc(s.name)}</strong><br><small>${esc(s.label)}</small><br><a href="${esc(s.link)}" target="_blank" rel="noopener">Angebot</a> · <a href="${esc(s.source)}" target="_blank" rel="noopener">Deklaration</a>${s.estimate?'<br><small>Gebinde/Preis geschätzt</small>':""}${s.note?`<br><small>${esc(s.note)}</small>`:""}`,esc(Object.entries(s.pct).map(([k,v])=>k+" "+fmt(v,4)).join(" · ")),`<input type="number" min=".01" step="any" aria-label="${esc(s.name)} Gebinde" data-pack="${s.id}" value="${p.pack}">`,`<input type="number" min="0" step=".01" aria-label="${esc(s.name)} Preis" data-price="${s.id}" value="${p.price}">`,`<span id="kg-${s.id}">${eur(p.price*1000/p.pack)}</span>`])}).join("");
}
function renderShop(){
 const selected=data.salts.filter(s=>last?.rows.find(r=>r.id===s.id)?.grams>0);
 const total=selected.reduce((sum,s)=>sum+(prices[s.id]?.price??s.price),0);
 const all=data.salts.reduce((sum,s)=>sum+(prices[s.id]?.price??s.price),0);
 $("shop-total").innerHTML=kpi("Gebinde für aktuellen Ansatz",eur(total),"Je ein Gebinde je verwendetes Salz")+kpi("Alle Salzgebinde",eur(all),"Ohne Versand, ohne Säure");
 data.salts.forEach(s=>{let p=prices[s.id]??s;const x=document.getElementById("kg-"+s.id);if(x)x.textContent=eur(p.price*1000/p.pack)});
}
function renderSources(){
 $("design-notes").innerHTML=(data.designNotes||[]).map(n=>"<li>"+esc(n)+"</li>").join("");
 $("sources").innerHTML=data.literature.map(([title,url,note])=>`<li><a href="${esc(url)}" target="_blank" rel="noopener">${esc(title)}</a><br><small>${esc(note)}</small></li>`).join("");
 try{$("tests").textContent=SalzCalc.selfTest(data)+" mathematische Selbsttests bestanden. Keine chemische oder biologische Validierung."}catch(e){$("tests").textContent="Selbsttest fehlgeschlagen: "+e.message;$("tests").className="danger"}
}
function renderOld(){$("old-measurements").innerHTML=data.oldMeasurements.map(m=>row([esc(m.phase),fmt(m.volume),fmt(m.EC,3),fmt(m.acid,3),fmt(m.pH,2),esc(m.note)])).join("")}
function renderLog(){$("measurements").innerHTML=log.length?log.map((m,i)=>row([esc(m.date+" · "+(data.phases.find(p=>p.id===m.phase)?.name??m.phase)),fmt(m.L),fmt(m.EC,3),fmt(m.pH,2),fmt(m.acid,3),esc(m.note),`<button data-delete="${i}" aria-label="Messung löschen">Löschen</button>`])).join(""):'<tr><td colspan="7">Noch keine Messungen gespeichert.</td></tr>'}
function showTab(tab){
 activeTab=tab;document.querySelectorAll("main > section").forEach(s=>s.hidden=s.id!==tab);
 document.querySelectorAll("#tabs button").forEach(b=>b.setAttribute("aria-selected",String(b.dataset.tab===tab)));
}
function download(name,content,type){const u=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
function summary(){if(!last||$("acid").value.trim()==="")throw Error("Säuremenge noch offen");return ["Salz-HFW · "+phase().name+" · "+fmt(last.L)+" L (rechnerisch, nicht validiert)",...last.rows.filter(r=>r.grams>0).map(r=>data.salts.find(s=>s.id===r.id).name+": "+fmt(r.grams,2)+" g"),"Säure-Bilanzwert: "+fmt(last.acidML,3)+" ml (keine Dosierempfehlung)","P aus Säure: "+fmt(last.acidP,3)+" mg/L",...keys.filter(k=>last.totals[k]!==undefined).map(k=>k+": "+fmt(last.totals[k],4)+" mg/L"),"Ca:Mg "+fmt(last.ratio,3)+":1","Kosten: "+eur(last.costWithAcid),"Unbekannte Wasserbestandteile und Messbedarf beachten."].join("\n")}
function bind(){
 $("tabs").addEventListener("click",e=>{const b=e.target.closest("[data-tab]");if(b)showTab(b.dataset.tab)});
 $("phase-table").addEventListener("click",e=>{const b=e.target.closest("[data-select-phase]");if(b){$("phase").value=b.dataset.selectPhase;resetPhase();showTab("rechner")}});
 $("phase").addEventListener("change",resetPhase);$("reset-phase").addEventListener("click",resetPhase);
 $("save-acid").addEventListener("click",()=>{const l=num("volume"),a=num("acid");if(!Number.isFinite(a)||a<0||!Number.isFinite(l)||l<=0){$("feedback").textContent="Ungültiger Säurewert.";return}acidProfiles[phase().id]=a*10/l;save("acidProfiles",acidProfiles);render();$("feedback").textContent="Säurewert für diese Phase gespeichert."});
 $("reset-acid").addEventListener("click",()=>{delete acidProfiles[phase().id];save("acidProfiles",acidProfiles);resetPhase();$("feedback").textContent="Historischer Richtwert wiederhergestellt."});
 function volumeChanged(){const l=num("volume");if(l>0&&Number.isFinite(l)&&previousL>0){const a=num("acid");if(Number.isFinite(a))$("acid").value=+(a*l/previousL).toFixed(5);previousL=l}render()}
 $("volume").addEventListener("input",volumeChanged);$("vol-buttons").addEventListener("click",e=>{const b=e.target.closest("[data-l]");if(b){$("volume").value=b.dataset.l;volumeChanged()}});
 ["acid","density","strength","pgoal","mn"].forEach(id=>$(id).addEventListener("change",render));
 $("manual").addEventListener("change",()=>{overrides=$("manual").checked&&last?Object.fromEntries(last.rows.map(r=>[r.id,r.g10])):{};$("doses").innerHTML="";render()});
 $("doses").addEventListener("input",e=>{if(e.target.dataset.dose){const val=e.target.value===""?NaN:Number(e.target.value);overrides[e.target.dataset.dose]=val;render()}});
 $("water-inputs").addEventListener("change",e=>{const k=e.target.dataset.water,ck=e.target.dataset.known;if(k){const v=Number(e.target.value);if(!Number.isFinite(v)||v<0||e.target.value===""){renderWater();return}water[k]=v;save("water",water)}if(ck){known=e.target.checked?[...new Set([...known,ck])]:known.filter(x=>x!==ck);save("known",known)}render()});
 $("reset-water").addEventListener("click",()=>{water={...data.water};known=[];save("water",water);save("known",known);renderWater();render()});
 $("products").addEventListener("change",e=>{const id=e.target.dataset.pack??e.target.dataset.price;if(!id)return;const s=data.salts.find(s=>s.id===id);const field=e.target.dataset.pack?"pack":"price";const v=Number(e.target.value);if(e.target.value===""||!Number.isFinite(v)||(field==="pack"?v<=0:v<0)){renderProducts();return}prices[id]={...(prices[id]??{pack:s.pack,price:s.price}),[field]:v};save("prices",prices);render()});
 $("reset-prices").addEventListener("click",()=>{prices={};$("acid-pack").value=1000;$("acid-price").value=0;save("prices",prices);save("acidPack",1000);save("acidPrice",0);renderProducts();render()});
 ["acid-pack","acid-price"].forEach(id=>$(id).addEventListener("change",()=>{save(id==="acid-pack"?"acidPack":"acidPrice",num(id));render()}));
 $("copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(summary());$("feedback").textContent="Kopiert."}catch(e){$("feedback").textContent=e.message==="Säuremenge noch offen"?e.message:"Kopieren nicht möglich. JSON-Export verwenden."}});
 $("export").addEventListener("click",()=>{if(!last||$("acid").value.trim()===""){$("feedback").textContent="Säuremenge noch offen.";return}download("salz-hfw-"+phase().id+".json",JSON.stringify({status:data.status,phase:phase().id,settings:opts(),result:last},null,2),"application/json")});
 $("print").addEventListener("click",()=>{if($("acid").value.trim()===""){$("feedback").textContent="Säuremenge noch offen.";return}window.print()});
 $("measurement-form").addEventListener("submit",e=>{e.preventDefault();const m={date:$("m-date").value,phase:$("m-phase").value,L:num("m-volume"),EC:num("m-ec"),pH:num("m-ph"),acid:num("m-acid"),note:$("m-note").value};if(!m.date||![m.L,m.EC,m.pH,m.acid].every(Number.isFinite)||m.L<=0||m.EC<0||m.pH<0||m.pH>14||m.acid<0)return;log.push(m);save("measurements",log);renderLog();$("m-note").value=""});
 $("measurements").addEventListener("click",e=>{const b=e.target.closest("[data-delete]");if(b){log.splice(Number(b.dataset.delete),1);save("measurements",log);renderLog()}});
 $("export-log").addEventListener("click",()=>{const csv=s=>'"'+String(s??"").replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"';download("salz-hfw-messungen.csv","\uFEFF"+["Datum;Phase;L;EC;pH;Säure ml;Notiz",...log.map(m=>[m.date,m.phase,m.L,m.EC,m.pH,m.acid,m.note].map(csv).join(";"))].join("\r\n"),"text/csv;charset=utf-8")});
}
function start(){try{const embedded=document.getElementById("embedded-data");if(embedded){data=JSON.parse(embedded.textContent);initial();return}fetch("nutrient_schedule.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("HTTP "+r.status);return r.json()}).then(d=>{data=d;initial()}).catch(fail)}catch(e){fail(e)}}
function fail(e){const status=document.getElementById("load-status");if(status){status.hidden=false;status.textContent="Rechner konnte nicht gestartet werden: "+e.message+". Bitte Seite neu laden."}console.error(e)}
start();
})();
