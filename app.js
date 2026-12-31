const $=id=>document.getElementById(id);
const KEY='cycle-tracker-v1';
let data=JSON.parse(localStorage.getItem(KEY)||'null')||{lastStart:null,cycle:28,period:5,logs:[]};
const save=()=>localStorage.setItem(KEY,JSON.stringify(data));
const dateOnly=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate());
const addDays=(d,n)=>{let x=new Date(d);x.setDate(x.getDate()+n);return x};
function openModal(title,html){$('modalTitle').textContent=title;$('modalBody').innerHTML=html;$('modal').showModal()}
function render(){
 $('cycleInput').value=data.cycle;$('periodInput').value=data.period;$('cycleLength').textContent=data.cycle+' days';$('periodLength').textContent=data.period+' days';
 const now=dateOnly(new Date());let start=data.lastStart?dateOnly(new Date(data.lastStart)):null;
 if(start){let next=addDays(start,data.cycle);$('statusTitle').textContent='Your next period is estimated';$('statusText').textContent=next.toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'})+'. This is an estimate, not a guarantee.'}
 else{$('statusTitle').textContent='Start with your last period';$('statusText').textContent='Add the first day of your last period to see an estimated cycle calendar.'}
 const y=now.getFullYear(),m=now.getMonth(),first=new Date(y,m,1),days=new Date(y,m+1,0).getDate();$('monthLabel').textContent=first.toLocaleDateString(undefined,{month:'long',year:'numeric'});
 const offset=(first.getDay()+6)%7;let html='';for(let i=0;i<offset;i++)html+='<div class="day empty"></div>';
 for(let n=1;n<=days;n++){let d=dateOnly(new Date(y,m,n)),cls='day';if(d.getTime()===now.getTime())cls+=' today';if(start){let diff=Math.floor((d-start)/86400000);let pos=((diff%data.cycle)+data.cycle)%data.cycle;if(pos<data.period)cls+=' period';else if(pos>=data.cycle-17&&pos<=data.cycle-12)cls+=' fertile'}html+=`<div class="${cls}">${n}</div>`}
 $('calendar').innerHTML=html;
}
$('addPeriodBtn').onclick=()=>openModal('Add period start',`<p>Choose the first day of your most recent period.</p><input id="periodDate" type="date" style="width:100%"> <button class="primary full" id="confirmPeriod">Save period start</button>`);
$('modal').addEventListener('click',e=>{if(e.target.id==='confirmPeriod'){let v=$('periodDate').value;if(v){data.lastStart=v;save();$('modal').close();render()}}});
$('logSymptomsBtn').onclick=()=>openModal('Log symptoms',`<p>Choose symptoms to save privately on this device.</p><div id="symptoms">${['Cramps','Bloating','Headache','Fatigue','Tender breasts','Mood changes','Acne','Spotting'].map(s=>`<label><span>${s}</span><input type="checkbox" value="${s}"></label>`).join('')}</div><button class="primary full" id="saveSymptoms">Save symptoms</button>`);
$('modal').addEventListener('click',e=>{if(e.target.id==='saveSymptoms'){let picked=[...document.querySelectorAll('#symptoms input:checked')].map(x=>x.value);data.logs.push({date:new Date().toISOString(),symptoms:picked});save();$('modal').close();openModal('Saved',`<p>${picked.length?picked.join(', '):'No symptoms selected.'} saved on this device.</p>`)}});
$('saveSettings').onclick=()=>{data.cycle=Math.max(15,Math.min(45,Number($('cycleInput').value)||28));data.period=Math.max(1,Math.min(10,Number($('periodInput').value)||5));save();render()};
$('privacyBtn').onclick=()=>openModal('Privacy in this starter',`<p>Your entries are stored in this browser on this device. They are not uploaded or shared. Do not use this prototype for urgent medical decisions.</p>`);
$('partnerBtn').onclick=()=>openModal('Partner connection — next build',`<p>Next we will add secure accounts, invitation codes, consent-based sharing and a revoke-sharing control. This prototype does not yet connect two phones.</p>`);
$('historyNav').onclick=()=>openModal('Cycle history',`<p>${data.lastStart?'Last period start: '+new Date(data.lastStart).toLocaleDateString():'No period start saved yet.'}</p><p>Symptom entries saved: ${data.logs.length}</p>`);
$('learnNav').onclick=()=>openModal('Health information',`<p>Cycle predictions are estimates. Ovulation can vary, and this app should not be used as contraception or to confirm pregnancy.</p>`);
$('profileNav').onclick=()=>openModal('Profile',`<p>Average cycle: ${data.cycle} days. Period duration: ${data.period} days.</p>`);
render();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
