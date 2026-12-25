{
"use strict";
// ================= utilidades =================
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const pd=s=>{const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d||1)};
const NOW=new Date(),TODAY=ymd(NOW),THISM=TODAY.slice(0,7);
const dim=(y,m)=>new Date(y,m,0).getDate(); // m 1-12
const addDays=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ymd(d)};
const addMonths=(s,n,day)=>{const [y,m,d]=s.split("-").map(Number);const t=new Date(y,m-1+n,1);const dd=Math.min(day||d,dim(t.getFullYear(),t.getMonth()+1));return `${t.getFullYear()}-${pad(t.getMonth()+1)}-${pad(dd)}`};
const shiftM=(k,n)=>addMonths(k+"-01",n).slice(0,7);
const monEnd=k=>{const [y,m]=k.split("-").map(Number);return `${k}-${pad(dim(y,m))}`};
const MESES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const mName=k=>`${MESES[+k.slice(5,7)-1]} ${k.slice(0,4)}`;
const mShort=k=>MESES[+k.slice(5,7)-1].slice(0,3);
const dShort=s=>`${+s.slice(8)} ${mShort(s)}`;
const DOW=["dom","lun","mar","mié","jue","vie","sáb"];
const daysBetween=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
const gid=()=>(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2)).replace(/-/g,"").slice(0,20);
const slug=s=>String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"");
// dinero: siempre centavos enteros
const toC=v=>{if(v===""||v==null)return null;const n=Number(String(v).replace(/[^\d.\-]/g,""));return isFinite(n)?Math.round(n*100):null};
const CURS=["MXN","USD","EUR"];
const NF={};const nf=(c,dec)=>NF[c+dec]||(NF[c+dec]=new Intl.NumberFormat("es-MX",{style:"currency",currency:c,currencyDisplay:c==="MXN"?"symbol":"code",minimumFractionDigits:dec?2:0,maximumFractionDigits:dec?2:0}));
const fm=(c,cur="MXN")=>nf(cur,1).format((c||0)/100);
const f0=(c,cur="MXN")=>nf(cur,0).format(Math.round((c||0)/100));
const pct=(a,b)=>b?Math.round(a/b*100):0;
const kfmt=c=>{const v=Math.abs(c/100);const s=v>=1e6?(v/1e6).toFixed(1)+"M":v>=1e3?(v/1e3).toFixed(v>=1e4?0:1)+"k":Math.round(v)+"";return (c<0?"−$":"$")+s};

// ================= catálogos =================
const KINDS={debito:"Débito",ahorro:"Ahorro",efectivo:"Efectivo",inversion:"Inversión",credito:"Crédito"};
const LIQ=["debito","ahorro","efectivo"];
const DEFCATS=[
 ["sue","Sueldo","i"],["bec","Becas","i"],["fre","Freelance","i"],["ren","Rendimientos","i"],["oti","Otros ingresos","i"],
 ["ali","Alimentación","g"],["ali_sup","Súper","g","ali"],["ali_res","Restaurantes","g","ali"],["ali_caf","Cafés y antojos","g","ali"],
 ["tra","Transporte","g"],["tra_gas","Gasolina","g","tra"],["tra_app","Apps de transporte","g","tra"],
 ["edu","Educación","g",null,1],["ent","Entretenimiento","g"],["ent_sus","Suscripciones","g","ent",1],["sal","Salud","g"],
 ["com","Compras","g"],["com_rop","Ropa","g","com"],["ser","Servicios","g",null,1],["ser_ren","Renta","g","ser",1],["ser_luz","Luz, agua e internet","g","ser",1],["aho","Ahorros","g"],["otg","Otros gastos","g"]
].map(([id,name,type,parent,fixed])=>({id,name,type,parent:parent||null,fixed:!!fixed,arch:false}));
const LEGACY={"súper":"ali_sup","comida":"ali_res","transporte":"tra","vivienda":"ser_ren","servicios":"ser","suscripciones":"ent_sus","salud":"sal","educación":"edu","entretenimiento":"ent","ropa":"com_rop","otros":"otg","salario":"sue","beca":"bec","trabajos extra":"fre","regalos":"oti","reembolsos":"oti","otros ingresos":"oti"};
const PAL=["#002244","#69092d","#e58a4f","#3f6f9f","#a83a5c","#7b8fa6","#1f4e79","#c46a7c","#d99a5e","#8e3b5f","#5f86ad","#b07a63"];
const PALD=["#a9c6e6","#f29ab0","#ffab6e","#7fa8d4","#e57d9a","#b5c4d3","#6f9cc9","#f0a7b6","#ffc796","#d58bb0","#9cc3ea","#e2b39a"];
const dark=()=>{const t=document.documentElement.dataset.theme;return t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches};
const css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();

// ================= iconos =================
const IP={home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',wallet:'<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M16 13h.01M3 10h18M7 6V4h10v2"/>',pie:'<path d="M21 12A9 9 0 1 1 12 3v9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
 food:'<path d="M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 3c-2 0-3 2-3 6v4h3v8"/>',car:'<path d="M5 17h14M5 17v2M19 17v2M3 13l2-6h14l2 6v4H3z"/><circle cx="7.5" cy="14" r=".8"/><circle cx="16.5" cy="14" r=".8"/>',book:'<path d="M4 19V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM20 19v2H6"/>',ticket:'<path d="M3 8a2 2 0 0 0 0 4v0a2 2 0 0 0 0 4v2h18v-2a2 2 0 0 1 0-4 2 2 0 0 1 0-4V6H3z"/><path d="M13 6v12" stroke-dasharray="2 2"/>',heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',bag:'<path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2"/>',bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5V16h8v-2.5A6 6 0 0 0 12 3z"/>',dots:'<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
 brief:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 12h18"/>',cap:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',laptop:'<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>',trend:'<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',coin:'<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5c0-1 1-1.5 2.5-1.5s2.5.7 2.5 1.7c0 2.3-5 1.3-5 3.8 0 1 1 1.7 2.5 1.7s2.5-.5 2.5-1.5"/>',tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1"/>',swap:'<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',card:'<rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="M2 10h20M6 15h4"/>',bank:'<path d="M3 10l9-6 9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 21h18"/>',cash:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9v.01M18 15v.01"/>',piggy:'<path d="M5 11a7 6 0 0 1 12-3l3-1-1 4a6 6 0 0 1 0 4l-2 1v3h-3v-2h-4v2H7v-3a6 6 0 0 1-2-5zM15 10v.01"/>',plus:'<path d="M12 5v14M5 12h14"/>',hand:'<path d="M7 11V6.5a1.5 1.5 0 0 1 3 0V11M10 10V5a1.5 1.5 0 0 1 3 0v5M13 10V6a1.5 1.5 0 0 1 3 0v6M16 9.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-2.7L3.5 15a1.5 1.5 0 0 1 2.5-1.6L7 15"/>',cart:'<path d="M3 4h2l2.4 11h11l2-8H6.2"/><circle cx="9.5" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/>',coffee:'<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3"/>',fuel:'<path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M3 21h13M7 8h5M15 10h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V9l-3-3"/>',play:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z"/>',bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',check:'<path d="M5 12l5 5L20 7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',sparkle:'<path d="M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/>'};
const ic=(n,c="ic")=>`<svg class="${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IP[n]||IP.tag}</svg>`;
const CATICON={ali_sup:"cart",ali_caf:"coffee",tra_gas:"fuel",ent_sus:"play",ser_ren:"home",aho:"piggy",ali:"food",tra:"car",edu:"book",ent:"ticket",sal:"heart",com:"bag",ser:"bulb",otg:"dots",sue:"brief",bec:"cap",fre:"laptop",ren:"trend",oti:"coin"};
const KINDICON={debito:"bank",ahorro:"piggy",efectivo:"cash",inversion:"trend",credito:"card"};

// ================= estado =================
const DEFSET={accounts:["Openbank","Débito","Banamex","Efectivo"],rates:{USD:18,EUR:21},th:[70,90,100]};
let R={tx:[],acc:[],bud:[],goals:[],rec:[],msi:[],loans:[],set:null,gone:{}}; // crudo tal como está guardado
let loaded=false,mode="",db=null,uid=null,dl=null,lastDel=null;
let per={mode:"m",k:THISM,h:+TODAY.slice(8)<=15?1:2}; let filt={q:"",type:"",acc:"",cat:"",k:THISM}; let calN=30;
const LK="misfinanzas.v3";
const set=()=>{const s=R.set||{};return{accounts:Array.isArray(s.accounts)?s.accounts:DEFSET.accounts,rates:{...DEFSET.rates,...(s.rates||{})},th:Array.isArray(s.th)&&s.th.length===3?s.th.map(Number):DEFSET.th,categories:Array.isArray(s.categories)?s.categories:null}};
const cats=()=>{const c=set().categories;if(!c)return DEFCATS;const ids=new Set(c.map(x=>x.id));const miss=DEFCATS.filter(d=>d.id==="aho"&&!ids.has(d.id));return miss.length?[...c,...miss]:c};
const catMap=()=>{const m={};cats().forEach(c=>m[c.id]=c);return m};
const rateOf=c=>!c||c==="MXN"?1:(+set().rates[c]||1);
function legacyCat(name,type){if(!name)return type==="i"?"oti":"otg";const cs=cats();if(cs.some(c=>c.id===name))return name;const l=String(name).toLowerCase();const f=cs.find(c=>c.name.toLowerCase()===l);if(f)return f.id;if(LEGACY[l])return LEGACY[l];return type==="i"?"oti":"otg"}
const accId=n=>"n_"+slug(n);
function normTx(t){if(t.v===3)return t;const cur=CURS.includes(t.currency)?t.currency:"MXN",amount=Math.round((+t.amount||0)*100),rate=rateOf(cur);
  return{id:t.id,v:3,type:t.type==="i"?"i":"g",desc:t.note||"",amount,currency:cur,rate,base:Math.round(amount*rate),account:t.account?accId(t.account):accId("Efectivo"),to:null,toAmount:null,cat:legacyCat(t.cat,t.type),date:t.date,notes:"",tags:[],created:t.ts||0,updated:t.ts||0,legacy:true}}
function accounts(raw){const saved=raw.acc.map(a=>({...a}));const ids=new Set(saved.map(a=>a.id));const names=[...set().accounts,...raw.tx.filter(t=>t.v!==3&&t.account).map(t=>t.account)];
  const out=saved.slice();for(const n of names){const id=accId(n);if(ids.has(id))continue;ids.add(id);out.push({id,name:n,inst:/efectivo/i.test(n)?"":n,kind:/efectivo/i.test(n)?"efectivo":"debito",currency:"MXN",initial:0,created:TODAY,arch:false,virtual:true})}
  return out}
function budgets(raw){const o={};raw.bud.forEach(b=>{if(!b)return;const id=legacyCat(b.cat,"g");o[id]=b.amountC!=null?+b.amountC:Math.round((+b.amount||0)*100)});return o}
// datos de ejemplo (solo en pantalla, nunca se guardan)
function sample(){const tx=[],K=THISM,acc=[
  {id:"n_openbank",name:"Openbank",inst:"Openbank",kind:"debito",currency:"MXN",initial:1450000,created:shiftM(K,-12)+"-01"},
  {id:"n_banamex",name:"Banamex",inst:"Banamex",kind:"debito",currency:"MXN",initial:520000,created:shiftM(K,-12)+"-01"},
  {id:"n_efectivo",name:"Efectivo",inst:"",kind:"efectivo",currency:"MXN",initial:150000,created:shiftM(K,-12)+"-01"},
  {id:"x_aho",name:"Ahorro",inst:"Openbank",kind:"ahorro",currency:"MXN",initial:2000000,created:shiftM(K,-12)+"-01"},
  {id:"x_inv",name:"CETES",inst:"Cetesdirecto",kind:"inversion",currency:"MXN",initial:1500000,created:shiftM(K,-12)+"-01"},
  {id:"x_usd",name:"Cuenta en dólares",inst:"Banamex",kind:"ahorro",currency:"USD",initial:80000,created:shiftM(K,-12)+"-01"},
  {id:"x_tdc",name:"Tarjeta Oro",inst:"Banamex",kind:"credito",currency:"MXN",initial:-300000,created:shiftM(K,-12)+"-01",limit:4000000,cut:5,pay:25,minPay:120000}];
  let n=0;const T=(type,amount,cat,account,date,desc,extra)=>{if(date>TODAY)return;tx.push({id:"s"+(n++),v:3,type,desc,amount,currency:"MXN",rate:1,base:amount,account,to:null,toAmount:null,cat,date,notes:"",tags:[],created:0,...extra})};
  for(let b=5;b>=0;b--){const k=shiftM(K,-b),w=v=>Math.round(v*(0.85+((b*7+v)%9)/30));
    T("i",1600000,"sue","n_banamex",k+"-01","Nómina quincena",{rec:"x_sue"});T("i",1600000,"sue","n_banamex",k+"-16","Nómina quincena",{rec:"x_sue"});T("t",1000000,null,"n_banamex",k+"-01","Para gastos fijos",{to:"n_openbank",toAmount:1000000});T("t",w(180000),null,"n_banamex",k+"-03","Retiro cajero",{to:"n_efectivo",toAmount:w(180000)});
    T("g",650000,"ser_ren","n_openbank",k+"-02","Renta",{rec:"x_ren"});T("g",w(145000),"ali_sup","x_tdc",k+"-04","Walmart");T("g",w(62000),"tra_gas","x_tdc",k+"-06","Gasolina");
    T("g",w(89000),"ser_luz","n_openbank",k+"-08","CFE e internet");T("g",11900,"ent_sus","x_tdc",k+"-09","Spotify",{rec:"x_spo"});T("g",w(45000),"ali_res","n_efectivo",k+"-11","Tacos con amigas");
    T("g",w(128000),"ali_sup","x_tdc",k+"-13","Soriana");T("g",w(35000),"sal","n_efectivo",k+"-17","Farmacia");T("g",w(60000),"ent","x_tdc",k+"-20","Cine y cena");T("g",w(23000),"tra_app","x_tdc",k+"-22","Uber");T("g",w(98000),"ali_caf","n_efectivo",k+"-26","Cafés de la semana");
    if(b%2===0)T("i",w(250000),"fre","n_openbank",k+"-18","Diseño freelance");
    T("t",w(420000),null,"n_banamex",k+"-24","Pago Tarjeta Oro",{to:"x_tdc",toAmount:w(420000)});T("t",300000,null,"n_banamex",k+"-16","Ahorro del mes",{to:"x_aho",toAmount:300000})}
  const msi=[{id:"x_lap",desc:"Laptop",total:1800000,n:12,buy:shiftM(K,-3)+"-10",first:shiftM(K,-2)+"-25",card:"x_tdc",cat:"com",paid:2}];
  T("g",1800000,"com","x_tdc",msi[0].buy,"Laptop (12 MSI)",{msi:"x_lap",id:"m_x_lap"});
  T("l",150000,null,"n_openbank",shiftM(K,-1)+"-12","Abono de Sofía (mi hermana)",{id:"lp_s1",lsign:1,loan:"x_l1"});T("l",200000,null,"n_banamex",shiftM(K,-2)+"-03","Abono a Mamá",{lsign:-1,loan:"x_l2"});
  const goals=[{id:"x_via",name:"Viaje a Oaxaca",target:3000000,deadline:addMonths(TODAY,8),contribs:[{d:shiftM(K,-3)+"-16",a:300000},{d:shiftM(K,-2)+"-16",a:300000},{d:shiftM(K,-1)+"-16",a:300000}]},{id:"x_emer",name:"Fondo de emergencia",target:6000000,deadline:addMonths(TODAY,14),contribs:[{d:shiftM(K,-4)+"-01",a:1500000}]}];
  const rec=[{id:"x_sue",type:"i",desc:"Nómina quincena",amount:1600000,currency:"MXN",account:"n_banamex",cat:"sue",freq:"q",start:shiftM(K,-6)+"-01",skip:[]},{id:"x_ren",type:"g",desc:"Renta",amount:650000,currency:"MXN",account:"n_openbank",cat:"ser_ren",freq:"m",start:shiftM(K,-6)+"-02",skip:[]},{id:"x_spo",type:"g",desc:"Spotify",amount:11900,currency:"MXN",account:"x_tdc",cat:"ent_sus",freq:"m",start:shiftM(K,-6)+"-09",skip:[]},{id:"x_gym",type:"g",desc:"Gimnasio",amount:59900,currency:"MXN",account:"n_openbank",cat:"sal",freq:"m",start:addDays(TODAY,-40),skip:[]}];
  // marca de recurrentes confirmados con id determinista
  tx.forEach(t=>{if(t.rec)t.id=`r_${t.rec}_${t.date}`});
  const loans=[{id:"x_l1",dir:"out",who:"Sofía (mi hermana)",amount:500000,date:shiftM(K,-2)+"-12",due:addMonths(TODAY,2),notes:"Para su laptop",pays:[{d:shiftM(K,-1)+"-12",a:150000,tx:"lp_s1"}]},{id:"x_l2",dir:"in",who:"Mamá",amount:1200000,date:shiftM(K,-5)+"-03",due:addMonths(TODAY,6),notes:"Enganche del coche",pays:[{d:shiftM(K,-4)+"-03",a:200000},{d:shiftM(K,-2)+"-03",a:200000}]}];
  return{tx,acc,bud:{ali:400000,ali_sup:300000,tra:120000,ent:80000,ser:850000,com:150000,otg:50000},goals,rec,msi,loans}}
let demoOff=false;try{demoOff=localStorage.getItem("mf.nodemo")==="1"}catch(e){}
const realEmpty=()=>!R.tx.length&&!R.acc.length&&!R.goals.length&&!R.rec.length&&!R.msi.length&&!(R.loans||[]).length;
const demo=()=>loaded&&realEmpty()&&!demoOff;
let _D=null,_Dkey="";
function D(){const key=demo()?"demo":"real:"+[R.tx.length,R.acc.length,R.goals.length,R.rec.length,R.msi.length,R.bud.length,(R.loans||[]).length].join()+":"+_ver;if(_D&&_Dkey===key)return _D;
  if(demo()){const s=sample();_D={...s,acc:s.acc.map(a=>({arch:false,...a}))}}else _D={tx:R.tx.map(normTx),acc:accounts(R),bud:budgets(R),goals:R.goals.map(g=>({contribs:[],...g})),rec:R.rec.map(r=>({skip:[],...r})),msi:R.msi.slice(),loans:(R.loans||[]).map(l=>({pays:[],...l}))};
  _Dkey=key;return _D}
let _ver=0;const bump=()=>{_ver++;_D=null};

// ================= cálculos =================
const accById=()=>{const m={};D().acc.forEach(a=>m[a.id]=a);return m};
const accName=id=>(accById()[id]||{}).name||"—";
// cantidad del movimiento en la moneda de la cuenta
function inAcc(amount,fromCur,rate,acc){if(fromCur===acc.currency)return amount;const mxn=amount*(fromCur==="MXN"?1:rate);return Math.round(mxn/rateOf(acc.currency))}
function balance(acc,upto,hist){let b=hist&&upto&&acc.created&&upto<acc.created?0:(+acc.initial||0);for(const t of D().tx){if(upto&&t.date>upto)continue;
  if(t.account===acc.id){const v=inAcc(t.amount,t.currency,t.rate,acc);b+=t.type==="i"||(t.type==="l"&&t.lsign>0)?v:-v}
  if(t.type==="t"&&t.to===acc.id){b+=t.toAmount!=null?t.toAmount:inAcc(t.amount,t.currency,t.rate,acc)}}return b}
const toMXN=(c,cur)=>Math.round(c*rateOf(cur));
const noAct=a=>a.kind!=="credito"&&(a.noAct??a.name.trim().toUpperCase()==="BBVA");
function position(upto,hist){let off=0;let assets=0,liquid=0,debt=0,inv=0,spend=0,saved=0,cash=0;for(const a of D().acc){if(a.arch&&!upto)continue;const b=toMXN(balance(a,upto,hist),a.currency);
  if(a.kind==="credito"){if(b<0)debt+=-b;else assets+=b}else{if(noAct(a))off+=b;else assets+=b;if(a.kind==="efectivo")cash+=b;if(LIQ.includes(a.kind))liquid+=b;else inv+=b;if(SAVK.includes(a.kind))saved+=b;else if(!noAct(a)||a.kind==="efectivo")spend+=b}}
  let lent=0,owe=0;for(const l of D().loans||[]){if(upto&&l.date>upto)continue;const left=loanLeft(l,upto);if(l.dir==="out")lent+=left;else owe+=left}debt+=owe;return{assets,liquid,debt,inv,lent,owe,spend,saved,cash,off,net:assets-debt}}
const loanPaid=(l,upto)=>(l.pays||[]).filter(p=>!upto||p.d<=upto).reduce((s,p)=>s+(+p.a||0),0);
const loanLeft=(l,upto)=>Math.max(0,(+l.amount||0)-loanPaid(l,upto));
// periodos
function range(p){if(p.mode==="q"){const h=p.h||1;return{from:p.k+(h===1?"-01":"-16"),to:h===1?p.k+"-15":monEnd(p.k),months:[p.k],label:`${h===1?"1ª":"2ª"} quincena de ${mName(p.k)}`}}
  if(p.mode==="m")return{from:p.k+"-01",to:monEnd(p.k),months:[p.k],label:mName(p.k)};
  if(p.mode==="y"){const y=p.k.slice(0,4);const ms=[...Array(12)].map((_,i)=>`${y}-${pad(i+1)}`);return{from:y+"-01-01",to:y+"-12-31",months:ms,label:"Año "+y}}
  const n=+p.mode,ms=[...Array(n)].map((_,i)=>shiftM(p.k,i-n+1));return{from:ms[0]+"-01",to:monEnd(p.k),months:ms,label:`${mName(ms[0])} a ${mName(p.k)}`}}
function prevRange(p){if(p.mode==="q")return range(p.h===2?{mode:"q",k:p.k,h:1}:{mode:"q",k:shiftM(p.k,-1),h:2});if(p.mode==="m")return range({mode:"m",k:shiftM(p.k,-1)});if(p.mode==="y")return range({mode:"y",k:shiftM(p.k,-12)});return range({mode:p.mode,k:shiftM(p.k,-(+p.mode))})}
const inR=(t,r)=>t.date>=r.from&&t.date<=r.to;
const SAVK=["ahorro","inversion"];const isSavCat=c=>!!c&&topCat(c)==="aho";
function flows(r){let i=0,g=0,s=0;const K={};for(const a of D().acc)K[a.id]=a.kind;const sv=id=>SAVK.includes(K[id]);
  for(const t of D().tx){if(!inR(t,r))continue;if(t.type==="i")i+=t.base;else if(t.type==="g"){if(isSavCat(t.cat))s+=t.base;else g+=t.base}else if(t.type==="t"){const a=sv(t.account),b=sv(t.to);if(b&&!a)s+=t.base;else if(a&&!b)s-=t.base}}
  for(const gl of D().goals||[])for(const c of gl.contribs||[])if(c.d>=r.from&&c.d<=r.to)s+=+c.a||0;
  return{i,g,s,net:i-g-s,rate:i?Math.round(s/i*1000)/10:null}}
const topCat=id=>{const m=catMap(),c=m[id];return c&&c.parent&&m[c.parent]?c.parent:id};
const catLabel=id=>{const m=catMap(),c=m[id];if(!c)return id?"Sin categoría":"—";return c.parent&&m[c.parent]?`${m[c.parent].name} › ${c.name}`:c.name};
const bub=(icon,color)=>`<span class="bub" style="--c:${color}">${ic(icon)}</span>`;
const catBub=(id,type)=>type==="t"?bub("swap",css("--trfF")):bub(CATICON[id]||CATICON[topCat(id)]||"tag",catColor(id));
const catColor=id=>{const top=cats().filter(c=>!c.parent);const i=top.findIndex(c=>c.id===topCat(id));return (dark()?PALD:PAL)[(i<0?11:i)%12]};
function spendBy(r,roll){const o={};for(const t of D().tx){if(t.type!=="g"||!inR(t,r)||isSavCat(t.cat))continue;const k=roll?topCat(t.cat):t.cat;o[k]=(o[k]||0)+t.base}return o}
function spentOn(catId,r){const m=catMap();let s=0;for(const t of D().tx){if(t.type!=="g"||!inR(t,r))continue;if(t.cat===catId||(m[t.cat]&&m[t.cat].parent===catId))s+=t.base}return s}
const isFixed=t=>{if(t.rec||t.msi)return true;const m=catMap(),c=m[t.cat];return !!(c&&(c.fixed||(c.parent&&m[c.parent]&&m[c.parent].fixed)))};
// recurrentes
const FREQ={d:"Diario",w:"Semanal",q:"Quincenal",m:"Mensual",y:"Anual"};
function occ(r,from,to){const out=[];let d=r.start,i=0;const day=+r.start.slice(8);
  if(r.freq==="q"){let k=r.start.slice(0,7);const d2=day<=15?day+15:day-15;const days=[Math.min(day,d2),Math.max(day,d2)];
    while(i++<400){const [y,m]=k.split("-").map(Number);for(const dd of days){const s=`${k}-${pad(Math.min(dd,dim(y,m)))}`;if(s>=r.start&&s>=from&&s<=to)out.push(s)}if(k>to.slice(0,7))break;k=shiftM(k,1)}return out}
  if(r.freq==="m"||r.freq==="y"){const step=r.freq==="m"?1:12;let n=0;if(from>r.start){const gap=(+from.slice(0,4)-+r.start.slice(0,4))*12+(+from.slice(5,7)-+r.start.slice(5,7));n=Math.max(0,Math.floor(gap/step)-1)}
    while(i++<400){d=addMonths(r.start,n*step,day);if(d>to)break;if(d>=from)out.push(d);n++}return out}
  const step=r.freq==="d"?1:7;let n=0;if(from>r.start)n=Math.max(0,Math.floor(daysBetween(r.start,from)/step)-1);
  while(i++<400){d=addDays(r.start,n*step);if(d>to)break;if(d>=from)out.push(d);n++}return out}
const recId=(r,d)=>`r_${r.id}_${d}`;
function pendingRec(){const ids=new Set(D().tx.map(t=>t.id)),out=[];for(const r of D().rec){if(r.paused||r.auto)continue;for(const d of occ(r,addDays(TODAY,-90),TODAY))if(!ids.has(recId(r,d))&&!(r.skip||[]).includes(d))out.push({r,d})}return out.sort((a,b)=>a.d.localeCompare(b.d))}
// MSI
function msiPlan(m){const base=Math.floor(m.total/m.n),out=[];for(let k=1;k<=m.n;k++){const d=addMonths(m.first,k-1);const a=k===m.n?m.total-base*(m.n-1):base;out.push({k,d,a,st:k<=(m.paid||0)?"Pagada":d<TODAY?"Vencida":"Pendiente"})}return out}
const msiLeft=m=>msiPlan(m).filter(x=>x.st!=="Pagada").reduce((s,x)=>s+x.a,0);
// tarjetas
function cardInfo(a){const debt=Math.max(0,-balance(a)),limit=+a.limit||0;const r={debt,limit,avail:limit?limit-debt:null,lastCut:null,nextPay:null,noInt:null,min:+a.minPay||null};
  if(a.cut&&a.pay){const cd=+a.cut,pdy=+a.pay;let k=THISM;let cut=`${k}-${pad(Math.min(cd,dim(+k.slice(0,4),+k.slice(5,7))))}`;if(cut>TODAY){k=shiftM(k,-1);cut=`${k}-${pad(Math.min(cd,dim(+k.slice(0,4),+k.slice(5,7))))}`}
    const pk=pdy>cd?k:shiftM(k,1);let pay=`${pk}-${pad(Math.min(pdy,dim(+pk.slice(0,4),+pk.slice(5,7))))}`;
    const atCut=Math.max(0,-balance(a,cut));let msiFut=0;for(const m of D().msi){if(m.card!==a.id||m.buy>cut)continue;msiFut+=msiPlan(m).filter(x=>x.d>pay).reduce((s,x)=>s+x.a,0)}
    let paid=0;for(const t of D().tx){if(t.date<=cut||t.date>TODAY)continue;if(t.type==="t"&&t.to===a.id)paid+=t.toAmount!=null?t.toAmount:t.amount;if(t.type==="i"&&t.account===a.id)paid+=t.amount}
    r.lastCut=cut;r.nextPay=pay;r.noInt=Math.max(0,atCut-msiFut-paid);if(pay<TODAY){r.overdue=r.noInt>0;}}
  return r}
// calendario
function events(from,to){const ev=[],ids=new Set(D().tx.map(t=>t.id)),A=accById();
  for(const r of D().rec){if(r.paused)continue;for(const d of occ(r,from,to)){if(ids.has(recId(r,d))||(r.skip||[]).includes(d))continue;ev.push({d,kind:r.type==="i"?"Ingreso programado":"Gasto recurrente",title:r.desc,amt:toMXN(r.amount,r.currency),sign:r.type==="i"?1:-1,acc:r.account,credit:(A[r.account]||{}).kind==="credito"})}}
  for(const a of D().acc){if(a.kind!=="credito"||a.arch)continue;const c=cardInfo(a);if(!c.nextPay)continue;let pay=c.nextPay;
    if(pay<from){const pk=shiftM(pay.slice(0,7),1);pay=`${pk}-${pad(Math.min(+a.pay,dim(+pk.slice(0,4),+pk.slice(5,7))))}`}
    if(pay>=from&&pay<=to&&c.noInt>0)ev.push({d:pay,kind:"Pago de tarjeta",title:`${a.name}: pago para no generar intereses`,amt:c.noInt,sign:-1,card:true});
    const cutK=c.lastCut?shiftM(c.lastCut.slice(0,7),1):null;if(cutK){const nc=`${cutK}-${pad(Math.min(+a.cut,dim(+cutK.slice(0,4),+cutK.slice(5,7))))}`;if(nc>=from&&nc<=to)ev.push({d:nc,kind:"Fecha de corte",title:a.name,amt:0,sign:0})}}
  for(const m of D().msi)for(const x of msiPlan(m))if(x.st!=="Pagada"&&x.d>=from&&x.d<=to)ev.push({d:x.d,kind:"Mensualidad MSI",title:`${m.desc} (${x.k} de ${m.n})`,amt:x.a,sign:-1,msi:true,info:true});
  for(const l of D().loans||[])if(l.due&&l.due>=from&&l.due<=to&&loanLeft(l)>0)ev.push({d:l.due,kind:l.dir==="out"?"Te deben pagar":"Fecha para pagar préstamo",title:l.who,amt:loanLeft(l),sign:l.dir==="out"?1:-1,loan:true});
  for(const g of D().goals)if(g.deadline>=from&&g.deadline<=to)ev.push({d:g.deadline,kind:"Fecha límite de meta",title:g.name,amt:0,sign:0});
  return ev.sort((a,b)=>a.d.localeCompare(b.d))}
// dinero disponible: líquido menos compromisos de los próximos 30 días que aún no están en el saldo
function commitments(days=30){const to=addDays(TODAY,days);let c=0;for(const e of events(TODAY,to)){if(e.sign<0&&!e.msi&&!e.credit)c+=e.amt}return c}
const GF={w:["Semanal","cada semana","semanas",7],q:["Quincenal","cada quincena","quincenas",15.22],m:["Mensual","cada mes","meses",30.44]};
const sugg=(left,deadline,fq)=>{const n=deadline<=TODAY?1:Math.max(1,Math.ceil(daysBetween(TODAY,deadline)/GF[fq][3]));return{n,a:Math.ceil(left/n)}};
function goalInfo(g){const saved=(g.contribs||[]).reduce((s,x)=>s+(+x.a||0),0);const left=Math.max(0,g.target-saved);const months=Math.max(1,Math.ceil(daysBetween(TODAY,g.deadline)/30.44));const fq=GF[g.freq]?g.freq:"m",sg=sugg(left,g.deadline,fq);return{saved,left,months,monthly:g.deadline<TODAY?left:Math.ceil(left/months),pct:pct(saved,g.target),fq,n:sg.n,sug:sg.a}}
function alerts(){const out=[],th=set().th,r=range({mode:"m",k:THISM}),B=D().bud;
  for(const [cid,b] of Object.entries(B)){if(!b)continue;const s=spentOn(cid,r),p=s/b*100;if(p>=th[0]){const lvl=p>=th[2]?2:p>=th[1]?1:0;out.push({lvl,html:`${["Llevas","Ya vas en","Te pasaste en"][lvl]} <b>${esc(catLabel(cid))}</b>: ${Math.round(p)}% del presupuesto (${esc(f0(s))} de ${esc(f0(b))})`,go:"#presupuestos"})}}
  const pr=pendingRec();if(pr.length)out.push({lvl:-1,html:`Tienes <b>${pr.length}</b> movimiento${pr.length>1?"s":""} recurrente${pr.length>1?"s":""} por confirmar`,go:"#movimientos"});
  for(const m of D().msi){const v=msiPlan(m).filter(x=>x.st==="Vencida");if(v.length)out.push({lvl:2,html:`Mensualidad vencida de <b>${esc(m.desc)}</b>: ${v.length} sin marcar como pagada`,go:"#cuentas"})}
  for(const a of D().acc){if(a.kind!=="credito"||a.arch)continue;const c=cardInfo(a);if(c.nextPay&&c.noInt>0&&c.nextPay>=TODAY&&daysBetween(TODAY,c.nextPay)<=7)out.push({lvl:1,html:`Paga <b>${esc(f0(c.noInt))}</b> de ${esc(a.name)} antes del ${esc(dShort(c.nextPay))} para no generar intereses`,go:"#cuentas"})}
  return out.sort((a,b)=>b.lvl-a.lvl)}

// ================= gráficas =================
const DRAW={};const ro=new ResizeObserver(es=>{for(const e of es){const f=DRAW[e.target.id];if(f)f(e.target)}});
function chart(id,fn){DRAW[id]=fn;const el=$(id);if(el){ro.observe(el);fn(el)}}
function barsSVG(el,labels,series,opt={}){const W=el.clientWidth,H=el.clientHeight;if(!W)return;const narrow=W<520,L=narrow?4:52,B=24,T=8;
  const all=series.flatMap(s=>s.values);const max=Math.max(1,...all)*1.12,min=Math.min(0,...all)*1.12;const y=v=>T+(max-v)/(max-min)*(H-B-T);
  const n=labels.length,cw=(W-L)/n,gw=Math.min(cw*.7,series.length*30),bw=gw/series.length;let s="";
  if(!narrow)[max/1.12,max/2.24,0].forEach(v=>{s+=`<line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" stroke-opacity=".12"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end" font-size="11" fill="currentColor" opacity=".6">${esc(kfmt(v))}</text>`});
  labels.forEach((lb,j)=>{const x0=L+cw*j+(cw-gw)/2;series.forEach((se,i)=>{const v=se.values[j]||0,y1=y(Math.max(0,v)),h=Math.abs(y(v)-y(0));s+=`<rect x="${x0+i*bw+1}" y="${y1}" width="${Math.max(1,bw-2)}" height="${Math.max(0,h)}" rx="3" fill="${se.color}"><title>${esc(se.name)} ${esc(lb)}: ${esc(f0(v))}</title></rect>`});
    if(!narrow||j%Math.ceil(n/6)===0)s+=`<text x="${L+cw*j+cw/2}" y="${H-6}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".75">${esc(lb)}</text>`});
  el.innerHTML=s}
function lineSVG(el,labels,values,color,fmtv){const W=el.clientWidth,H=el.clientHeight;if(!W)return;const narrow=W<520,L=narrow?4:52,B=24,T=14,R=10;
  const max=Math.max(...values),min=Math.min(...values),pad_=(max-min)*.15||Math.abs(max)*.1||1;const hi=max+pad_,lo=min-pad_;const y=v=>T+(hi-v)/(hi-lo)*(H-B-T),x=j=>L+(labels.length<2?0:(W-L-R)*j/(labels.length-1));
  let s="";if(!narrow)[hi,(hi+lo)/2,lo].forEach(v=>{s+=`<line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" stroke-opacity=".12"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end" font-size="11" fill="currentColor" opacity=".6">${esc(fmtv?fmtv(v):kfmt(v))}</text>`});
  const pts=values.map((v,j)=>`${x(j)},${y(v)}`).join(" ");s+=`<polygon points="${x(0)},${H-B} ${pts} ${x(values.length-1)},${H-B}" fill="${color}" opacity=".1"/><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/>`;
  values.forEach((v,j)=>{s+=`<circle cx="${x(j)}" cy="${y(v)}" r="${j===values.length-1?4.5:2.5}" fill="${color}"><title>${esc(labels[j])}: ${esc(fmtv?fmtv(v):f0(v))}</title></circle>`;if(!narrow||j%Math.ceil(labels.length/6)===0||j===labels.length-1)s+=`<text x="${x(j)}" y="${H-6}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".75">${esc(labels[j])}</text>`});
  const lv=values[values.length-1];s+=`<text x="${Math.min(x(values.length-1),W-4)}" y="${y(lv)-10}" text-anchor="end" font-size="12" font-weight="700" fill="currentColor">${esc(fmtv?fmtv(lv):kfmt(lv))}</text>`;
  el.innerHTML=s}
function donutHTML(parts,total,label){const C=2*Math.PI*70;let acc=0,s="";parts.forEach(p=>{const f=p.v/total,len=Math.max(0,f*C-1.5);s+=`<circle cx="100" cy="100" r="70" fill="none" stroke="${p.c}" stroke-width="26" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-acc*C}" transform="rotate(-90 100 100)"><title>${esc(p.n)}</title></circle>`;acc+=f});
  if(!total)s=`<circle cx="100" cy="100" r="70" fill="none" stroke="currentColor" stroke-opacity=".1" stroke-width="26"/>`;
  return `<div class="donut"><svg viewBox="0 0 200 200" role="img" aria-label="${esc(label)}">${s}<text x="100" y="95" text-anchor="middle" font-size="12" fill="currentColor" opacity=".65">${esc(label)}</text><text x="100" y="118" text-anchor="middle" font-size="20" font-weight="800" fill="currentColor">${esc(f0(total))}</text></svg>
  <ul class="lg">${parts.length?parts.map(p=>`<li><i style="background:${p.c}"></i><span>${esc(p.n)}</span><span class="n">${esc(f0(p.v))} · ${pct(p.v,total)}%</span></li>`).join(""):`<li class="empty" style="display:block">Sin gastos en este periodo.</li>`}</ul></div>`}
function netSeries(months){return months.map(k=>position(k>=THISM?TODAY:monEnd(k),true).net)}

// ================= vistas =================
const ROUTES={inicio:"Inicio",movimientos:"Movimientos",cuentas:"Cuentas y tarjetas",presupuestos:"Presupuestos",metas:"Metas de ahorro",prestamos:"Préstamos",calendario:"Calendario",analisis:"Análisis",ajustes:"Configuración"};
const route=()=>{const h=location.hash.slice(1);return ROUTES[h]?h:"inicio"};
const ED=html=>demo()?"":html;
const demoBanner=()=>demo()?`<div class="banner"><span>Estás viendo <b>datos de ejemplo</b> para que veas cómo funciona todo. En cuanto registres algo, verás solo lo tuyo.</span><button class="sm" data-act="nodemo">Empezar con mis datos</button></div>`:"";
function perBar(){const b=(m,l)=>`<button data-act="per" data-m="${m}" aria-pressed="${per.mode===m}">${l}</button>`;const ql=per.mode==="q"?`${per.h===1?"1–15":"16–"+monEnd(per.k).slice(8)} ${mShort(per.k)} ${per.k.slice(0,4)}`:null;
  return `<div class="per"><div class="seg">${b("q","15 días")}${b("m","Mes")}${b("3","3 m")}${b("6","6 m")}${b("12","12 m")}${b("y","Año")}</div><div class="mon"><button data-act="perShift" data-n="-1" aria-label="Anterior">‹</button><span>${esc(ql||(per.mode==="y"?per.k.slice(0,4):per.mode==="m"?mName(per.k):"hasta "+mName(per.k)))}</span><button data-act="perShift" data-n="1" aria-label="Siguiente">›</button></div></div>`}
const tile=(l,v,s,cls="")=>`<div class="card k ${cls}"><div class="l">${l}</div><div class="v">${v}</div><div class="s">${s||"&nbsp;"}</div></div>`;
const head=(t,sub,right="")=>`<div class="head"><div><h1>${esc(t)}</h1>${sub?`<p class="sub">${sub}</p>`:""}</div>${right}</div>`;
const alertsHTML=()=>{const a=alerts();return a.length?`<div class="alerts">${a.slice(0,3).map(x=>`<a class="al ${x.lvl>=2?"b":x.lvl<0?"i":""}" href="${x.go}">${ic(x.lvl<0?"check":"bell")}<span>${x.html}</span><span class="go">›</span></a>`).join("")}${a.length>3?`<p class="sub" style="margin:0 4px">y ${a.length-3} aviso${a.length-3>1?"s":""} más</p>`:""}</div>`:""};
const emp=(icon,title,text,btn)=>`<div class="emp"><span class="bub" style="--c:${css("--trfF")}">${ic(icon)}</span><b>${title}</b><span>${text}</span>${btn||""}</div>`;
const greet=()=>{const h=new Date().getHours();return h<12?"Buenos días":h<19?"Buenas tardes":"Buenas noches"};

function vInicio(){const r=range(per),pr=prevRange(per),f=flows(r),fp=flows(pr),pos=position(),com=commitments(30),av=pos.spend-pos.cash;
  const ev7=events(TODAY,addDays(TODAY,7)).filter(e=>e.amt&&e.sign<0&&!e.msi);const chg=(a,b)=>b?`${a>=b?"▲":"▼"} ${Math.abs(Math.round((a/b-1)*100))}%`:"";
  const sp=spendBy(r,true),tot=Object.values(sp).reduce((a,b)=>a+b,0),parts=Object.entries(sp).sort((a,b)=>b[1]-a[1]).map(([id,v])=>({n:catLabel(id),v,c:catColor(id)}));
  const B=D().bud,mr=range({mode:"m",k:per.mode==="m"||per.mode==="q"?per.k:THISM});const brows=Object.entries(B).filter(([id,b])=>b&&!catMap()[id]?.parent).map(([id,b])=>({id,b,s:spentOn(id,mr)})).sort((a,b)=>b.s/b.b-a.s/a.b).slice(0,5);
  const tl=(href,icon,color,l,v,s)=>`<a class="card tile" href="${href}">${bub(icon,color)}<div><div class="l">${l}</div><div class="v">${v}</div>${s?`<div class="s">${s}</div>`:""}</div><span class="go">›</span></a>`;
  return demoBanner()+head(greet(),"Así van tus finanzas · "+esc(r.label),perBar())+
  `<div class="grid g3 kt" style="margin-bottom:18px">${tl("#movimientos","trend",css("--incF"),"Ingresos",`<span class="pos">${esc(f0(f.i))}</span>`,chg(f.i,fp.i)?chg(f.i,fp.i)+" vs anterior":"")}${tl("#movimientos","bag",css("--expF"),"Gastos",`<span class="neg">${esc(f0(f.g))}</span>`,chg(f.g,fp.g)?chg(f.g,fp.g)+" vs anterior":"")}${tl("#metas","piggy",css("--trfF"),"Ahorro",`<span class="${f.s<0?"neg":""}">${esc(f0(f.s))}</span>`,f.s?(f.rate!=null&&f.s>0?Math.round(f.rate)+"% de tus ingresos":f.s<0?"Sacaste de tus ahorros":"Lo que apartaste"):"Aún no apartas nada")}
   ${tl("#cuentas","wallet",css("--incF"),"Disponible en bancos",`<span class="${av<0?"bad":""}">${esc(f0(av))}</span>`,"Lo que hay en débito")}${tl("#cuentas","cash",css("--incF"),"Efectivo",`<span class="${pos.cash<0?"bad":""}">${esc(f0(pos.cash))}</span>`,"Solo lo que traes en efectivo")}${tl("#cuentas","card",css("--expF"),"Deudas",esc(f0(pos.debt)),pos.owe?"Tarjetas y préstamos":"Tarjetas de crédito")}${tl("#calendario","cal",css("--trfF"),"Pagos próximos 7 días",esc(f0(ev7.reduce((s,e)=>s+e.amt,0))),ev7.length?`${ev7.length} pago${ev7.length>1?"s":""}`:"Nada pendiente")}</div>`+
  alertsHTML()+
  `<div class="grid g2" style="margin-bottom:16px"><div class="card"><h2>¿En qué se va el dinero?</h2><p class="sub">Gastos del periodo</p>${tot?donutHTML(parts.slice(0,7),tot,"Gastos"):emp("pie","Sin gastos todavía","Cuando registres gastos verás aquí en qué se va tu dinero.")}</div>
  <div class="card"><h2>Ingresos y gastos</h2><p class="sub">Mes a mes</p><div class="leg"><span><i style="background:${css("--incF")}"></i>Ingresos</span><span><i style="background:${css("--expF")}"></i>Gastos</span></div><div class="fig"><svg id="c_ig" role="img" aria-label="Ingresos contra gastos por mes"></svg></div></div></div>
  <div class="grid g2" style="margin-bottom:16px"><div class="card"><h2>Presupuesto del mes</h2><p class="sub">${esc(mName(mr.months[0]))}</p><div class="rows">${brows.length?brows.map(x=>budRow(x.id,x.b,x.s,false)).join(""):emp("pie","Sin presupuestos","Pon un límite por categoría y te aviso antes de pasarte.",`<a class="btn" href="#presupuestos">Crear presupuesto</a>`)}</div></div>
  <div class="card"><h2>Evolución del patrimonio</h2><p class="sub">Al cierre de cada mes</p><div class="fig"><svg id="c_net" role="img" aria-label="Evolución del patrimonio neto"></svg></div></div></div>`}
function afterInicio(){const r=range(per);const months=per.mode==="m"||per.mode==="q"?[...Array(6)].map((_,i)=>shiftM(per.k,i-5)):r.months;const nm=[...Array(12)].map((_,i)=>shiftM(per.mode==="y"?r.months[11]:per.k,i-11)).filter(k=>k<=THISM);
  const fl=months.map(k=>flows(range({mode:"m",k})));
  chart("c_ig",el=>barsSVG(el,months.map(mShort),[{name:"Ingresos",color:css("--incF"),values:fl.map(x=>x.i)},{name:"Gastos",color:css("--expF"),values:fl.map(x=>x.g)}]));
  const ns=netSeries(nm.length?nm:[THISM]);chart("c_net",el=>lineSVG(el,(nm.length?nm:[THISM]).map(mShort),ns,css("--acc")))}
function budRow(id,b,s,input){const p=b?s/b*100:0,th=set().th,cl=p>=th[2]?"w100":p>=th[1]?"w90":p>=th[0]?"w70":"";const left=b-s;
  return `<div class="br"><span class="bn">${catBub(id)}<span>${esc(catLabel(id))}</span></span><div class="tr ${cl}"><i style="width:${Math.min(100,p)}%"></i></div><span class="am"><b>${esc(f0(s))}</b> de ${input?`<input data-bud="${esc(id)}" type="number" inputmode="decimal" min="0" step="50" value="${b?b/100:""}" placeholder="—" aria-label="Presupuesto de ${esc(catLabel(id))}" style="width:6.5em;min-height:34px;padding:0 8px;font-size:14px;text-align:right;display:inline-block">`:esc(f0(b))}${b?`<br><small class="${left<0?"bad":""}">${left<0?"Excedido por "+esc(f0(-left)):"Disponible "+esc(f0(left))}</small>`:""}</span></div>`}
function evList(ev){if(!ev.length)return "";return ev.map(e=>{const d=pd(e.d);const evi={"Te deben pagar":"hand","Fecha para pagar préstamo":"hand","Pago de tarjeta":"card","Mensualidad MSI":"card","Fecha de corte":"cal","Fecha límite de meta":"target","Ingreso programado":"brief"}[e.kind]||"cal";return `<div class="ev"><div class="d">${esc(dShort(e.d))}<small>${e.d===TODAY?"hoy":DOW[d.getDay()]}</small></div><div class="t" style="display:flex;gap:10px;align-items:center">${bub(evi,e.sign>0?css("--incF"):e.sign<0?css("--expF"):css("--trfF"))}<span>${esc(e.title)}<small>${esc(e.kind)}${e.msi?" · va dentro del pago de la tarjeta":""}</small></span></div><div class="n ${e.sign>0?"pos":e.sign<0?"neg":""}" style="font-weight:700;white-space:nowrap">${e.amt?(e.sign>0?"+":"−")+esc(fm(e.amt)):""}</div></div>`}).join("")}

function txList(list){if(!list.length)return "";const A=accById();let out="",day="";const byDay={};list.forEach(t=>{const v=t.type==="i"?t.base:t.type==="g"?-t.base:0;byDay[t.date]=(byDay[t.date]||0)+v});
  for(const t of list){if(t.date!==day){day=t.date;const d=pd(day);out+=`<div class="day"><span>${day===TODAY?"Hoy":day===addDays(TODAY,-1)?"Ayer":DOW[d.getDay()]+" "+dShort(day)+(day.slice(0,4)!==TODAY.slice(0,4)?" "+day.slice(0,4):"")}</span><span>${byDay[day]?(byDay[day]>0?"+":"−")+esc(f0(Math.abs(byDay[day]))):""}</span></div>`}
    const cur=t.currency||"MXN",title=t.desc||(t.type==="t"?(t.account?"Transferencia":"Depósito"):catLabel(t.cat).split(" › ").pop());if(t.type==="l"){const inner=`${bub("hand",css(t.lsign>0?"--incF":"--expF"))}<span class="tt"><b>${esc(title)}</b><small>Préstamo · ${esc((A[t.account]||{}).name||"—")}</small></span><span class="ta"><span class="${t.lsign>0?"pos":""}">${t.lsign>0?"+":"−"}${esc(fm(t.amount))}</span><small>abono</small></span>`;out+=demo()?`<div class="txr">${inner}</div>`:`<button class="txr" data-act="editTx" data-id="${esc(t.id)}">${inner}</button>`;continue}
    const sub=[t.type==="t"?`${t.account?(A[t.account]||{}).name||"—":"Depósito"} → ${(A[t.to]||{}).name||"—"}`:catLabel(t.cat),t.type!=="t"?(A[t.account]||{}).name:"",...(t.tags||[]).filter(g=>g!=="msi"&&g!=="importado").map(g=>"#"+g)].filter(Boolean).map(esc).join(" · ");
    const amt=`<span class="${t.type==="i"?"pos":t.type==="g"?"":"trf"}">${t.type==="i"?"+":t.type==="g"?"−":""}${esc(fm(t.amount,cur))}</span>${cur!=="MXN"?`<small>${esc(fm(t.base))}</small>`:""}${t.rec?`<small>recurrente</small>`:t.msi?`<small>a meses</small>`:""}`;
    const inner=`${catBub(t.cat,t.type)}<span class="tt"><b>${esc(title)}</b><small>${sub}</small></span><span class="ta">${amt}</span>`;
    out+=demo()?`<div class="txr">${inner}</div>`:`<button class="txr" data-act="editTx" data-id="${esc(t.id)}" aria-label="Editar ${esc(title)}">${inner}</button>`}return `<div class="txl">${out}</div>`}
function vMovimientos(){const pr=pendingRec(),q=filt.q.toLowerCase();
  const list=D().tx.filter(t=>(!filt.k||t.date.slice(0,7)===filt.k)&&(!filt.type||t.type===filt.type)&&(!filt.acc||t.account===filt.acc||t.to===filt.acc)&&(!filt.cat||t.cat===filt.cat||topCat(t.cat)===filt.cat)&&(!q||[t.desc,t.notes,(t.tags||[]).join(" "),catLabel(t.cat),accName(t.account)].join(" ").toLowerCase().includes(q))).sort((a,b)=>b.date.localeCompare(a.date)||(b.created||0)-(a.created||0));
  const f=list.reduce((o,t)=>{if(t.type==="i")o.i+=t.base;else if(t.type==="g")o.g+=t.base;return o},{i:0,g:0});const nf=[filt.type,filt.acc,filt.cat].filter(Boolean).length;
  return demoBanner()+head("Movimientos","Toca un movimiento para editarlo.",`<button class="pri" data-act="newTx">${ic("plus")} Registrar</button>`)+
  (pr.length?`<div class="card" style="margin-bottom:16px"><h2>Por confirmar</h2><p class="sub">Recurrentes que ya tocaban. No cuentan hasta que los confirmes.</p>${pr.slice(0,10).map(({r,d})=>`<div class="pend">${catBub(r.cat,r.type)}<span class="tt"><b>${esc(r.desc)}</b><small>${esc(dShort(d))} · ${esc(accName(r.account))}</small></span><span class="ta ${r.type==="i"?"pos":""}">${r.type==="i"?"+":"−"}${esc(fm(r.amount,r.currency))}</span><span class="pa">${ED(`<button class="ib ok" data-act="recOk" data-id="${esc(r.id)}" data-d="${d}" aria-label="Confirmar">${ic("check")}</button><button class="ib" data-act="recSkip" data-id="${esc(r.id)}" data-d="${d}" aria-label="Omitir">${ic("x")}</button>`)}</span></div>`).join("")}</div>`:"")+
  `<div class="card"><div class="tools"><div class="mon"><button data-act="fm" data-n="-1" aria-label="Mes anterior">‹</button><span>${filt.k?esc(mName(filt.k)):"Todo"}</span><button data-act="fm" data-n="1" aria-label="Mes siguiente">›</button></div>
  <button class="sm" data-act="fOpen" aria-expanded="${!!filt.open}">Filtros${nf?` (${nf})`:""}</button><input id="q" type="search" placeholder="Buscar" value="${esc(filt.q)}" aria-label="Buscar"></div>
  <div class="fpanel" ${filt.open?"":"hidden"}><select data-f="type" aria-label="Tipo"><option value="">Todos los tipos</option>${[["i","Ingresos"],["g","Gastos"],["t","Transferencias"],["l","Abonos de préstamos"]].map(([v,l])=>`<option value="${v}"${filt.type===v?" selected":""}>${l}</option>`).join("")}</select>
  <select data-f="acc" aria-label="Cuenta"><option value="">Todas las cuentas</option>${D().acc.map(a=>`<option value="${esc(a.id)}"${filt.acc===a.id?" selected":""}>${esc(a.name)}</option>`).join("")}</select>
  <select data-f="cat" aria-label="Categoría"><option value="">Todas las categorías</option>${catOptions("",filt.cat)}</select><button class="sm" data-act="fAll">${filt.k?"Ver todo el historial":"Ver por mes"}</button>${nf?`<button class="sm" data-act="fClear">Quitar filtros</button>`:""}</div>
  <div class="sumr"><span>Entró <b class="pos">${esc(f0(f.i))}</b></span><span>Salió <b>${esc(f0(f.g))}</b></span><span>${list.length} movimientos</span></div>
  ${txList(list.slice(0,300))||(loaded?emp("list",q||nf?"Nada coincide":"Aún no hay movimientos",q||nf?"Prueba con otra búsqueda o quita los filtros.":"Registra tu primer gasto o ingreso con el botón +.",q||nf?"":`<button class="pri" data-act="newTx">${ic("plus")} Registrar</button>`):"")}${list.length>300?`<p class="sub">Mostrando 300 de ${list.length}. Usa la búsqueda o los filtros.</p>`:""}</div>`}
function catOptions(type,sel,withArch){const cs=cats().filter(c=>(!type||c.type===type)&&(withArch||!c.arch||c.id===sel));const top=cs.filter(c=>!c.parent);let o="";
  for(const c of top){o+=`<option value="${esc(c.id)}"${c.id===sel?" selected":""}>${esc(c.name)}${type?"":c.type==="i"?" (ingreso)":""}</option>`;for(const s of cs.filter(x=>x.parent===c.id))o+=`<option value="${esc(s.id)}"${s.id===sel?" selected":""}>   ${esc(c.name)} › ${esc(s.name)}</option>`}
  for(const s of cs.filter(x=>x.parent&&!top.some(t=>t.id===x.parent)))o+=`<option value="${esc(s.id)}"${s.id===sel?" selected":""}>${esc(s.name)}</option>`;return o}

function vCuentas(){const pos=position(),A=D().acc.filter(a=>!a.arch),arch=D().acc.filter(a=>a.arch),cards=A.filter(a=>a.kind==="credito"),reg=A.filter(a=>a.kind!=="credito");
  const accCard=a=>{const b=balance(a);return `<div class="card acc"><div class="top"><div class="an">${bub(KINDICON[a.kind]||"wallet",css(a.kind==="credito"?"--expF":a.kind==="inversion"?"--trfF":"--incF"))}<div><h3>${esc(a.name)}</h3><p class="sub" style="margin:2px 0 0">${esc(a.inst||KINDS[a.kind])}</p></div></div><span class="kind">${esc(KINDS[a.kind]||a.kind)}${a.currency!=="MXN"?" · "+esc(a.currency):""}</span></div>
    <div class="bal ${b<0?"neg":""}">${esc(fm(b,a.currency))}</div>${a.currency!=="MXN"?`<p class="sub" style="margin:0">≈ ${esc(f0(toMXN(b,a.currency)))} al tipo de cambio actual</p>`:""}
    <p class="sub" style="margin:0">Saldo inicial ${esc(fm(a.initial||0,a.currency))}</p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button class="sm" data-act="viewAcc" data-id="${esc(a.id)}">Movimientos</button>${ED(`<button class="sm" data-act="editAcc" data-id="${esc(a.id)}">Editar</button>`)}</div></div>`};
  const cardCard=a=>{const c=cardInfo(a);const u=c.limit?pct(c.debt,c.limit):0;return `<div class="card acc"><div class="top"><div class="an">${bub("card",css("--expF"))}<div><h3>${esc(a.name)}</h3><p class="sub" style="margin:2px 0 0">${esc(a.inst||"Tarjeta de crédito")}</p></div></div><span class="kind">Crédito</span></div>
    <div class="bal ${c.debt?"neg":""}">${esc(fm(c.debt))}</div><p class="sub" style="margin:0">Saldo utilizado${c.limit?` · ${u}% del límite`:""}</p>${c.limit?`<div class="tr ${u>=90?"w100":u>=70?"w70":""}"><i style="width:${Math.min(100,u)}%"></i></div>`:""}
    <dl class="kv"><dt>Límite de crédito</dt><dd>${c.limit?esc(f0(c.limit)):"—"}</dd><dt>Crédito disponible</dt><dd>${c.avail!=null?esc(f0(c.avail)):"—"}</dd><dt>Fecha de corte</dt><dd>${a.cut?`día ${+a.cut}`:"—"}${c.lastCut?` (último ${esc(dShort(c.lastCut))})`:""}</dd><dt>Fecha límite de pago</dt><dd>${c.nextPay?esc(dShort(c.nextPay)):"—"}</dd>
    <dt>Pago para no generar intereses</dt><dd class="${c.overdue?"bad":""}">${c.noInt!=null?esc(fm(c.noInt)):"—"}</dd><dt>Pago mínimo</dt><dd>${c.min?esc(fm(c.min)):"—"}</dd></dl>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">${ED(`<button class="sm pri" data-act="payCard" data-id="${esc(a.id)}" data-v="${c.noInt||0}">Registrar pago</button> <button class="sm" data-act="newMsi" data-id="${esc(a.id)}">Compra a MSI</button> <button class="sm" data-act="editAcc" data-id="${esc(a.id)}">Editar</button>`)}<button class="sm" data-act="viewAcc" data-id="${esc(a.id)}">Movimientos</button></div></div>`};
  const msi=D().msi;
  return demoBanner()+head("Cuentas y tarjetas","El saldo de cada cuenta se calcula con su saldo inicial y sus movimientos.",`<div class="per"><button data-act="newAcc">+ Nueva cuenta</button><button data-act="newMsi">+ Compra a MSI</button></div>`)+
  `<div class="grid g3" style="margin-bottom:16px">${tile("Activos",esc(f0(pos.assets)),`Bancos ${esc(f0(pos.liquid-pos.cash-pos.off))} · efectivo ${esc(f0(pos.cash))} · inversiones ${esc(f0(pos.inv))}`)}${tile("Deudas",`<span class="${pos.debt?"neg":""}">${esc(f0(pos.debt))}</span>`,"Tarjetas de crédito")}${tile("Patrimonio neto",esc(f0(pos.net)),"Activos − deudas","hero")}</div>
  <h2 style="margin:8px 0 12px">Cuentas</h2><div class="grid g3" style="margin-bottom:24px">${reg.map(accCard).join("")||`<p class="empty">Sin cuentas.</p>`}</div>
  <h2 style="margin:8px 0 12px">Tarjetas de crédito</h2><div class="grid g2" style="margin-bottom:24px">${cards.map(cardCard).join("")||`<div class="card">${emp("card","Agrega tu tarjeta","Verás su fecha de corte, cuánto pagar para no generar intereses y tu crédito disponible.",`<button data-act="newAcc" data-k="credito">${ic("plus")} Agregar tarjeta</button>`)}</div>`}</div>
  <h2 style="margin:8px 0 12px">Compras a meses sin intereses</h2>${msi.length?`<div class="grid g2">${msi.map(m=>{const pl=msiPlan(m),paid=pl.filter(x=>x.st==="Pagada").length,venc=pl.filter(x=>x.st==="Vencida").length;
    return `<div class="card"><div class="acc top" style="display:flex;justify-content:space-between;gap:8px"><div><h3>${esc(m.desc)}</h3><p class="sub" style="margin:2px 0 0">${esc(accName(m.card))} · comprado el ${esc(dShort(m.buy))}</p></div><span class="kind">${m.n} MSI</span></div>
    <dl class="kv" style="margin:10px 0"><dt>Monto original</dt><dd>${esc(fm(m.total))}</dd><dt>Mensualidad</dt><dd>${esc(fm(pl[0].a))}</dd><dt>Pagadas</dt><dd>${paid} de ${m.n}</dd><dt>Pendientes</dt><dd>${m.n-paid}${venc?` <span class="bad">(${venc} vencida${venc>1?"s":""})</span>`:""}</dd><dt>Por pagar</dt><dd>${esc(fm(msiLeft(m)))}</dd></dl>
    <div class="tr"><i style="width:${pct(paid,m.n)}%"></i></div>
    <details style="margin-top:10px"><summary style="cursor:pointer;font-weight:600;font-size:14px">Calendario de mensualidades</summary><table><thead><tr><th>#</th><th>Fecha</th><th class="n">Importe</th><th>Estado</th></tr></thead><tbody>${pl.map(x=>`<tr><td>${x.k}</td><td>${esc(dShort(x.d))} ${x.d.slice(0,4)}</td><td class="n">${esc(fm(x.a))}</td><td class="${x.st==="Vencida"?"bad":x.st==="Pagada"?"pos":""}">${x.st}</td></tr>`).join("")}</tbody></table></details>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">${ED(`${paid<m.n?`<button class="sm pri" data-act="msiPaid" data-id="${esc(m.id)}">Marcar mensualidad ${paid+1} pagada</button>`:""}${paid>0?`<button class="sm" data-act="msiUnpaid" data-id="${esc(m.id)}">Deshacer una</button>`:""}<button class="sm" data-act="editMsi" data-id="${esc(m.id)}">Editar</button>`)}</div></div>`}).join("")}</div>`:`<div class="card">${emp("cal","Sin compras a meses","Registra una compra a MSI y te armo su calendario de mensualidades.",`<button data-act="newMsi">${ic("plus")} Compra a MSI</button>`)}</div>`}
  ${arch.length?`<details style="margin-top:24px"><summary style="cursor:pointer;font-weight:600">Cuentas archivadas (${arch.length})</summary><div class="grid g3" style="margin-top:12px">${arch.map(a=>a.kind==="credito"?cardCard(a):accCard(a)).join("")}</div></details>`:""}`}

let bk=THISM;
function vPresupuestos(){const r=range({mode:"m",k:bk}),B=D().bud,th=set().th,top=cats().filter(c=>c.type==="g"&&!c.parent&&!c.arch);
  let tb=0,ts=0;const rows=top.map(c=>{const b=B[c.id]||0,s=spentOn(c.id,r);if(b){tb+=b;ts+=s}const subs=cats().filter(x=>x.parent===c.id&&!x.arch);
    return budRow(c.id,b,s,!demo())+subs.filter(x=>B[x.id]||!demo()).map(x=>`<div style="padding-left:18px">${budRow(x.id,B[x.id]||0,spentOn(x.id,r),!demo())}</div>`).join("")}).join("");
  const hist=[...Array(6)].map((_,i)=>shiftM(bk,i-5)).map(k=>{const rr=range({mode:"m",k});let pb=0,ps=0;for(const [id,b] of Object.entries(B)){if(!b||catMap()[id]?.parent)continue;pb+=b;ps+=spentOn(id,rr)}return{k,pb,ps}});
  return demoBanner()+head("Presupuestos",`Límites mensuales por categoría. Avisos al ${th.join("%, ")}% · <a class="lnk" href="#ajustes">cambiar</a>`,`<div class="mon"><button data-act="bk" data-n="-1" aria-label="Mes anterior">‹</button><span>${esc(mName(bk))}</span><button data-act="bk" data-n="1" aria-label="Mes siguiente">›</button></div>`)+
  `<div class="grid g3" style="margin-bottom:16px">${tile("Planeado",esc(f0(tb)),"Suma de categorías principales")}${tile("Gastado",`<span class="neg">${esc(f0(ts))}</span>`,`${pct(ts,tb)}% del planeado`)}${tile("Disponible",`<span class="${tb-ts<0?"bad":""}">${esc(f0(tb-ts))}</span>`,tb-ts<0?"Te pasaste":"Te queda este mes")}</div>
  <div class="grid g2"><div class="card"><h2>Por categoría</h2><p class="sub">Escribe el límite en pesos. El presupuesto de una categoría incluye sus subcategorías; ponlo en la principal o en las subcategorías, no en ambas.</p><div class="rows">${rows}</div></div>
  <div class="card"><h2>Historial</h2><p class="sub">Planeado contra gasto real, con los límites actuales</p><div class="leg"><span><i style="background:${css("--blue2")}"></i>Planeado</span><span><i style="background:${css("--expF")}"></i>Real</span></div><div class="fig"><svg id="c_bh" role="img" aria-label="Planeado contra real por mes"></svg></div>
  <table style="margin-top:12px"><thead><tr><th>Mes</th><th class="n">Planeado</th><th class="n">Real</th><th class="n">Diferencia</th></tr></thead><tbody>${hist.map(h=>`<tr><td>${esc(mName(h.k))}</td><td class="n">${esc(f0(h.pb))}</td><td class="n">${esc(f0(h.ps))}</td><td class="n ${h.pb-h.ps<0?"bad":"pos"}">${esc(f0(h.pb-h.ps))}</td></tr>`).join("")}</tbody></table></div></div>`}
function afterPresupuestos(){const B=D().bud;const ks=[...Array(6)].map((_,i)=>shiftM(bk,i-5));const h=ks.map(k=>{const rr=range({mode:"m",k});let pb=0,ps=0;for(const [id,b] of Object.entries(B)){if(!b||catMap()[id]?.parent)continue;pb+=b;ps+=spentOn(id,rr)}return{pb,ps}});
  chart("c_bh",el=>barsSVG(el,ks.map(mShort),[{name:"Planeado",color:css("--blue2"),values:h.map(x=>x.pb)},{name:"Real",color:css("--expF"),values:h.map(x=>x.ps)}]))}

function vMetas(){const G=D().goals;
  return demoBanner()+head("Metas de ahorro","Cuánto llevas, cuánto falta y cuánto apartar cada mes para llegar a tiempo.",`<button class="pri" data-act="newGoal">+ Nueva meta</button>`)+
  (G.length?`<div class="grid g2">${G.map(g=>{const i=goalInfo(g);return `<div class="card acc"><div class="top"><div class="an">${bub("target",css("--incF"))}<div><h3>${esc(g.name)}</h3><p class="sub" style="margin:2px 0 0">Para el ${esc(dShort(g.deadline))} ${g.deadline.slice(0,4)}</p></div></div><span class="kind">${i.pct}%</span></div>
   <div class="bal">${esc(f0(i.saved))} <span style="font-size:16px;font-weight:500;color:var(--mut)">de ${esc(f0(g.target))}</span></div><div class="tr"><i style="width:${Math.min(100,i.pct)}%"></i></div>
   <dl class="kv"><dt>Falta</dt><dd>${esc(f0(i.left))}</dd><dt>Aportación sugerida</dt><dd>${i.left?esc(fm(i.sug))+" "+GF[i.fq][1]:"¡Meta cumplida!"}</dd><dt>Plazo</dt><dd>${g.deadline<TODAY?"vencida":`${i.n} ${i.n===1?GF[i.fq][2].replace(/s$/,"").replace(/ce$/,"z"):GF[i.fq][2]}`}</dd></dl>
   <details><summary style="cursor:pointer;font-weight:600;font-size:14px">Historial de aportaciones (${(g.contribs||[]).length})</summary><table><tbody>${(g.contribs||[]).slice().sort((a,b)=>b.d.localeCompare(a.d)).map((c,j)=>`<tr><td>${esc(dShort(c.d))} ${c.d.slice(0,4)}</td><td class="n">${esc(fm(c.a))}</td><td class="a">${ED(`<button class="sm" data-act="delContrib" data-id="${esc(g.id)}" data-d="${esc(c.d)}" data-a="${+c.a}">Quitar</button>`)}</td></tr>`).join("")||`<tr><td class="empty">Sin aportaciones.</td></tr>`}</tbody></table></details>
   <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">${ED(`<button class="sm pri" data-act="contrib" data-id="${esc(g.id)}">Registrar aportación</button><button class="sm" data-act="editGoal" data-id="${esc(g.id)}">Editar</button><button class="sm" data-act="delGoal" data-id="${esc(g.id)}">Borrar</button>`)}</div></div>`}).join("")}</div>`:`<div class="card">${emp("target","Tu primera meta","Un viaje, un fondo de emergencia o algo que quieras comprar. Te digo cuánto apartar cada mes.",`<button class="pri" data-act="newGoal">${ic("plus")} Crear meta</button>`)}</div>`)}

const lkey=l=>l.dir+"|"+String(l.who||"").trim().toLowerCase();
function vPrestamos(){const L=D().loans||[];const groups={};L.forEach(l=>{(groups[lkey(l)]=groups[lkey(l)]||[]).push(l)});
  const G=Object.values(groups).map(ls=>{ls.sort((a,b)=>a.date.localeCompare(b.date));const amount=ls.reduce((s,l)=>s+l.amount,0),paid=ls.reduce((s,l)=>s+loanPaid(l),0),left=ls.reduce((s,l)=>s+loanLeft(l),0);const dues=ls.filter(l=>l.due&&loanLeft(l)).map(l=>l.due).sort();return{ls,dir:ls[0].dir,who:ls[0].who,amount,paid,left,due:dues[0]||null,id:ls[0].id}}).sort((a,b)=>b.left-a.left);
  const out=G.filter(g=>g.dir==="out"),inn=G.filter(g=>g.dir!=="out");const tOut=out.reduce((s,g)=>s+g.left,0),tIn=inn.reduce((s,g)=>s+g.left,0);
  const row=l=>{const left=loanLeft(l);return `<div class="lrow"><div class="lt"><b>${esc(fm(l.amount))}</b> <span class="sub">· ${esc(dShort(l.date))} ${l.date.slice(0,4)}${l.due?` · pagar el ${esc(dShort(l.due))}`:""}</span>${l.notes?`<p class="ldesc">${esc(l.notes)}</p>`:""}<small class="sub">${left?`Falta ${esc(fm(left))}`:"Liquidado"} · ${(l.pays||[]).length} abono(s)</small>
    ${(l.pays||[]).length?`<details><summary style="cursor:pointer;font-weight:600;font-size:13px">Ver abonos</summary><table><tbody>${l.pays.slice().sort((a,b)=>b.d.localeCompare(a.d)).map(x=>`<tr><td>${esc(dShort(x.d))} ${x.d.slice(0,4)}</td><td class="n">${esc(fm(x.a))}</td><td class="a">${ED(`<button class="sm" data-act="delLoanPay" data-id="${esc(l.id)}" data-d="${esc(x.d)}" data-a="${+x.a}">Quitar</button>`)}</td></tr>`).join("")}</tbody></table></details>`:""}</div>${ED(`<button class="sm" data-act="editLoan" data-id="${esc(l.id)}">Editar</button>`)}</div>`};
  const card=g=>{const p=pct(g.paid,g.amount),late=g.due&&g.due<TODAY;return `<div class="card acc"><div class="top"><div class="an">${bub("hand",css(g.dir==="out"?"--incF":"--expF"))}<div><h3>${esc(g.who)}</h3><p class="sub" style="margin:2px 0 0">${g.ls.length} préstamo${g.ls.length>1?"s":""} · ${g.dir==="out"?"le prestaste":"te prestó"} ${esc(fm(g.amount))} en total</p></div></div><span class="kind">${g.left?late?"Vencido":"Pendiente":"Liquidado"}</span></div>
    <div class="bal ${g.dir==="out"?"pos":"neg"}">${esc(fm(g.left))}</div><p class="sub" style="margin:0">${g.dir==="out"?"Te falta cobrar":"Te falta pagar"}${g.paid?` · ${g.dir==="out"?"te ha pagado":"has pagado"} ${esc(fm(g.paid))}`:""}${g.due?` · próxima fecha ${esc(dShort(g.due))}`:""}</p><div class="tr"><i style="width:${p}%"></i></div>
    <div class="lrows">${g.ls.map(row).join("")}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">${ED(`${g.left?`<button class="sm pri" data-act="loanPay" data-id="${esc(g.id)}">Registrar abono</button>`:""}<button class="sm" data-act="newLoan" data-who="${esc(g.who)}" data-d="${g.dir}">${ic("plus")} Sumar otro préstamo</button>`)}</div></div>`};
  return demoBanner()+head("Préstamos","Agrupados por persona: si le prestas varias veces a alguien, se suma.",`<button class="pri" data-act="newLoan">${ic("plus")} Nuevo préstamo</button>`)+
  `<div class="grid" style="margin-bottom:18px;grid-template-columns:repeat(2,minmax(0,1fr))">${tile("Te deben",`<span class="pos">${esc(f0(tOut))}</span>`,"Por cobrar")}${tile("Debes",`<span class="neg">${esc(f0(tIn))}</span>`,"Por pagar")}</div>
  <h2 style="margin:8px 0 12px">Te deben</h2>${out.length?`<div class="grid g2" style="margin-bottom:24px">${out.map(card).join("")}</div>`:`<div class="card" style="margin-bottom:24px">${emp("hand","Nadie te debe","Cuando le prestes a alguien, regístralo y lleva la cuenta de lo que te va pagando.")}</div>`}
  <h2 style="margin:8px 0 12px">Debes</h2>${inn.length?`<div class="grid g2">${inn.map(card).join("")}</div>`:`<div class="card">${emp("hand","No debes préstamos","Si alguien o un banco te presta, regístralo aquí y ve marcando tus abonos.")}</div>`}
  <p class="sub" style="margin-top:16px">Lo que te deben no cuenta como activo ni suma a tu patrimonio. Lo que tú debes sí cuenta en tus deudas.</p>`}
const RL=()=>demo()?[]:(D().loans||[]);
function loanForm(l={}){const dir=l.dir||"out";openM(mHead(l.id?"Editar préstamo":"Nuevo préstamo")+`<form id="floan" data-id="${esc(l.id||"")}"><div class="seg full" role="group" style="grid-template-columns:1fr 1fr"><button type="button" data-act="loanDir" data-d="out" aria-pressed="${dir==="out"}">Yo presté</button><button type="button" data-act="loanDir" data-d="in" aria-pressed="${dir!=="out"}">Me prestaron</button></div><input type="hidden" name="dir" value="${dir}">
  <label><span data-who>${dir==="out"?"¿A quién le prestaste?":"¿Quién te prestó?"}</span><input name="who" required maxlength="50" list="lwho" value="${esc(l.who||"")}" placeholder="Ej. Sofía, Banco, Mamá" autocomplete="off"><datalist id="lwho">${[...new Set((RL()).map(x=>x.who))].map(n=>`<option value="${esc(n)}">`).join("")}</datalist></label><small class="sub" style="margin-top:-6px">Si escribes el mismo nombre que otro préstamo, se suman.</small>
  <div class="r2"><label>Monto<input name="amount" type="number" inputmode="decimal" step="0.01" min="0.01" required value="${money(l.amount)}"></label><label>Fecha<input name="date" type="date" required value="${l.date||TODAY}"></label></div>
  <label>Fecha acordada para pagar (opcional)<input name="due" type="date" value="${l.due||""}"></label><label>Descripción<textarea name="notes" maxlength="300" rows="2" placeholder="Ej. Para el enganche del coche; me paga en 3 partes">${esc(l.notes||"")}</textarea></label>
  <p class="err"></p><div class="r2"><button class="pri" type="submit">Guardar</button>${l.id?`<button type="button" data-act="delLoan" data-id="${esc(l.id)}">Borrar préstamo</button>`:`<button type="button" data-act="closeM">Cancelar</button>`}</div></form>`)}
async function loanSave(f){const ex=f.dataset.id?(D().loans||[]).find(x=>x.id===f.dataset.id):null;const amount=toC(val(f,"amount"));if(!amount)return ferr(f,"Escribe el monto.");if(!val(f,"who"))return ferr(f,"Escribe con quién es el préstamo.");
  const l={id:ex?ex.id:gid(),dir:val(f,"dir"),who:val(f,"who"),amount,date:val(f,"date")||TODAY,due:val(f,"due")||null,notes:val(f,"notes"),pays:ex?ex.pays||[]:[]};closeM();try{await put("loans",l);toast("Préstamo guardado.")}catch(e){fail()}}
const groupOf=l=>(D().loans||[]).filter(x=>lkey(x)===lkey(l)).sort((a,b)=>a.date.localeCompare(b.date));
const groupLeft=l=>groupOf(l).reduce((s,x)=>s+loanLeft(x),0);
function loanPayForm(l){const gl=groupLeft(l);openM(mHead((l.dir==="out"?"Abono de ":"Abono a ")+l.who)+`<form id="flpay" data-id="${esc(l.id)}"><div class="r2"><label>Cantidad<input name="a" type="number" inputmode="decimal" step="0.01" min="0.01" max="${gl/100}" required value=""></label><label>Fecha<input name="d" type="date" value="${TODAY}"></label></div><label>${l.dir==="out"?"¿A qué cuenta te pagaron?":"¿De qué cuenta pagaste?"}<select name="acc"><option value="">No mover ninguna cuenta</option>${accOpts((RA().find(a=>!a.arch&&a.kind!=="credito")||{}).id)}</select></label><p class="sub" style="margin:0">Falta ${esc(fm(gl))} en total${groupOf(l).length>1?". El abono se aplica primero al préstamo más antiguo":""}.</p><p class="err"></p><div class="r2"><button class="pri" type="submit">Guardar</button><button type="button" data-act="closeM">Cancelar</button></div></form>`)}
let calK=THISM;
function cardDays(k){const out=[];const [y,m]=k.split("-").map(Number);const cards=D().acc.filter(a=>a.kind==="credito"&&!a.arch);
  cards.forEach((a,ix)=>{const col=(dark()?PALD:PAL)[(ix*3+1)%12];if(a.cut){out.push({d:`${k}-${pad(Math.min(+a.cut,dim(y,m)))}`,t:"cut",a,col})}
    if(a.pay){const c=cardInfo(a);const d=`${k}-${pad(Math.min(+a.pay,dim(y,m)))}`;out.push({d,t:"pay",a,col,amt:c.nextPay===d?c.noInt:null})}});return out}
function monthCal(){const k=calK,[y,m]=k.split("-").map(Number),first=new Date(y,m-1,1),off=(first.getDay()+6)%7,n=dim(y,m),evs=cardDays(k);const cards=D().acc.filter(a=>a.kind==="credito"&&!a.arch);
  let cells="";for(let i=0;i<off;i++)cells+=`<div class="cd out"></div>`;
  for(let d=1;d<=n;d++){const ds=`${k}-${pad(d)}`,e=evs.filter(x=>x.d===ds);cells+=`<div class="cd${ds===TODAY?" today":""}${e.length?" has":""}"><span class="dn">${d}</span>${e.map(x=>`<span class="pill ${x.t}" style="--c:${x.col}" title="${x.t==="cut"?"Corte":"Pago"} ${esc(x.a.name)}"><i></i><span>${x.t==="cut"?"Corte":"Pago"} ${esc(x.a.name)}</span></span>`).join("")}</div>`}
  const list=evs.sort((a,b)=>a.d.localeCompare(b.d)).map(x=>`<div class="ev"><div class="d">${esc(dShort(x.d))}<small>${DOW[pd(x.d).getDay()]}</small></div><div class="t" style="display:flex;gap:10px;align-items:center">${bub(x.t==="cut"?"cal":"card",x.col)}<span>${x.t==="cut"?"Fecha de corte":"Fecha límite de pago"}<small>${esc(x.a.name)}${x.t==="cut"?" · lo que compres después entra al siguiente estado de cuenta":""}</small></span></div><div class="n" style="font-weight:700;white-space:nowrap">${x.amt?"−"+esc(fm(x.amt)):""}</div></div>`).join("");
  return `<div class="card" style="margin-bottom:18px"><div class="head" style="margin-bottom:12px"><div><h2>Cortes y pagos de tus tarjetas</h2><p class="sub">${cards.length?cards.map((a,ix)=>`<span class="dot" style="background:${(dark()?PALD:PAL)[(ix*3+1)%12]}"></span>${esc(a.name)}`).join(" &nbsp; "):"Aún no tienes tarjetas de crédito"}</p></div><div class="mon"><button data-act="calK" data-n="-1" aria-label="Mes anterior">‹</button><span>${esc(mName(k))}</span><button data-act="calK" data-n="1" aria-label="Mes siguiente">›</button></div></div>
  ${cards.length?`<div class="cal"><div class="cw">lun</div><div class="cw">mar</div><div class="cw">mié</div><div class="cw">jue</div><div class="cw">vie</div><div class="cw">sáb</div><div class="cw">dom</div>${cells}</div>
  <div class="leg" style="margin-top:12px"><span><i style="background:var(--mut);border-radius:50%"></i>Corte: círculo</span><span><i style="background:var(--mut)"></i>Pago: relleno</span></div>${list?`<div style="margin-top:6px">${list}</div>`:""}
  ${cards.some(a=>!a.cut||!a.pay)?`<p class="sub">Alguna tarjeta no tiene día de corte o de pago. Agrégalo en Cuentas › Editar.</p>`:""}`:emp("card","Agrega tu tarjeta","Con su día de corte y de pago te las marco aquí cada mes.",`<button data-act="newAcc" data-k="credito">${ic("plus")} Agregar tarjeta</button>`)}</div>`}
function vCalendario(){const ev=events(TODAY,addDays(TODAY,calN)),out=ev.filter(e=>e.sign<0&&!e.msi).reduce((s,e)=>s+e.amt,0),inn=ev.filter(e=>e.sign>0).reduce((s,e)=>s+e.amt,0);const b=n=>`<button data-act="cal" data-n="${n}" aria-pressed="${calN===n}">${n} días</button>`;
  return demoBanner()+head("Calendario financiero","Cortes, pagos y compromisos próximos.","")+monthCal()+`<div class="head" style="margin:8px 0 14px"><h2>Lo que viene</h2><div class="seg">${b(7)}${b(15)}${b(30)}</div></div>`+
  `<div class="grid g3" style="margin-bottom:16px">${tile("Entradas esperadas",`<span class="pos">${esc(f0(inn))}</span>`,`Próximos ${calN} días`)}${tile("Pagos por hacer",`<span class="neg">${esc(f0(out))}</span>`,"Gastos recurrentes y pagos de tarjeta")}${tile("Saldo líquido después",esc(f0(position().liquid+inn-out)),"Estimado")}</div>
  <div class="grid g2"><div class="card"><h2>Próximos ${calN} días</h2><p class="sub">Las mensualidades MSI ya van dentro del pago de la tarjeta; se muestran para que las ubiques.</p>${evList(ev)||emp("cal","Todo tranquilo","No tienes pagos ni ingresos programados en estos días.")}</div>
  <div class="card"><div class="head" style="margin-bottom:6px"><h2>Movimientos programados</h2><button class="sm pri" data-act="newRec">+ Nuevo</button></div><p class="sub">Sueldo, renta, suscripciones… Se quedan pendientes de confirmar cuando llega su fecha, o se registran solos si lo eliges.</p>
  ${D().rec.length?`<table class="stack"><thead><tr><th>Descripción</th><th>Frecuencia</th><th class="n">Monto</th><th></th></tr></thead><tbody>${D().rec.map(r=>`<tr><td>${esc(r.desc)}<br><small style="color:var(--mut)">${esc(accName(r.account))}${r.auto?" · automático":""}${r.paused?" · en pausa":""}</small></td><td>${FREQ[r.freq]||""}</td><td class="n ${r.type==="i"?"pos":"neg"}">${r.type==="i"?"+":"−"}${esc(fm(r.amount,r.currency))}</td><td class="a">${ED(`<button class="sm" data-act="editRec" data-id="${esc(r.id)}">Editar</button>`)}</td></tr>`).join("")}</tbody></table>`:emp("brief","Nada programado aún","Agrega tu sueldo, renta o suscripciones y te recuerdo cuando toquen.")}</div></div>`}

function vAnalisis(){const r=range(per),pr=prevRange(per),f=flows(r),fp=flows(pr),pos=position();
  const sc=spendBy(r,true),sp=spendBy(pr,true),ids=[...new Set([...Object.keys(sc),...Object.keys(sp)])].sort((a,b)=>(sc[b]||0)-(sc[a]||0));
  let fx=0,vr=0;for(const t of D().tx){if(t.type!=="g"||!inR(t,r))continue;if(isFixed(t))fx+=t.base;else vr+=t.base}
  const n12=[...Array(12)].map((_,i)=>shiftM(per.k,i-11)).filter(k=>k<=THISM);const inc12=n12.map(k=>flows(range({mode:"m",k})).i),avgI=inc12.reduce((a,b)=>a+b,0)/Math.max(1,inc12.filter(Boolean).length);
  const proj=[30,60,90].map(n=>{const ev=events(addDays(TODAY,1),addDays(TODAY,n));const i=ev.filter(e=>e.sign>0).reduce((s,e)=>s+e.amt,0),o=ev.filter(e=>e.sign<0&&!e.msi&&!e.credit).reduce((s,e)=>s+e.amt,0);return{n,i,o,end:pos.liquid+i-o}});
  const msiTot=D().msi.reduce((s,m)=>s+msiLeft(m),0);
  return demoBanner()+head("Análisis",esc(r.label)+" comparado con "+esc(pr.label),perBar())+
  `<div class="grid g4" style="margin-bottom:16px">${tile("Ingresos",`<span class="pos">${esc(f0(f.i))}</span>`,`Antes ${esc(f0(fp.i))}`)}${tile("Gastos",`<span class="neg">${esc(f0(f.g))}</span>`,`Antes ${esc(f0(fp.g))}`)}${tile("Tasa de ahorro",f.rate==null?"—":f.rate+"%",fp.rate==null?"":`Antes ${fp.rate}%`)}${tile("Gastos fijos",`${pct(fx,fx+vr)}%`,`${esc(f0(fx))} fijos · ${esc(f0(vr))} variables`)}</div>
  <div class="grid g2" style="margin-bottom:16px"><div class="card"><h2>Comparación por categoría</h2><p class="sub">Este periodo contra el anterior</p><div class="scroll"><table><thead><tr><th>Categoría</th><th class="n">Anterior</th><th class="n">Actual</th><th class="n">Cambio</th></tr></thead><tbody>${ids.map(id=>{const a=sp[id]||0,b=sc[id]||0,c=a?Math.round((b/a-1)*100):null;return `<tr><td><span class="dot" style="background:${catColor(id)}"></span>${esc(catLabel(id))}</td><td class="n">${esc(f0(a))}</td><td class="n">${esc(f0(b))}</td><td class="n ${c>0?"neg":c<0?"pos":""}">${c==null?"nuevo":(c>0?"+":"")+c+"%"}</td></tr>`}).join("")||`<tr><td colspan="4" class="empty">Sin gastos.</td></tr>`}</tbody></table></div></div>
  <div class="card"><h2>Tendencia de gasto</h2><p class="sub">Gasto total por mes, últimos 12 meses</p><div class="fig"><svg id="c_tr" role="img" aria-label="Gasto por mes"></svg></div></div></div>
  <div class="grid g2" style="margin-bottom:16px"><div class="card"><h2>Tasa de ahorro</h2><p class="sub">Por mes, últimos 12 meses</p><div class="fig"><svg id="c_sr" role="img" aria-label="Tasa de ahorro por mes"></svg></div></div>
  <div class="card"><h2>Patrimonio neto</h2><p class="sub">Al cierre de cada mes</p><div class="fig"><svg id="c_nw" role="img" aria-label="Patrimonio neto"></svg></div></div></div>
  <div class="grid g2"><div class="card"><h2>Endeudamiento</h2><p class="sub">Con tus datos actuales</p><dl class="kv"><dt>Deuda total</dt><dd>${esc(f0(pos.debt))}</dd><dt>Deuda / activos</dt><dd>${pos.assets?pct(pos.debt,pos.assets)+"%":"—"}</dd><dt>Deuda / ingreso mensual promedio</dt><dd>${avgI?(pos.debt/avgI).toFixed(1)+" meses":"—"}</dd><dt>MSI por pagar</dt><dd>${esc(f0(msiTot))}</dd><dt>Uso de crédito</dt><dd>${(()=>{let l=0,d=0;D().acc.filter(a=>a.kind==="credito"&&!a.arch).forEach(a=>{const c=cardInfo(a);l+=c.limit;d+=c.debt});return l?pct(d,l)+"% del límite":"—"})()}</dd></dl><p class="sub" style="margin-top:10px">Como referencia, muchos asesores sugieren usar menos del 30% del límite de tus tarjetas.</p></div>
  <div class="card"><h2>Proyección de flujo de efectivo</h2><p class="sub">Saldo líquido hoy ${esc(f0(pos.liquid))} más ingresos programados menos pagos programados</p><table><thead><tr><th>Plazo</th><th class="n">Entradas</th><th class="n">Salidas</th><th class="n">Saldo estimado</th></tr></thead><tbody>${proj.map(p=>`<tr><td>${p.n} días</td><td class="n pos">${esc(f0(p.i))}</td><td class="n neg">${esc(f0(p.o))}</td><td class="n ${p.end<0?"bad":""}" style="font-weight:700">${esc(f0(p.end))}</td></tr>`).join("")}</tbody></table><p class="sub" style="margin-top:10px">Solo considera lo que tienes programado; los gastos del día a día no entran.</p></div></div>`}
function afterAnalisis(){const n12=[...Array(12)].map((_,i)=>shiftM(per.k,i-11)).filter(k=>k<=THISM);if(!n12.length)n12.push(THISM);const fl=n12.map(k=>flows(range({mode:"m",k})));
  chart("c_tr",el=>barsSVG(el,n12.map(mShort),[{name:"Gastos",color:css("--expF"),values:fl.map(x=>x.g)}]));
  chart("c_sr",el=>lineSVG(el,n12.map(mShort),fl.map(x=>x.rate==null?0:x.rate),css("--incF"),v=>Math.round(v)+"%"));
  const ns=netSeries(n12);chart("c_nw",el=>lineSVG(el,n12.map(mShort),ns,css("--acc")))}

function vAjustes(){const S=set(),cs=cats(),top=cs.filter(c=>!c.parent);
  const catLi=c=>`<tr><td>${c.parent?"&nbsp;&nbsp;&nbsp;› ":""}<span class="dot" style="background:${catColor(c.id)}"></span>${esc(c.name)}${c.fixed?` <span class="tag">fijo</span>`:""}${c.arch?` <span class="tag">archivada</span>`:""}</td><td class="a"><button class="sm" data-act="editCat" data-id="${esc(c.id)}">Editar</button></td></tr>`;
  const list=t=>top.filter(c=>c.type===t).map(c=>catLi(c)+cs.filter(x=>x.parent===c.id).map(catLi).join("")).join("");
  return head("Configuración","Nube, categorías, monedas, avisos, importación, exportación y respaldo.")+
  `<div class="grid g2" style="margin-bottom:16px">${Sync.card()}<div class="card"><h2>Contraseña</h2><p class="sub">La app te la pide al abrir y después de 3 minutos sin usarla. También cifra tus datos en este dispositivo y en GitHub: si la olvidas, no se pueden recuperar.</p><form id="fcpw" style="display:grid;gap:10px"><label>Contraseña actual<input name="a" type="password" required autocomplete="current-password"></label><div class="r2"><label>Nueva<input name="p" type="password" required autocomplete="new-password"></label><label>Repítela<input name="p2" type="password" required autocomplete="new-password"></label></div><p class="err"></p><div class="per"><button class="pri" type="submit">Cambiar contraseña</button></div></form></div></div><div class="grid g2" style="margin-bottom:16px"><div class="card"><div class="head" style="margin-bottom:6px"><h2>Categorías</h2><button class="sm pri" data-act="newCat">+ Nueva</button></div><p class="sub">Puedes crear subcategorías y marcar las de gasto fijo (renta, colegiaturas, servicios) para el análisis de fijos contra variables.</p>
   <h3 style="margin:8px 0">Gastos</h3><table><tbody>${list("g")}</tbody></table><h3 style="margin:16px 0 8px">Ingresos</h3><table><tbody>${list("i")}</tbody></table></div>
  <div class="grid" style="align-content:start"><div class="card"><h2>Tipos de cambio</h2><p class="sub">Pesos por cada unidad. Se usan como valor sugerido al registrar; cada movimiento guarda su propio tipo de cambio, así que cambiarlos aquí no altera el historial.</p>
   <div class="r2">${CURS.filter(c=>c!=="MXN").map(c=>`<label>1 ${c} en MXN<input data-rate="${c}" type="number" inputmode="decimal" step="0.0001" min="0" value="${S.rates[c]}"></label>`).join("")}</div></div>
  <div class="card"><h2>Avisos de presupuesto</h2><p class="sub">Porcentajes del límite en los que te aviso.</p><div class="r3">${S.th.map((v,i)=>`<label>Aviso ${i+1}<input data-th="${i}" type="number" min="1" max="300" value="${v}"></label>`).join("")}</div></div>
  <div class="card"><h2>Importar del banco</h2><p class="sub">Sube el CSV o Excel de tu banca en línea. Revisas antes de guardar, se validan fechas y montos y se omiten duplicados.</p><label class="pri" style="display:inline-grid;place-items:center;min-height:44px;border-radius:10px;padding:0 16px;cursor:pointer;color:var(--acci);background:var(--acc);font-weight:600;position:relative">Elegir archivo<input id="imf" type="file" accept=".csv,.txt,.xlsx,.xls" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label><div id="imp"></div></div>
  <div class="card"><h2>Exportar</h2><p class="sub">Todos tus movimientos o un reporte del periodo elegido en Inicio (${esc(range(per).label)}).</p><div class="per"><button data-act="xCsv">CSV</button><button data-act="xXls">Excel</button><button data-act="xPdf">Reporte PDF</button></div></div>
  <div class="card"><h2>Respaldo</h2><p class="sub">Además de la nube, puedes descargar un archivo con todo. Ese archivo no va cifrado, así que guárdalo en un lugar seguro.</p><div class="per"><button class="pri" data-act="xBak">Descargar respaldo</button><label style="display:inline-grid;place-items:center;min-height:44px;border-radius:10px;padding:0 14px;cursor:pointer;border:1px solid var(--line);color:var(--ink);font-weight:600;position:relative">Restaurar respaldo<input id="rsf" type="file" accept=".json" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label></div><div id="rsp"></div></div>
  <div class="card"><h2>Tus datos</h2><p class="sub">${Sync.on()?"Se guardan en este dispositivo y se sincronizan solos con tu repositorio privado de GitHub. Sin internet sigues usando la app y se sube al reconectar.":"Se guardan solo en este dispositivo. Si borras los datos del navegador sin respaldo, se pierden."}</p>${realEmpty()?`<button class="sm" data-act="${demoOff?"demoOn":"nodemo"}">${demoOff?"Ver datos de ejemplo":"Ocultar datos de ejemplo"}</button>`:""}</div></div></div>`}

// ================= almacenamiento =================
const COLS={tx:"",acc:"/lists/accounts",bud:"/lists/budgets",goals:"/lists/goals",rec:"/lists/recurring",msi:"/lists/msi",loans:"/lists/loans",set:"/lists/settings"};
const colRef=c=>db.collection("data/users/"+uid+COLS[c]);
const saveLocal=()=>{Vault.store(R);if(window.Sync&&loaded)Sync.soon()};
let statusMsg="Conectando…";const say=t=>{statusMsg=t;const e=$("stl");if(e)e.textContent=t};
const fail=()=>{say("No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.");toast("No se pudo guardar. Revisa tu conexión.")};
async function put(col,obj){const o=JSON.parse(JSON.stringify(obj));delete o._id;if(mode==="db"){await colRef(col).doc(obj._id||obj.id).set(o)}else{const k=obj._id||obj.id;const i=R[col].findIndex(x=>(x._id||x.id)===k);const v={...o,_id:k,_u:Date.now()};if(R.gone)delete R.gone[col+":"+k];i>=0?R[col][i]=v:R[col].push(v);saveLocal();bump();render()}}
async function del(col,id){if(mode==="db")await colRef(col).doc(id).delete();else{R[col]=R[col].filter(x=>(x._id||x.id)!==id);(R.gone=R.gone||{})[col+":"+id]=Date.now();saveLocal();bump();render()}}
async function putSet(patch){const s={...(R.set||{}),...patch,_u:Date.now()};R.set=s;bump();if(mode==="db")await colRef("set").doc("cfg").set(JSON.parse(JSON.stringify(s)));else saveLocal();render()}
async function putBud(cid,cents){for(const b of R.bud){if(b._id!==cid&&legacyCat(b.cat,"g")===cid)await del("bud",b._id)}if(cents)await put("bud",{_id:cid,id:cid,cat:cid,amountC:cents});else if(R.bud.some(b=>b._id===cid))await del("bud",cid);else{bump();render()}}
function useLocal(msg,o){mode="local";if(o)R={...R,...o};
  loaded=true;say(msg);bump();render();autoRec()}
// ================= contraseña y cifrado =================
const Vault=(()=>{
  const EK="misfinanzas.enc",IT=250000,te=new TextEncoder(),td=new TextDecoder();
  let pw=null,prev=null,key=null,salt=null,q=Promise.resolve();const cache={};
  const b64=u=>{let b="";for(let i=0;i<u.length;i+=32768)b+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(b)};
  const ub=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  async function derive(p,s){const k=await crypto.subtle.importKey("raw",te.encode(p),"PBKDF2",false,["deriveKey"]);return crypto.subtle.deriveKey({name:"PBKDF2",salt:s,iterations:IT,hash:"SHA-256"},k,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])}
  async function keyFor(p,sb){const c=p+"|"+sb;return cache[c]||(cache[c]=await derive(p,ub(sb)))}
  async function seal(k,s,str){const iv=crypto.getRandomValues(new Uint8Array(12));const ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},k,te.encode(str)));return{alg:"AES-GCM-256/PBKDF2-SHA256",it:IT,salt:b64(s),iv:b64(iv),ct:b64(ct)}}
  async function unseal(k,box){return JSON.parse(td.decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:ub(box.iv)},k,ub(box.ct))))}
  const has=()=>!!localStorage.getItem(EK);
  const ready=()=>!!key;
  async function unlock(p){const box=JSON.parse(localStorage.getItem(EK));const k=await keyFor(p,box.salt);const o=await unseal(k,box);pw=p;key=k;salt=ub(box.salt);return o}
  async function setPw(p,obj){if(pw&&pw!==p)prev=pw;salt=crypto.getRandomValues(new Uint8Array(16));key=await derive(p,salt);cache[p+"|"+b64(salt)]=key;pw=p;await store(obj)}
  function store(obj){if(!key)return q;const str=JSON.stringify(obj),k=key,s=salt;q=q.then(async()=>{localStorage.setItem(EK,JSON.stringify(await seal(k,s,str)))}).catch(()=>{});return q}
  // la nube se cifra con la llave de este dispositivo; para abrirla se prueba la contraseña actual y la anterior
  const sealCloud=obj=>seal(key,salt,JSON.stringify(obj));
  async function openCloud(box,p){for(const x of p?[p]:[pw,prev]){if(!x)continue;try{return await unseal(await keyFor(x,box.salt),box)}catch(e){}}throw{code:"pw"}}
  const check=p=>p===pw;
  function wipe(){for(const k of [EK,LK,"misfinanzas.v1","mf.gh","mf.nodemo"])localStorage.removeItem(k)}
  return{has,ready,unlock,setPw,store,sealCloud,openCloud,check,wipe};
})();
const Lock=(()=>{
  let hiddenAt=0;
  document.addEventListener("visibilitychange",()=>{if(!Vault.ready())return;if(document.visibilityState==="hidden")hiddenAt=Date.now();else if(hiddenAt&&Date.now()-hiddenAt>3*60e3)location.reload()});
  const shell=inner=>{let el=$("lock");if(!el){el=document.createElement("div");el.id="lock";document.body.appendChild(el)}el.innerHTML=`<div class="lk"><img src="icons/icon-512.png" alt=""><h1>Mis finanzas</h1>${inner}</div>`;const i=el.querySelector("input");if(i)setTimeout(()=>i.focus(),50);return el};
  const pwIn=(n,ph,ac)=>`<input name="${n}" type="password" required autocomplete="${ac}" placeholder="${ph}" style="min-height:48px">`;
  function plain(){let o=null;try{o=JSON.parse(localStorage.getItem(LK)||"null");if(!o){const v1=JSON.parse(localStorage.getItem("misfinanzas.v1")||"null");if(v1)o={tx:v1.txs||[],bud:Object.entries(v1.budgets||{}).map(([cat,amount])=>({_id:slug(cat),cat,amount})),set:v1.settings||null}}}catch(e){}return o}
  function open(){return new Promise(res=>{
    const enter=()=>{const el=shell(`<p class="sub" style="margin:0">Escribe tu contraseña para entrar.</p><form id="lkf">${pwIn("p","Contraseña","current-password")}<p class="err"></p><button class="pri" type="submit">Entrar</button></form><button class="lnk" type="button" id="lkfor">Olvidé mi contraseña</button>`);
      el.querySelector("#lkf").onsubmit=async e=>{e.preventDefault();const f=e.target,b=f.querySelector("button");b.disabled=true;b.textContent="Abriendo…";try{const o=await Vault.unlock(f.elements.p.value);el.remove();res(o)}catch(x){b.disabled=false;b.textContent="Entrar";f.querySelector(".err").textContent="Contraseña incorrecta.";f.elements.p.select()}};
      el.querySelector("#lkfor").onclick=forgot};
    const forgot=()=>{const el=shell(`<p style="margin:0;text-align:left">Tus datos están cifrados con tu contraseña y <b>no hay forma de recuperarlos sin ella</b>, ni aquí ni en GitHub. Si de verdad la perdiste, puedes borrar este dispositivo y empezar de cero.</p><form id="lkw"><label>Escribe BORRAR para confirmar<input name="w" autocomplete="off" autocapitalize="characters"></label><p class="err"></p><button type="submit" style="color:var(--bad)">Borrar este dispositivo</button></form><button class="lnk" type="button" id="lkback">Mejor intento otra vez</button>`);
      el.querySelector("#lkback").onclick=enter;el.querySelector("#lkw").onsubmit=e=>{e.preventDefault();if(e.target.elements.w.value.trim().toUpperCase()!=="BORRAR")return e.target.querySelector(".err").textContent="Escribe BORRAR.";Vault.wipe();location.reload()}};
    const create=()=>{const el=shell(`<p class="sub" style="margin:0">Crea una contraseña para entrar a tu app. También cifra tus datos antes de subirlos a GitHub.</p><form id="lkc">${pwIn("p","Contraseña nueva (mínimo 6)","new-password")}${pwIn("p2","Repítela","new-password")}<p class="sub" style="margin:0;color:var(--bad)">Si la olvidas, nadie puede recuperar tus datos. Anótala en un lugar seguro. Usa la misma en tu teléfono y tu computadora.</p><p class="err"></p><button class="pri" type="submit">Crear contraseña</button></form>`);
      el.querySelector("#lkc").onsubmit=async e=>{e.preventDefault();const f=e.target,p=f.elements.p.value,er=f.querySelector(".err");if(p.length<6)return er.textContent="Usa al menos 6 caracteres.";if(p!==f.elements.p2.value)return er.textContent="No coinciden.";
        const o=plain()||{};await Vault.setPw(p,{...o});localStorage.removeItem(LK);localStorage.removeItem("misfinanzas.v1");el.remove();res(o)}};
    Vault.has()?enter():create()})}
  return{open};
})();
async function changePw(f){const a=val(f,"a"),p=val(f,"p"),p2=val(f,"p2");if(!Vault.check(a))return ferr(f,"Tu contraseña actual no es esa.");if(p.length<6)return ferr(f,"Usa al menos 6 caracteres.");if(p!==p2)return ferr(f,"Las nuevas no coinciden.");
  await Vault.setPw(p,R);f.reset();ferr(f,"");toast(Sync.on()?"Contraseña cambiada. En tus otros dispositivos te la pedirá en Configuración.":"Contraseña cambiada.");Sync.now()}
// ================= nube: repositorio privado de GitHub =================
const Sync=(()=>{
  const K="mf.gh",FILE="datos.json",CK=["tx","acc","bud","goals","rec","msi","loans"];
  let cfg=null;try{cfg=JSON.parse(localStorage.getItem(K)||"null")}catch(e){}
  let sha=null,timer=null,busy=false,again=false,st="",msg="",lastOk=0,pwBad=false;
  const on=()=>!!(cfg&&cfg.token&&cfg.owner&&cfg.repo);
  const H=()=>({Authorization:"Bearer "+cfg.token,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"});
  const api=(path,opt={})=>fetch(`https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}${path}`,{...opt,cache:"no-store",headers:{...H(),...(opt.headers||{})}});
  const b64e=str=>{const u=new TextEncoder().encode(str);let b="";for(let i=0;i<u.length;i+=32768)b+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(b)};
  const b64d=x=>new TextDecoder().decode(Uint8Array.from(atob(x.replace(/\s/g,"")),c=>c.charCodeAt(0)));
  const key=x=>String(x._id||x.id);
  async function pull(){const r=await api("/contents/"+FILE);if(r.status===404){sha=null;return null}if(!r.ok)throw r;const j=await r.json();sha=j.sha;let t;
    if(j.content&&j.encoding==="base64")t=b64d(j.content);else{const r2=await api("/contents/"+FILE,{headers:{Accept:"application/vnd.github.raw+json"}});if(!r2.ok)throw r2;t=await r2.text()}
    const o=JSON.parse(t);if(o&&o.box)return await Vault.openCloud(o.box);return o&&o.data?o.data:o}
  function merge(L,M){const gone={...(M.gone||{})};for(const[k,v]of Object.entries(L.gone||{}))if(!gone[k]||v>gone[k])gone[k]=v;
    const cut=Date.now()-200*864e5;for(const k in gone)if(gone[k]<cut)delete gone[k];
    const out={gone};for(const c of CK){const m=new Map();for(const x of[...(Array.isArray(M[c])?M[c]:[]),...(Array.isArray(L[c])?L[c]:[])]){if(!x||!(x._id||x.id))continue;const k=key(x),p=m.get(k);if(!p||(x._u||0)>=(p._u||0))m.set(k,x)}
      out[c]=[...m.values()].filter(x=>{const g=gone[c+":"+key(x)];return!g||(x._u||0)>g})}
    const a=L.set,b=M.set;out.set=!a?(b||null):!b?a:((a._u||0)>=(b._u||0)?a:b);return out}
  const canon=d=>{d=d||{};const o={};for(const c of CK)o[c]=(Array.isArray(d[c])?d[c]:[]).slice().sort((x,y)=>key(x)<key(y)?-1:1);o.set=d.set||null;o.gone=Object.keys(d.gone||{}).sort().map(k=>[k,d.gone[k]]);return JSON.stringify(o)};
  const text=()=>st==="sync"?"Sincronizando…":st==="pend"?"Cambios por subir…":st==="off"?"Sin internet. Tus cambios se guardan aquí y se suben al reconectar.":st==="err"?msg:lastOk?"Todo sincronizado ("+new Date(lastOk).toLocaleTimeString("es-MX",{hour:"numeric",minute:"2-digit"})+").":"";
  function show(s,m){st=s;if(m!=null)msg=m;const e=document.getElementById("ghst");if(e){e.textContent=text();e.className="sub"+(s==="err"?" err":"")}const d=document.getElementById("ghdot");if(d)d.dataset.s=s}
  async function now(manual){if(!on()||!Vault.ready())return;clearTimeout(timer);timer=null;if(busy){again=true;return}if(!navigator.onLine){show("off");if(manual)toast("Sin internet. Se sube al reconectar.");return}
    busy=true;show("sync");
    try{for(let t=0;t<4;t++){const rem=await pull()||{};const out=merge(R,rem),co=canon(out);
        if(co!==canon(R)){for(const c of CK)R[c]=out[c];R.set=out.set;R.gone=out.gone;Vault.store(R);bump();render()}
        if(co===canon(rem))break;
        const body={message:"Sincronización "+new Date().toISOString().slice(0,16).replace("T"," "),content:b64e(JSON.stringify({app:"mis-finanzas",version:4,cifrado:true,actualizado:new Date().toISOString(),box:await Vault.sealCloud(out)}))};if(sha)body.sha=sha;
        const r=await api("/contents/"+FILE,{method:"PUT",body:JSON.stringify(body)});if(r.status===409||r.status===422){if(t===3)throw r;continue}if(!r.ok)throw r;sha=(await r.json()).content.sha;break}
      lastOk=Date.now();if(pwBad){pwBad=false;render()}show("ok");if(manual)toast("Sincronizado con tu GitHub.")}
    catch(e){const s=e&&e.status;const m=e&&e.code==="pw"?"Tus datos en la nube tienen otra contraseña. Escríbela abajo para usarla también en este dispositivo.":s===401?"Tu token ya no sirve (venció o lo borraste). Toca «Cambiar token» y pega uno nuevo.":s===403||s===404?"No tengo permiso para escribir en ese repositorio. Revisa que el token tenga «Contents: Read and write» en él.":"No se pudo sincronizar ahora. Lo intento otra vez solo.";show("err",m);if(e&&e.code==="pw"&&!pwBad){pwBad=true;render()}if(manual)toast(m)}
    finally{busy=false;if(again){again=false;soon()}}}
  function soon(){if(!on()||!Vault.ready())return;clearTimeout(timer);show("pend");timer=setTimeout(()=>now(),2500)}
  function start(){if(!on())return;now();}
  addEventListener("online",()=>now());
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")now();else if(timer)now()});
  setInterval(()=>{if(document.visibilityState==="visible")now()},90000);
  async function connect(f){const owner=val(f,"o").replace(/^@/,""),repo=val(f,"r"),token=val(f,"t")||(cfg&&cfg.token)||"";
    if(!owner||!repo||!token)return ferr(f,"Llena los tres campos.");const b=f.querySelector("button[type=submit]");b.disabled=true;b.textContent="Revisando…";
    try{const r=await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,{cache:"no-store",headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json"}});
      if(r.status===401)throw"El token no es válido. Cópialo otra vez completo.";if(r.status===404)throw"No encuentro ese repositorio con ese token. Revisa el nombre y que el token tenga acceso a él.";if(!r.ok)throw"GitHub no respondió bien. Inténtalo de nuevo.";
      const j=await r.json();if(!j.private)throw"Ese repositorio es público y cualquiera vería tus datos. Usa un repositorio privado.";if(j.permissions&&j.permissions.push===false)throw"El token solo puede leer. Dale «Contents: Read and write».";
      cfg={owner:j.owner.login,repo:j.name,token};localStorage.setItem(K,JSON.stringify(cfg));sha=null;Sync.edit=false;say("Guardado en este dispositivo y en tu GitHub privado.");render();await now(true)}
    catch(e){b.disabled=false;b.textContent="Conectar";ferr(f,typeof e==="string"?e:"No me pude conectar. Revisa tu internet.")}}
  function off(){if(!confirmOff())return;localStorage.removeItem(K);cfg=null;st="";say("Guardado solo en este dispositivo.");render();toast("Desconectado. Tus datos siguen en este dispositivo y en GitHub.")}
  let armed=0;const confirmOff=()=>{if(Date.now()-armed<4000)return true;armed=Date.now();toast("Toca otra vez para desconectar este dispositivo.");return false};
  const own=()=>{const h=location.hostname;return h.endsWith(".github.io")?h.split(".")[0]:""};
  function card(){if(on()&&!Sync.edit)return`<div class="card"><h2>Nube (GitHub)</h2><p class="sub">Conectado a <b>${esc(cfg.owner)}/${esc(cfg.repo)}</b>, que es privado. Cada cambio se sube solo en unos segundos y tus otros dispositivos lo reciben al abrir la app. GitHub guarda cada versión, así que también es tu historial de respaldos.</p><p id="ghst" class="sub${st==="err"?" err":""}">${esc(text())}</p>${pwBad?`<form id="fghpw" style="display:grid;gap:10px;margin-bottom:10px"><label>Contraseña de tu nube<input name="p" type="password" required autocomplete="current-password"></label><p class="err"></p><button class="pri" type="submit">Usar esta contraseña</button></form>`:""}<div class="per"><button class="pri" data-act="ghNow">Sincronizar ahora</button><button data-act="ghEdit">Cambiar token</button><button data-act="ghOff">Desconectar</button></div></div>`;
    return`<div class="card"><h2>Guardar en la nube (GitHub)</h2><p class="sub">Tus datos se guardan en un repositorio <b>privado</b> de tu GitHub y se sincronizan solos entre teléfono y computadora. Haz esto una vez en cada dispositivo.</p>
    <form id="fgh" style="display:grid;gap:10px"><div class="r2"><label>Usuario de GitHub<input name="o" required autocapitalize="off" autocomplete="off" spellcheck="false" value="${esc(cfg?cfg.owner:own())}"></label><label>Repositorio privado<input name="r" required autocapitalize="off" autocomplete="off" spellcheck="false" value="${esc(cfg?cfg.repo:"mis-finanzas-datos")}"></label></div>
    <label>Token de acceso<input name="t" type="password" ${cfg?"":"required"} autocomplete="off" placeholder="${cfg?"Pega el token nuevo":"github_pat_…"}"></label><p class="sub" style="margin:0">¿Aún no tienes token? <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">Créalo en GitHub</a>: dale acceso solo a este repositorio, con permiso «Contents: Read and write».</p><p class="err"></p><div class="per"><button class="pri" type="submit">Conectar</button>${Sync.edit?`<button type="button" data-act="ghCancel">Cancelar</button>`:""}</div></form></div>`}
  async function adopt(f){const p=val(f,"p"),b=f.querySelector("button");b.disabled=true;b.textContent="Revisando…";
    try{const r=await api("/contents/"+FILE);if(!r.ok)throw 0;const j=await r.json();let t=j.content&&j.encoding==="base64"?b64d(j.content):await (await api("/contents/"+FILE,{headers:{Accept:"application/vnd.github.raw+json"}})).text();const o=JSON.parse(t);
      if(o.box)await Vault.openCloud(o.box,p);await Vault.setPw(p,R);pwBad=false;toast("Listo. Desde ahora entras con esa contraseña en este dispositivo.");render();await now(true)}
    catch(e){b.disabled=false;b.textContent="Usar esta contraseña";ferr(f,e&&e.code==="pw"?"Esa no es la contraseña de tu nube.":"No pude revisar tu nube. Revisa tu internet.")}}
  return{on,start,soon,now,connect,off,card,adopt,edit:false};
})();
window.Sync=Sync;
const init=async()=>{const o=await Lock.open();useLocal(Sync.on()?"Guardado en este dispositivo y en tu GitHub privado.":"Guardado solo en este dispositivo. Conecta tu GitHub en Configuración para tenerlo en la nube.",o);if(!R.gone)R.gone={};Sync.start()};
const tried=new Set();
async function autoRec(){if(demo())return;const ids=new Set(D().tx.map(t=>t.id));for(const r of D().rec){if(!r.auto||r.paused)continue;for(const d of occ(r,addDays(TODAY,-90),TODAY)){const id=recId(r,d);if(ids.has(id)||tried.has(id)||(r.skip||[]).includes(d))continue;tried.add(id);try{await put("tx",recTx(r,d))}catch(e){}}}}
function recTx(r,d){const rate=r.currency==="MXN"?1:rateOf(r.currency);return{id:recId(r,d),v:3,type:r.type,desc:r.desc,amount:r.amount,currency:r.currency||"MXN",rate,base:Math.round(r.amount*rate),account:r.account,to:null,toAmount:null,cat:r.cat,date:d,notes:"",tags:[],rec:r.id,created:Date.now(),updated:Date.now()}}

// ================= formularios =================
const RA=()=>demo()?accounts(R):D().acc;
const accOpts=(sel,filter)=>RA().filter(a=>(!a.arch||a.id===sel)&&(!filter||filter(a))).map(a=>`<option value="${esc(a.id)}"${a.id===sel?" selected":""}>${esc(a.name)}${a.currency!=="MXN"?" ("+a.currency+")":""}</option>`).join("");
const curOpts=sel=>CURS.map(c=>`<option${c===(sel||"MXN")?" selected":""}>${c}</option>`).join("");
const money=v=>v==null||v===""?"":(v/100).toFixed(2);
function openM(html){$("sheet").innerHTML=html;$("modal").classList.add("on");const f=$("sheet").querySelector("input:not([type=hidden]),select");if(f&&matchMedia("(min-width:700px)").matches)f.focus()}
function closeM(){$("modal").classList.remove("on");$("sheet").innerHTML=""}
const mHead=t=>`<div class="hd"><h2>${esc(t)}</h2><button type="button" class="sm" data-act="closeM" aria-label="Cerrar">Cerrar</button></div>`;
const val=(f,n)=>{const e=f.elements[n];return e?(e.type==="checkbox"?e.checked:e.value.trim()):""};
const ferr=(f,m)=>{f.querySelector(".err").textContent=m;return null};

function txForm(t={}){const type=t.type==="t"&&t.id&&!t.account?"d":t.type||"g";const ra=RA();const acc0=t.account||(ra.find(a=>!a.arch&&a.kind!=="credito")||ra.find(a=>!a.arch)||{}).id;const fx=(t.currency&&t.currency!=="MXN")||t.notes||(t.tags||[]).length;
  openM(`<form id="ftx" data-id="${esc(t.id||"")}"><div class="hd"><h2>${t.id?"Editar movimiento":"Nuevo movimiento"}</h2><button type="button" class="ib" data-act="closeM" aria-label="Cerrar">${ic("x")}</button></div>
  <div class="seg full" role="group" aria-label="Tipo" style="grid-template-columns:repeat(2,1fr)">${[["g","Gasto"],["i","Ingreso"],["t","Transferencia"],["d","Depósito"]].map(([v,l])=>`<button type="button" data-act="txType" data-t="${v}" aria-pressed="${type===v}">${l}</button>`).join("")}</div><input type="hidden" name="type" value="${type}">
  <div class="amtbox"><span class="sym">$</span><input name="amount" class="bigamt" type="number" inputmode="decimal" step="0.01" min="0.01" required value="${money(t.amount)}" placeholder="0" aria-label="Cantidad"><select name="currency" class="cursel" aria-label="Moneda">${curOpts(t.currency)}</select></div>
  <div data-show="cat"><div class="fl">Categoría</div><input type="hidden" name="cat" value="${esc(t.cat||"")}"><div class="chips" data-chips></div><div class="chips subc" data-sub></div></div>
  <div class="r2"><label data-show="acc"><span data-lbl>Cuenta</span><select name="account">${accOpts(acc0)}</select></label><label data-show="to"><span data-lblto>Cuenta destino</span><select name="to">${accOpts(t.to||(ra.find(a=>!a.arch&&a.id!==acc0)||{}).id)}</select></label><label data-show="date">Fecha<input name="date" type="date" required value="${t.date||TODAY}"></label></div>
  <label data-show="t">Fecha<input name="date2" type="date" value="${t.date||TODAY}"></label>
  <input name="desc" maxlength="80" value="${esc(t.desc||"")}" placeholder="¿Qué fue? (opcional)" aria-label="Descripción">
  <details class="mopt"${fx?" open":""}><summary>Más opciones</summary><div style="display:grid;gap:12px;margin-top:12px"><label data-show="fx">Tipo de cambio (pesos por 1 <span data-cur></span>)<input name="rate" type="number" inputmode="decimal" step="0.0001" min="0" value="${t.rate&&t.currency!=="MXN"?t.rate:""}"></label>
  <label data-show="tx2">Cantidad que llega a la cuenta destino<input name="toAmount" type="number" inputmode="decimal" step="0.01" min="0" value="${money(t.toAmount)}"></label>
  <div class="r2"><label>Etiquetas<input name="tags" value="${esc((t.tags||[]).join(", "))}" placeholder="viaje, trabajo"></label><label>Notas<input name="notes" maxlength="200" value="${esc(t.notes||"")}"></label></div></div></details>
  <p class="err"></p><button class="pri big" type="submit">${t.id?"Guardar cambios":"Guardar"}</button>${t.id?`<button type="button" class="lnk danger" data-act="delTx" data-id="${esc(t.id)}">Borrar este movimiento</button>`:""}</form>`);txSync()}
function txChips(f){const type=f.elements.type.value;if(type==="t"||type==="d")return;const m=catMap();let sel=f.elements.cat.value;if(sel&&(!m[sel]||m[sel].type!==type))sel=f.elements.cat.value="";
  const top=sel?topCat(sel):"";const tops=cats().filter(c=>c.type===type&&!c.parent&&(!c.arch||c.id===top));
  f.querySelector("[data-chips]").innerHTML=tops.map(c=>`<button type="button" class="chip" data-act="pickCat" data-id="${esc(c.id)}" aria-pressed="${c.id===top}">${catBub(c.id)}${esc(c.name)}</button>`).join("");
  const subs=top?cats().filter(c=>c.parent===top&&(!c.arch||c.id===sel)):[];
  f.querySelector("[data-sub]").innerHTML=subs.length?`<span class="fl" style="width:100%">¿Más específico? (opcional)</span>`+subs.map(c=>`<button type="button" class="chip${CATICON[c.id]?"":" sm"}" data-act="pickCat" data-id="${esc(sel===c.id?top:c.id)}" aria-pressed="${c.id===sel}">${CATICON[c.id]?catBub(c.id):""}${esc(c.name)}</button>`).join(""):""}
function txSync(){const f=$("ftx");if(!f)return;const type=f.elements.type.value,cur=f.elements.currency.value;const A={};RA().forEach(a=>A[a.id]=a);
  const show=(k,on)=>f.querySelectorAll(`[data-show="${k}"]`).forEach(e=>e.hidden=!on);
  show("fx",cur!=="MXN");const mv=type==="t"||type==="d";show("t",mv);show("to",mv);show("acc",type!=="d");show("date",!mv);show("cat",!mv);f.querySelector("[data-lblto]").textContent=type==="d"?"¿A qué cuenta entró?":"Cuenta destino";const to=A[f.elements.to.value];const x2=mv&&to&&to.currency!==cur;show("tx2",x2);
  f.querySelector("[data-cur]").textContent=cur;f.querySelector(".sym").textContent=cur==="MXN"?"$":cur==="EUR"?"€":"US$";
  if(cur!=="MXN"&&!f.elements.rate.value)f.elements.rate.value=rateOf(cur);if((cur!=="MXN"||x2))f.querySelector(".mopt").open=true;
  f.querySelector("[data-lbl]").textContent=type==="t"?"Desde":type==="i"?"¿A qué cuenta entró?":"¿Con qué pagaste?";
  if(f.dataset.type!==type){f.dataset.type=type;txChips(f)}}
async function txSave(f){const ex=f.dataset.id?D().tx.find(x=>x.id===f.dataset.id):null;const pick=val(f,"type"),dep=pick==="d",type=dep?"t":pick,amount=toC(val(f,"amount")),cur=val(f,"currency"),rate=cur==="MXN"?1:Number(val(f,"rate"));
  if(!amount||amount<=0)return ferr(f,"Escribe una cantidad mayor a cero.");if(!(rate>0))return ferr(f,"Escribe el tipo de cambio.");const account=dep?"":val(f,"account");if(!dep&&!account)return ferr(f,"Primero crea una cuenta en Cuentas.");
  let to=null,toAmount=null;if(type==="t"){to=val(f,"to");if(!to||to===account)return ferr(f,"Elige una cuenta destino distinta a la de origen.");const A={};RA().forEach(a=>A[a.id]=a);toAmount=A[to]&&A[to].currency!==cur?toC(val(f,"toAmount")):amount;if(!toAmount)return ferr(f,"Escribe cuánto llega a la cuenta destino.")}
  const date=type==="t"?val(f,"date2"):val(f,"date");if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return ferr(f,"Elige una fecha.");if(type!=="t"&&!val(f,"cat"))return ferr(f,"Elige una categoría.");
  const t={...(ex&&!ex.legacy?ex:{}),id:ex?ex.id:gid(),v:3,type,desc:val(f,"desc"),amount,currency:cur,rate,base:Math.round(amount*rate),account,to,toAmount,cat:type==="t"?null:val(f,"cat"),date,notes:val(f,"notes"),tags:val(f,"tags").split(",").map(s=>s.trim().replace(/^#/,"")).filter(Boolean).slice(0,8),created:ex?ex.created||Date.now():Date.now(),updated:Date.now()};
  delete t.legacy;closeM();try{await put("tx",t);const b=D().bud[t.cat]||D().bud[topCat(t.cat)];if(t.type==="g"&&b){const cid=D().bud[t.cat]?t.cat:topCat(t.cat),s=spentOn(cid,range({mode:"m",k:t.date.slice(0,7)}));const p=s/D().bud[cid]*100,th=set().th;toast(p>=th[2]?`Guardado. Te pasaste del presupuesto de ${catLabel(cid)}.`:p>=th[1]?`Guardado. Ya vas en el ${Math.round(p)}% de ${catLabel(cid)}.`:p>=th[0]?`Guardado. Llevas el ${Math.round(p)}% de ${catLabel(cid)}.`:"Guardado.")}else toast("Guardado.")}catch(e){fail()}}

function accForm(a={}){const k=a.kind||"debito";openM(mHead(a.id?"Editar cuenta":"Nueva cuenta")+`<form id="facc" data-id="${esc(a.id||"")}"><div class="r2"><label>Nombre<input name="name" required maxlength="40" value="${esc(a.name||"")}" placeholder="Ej. Nómina Banamex"></label><label>Institución<input name="inst" maxlength="40" value="${esc(a.inst||"")}" placeholder="Ej. Banamex"></label></div>
  <div class="r2"><label>Tipo<select name="kind">${Object.entries(KINDS).map(([v,l])=>`<option value="${v}"${v===k?" selected":""}>${l}</option>`).join("")}</select></label><label>Moneda<select name="currency">${curOpts(a.currency)}</select></label></div>
  <div class="r2"><label><span data-ini>${k==="credito"?"Deuda al empezar":"Saldo inicial"}</span><input name="initial" type="number" inputmode="decimal" step="0.01" value="${a.initial!=null?money(k==="credito"?-a.initial:a.initial):""}" placeholder="0.00"></label><label>Fecha de alta<input name="created" type="date" value="${a.created||TODAY}"></label></div>
  <div data-cc ${k==="credito"?"":"hidden"} style="display:grid;gap:12px"><div class="r2"><label>Límite de crédito<input name="limit" type="number" inputmode="decimal" step="0.01" min="0" value="${money(a.limit)}"></label><label>Pago mínimo (de tu estado de cuenta)<input name="minPay" type="number" inputmode="decimal" step="0.01" min="0" value="${money(a.minPay)}"></label></div>
  <div class="r2"><label>Día de corte<input name="cut" type="number" min="1" max="31" value="${a.cut||""}" placeholder="Ej. 5"></label><label>Día límite de pago<input name="pay" type="number" min="1" max="31" value="${a.pay||""}" placeholder="Ej. 25"></label></div></div>
  ${k!=="credito"?`<label class="chk"><input type="checkbox" name="noAct"${a.name&&noAct(a)?" checked":""}> No contar en Activos ni en Disponible</label>`:""}
  ${a.id?`<label class="chk"><input type="checkbox" name="arch"${a.arch?" checked":""}> Archivar (deja de aparecer, pero conserva su historial)</label>`:""}
  <p class="err"></p><div class="r2"><button class="pri" type="submit">Guardar</button><button type="button" data-act="closeM">Cancelar</button></div></form>`)}
async function accSave(f){const id=f.dataset.id||gid();const kind=val(f,"kind");const ini=toC(val(f,"initial"))||0;const name=val(f,"name");if(!name)return ferr(f,"Escribe un nombre.");
  const a={id,name,inst:val(f,"inst"),kind,currency:val(f,"currency"),initial:kind==="credito"?-Math.abs(ini):ini,created:val(f,"created")||TODAY,arch:!!val(f,"arch")};
  if(f.elements.noAct)a.noAct=f.elements.noAct.checked;
  if(kind==="credito"){a.limit=toC(val(f,"limit"))||0;a.minPay=toC(val(f,"minPay"))||0;a.cut=Math.min(31,Math.max(0,+val(f,"cut")||0))||null;a.pay=Math.min(31,Math.max(0,+val(f,"pay")||0))||null}
  closeM();try{await put("acc",a);toast("Cuenta guardada.")}catch(e){fail()}}

function msiForm(m={},card){const cards=RA().filter(a=>a.kind==="credito");if(!cards.length){openM(mHead("Compra a meses sin intereses")+`<p>Primero agrega tu tarjeta en <b>Nueva cuenta</b> con tipo <b>Crédito</b>.</p><div class="r2"><button class="pri" data-act="newAcc" data-k="credito">Agregar tarjeta</button><button data-act="closeM">Cancelar</button></div>`);return}
  const c0=m.card||card||cards[0].id;const ci=cardInfo(cards.find(a=>a.id===c0)||cards[0]);
  openM(mHead(m.id?"Editar compra a MSI":"Compra a meses sin intereses")+`<form id="fmsi" data-id="${esc(m.id||"")}"><label>¿Qué compraste?<input name="desc" required maxlength="60" value="${esc(m.desc||"")}" placeholder="Ej. Laptop"></label>
  <div class="r2"><label>Monto original<input name="total" type="number" inputmode="decimal" step="0.01" min="0.01" required value="${money(m.total)}"></label><label>Mensualidades<select name="n">${[3,6,9,10,12,13,15,18,24,36,48].map(n=>`<option${n===(m.n||12)?" selected":""}>${n}</option>`).join("")}</select></label></div>
  <div class="r2"><label>Fecha de compra<input name="buy" type="date" required value="${m.buy||TODAY}"></label><label>Primera mensualidad<input name="first" type="date" required value="${m.first||(ci.nextPay?(ci.nextPay>=TODAY&&ci.lastCut===TODAY?ci.nextPay:addMonths(ci.nextPay,1,+(cards.find(a=>a.id===c0)||{}).pay||undefined)):addMonths(TODAY,1))}"></label></div>
  <div class="r2"><label>Tarjeta<select name="card">${accOpts(c0,a=>a.kind==="credito")}</select></label><label>Categoría<select name="cat">${catOptions("g",m.cat||"com")}</select></label></div>
  ${m.id?`<label>Mensualidades ya pagadas<input name="paid" type="number" min="0" max="${m.n}" value="${m.paid||0}"></label>`:`<label>Mensualidades ya pagadas (si es una compra anterior)<input name="paid" type="number" min="0" value="0"></label>`}
  <p class="sub" style="margin:0">Se registra un gasto por el monto total en la tarjeta (así cuenta en tu deuda y en tus gastos de ese mes) y se genera el calendario de mensualidades.</p>
  <p class="err"></p><div class="r2"><button class="pri" type="submit">Guardar</button>${m.id?`<button type="button" data-act="delMsi" data-id="${esc(m.id)}">Borrar compra</button>`:`<button type="button" data-act="closeM">Cancelar</button>`}</div></form>`)}
async function msiSave(f){const id=f.dataset.id||gid();const total=toC(val(f,"total")),n=+val(f,"n");if(!total||total<=0)return ferr(f,"Escribe el monto.");const m={id,desc:val(f,"desc")||"Compra a MSI",total,n,buy:val(f,"buy"),first:val(f,"first"),card:val(f,"card"),cat:val(f,"cat"),paid:Math.min(n,Math.max(0,+val(f,"paid")||0))};
  if(m.first<m.buy)return ferr(f,"La primera mensualidad no puede ser antes de la compra.");
  const t={id:"m_"+id,v:3,type:"g",desc:`${m.desc} (${n} MSI)`,amount:total,currency:"MXN",rate:1,base:total,account:m.card,to:null,toAmount:null,cat:m.cat,date:m.buy,notes:"",tags:["msi"],msi:id,created:Date.now(),updated:Date.now()};
  closeM();try{await put("msi",m);await put("tx",t);toast("Compra a MSI guardada.")}catch(e){fail()}}

function goalForm(g={}){openM(mHead(g.id?"Editar meta":"Nueva meta de ahorro")+`<form id="fgoal" data-id="${esc(g.id||"")}"><label>Nombre<input name="name" required maxlength="50" value="${esc(g.name||"")}" placeholder="Ej. Fondo de emergencia"></label>
  <label>¿Cada cuánto quieres aportar?<select name="freq">${Object.entries(GF).map(([k,v])=>`<option value="${k}"${(g.freq||"m")===k?" selected":""}>${v[0]}</option>`).join("")}</select></label><div class="r2"><label>Monto objetivo<input name="target" type="number" inputmode="decimal" step="0.01" min="1" required value="${money(g.target)}"></label><label>Fecha límite<input name="deadline" type="date" required value="${g.deadline||addMonths(TODAY,12)}"></label></div>
  ${g.id?"":`<label>¿Cuánto llevas ahorrado ya? (opcional)<input name="start" type="number" inputmode="decimal" step="0.01" min="0"></label>`}
  <p class="err"></p><div class="r2"><button class="pri" type="submit">Guardar</button><button type="button" data-act="closeM">Cancelar</button></div></form>`)}
async function goalSave(f){const ex=f.dataset.id?D().goals.find(x=>x.id===f.dataset.id):null;const target=toC(val(f,"target"));if(!target)return ferr(f,"Escribe el monto objetivo.");
  const g={id:ex?ex.id:gid(),name:val(f,"name"),target,deadline:val(f,"deadline"),freq:val(f,"freq")||"m",contribs:ex?ex.contribs||[]:[]};const st=toC(val(f,"start"));if(!ex&&st)g.contribs.push({d:TODAY,a:st});closeM();try{await put("goals",g);toast("Meta guardada.")}catch(e){fail()}}
function contribForm(g){const gi=goalInfo(g);openM(mHead("Aportación a "+g.name)+`<form id="fcon" data-id="${esc(g.id)}" data-left="${gi.left}"><div class="fl" style="margin:0">¿Cada cuánto quieres aportar?</div><div class="seg full" role="group">${Object.entries(GF).map(([k,v])=>`<button type="button" data-act="conFq" data-f="${k}" aria-pressed="${gi.fq===k}">${v[0]}</button>`).join("")}</div><input type="hidden" name="fq" value="${gi.fq}">
  <label>¿Para cuándo quieres juntarlo?<input name="dl" type="date" min="${addDays(TODAY,1)}" value="${g.deadline>TODAY?g.deadline:addMonths(TODAY,6)}"></label>
  <div class="sugbox" data-sug></div>
  <div class="r2"><label>Aportación de hoy<input name="a" type="number" inputmode="decimal" step="0.01" min="0.01" required value=""></label><label>Fecha<input name="d" type="date" value="${TODAY}"></label></div><p class="err"></p><div class="r2"><button class="pri" type="submit">Guardar</button><button type="button" data-act="closeM">Cancelar</button></div></form>`);conSync(true)}
function conSync(fill){const f=$("fcon");if(!f)return;const fq=f.elements.fq.value,dl=f.elements.dl.value||addMonths(TODAY,6),left=+f.dataset.left,sg=sugg(left,dl,fq);
  f.querySelector("[data-sug]").innerHTML=left?`Te sugiero <b>${esc(fm(sg.a))} ${GF[fq][1]}</b><br><small>${sg.n} ${GF[fq][2]} para juntar ${esc(fm(left))} antes del ${esc(dShort(dl))} ${dl.slice(0,4)}</small>`:"¡Ya cumpliste esta meta!";
  if(fill||f.elements.a.dataset.auto==="1"){f.elements.a.value=money(sg.a);f.elements.a.dataset.auto="1"}}

function recForm(r={}){const type=r.type||"g";openM(mHead(r.id?"Editar movimiento programado":"Nuevo movimiento programado")+`<form id="frec" data-id="${esc(r.id||"")}"><div class="r2"><label>Tipo<select name="type"><option value="g"${type==="g"?" selected":""}>Gasto</option><option value="i"${type==="i"?" selected":""}>Ingreso</option></select></label><label>Frecuencia<select name="freq">${Object.entries(FREQ).map(([v,l])=>`<option value="${v}"${(r.freq||"m")===v?" selected":""}>${l}</option>`).join("")}</select></label></div>
  <label>Descripción<input name="desc" required maxlength="60" value="${esc(r.desc||"")}" placeholder="Ej. Renta"></label><div class="r2"><label>Cantidad<input name="amount" type="number" inputmode="decimal" step="0.01" min="0.01" required value="${money(r.amount)}"></label><label>Moneda<select name="currency">${curOpts(r.currency)}</select></label></div>
  <div class="r2"><label>Cuenta o tarjeta<select name="account">${accOpts(r.account)}</select></label><label>Primera fecha<input name="start" type="date" required value="${r.start||TODAY}"></label></div>
  <label>Categoría<select name="cat" data-rc>${catOptions(type,r.cat)}</select></label>
  <label class="chk"><input type="checkbox" name="auto"${r.auto?" checked":""}> Registrar automáticamente en su fecha (si no, queda pendiente de confirmar)</label>
  ${r.id?`<label class="chk"><input type="checkbox" name="paused"${r.paused?" checked":""}> En pausa</label>`:""}
  <p class="err"></p><div class="r2"><button class="pri" type="submit">Guardar</button>${r.id?`<button type="button" data-act="delRec" data-id="${esc(r.id)}">Borrar</button>`:`<button type="button" data-act="closeM">Cancelar</button>`}</div></form>`)}
async function recSave(f){const ex=f.dataset.id?D().rec.find(x=>x.id===f.dataset.id):null;const amount=toC(val(f,"amount"));if(!amount)return ferr(f,"Escribe la cantidad.");if(!val(f,"account"))return ferr(f,"Primero crea una cuenta.");
  const r={id:ex?ex.id:gid(),type:val(f,"type"),desc:val(f,"desc"),amount,currency:val(f,"currency"),account:val(f,"account"),cat:val(f,"cat"),freq:val(f,"freq"),start:val(f,"start"),auto:!!val(f,"auto"),paused:!!val(f,"paused"),skip:ex?ex.skip||[]:[]};closeM();try{await put("rec",r);toast("Guardado.");autoRec()}catch(e){fail()}}

function catForm(c={}){const type=c.type||"g";openM(mHead(c.id?"Editar categoría":"Nueva categoría")+`<form id="fcat" data-id="${esc(c.id||"")}"><div class="r2"><label>Nombre<input name="name" required maxlength="40" value="${esc(c.name||"")}"></label><label>Tipo<select name="type"${c.id?" disabled":""}><option value="g"${type==="g"?" selected":""}>Gasto</option><option value="i"${type==="i"?" selected":""}>Ingreso</option></select></label></div>
  <label>Dentro de (subcategoría)<select name="parent"><option value="">— Es categoría principal —</option>${cats().filter(x=>!x.parent&&x.id!==c.id&&!x.arch).map(x=>`<option value="${esc(x.id)}"${x.id===c.parent?" selected":""}>${esc(x.name)} (${x.type==="i"?"ingreso":"gasto"})</option>`).join("")}</select></label>
  <label class="chk"><input type="checkbox" name="fixed"${c.fixed?" checked":""}> Es gasto fijo</label>${c.id?`<label class="chk"><input type="checkbox" name="arch"${c.arch?" checked":""}> Archivar (ya no aparece al registrar; su historial se conserva)</label>`:""}
  <p class="err"></p><div class="r2"><button class="pri" type="submit">Guardar</button><button type="button" data-act="closeM">Cancelar</button></div></form>`)}
async function catSave(f){const list=cats().map(x=>({...x}));const name=val(f,"name");if(!name)return ferr(f,"Escribe un nombre.");const parent=val(f,"parent")||null;const pc=parent?list.find(x=>x.id===parent):null;
  if(f.dataset.id){const c=list.find(x=>x.id===f.dataset.id);if(parent&&list.some(x=>x.parent===c.id))return ferr(f,"Esta categoría tiene subcategorías; no puede ser subcategoría.");if(pc&&pc.type!==c.type)return ferr(f,"La categoría principal debe ser del mismo tipo.");Object.assign(c,{name,parent,fixed:!!val(f,"fixed"),arch:!!val(f,"arch")})}
  else{const type=pc?pc.type:val(f,"type");let id="c_"+slug(name).slice(0,20);while(list.some(x=>x.id===id))id+="_";list.push({id,name,type,parent,fixed:!!val(f,"fixed"),arch:false})}
  closeM();try{await putSet({categories:list});toast("Categoría guardada.")}catch(e){fail()}}

// ================= importar / exportar =================
const loadJS=(src,test)=>test()?Promise.resolve():new Promise((ok,ko)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=ko;document.head.appendChild(s)});
const loadX=()=>loadJS("https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js",()=>window.XLSX);
const loadPDF=()=>loadJS("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",()=>window.jspdf).then(()=>loadJS("https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js",()=>window.jspdf&&window.jspdf.jsPDF.API.autoTable));
function parseCSV(t,d){const rows=[];let row=[],f="",q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}else if(c==='"')q=true;else if(c===d){row.push(f);f=""}else if(c==="\n"||c==="\r"){if(c==="\r"&&t[i+1]==="\n")i++;row.push(f);rows.push(row);row=[];f=""}else f+=c}if(f||row.length){row.push(f);rows.push(row)}return rows}
function amtC(v){if(typeof v==="number")return Math.round(v*100);let s=String(v??"").trim();if(!s)return null;const neg=/^\(.*\)$/.test(s)||/^-|-$|^\$\s*-/.test(s);s=s.replace(/[^\d.,]/g,"");if(!s)return null;
  const lc=s.lastIndexOf(","),lp=s.lastIndexOf(".");if(lc>=0&&lp>=0)s=lc>lp?s.replace(/\./g,"").replace(",","."):s.replace(/,/g,"");else if(lc>=0)s=/,\d{1,2}$/.test(s)?s.replace(",","."):s.replace(/,/g,"");
  const n=Number(s);return isFinite(n)?Math.round(n*100)*(neg?-1:1):null}
const MON={ene:1,jan:1,feb:2,mar:3,abr:4,apr:4,may:5,jun:6,jul:7,ago:8,aug:8,sep:9,set:9,oct:10,nov:11,dic:12,dec:12};
function dtp(v){if(v instanceof Date&&!isNaN(v))return ymd(v);if(typeof v==="number"&&v>20000&&v<80000){const d=new Date(Math.round((v-25569)*864e5));return `${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())}`}
  const s=String(v??"").trim().toLowerCase();let m,y,mo,d;if(m=s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/))[y,mo,d]=[+m[1],+m[2],+m[3]];else if(m=s.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})/))[d,mo,y]=[+m[1],+m[2],+m[3]];else if(m=s.match(/^(\d{1,2})[-\/. ]+([a-zé]{3,})\.?[-\/. ]+(\d{2,4})/))[d,mo,y]=[+m[1],MON[m[2].slice(0,3)],+m[3]];else return null;
  if(y<100)y+=2000;if(!mo||mo>12||!d||d>31||y<1990||y>2100)return null;return `${y}-${pad(mo)}-${pad(d)}`}
const KW=[["ali_sup",/walmart|soriana|chedraui|costco|sams|superama|aurrera|la comer|\bheb\b|city market|fresko/],["ali_caf",/starbucks|cafe|café|7.?eleven|oxxo/],["ali_res",/rappi|uber ?eats|didi ?food|taco|pizza|mcdonald|burger|kfc|restaur|sushi/],["tra_app",/uber|didi|cabify/],["tra_gas",/gasolin|pemex|shell|\bbp\b/],["tra",/caseta|\bado\b|metro|estacionam|volaris|viva ?aerobus|aerom[eé]xico/],["ser_luz",/cfe|telmex|izzi|totalplay|megacable|telcel|at&t|movistar|agua|naturgy|gas natural/],["ent_sus",/netflix|spotify|disney|hbo|\bmax\b|prime|apple|icloud|google|youtube|openai|anthropic|claude|chatgpt/],["sal",/farmacia|similares|benavides|del ahorro|hospital|doctor|m[eé]dic|dental|laborator/],["com_rop",/zara|h&m|liverpool|palacio de hierro|shein|bershka|pull ?& ?bear|nike|adidas|c&a|suburbia/],["com",/amazon|mercado ?libre|coppel|elektra|best ?buy/],["edu",/colegiatura|universidad|inscripci|librer|gandhi|coursera|udemy|escuela/],["ent",/cin[eé]polis|cinemex|ticketmaster|steam|playstation|xbox|nintendo|\bbar\b/],["ser_ren",/renta|arrendam|hipoteca/],["aho",/ahorro|apartado|cajita|inversi[oó]n|cetes/]];
function autoCat(d,t){d=String(d||"").toLowerCase();const ok=id=>catMap()[id]&&!catMap()[id].arch;if(t==="i"){for(const [id,r] of [["sue",/n[oó]mina|sueldo|salario|payroll/],["bec",/beca/],["ren",/rendimiento|inter[eé]s/]])if(r.test(d)&&ok(id))return id;return ok("oti")?"oti":cats().find(c=>c.type==="i").id}
  for(const [id,r] of KW)if(r.test(d)&&ok(id))return id;return ok("otg")?"otg":cats().find(c=>c.type==="g").id}
const G1=(h,r)=>h.findIndex(x=>r.test(String(x).toLowerCase()));
let pending=null;
async function importFile(file){const box=$("imp");box.innerHTML=`<p class="sub">Leyendo ${esc(file.name)}…</p>`;
  try{let rows;if(/\.xlsx?$/i.test(file.name)){await loadX();const wb=XLSX.read(await file.arrayBuffer(),{type:"array",cellDates:true});rows=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,raw:true,defval:""})}
    else{const buf=await file.arrayBuffer();let text;try{text=new TextDecoder("utf-8",{fatal:true}).decode(buf)}catch(x){text=new TextDecoder("windows-1252").decode(buf)}text=text.replace(/^﻿/,"");const fl=text.split(/\r?\n/).slice(0,10).join("\n"),cnt=d=>fl.split(d).length;rows=parseCSV(text,[",",";","\t","|"].sort((a,b)=>cnt(b)-cnt(a))[0])}
    rows=rows.filter(r=>r.some(x=>String(x).trim()));if(rows.length<2)throw 0;let hi=rows.slice(0,15).findIndex(r=>r.filter(x=>/fecha|date|monto|importe|cargo|abono|concepto|descrip/i.test(String(x))).length>=2);if(hi<0)hi=0;
    const h=rows[hi].map((x,i)=>String(x).trim()||"Columna "+(i+1));const M={f:G1(h,/fecha|date|d[ií]a/),d:G1(h,/descrip|concepto|detalle|movimiento|comercio|referencia/),m:G1(h,/^monto$|importe|amount|cantidad|^monto/),c:G1(h,/cargo|retiro|d[eé]bito|egreso|salida|withdraw/),a:G1(h,/abono|dep[oó]sito|cr[eé]dito|ingreso|entrada|deposit/),t:G1(h,/^tipo$/),cu:G1(h,/^moneda|currency|divisa/)};
    if(M.m>=0&&(M.m===M.c||M.m===M.a))M.m=-1;if(M.m<0&&M.c<0&&M.a<0)M.m=G1(h,/monto|importe|total/);pending={h,data:rows.slice(hi+1),name:file.name,M};impUI()}catch(e){box.innerHTML=`<p class="err">No pude leer ese archivo. Prueba con el CSV o Excel tal como lo descarga tu banco.</p>`}}
function impBuild(){const p=pending,M=p.M,box=$("imp"),flip=box.querySelector("#iflip")?.checked,acc=box.querySelector("#iacc")?.value,cur0=box.querySelector("#icur")?.value||"MXN";const out=[],bad=[];let dup=0;
  const keys=new Set(D().tx.filter(()=>!demo()).map(t=>[t.date,t.type,t.amount,(t.desc||"").toLowerCase()].join("|")));
  p.data.forEach((r,ix)=>{const date=M.f>=0?dtp(r[M.f]):null;if(!date){bad.push(ix);return}let a=null,t=null;
    if(M.m>=0){a=amtC(r[M.m]);if(!a){bad.push(ix);return}const tv=M.t>=0?String(r[M.t]).toLowerCase():"";t=/ingreso|abono|dep/.test(tv)?"i":/gasto|cargo|retiro/.test(tv)?"g":(a<0)!==!!flip?"g":"i";a=Math.abs(a)}
    else{const c=M.c>=0?amtC(r[M.c]):null,b=M.a>=0?amtC(r[M.a]):null;if(c){t="g";a=Math.abs(c)}else if(b){t="i";a=Math.abs(b)}else{bad.push(ix);return}}
    const desc=M.d>=0?String(r[M.d]).trim().slice(0,80):"";const cu=M.cu>=0&&CURS.includes(String(r[M.cu]).trim().toUpperCase())?String(r[M.cu]).trim().toUpperCase():cur0;const rate=rateOf(cu);
    const k=[date,t,a,desc.toLowerCase()].join("|");if(keys.has(k)){dup++;return}keys.add(k);
    out.push({id:gid(),v:3,type:t,desc,amount:a,currency:cu,rate,base:Math.round(a*rate),account:acc,to:null,toAmount:null,cat:autoCat(desc,t),date,notes:"",tags:["importado"],created:Date.now(),updated:Date.now()})});return{out,bad,dup}}
function impUI(){const p=pending,M=p.M,box=$("imp");const keep={acc:box.querySelector("#iacc")?.value,cur:box.querySelector("#icur")?.value,flip:box.querySelector("#iflip")?.checked};
  const opt=(k,l)=>`<label>${l}<select data-im="${k}"><option value="-1">— ninguna —</option>${p.h.map((x,i)=>`<option value="${i}"${M[k]===i?" selected":""}>${esc(x)}</option>`).join("")}</select></label>`;
  box.innerHTML=`<div style="margin-top:14px;display:grid;gap:10px"><h3>${esc(p.name)}: ${p.data.length} filas</h3><p class="sub" style="margin:0">Revisa que cada dato esté en su columna. La categoría se adivina por la descripción y puedes cambiarla después.</p>
  <div class="r2">${opt("f","Fecha")}${opt("d","Descripción")}${opt("m","Monto (una columna)")}${opt("c","Cargos")}${opt("a","Abonos")}<label>Cuenta<select id="iacc">${accOpts(keep.acc)}</select></label><label>Moneda<select id="icur">${curOpts(keep.cur)}</select></label></div>
  <label class="chk"><input type="checkbox" id="iflip"${keep.flip?" checked":""}> Mi banco pone los gastos en positivo</label><div id="iprev"></div></div>`;impPrev()}
function impPrev(){const {out,bad,dup}=impBuild();$("iprev").innerHTML=`<p style="font-weight:600;margin:6px 0">${out.length} movimientos válidos${dup?` · ${dup} duplicados omitidos`:""}${bad.length?` · ${bad.length} filas sin fecha o monto válidos (${bad.slice(0,5).map(i=>"fila "+(i+2)).join(", ")}${bad.length>5?"…":""})`:""}</p>
  ${out.length?`<div class="scroll"><table><thead><tr><th>Fecha</th><th>Descripción</th><th>Categoría</th><th class="n">Monto</th></tr></thead><tbody>${out.slice(0,8).map(t=>`<tr><td>${esc(t.date)}</td><td>${esc(t.desc)}</td><td>${esc(catLabel(t.cat))}</td><td class="n ${t.type==="i"?"pos":"neg"}">${t.type==="i"?"+":"−"}${esc(fm(t.amount,t.currency))}</td></tr>`).join("")}</tbody></table></div>`:""}
  <div class="r2" style="margin-top:10px"><button class="pri" data-act="impGo"${out.length?"":" disabled"}>Importar ${out.length}</button><button data-act="impNo">Cancelar</button></div>`}
async function impGo(btn){const list=impBuild().out;if(!list.length)return;if(!list[0].account){toast("Primero crea una cuenta.");return}btn.disabled=true;let done=0,err=0;const work=list.slice();
  const run=async()=>{while(work.length){const t=work.shift();try{await put("tx",t)}catch(e){err++}done++;btn.textContent=`Guardando ${done} de ${list.length}…`}};await Promise.all([run(),run(),run(),run()]);
  pending=null;const box=$("imp");if(box)box.innerHTML=`<p style="font-weight:600">Resultado: ${done-err} movimientos importados${err?`, ${err} con error (vuelve a importar el mismo archivo; los ya guardados se omiten)`:""}.</p>`}
async function save(name,data){try{const b=data instanceof Blob?data:new Blob([data]);const u=URL.createObjectURL(b);const a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);toast("Descarga lista.")}catch(e){toast("No se pudo descargar. Inténtalo otra vez.")}}
const realTx=()=>demo()?[]:D().tx.slice().sort((a,b)=>a.date.localeCompare(b.date));
const csvCell=v=>{const s=String(v??"");return /[",\n]/.test(s)?`"${s.replace(/"/g,'""')}"`:s};
const TYPEN={i:"Ingreso",g:"Gasto",t:"Transferencia",l:"Abono de préstamo"};
const txRowsX=()=>realTx().map(t=>[t.date,TYPEN[t.type],t.desc,t.amount/100,t.currency,t.rate,t.base/100,accName(t.account),t.to?accName(t.to):"",t.type==="t"||t.type==="l"?"":catLabel(t.cat),(t.tags||[]).join(", "),t.notes||""]);
const TXH=["Fecha","Tipo","Descripción","Cantidad","Moneda","Tipo de cambio","Equivalente MXN","Cuenta","Cuenta destino","Categoría","Etiquetas","Notas"];
async function xCsv(){if(demo()||!D().tx.length){toast("Aún no tienes movimientos propios para exportar.");return}await save(`movimientos-${TODAY}.csv`,"﻿"+[TXH,...txRowsX()].map(r=>r.map(csvCell).join(",")).join("\n"))}
async function xXls(){if(demo()||!D().tx.length){toast("Aún no tienes movimientos propios para exportar.");return}toast("Preparando Excel…");try{await loadX()}catch(e){toast("No se pudo preparar el Excel. Revisa tu conexión.");return}
  const wb=XLSX.utils.book_new(),add=(n,rows,w)=>{const ws=XLSX.utils.aoa_to_sheet(rows);if(w)ws["!cols"]=w.map(x=>({wch:x}));XLSX.utils.book_append_sheet(wb,ws,n)};
  add("Movimientos",[TXH,...txRowsX()],[11,13,32,12,8,10,14,16,16,24,16,24]);
  add("Cuentas",[["Cuenta","Institución","Tipo","Moneda","Saldo inicial","Saldo actual","Archivada"],...D().acc.map(a=>[a.name,a.inst||"",KINDS[a.kind],a.currency,(a.initial||0)/100,balance(a)/100,a.arch?"Sí":""])],[20,16,10,8,14,14,10]);
  const ms=[...new Set(realTx().map(t=>t.date.slice(0,7)))].sort();add("Resumen mensual",[["Mes","Ingresos","Gastos","Ahorro","Te sobró","Tasa de ahorro %","Patrimonio neto al cierre"],...ms.map(k=>{const f=flows(range({mode:"m",k}));return[k,f.i/100,f.g/100,f.s/100,f.net/100,f.rate??"",position(k>=THISM?TODAY:monEnd(k)).net/100]})],[10,14,14,14,14,16,22]);
  add("Presupuestos",[["Categoría","Límite mensual","Gastado este mes","Disponible"],...Object.entries(D().bud).filter(([,b])=>b).map(([id,b])=>{const s=spentOn(id,range({mode:"m",k:THISM}));return[catLabel(id),b/100,s/100,(b-s)/100]})],[28,14,16,14]);
  add("Metas",[["Meta","Objetivo","Ahorrado","Falta","Fecha límite","Aportación sugerida","Frecuencia"],...D().goals.map(g=>{const i=goalInfo(g);return[g.name,g.target/100,i.saved/100,i.left/100,g.deadline,i.sug/100,GF[i.fq][0]]})],[24,12,12,12,12,24]);
  add("MSI",[["Compra","Tarjeta","Mensualidad #","Fecha","Importe","Estado"],...D().msi.flatMap(m=>msiPlan(m).map(x=>[m.desc,accName(m.card),`${x.k} de ${m.n}`,x.d,x.a/100,x.st]))],[22,16,12,11,12,10]);
  await save(`mis-finanzas-${TODAY}.xlsx`,new Blob([XLSX.write(wb,{bookType:"xlsx",type:"array"})]))}
async function xPdf(){toast("Preparando reporte…");try{await loadPDF()}catch(e){toast("No se pudo preparar el PDF. Revisa tu conexión.");return}
  const {jsPDF}=window.jspdf,doc=new jsPDF({unit:"pt",format:"letter"}),r=range(per),f=flows(r),pos=position(),W=doc.internal.pageSize.getWidth();
  doc.setFillColor(0,34,68);doc.rect(0,0,W,86,"F");doc.setTextColor(232,239,248);doc.setFont("helvetica","bold");doc.setFontSize(20);doc.text("Reporte financiero personal",40,44);doc.setFont("helvetica","normal");doc.setFontSize(11);doc.text(`${r.label} · generado el ${dShort(TODAY)} ${TODAY.slice(0,4)}${demo()?" · datos de ejemplo":""}`,40,66);
  doc.setTextColor(16,28,45);const opt={theme:"grid",headStyles:{fillColor:[222,231,237],textColor:[0,34,68],fontStyle:"bold"},styles:{fontSize:9,cellPadding:5},margin:{left:40,right:40}};let y=110;
  const T=(title,head,body,colR)=>{doc.setFont("helvetica","bold");doc.setFontSize(13);if(y>680){doc.addPage();y=50}doc.text(title,40,y);doc.autoTable({...opt,startY:y+8,head:[head],body,columnStyles:Object.fromEntries((colR||[]).map(i=>[i,{halign:"right"}]))});y=doc.lastAutoTable.finalY+28};
  T("Resumen",["Indicador","Valor"],[["Patrimonio neto",f0(pos.net)],["Balance total de cuentas",f0(pos.assets)],["Deudas pendientes",f0(pos.debt)],["Dinero disponible (30 días)",f0(pos.spend-commitments(30))],["En cuentas de ahorro e inversión",f0(pos.saved)],["Ingresos del periodo",fm(f.i)],["Gastos del periodo",fm(f.g)],["Ahorro del periodo",fm(f.s)],["Te sobró",fm(f.net)],["Tasa de ahorro",f.rate==null?"—":f.rate+"%"]],[1]);
  T("Cuentas",["Cuenta","Tipo","Saldo"],D().acc.filter(a=>!a.arch).map(a=>[a.name,KINDS[a.kind],fm(balance(a),a.currency)]),[2]);
  const sp=spendBy(r,true),tot=f.g;T("Gastos por categoría",["Categoría","Monto","%"],Object.entries(sp).sort((a,b)=>b[1]-a[1]).map(([id,v])=>[catLabel(id),fm(v),pct(v,tot)+"%"]),[1,2]);
  const B=D().bud,mk=per.mode==="m"?per.k:THISM,mr=range({mode:"m",k:mk});const bb=Object.entries(B).filter(([,b])=>b).map(([id,b])=>{const s=spentOn(id,mr);return[catLabel(id),fm(b),fm(s),fm(b-s),pct(s,b)+"%"]});if(bb.length)T(`Presupuesto contra real (${mName(mk)})`,["Categoría","Límite","Gastado","Disponible","Uso"],bb,[1,2,3,4]);
  const ev=events(TODAY,addDays(TODAY,30)).filter(e=>e.amt);if(ev.length)T("Próximos 30 días",["Fecha","Concepto","Tipo","Monto"],ev.map(e=>[e.d,e.title,e.kind,(e.sign>0?"+":"−")+fm(e.amt)]),[3]);
  await save(`reporte-finanzas-${TODAY}.pdf`,doc.output("arraybuffer"))}
async function xBak(){if(realEmpty()&&!R.bud.length&&!R.set){toast("Aún no hay datos que respaldar.");return}const clean=a=>a.map(x=>{const o={...x};return o});await save(`respaldo-mis-finanzas-${TODAY}.json`,JSON.stringify({app:"mis-finanzas",version:3,fecha:TODAY,data:{tx:clean(R.tx),acc:clean(R.acc),bud:clean(R.bud),goals:clean(R.goals),rec:clean(R.rec),msi:clean(R.msi),loans:clean(R.loans||[]),set:R.set}},null,1))}
async function restore(file){const box=$("rsp");let o;try{o=JSON.parse(await file.text());if(o.app!=="mis-finanzas")throw 0;if(o.box){try{o={...o,version:3,fecha:(o.actualizado||"").slice(0,10),data:await Vault.openCloud(o.box)}}catch(x){box.innerHTML=`<p class="err">Ese respaldo tiene otra contraseña.</p>`;return}}}catch(e){box.innerHTML=`<p class="err">Ese archivo no es un respaldo de Mis finanzas.</p>`;return}
  const d=o.version>=3?o.data:{tx:o.txs||[],acc:[],bud:Object.entries(o.budgets||{}).map(([cat,amount])=>({_id:slug(cat),cat,amount})),goals:[],rec:[],msi:[],set:o.settings||null};
  const ok=k=>(Array.isArray(d[k])?d[k]:[]).filter(x=>x&&typeof(x._id||x.id)==="string"&&String(x._id||x.id).length<=60);
  const n=ok("tx").length;box.innerHTML=`<p>Respaldo del ${esc(o.fecha||"")}: ${n} movimientos, ${ok("acc").length} cuentas, ${ok("goals").length} metas. Se agregan a lo que tienes; lo que ya exista se actualiza.</p><button class="pri" id="rgo">Restaurar</button>`;
  $("rgo").onclick=async()=>{$("rgo").disabled=true;let done=0,err=0;const work=[];for(const k of ["acc","bud","goals","rec","msi","loans","tx"])for(const x of ok(k))work.push([k,{...x,_id:String(x._id||x.id)}]);
    const run=async()=>{while(work.length){const [k,x]=work.shift();try{await put(k,x)}catch(e){err++}done++;$("rgo").textContent=`Restaurando ${done}…`}};await Promise.all([run(),run(),run(),run()]);
    try{if(d.set)await putSet(d.set)}catch(e){err++}box.innerHTML=`<p style="font-weight:600">Respaldo restaurado${err?` con ${err} errores; inténtalo de nuevo`:""}.</p>`}}

// ================= render y eventos =================
function toast(m,undo){$("tmsg").textContent=m;$("undo").hidden=!undo;$("toast").classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>$("toast").classList.remove("on"),undo?6000:3500)}
let lastRoute="";
function render(){const rt=route(),v=$("view");const ae=document.activeElement,keep=ae&&v.contains(ae)?(ae.id?"#"+ae.id:ae.dataset.bud?`[data-bud="${CSS.escape(ae.dataset.bud)}"]`:null):null,sel=keep&&ae.selectionStart!=null?[ae.selectionStart,ae.selectionEnd]:null;
  document.querySelectorAll(".side a,.bnav a,.more a").forEach(a=>a.getAttribute("href")==="#"+rt?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
  const pc=loaded?pendingRec().length:0;document.querySelectorAll("[data-pend]").forEach(b=>{b.hidden=!pc;b.textContent=pc});
  for(const k in DRAW)delete DRAW[k];ro.disconnect();
  const views={inicio:vInicio,movimientos:vMovimientos,cuentas:vCuentas,presupuestos:vPresupuestos,metas:vMetas,prestamos:vPrestamos,calendario:vCalendario,analisis:vAnalisis,ajustes:vAjustes};
  try{v.innerHTML=(loaded?views[rt]():head(ROUTES[rt],"Cargando tus datos…"))+`<p class="st" id="stl">${esc(statusMsg)}</p>`;
    if(loaded){if(rt==="inicio")afterInicio();if(rt==="presupuestos")afterPresupuestos();if(rt==="analisis")afterAnalisis();if(rt==="ajustes"&&pending)impUI()}}
  catch(e){console.error(e);v.innerHTML=head(ROUTES[rt],"Algo salió mal al mostrar esta sección.")+`<p class="err">${esc(e.message)}</p>`}
  if(rt!==lastRoute){window.scrollTo(0,0);lastRoute=rt}
  if(keep){const e=v.querySelector(keep);if(e){e.focus({preventScroll:true});if(sel)try{e.setSelectionRange(sel[0],sel[1])}catch(x){}}}}
window.addEventListener("hashchange",()=>{$("more").classList.remove("on");render()});
let mq=matchMedia("(prefers-color-scheme: dark)");mq.addEventListener&&mq.addEventListener("change",render);
new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
document.addEventListener("click",async e=>{const b=e.target.closest("[data-act]");if(!b){if(!e.target.closest("#more,.bnav"))$("more").classList.remove("on");if(e.target===$("modal"))closeM();return}
  const a=b.dataset.act,id=b.dataset.id,find=(c)=>D()[c].find(x=>x.id===id);
  switch(a){
  case "more":$("more").classList.toggle("on");break;
  case "closeM":closeM();break;
  case "newTx":txForm();break;
  case "txType":{const f=$("ftx");const dv="td".includes(f.elements.type.value)?f.elements.date2.value:f.elements.date.value;f.elements.date.value=f.elements.date2.value=dv;f.elements.type.value=b.dataset.t;f.querySelectorAll("[data-act=txType]").forEach(x=>x.setAttribute("aria-pressed",x===b));txSync();break}
  case "editTx":{const t=find("tx");if(!t)break;if(t.type==="l"){openM(mHead(t.desc)+`<p>${esc(fm(t.amount))} el ${esc(dShort(t.date))} · ${esc(accName(t.account))}</p><p class="sub">Este movimiento es un abono de un préstamo. Si lo borras, también se quita el abono del préstamo.</p><div class="r2"><a class="btn" href="#prestamos" data-act="closeM">Ver préstamo</a><button type="button" data-act="delTx" data-id="${esc(t.id)}">Borrar abono</button></div>`);break}if(t.msi){const m=D().msi.find(x=>x.id===t.msi);if(m){msiForm(m);break}}txForm(t);break}
  case "delTx":{const t=find("tx");if(!t)break;closeM();if(t.type==="l"){const l=(D().loans||[]).find(x=>x.id===t.loan);try{if(l)await put("loans",{...l,pays:(l.pays||[]).filter(p=>p.tx!==t.id)});await del("tx",t.id);toast("Abono borrado.")}catch(x){fail()}break}if(t.msi){toast("Esta compra es a MSI: bórrala desde Cuentas, en la compra a meses.");break}const raw=R.tx.find(x=>(x._id||x.id)===id);try{await del("tx",id);lastDel=raw;toast("Movimiento borrado.",true)}catch(x){fail()}break}
  case "recOk":{const r=find("rec");if(r)try{await put("tx",recTx(r,b.dataset.d));toast("Confirmado.")}catch(x){fail()}break}
  case "recSkip":{const r=find("rec");if(r)try{await put("rec",{...r,skip:[...(r.skip||[]),b.dataset.d].slice(-60)})}catch(x){fail()}break}
  case "per":per.mode=b.dataset.m;if(per.mode==="q"&&per.k===THISM)per.h=+TODAY.slice(8)<=15?1:2;render();break;
  case "perShift":if(per.mode==="q"){const n=+b.dataset.n;if(n>0){if(per.h===1)per.h=2;else{per.h=1;per.k=shiftM(per.k,1)}}else{if(per.h===2)per.h=1;else{per.h=2;per.k=shiftM(per.k,-1)}}render();break}per.k=shiftM(per.k,(+b.dataset.n)*(per.mode==="y"?12:per.mode==="m"?1:+per.mode));render();break;
  case "fm":filt.k=shiftM(filt.k||THISM,+b.dataset.n);render();break;
  case "fOpen":filt.open=!filt.open;render();break;
  case "fClear":filt.type=filt.acc=filt.cat="";render();break;
  case "pickCat":{const f=$("ftx")||$("frec");if(!f)break;f.elements.cat.value=id;txChips(f);break}
  case "fAll":filt.k=filt.k?"":THISM;render();break;
  case "nodemo":demoOff=true;try{localStorage.setItem("mf.nodemo","1")}catch(x){}bump();render();break;
  case "demoOn":demoOff=false;try{localStorage.removeItem("mf.nodemo")}catch(x){}bump();render();break;
  case "viewAcc":filt={q:"",type:"",acc:id,cat:"",k:""};location.hash="#movimientos";break;
  case "newAcc":accForm(b.dataset.k?{kind:b.dataset.k}:{});{const f=$("facc");if(f&&b.dataset.k){f.querySelector("[data-cc]").hidden=false;f.querySelector("[data-ini]").textContent="Deuda al empezar"}}break;
  case "editAcc":{const x=find("acc");if(x)accForm(x);break}
  case "payCard":{const c=D().acc.find(x=>x.id===id);const src=RA().find(x=>!x.arch&&x.kind!=="credito");txForm({type:"t",to:id,account:src&&src.id,amount:+b.dataset.v||null,desc:"Pago "+(c?c.name:"tarjeta")});break}
  case "newMsi":msiForm({},id);break;
  case "editMsi":{const m=find("msi");if(m)msiForm(m);break}
  case "delMsi":{const m=find("msi");if(!m)break;closeM();try{await del("msi",m.id);await del("tx","m_"+m.id);toast("Compra a MSI borrada.")}catch(x){fail()}break}
  case "msiPaid":case "msiUnpaid":{const m=find("msi");if(m)try{await put("msi",{...m,paid:Math.min(m.n,Math.max(0,(m.paid||0)+(a==="msiPaid"?1:-1)))})}catch(x){fail()}break}
  case "bk":bk=shiftM(bk,+b.dataset.n);render();break;
  case "newGoal":goalForm();break;
  case "editGoal":{const g=find("goals");if(g)goalForm(g);break}
  case "delGoal":{const g=find("goals");if(!g)break;if(b.dataset.sure){try{await del("goals",g.id);toast("Meta borrada.")}catch(x){fail()}}else{b.dataset.sure="1";b.textContent="¿Seguro? Toca otra vez";setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent="Borrar"}},4000)}break}
  case "contrib":{const g=find("goals");if(g)contribForm(g);break}
  case "delContrib":{const g=find("goals");if(!g)break;const i=(g.contribs||[]).findIndex(c=>c.d===b.dataset.d&&+c.a===+b.dataset.a);if(i<0)break;const cs=g.contribs.slice();cs.splice(i,1);try{await put("goals",{...g,contribs:cs})}catch(x){fail()}break}
  case "cal":calN=+b.dataset.n;render();break;
  case "newLoan":loanForm(b.dataset.who?{who:b.dataset.who,dir:b.dataset.d}:{});break;
  case "editLoan":{const l=find("loans");if(l)loanForm(l);break}
  case "loanPay":{const l=find("loans");if(l)loanPayForm(l);break}
  case "loanDir":{const f=$("floan");f.elements.dir.value=b.dataset.d;f.querySelectorAll("[data-act=loanDir]").forEach(x=>x.setAttribute("aria-pressed",x===b));f.querySelector("[data-who]").textContent=b.dataset.d==="out"?"¿A quién le prestaste?":"¿Quién te prestó?";break}
  case "delLoan":{closeM();try{await del("loans",id);toast("Préstamo borrado.")}catch(x){fail()}break}
  case "delLoanPay":{const l=find("loans");if(!l)break;const ps=(l.pays||[]).slice();const i=ps.findIndex(p=>p.d===b.dataset.d&&+p.a===+b.dataset.a);if(i<0)break;const rm=ps.splice(i,1)[0];try{await put("loans",{...l,pays:ps});if(rm&&rm.tx)await del("tx",rm.tx)}catch(x){fail()}break}
  case "conFq":{const f=$("fcon");f.elements.fq.value=b.dataset.f;f.querySelectorAll("[data-act=conFq]").forEach(x=>x.setAttribute("aria-pressed",x===b));conSync();break}
  case "calK":calK=shiftM(calK,+b.dataset.n);render();break;
  case "newRec":recForm();break;
  case "editRec":{const r=find("rec");if(r)recForm(r);break}
  case "delRec":{closeM();try{await del("rec",id);toast("Movimiento programado borrado. Los ya registrados se conservan.")}catch(x){fail()}break}
  case "newCat":catForm();break;
  case "editCat":{const c=cats().find(x=>x.id===id);if(c)catForm(c);break}
  case "impGo":impGo(b);break;
  case "impNo":pending=null;$("imp").innerHTML="";break;
  case "xCsv":xCsv();break;case "xXls":xXls();break;case "xPdf":xPdf();break;case "xBak":xBak();break;case "ghNow":Sync.now(true);break;case "ghOff":Sync.off();break;case "ghEdit":Sync.edit=true;render();break;case "ghCancel":Sync.edit=false;render();break;
  }});
$("undo").addEventListener("click",async()=>{if(lastDel){try{const o={...lastDel};await put("tx",o)}catch(e){fail()}lastDel=null}$("toast").classList.remove("on")});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("modal").classList.contains("on"))closeM()});
document.addEventListener("submit",async e=>{const f=e.target;e.preventDefault();if(!loaded)return;
  ({fgh:f=>Sync.connect(f),fghpw:f=>Sync.adopt(f),fcpw:changePw,floan:loanSave,flpay:async f=>{const l=(D().loans||[]).find(x=>x.id===f.dataset.id);const a=toC(val(f,"a"));if(!l||!a)return ferr(f,"Escribe una cantidad.");const gl=groupLeft(l);if(a>gl)return ferr(f,"Es más de lo que falta.");closeM();const d=val(f,"d")||TODAY,acc=val(f,"acc");let rest=a;try{for(const x of groupOf(l)){const lf=loanLeft(x);if(!lf||!rest)continue;const take=Math.min(lf,rest);rest-=take;const pay={d,a:take};
    if(acc){const tid="lp_"+gid();pay.tx=tid;await put("tx",{id:tid,v:3,type:"l",lsign:x.dir==="out"?1:-1,loan:x.id,desc:(x.dir==="out"?"Abono de ":"Abono a ")+x.who,amount:take,currency:"MXN",rate:1,base:take,account:acc,to:null,toAmount:null,cat:null,date:d,notes:x.notes?String(x.notes).slice(0,80):"",tags:[],created:Date.now(),updated:Date.now()})}
    await put("loans",{...x,pays:[...(x.pays||[]),pay]})}toast(a===gl?"¡Todo liquidado!":"Abono registrado.")}catch(x){fail()}},ftx:txSave,facc:accSave,fmsi:msiSave,fgoal:goalSave,frec:recSave,fcat:catSave,fcon:async f=>{const g=D().goals.find(x=>x.id===f.dataset.id);const a=toC(val(f,"a"));if(!g||!a)return ferr(f,"Escribe una cantidad.");closeM();try{await put("goals",{...g,freq:val(f,"fq"),deadline:val(f,"dl")||g.deadline,contribs:[...(g.contribs||[]),{d:val(f,"d")||TODAY,a}]});toast("Aportación registrada.")}catch(x){fail()}}})[f.id]?.(f)});
document.addEventListener("change",async e=>{const t=e.target;
  if(t.closest("#ftx"))return txSync();
  if(t.closest("#fcon")&&t.name==="dl")return conSync();
  if(t.closest("#facc")&&t.name==="kind"){const f=$("facc");f.querySelector("[data-cc]").hidden=t.value!=="credito";f.querySelector("[data-ini]").textContent=t.value==="credito"?"Deuda al empezar":"Saldo inicial";return}
  if(t.closest("#frec")&&t.name==="type"){$("frec").querySelector("[data-rc]").innerHTML=catOptions(t.value);return}
  if(t.dataset.f){filt[t.dataset.f]=t.value;render();return}
  if(t.dataset.bud!=null){if(!loaded||demo()&&false)return;try{await putBud(t.dataset.bud,Math.max(0,toC(t.value)||0))}catch(x){fail()}return}
  if(t.dataset.rate){const r={...set().rates,[t.dataset.rate]:Math.max(0,+t.value||0)};try{await putSet({rates:r})}catch(x){fail()}return}
  if(t.dataset.th!=null){const th=set().th.slice();th[+t.dataset.th]=Math.max(1,+t.value||0);th.sort((a,b)=>a-b);try{await putSet({th})}catch(x){fail()}return}
  if(t.dataset.im){pending.M[t.dataset.im]=+t.value;impPrev();return}
  if(t.id==="iacc"||t.id==="icur"||t.id==="iflip"){impPrev();return}
  if(t.id==="imf"&&t.files[0]){importFile(t.files[0]);t.value="";return}
  if(t.id==="rsf"&&t.files[0]){restore(t.files[0]);t.value="";return}});
document.addEventListener("input",e=>{if(e.target.closest&&e.target.closest("#fcon")){if(e.target.name==="a")e.target.dataset.auto="0";if(e.target.name==="dl")conSync();}if(e.target.id==="q"){filt.q=e.target.value;render()}});
const NAVI={inicio:"home",movimientos:"list",cuentas:"wallet",presupuestos:"pie",metas:"target",prestamos:"hand",calendario:"cal",analisis:"chart",ajustes:"gear"};
document.querySelectorAll(".side a,.more a").forEach(a=>a.insertAdjacentHTML("afterbegin",ic(NAVI[a.getAttribute("href").slice(1)])));
render();init();
}
