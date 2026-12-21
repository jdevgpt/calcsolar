/* CalcSolar · interfaz (JDev) */
{
'use strict';
const $=i=>document.getElementById(i),M=window.Motor,MES=M.MESES;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=(x,d=0)=>Number(x).toLocaleString('es-ES',{minimumFractionDigits:0,maximumFractionDigits:d,useGrouping:'always'});
const num=v=>{v=String(v).trim().replace(/\s/g,'');if(v.includes(','))v=v.replace(/\./g,'').replace(',','.');const n=parseFloat(v);return isFinite(n)?n:0;};
const LARGO='enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' ');
const EMBEBIDA=/claude/.test(location.hostname)||location.protocol==='file:'; // vista previa: sin GPS, mapa ni descarga de datos

/* ---------- datos fijos ---------- */
const PANELES=[
 {id:'450',t:'450 W',w:450,voc:39.5,isc:14.3,vmp:33,imp:13.64,l:1.762,a:1.134,g:30,beta:-.25,gamma:-.29,noct:45},
 {id:'500',t:'500 W',w:500,voc:44.3,isc:14.3,vmp:37,imp:13.51,l:1.95,a:1.134,g:30,beta:-.25,gamma:-.29,noct:45},
 {id:'585',t:'585 W',w:585,voc:51.2,isc:14.5,vmp:42.4,imp:13.8,l:2.278,a:1.134,g:30,beta:-.25,gamma:-.29,noct:45}];
// w: vatios, d/n: horas al día con sol / sin sol, a: veces su potencia al arrancar, s: a todo el año, v verano, i invierno
const CAT=[['Nevera',130,3,4,3,'a'],['Congelador',110,3,4,3,'a'],['Luces LED (cada una)',9,.5,5,1,'a'],['Televisor',90,1,3.5,1,'a'],['Router',10,10,14,1,'a'],['Ordenador',80,3,2,1,'a'],['Lavadora',700,.8,0,2,'a'],['Lavavajillas',900,.5,.5,1,'a'],['Microondas',1100,.2,.2,1,'a'],['Vitro o inducción',1800,.6,.5,1,'a'],['Horno',2000,.2,.2,1,'a'],['Aire acondicionado',900,4,2.5,1,'v'],['Bomba de calor (calefacción)',1000,3,3,1,'i'],['Estufa eléctrica',1500,1,3,1,'i'],['Termo eléctrico',1500,1.8,0,1,'a'],['Bomba de pozo',750,1,0,4,'a'],['Depuradora de piscina',550,6,0,3,'v'],['Coche eléctrico',2300,2.5,0,1,'a']];
const eqDe=n=>{const c=CAT.find(x=>x[0]===n);return {nom:c[0].replace(' (cada una)',''),w:c[1],u:/cada una/.test(n)?8:1,d:String(c[2]).replace('.',','),n:String(c[3]).replace('.',','),a:c[4],s:c[5]};};
const CIU='Santa Marta de los Barros,38.61,-6.63|Almendralejo,38.68,-6.41|Badajoz,38.88,-6.97|Mérida,38.92,-6.34|Zafra,38.42,-6.42|Cáceres,39.47,-6.37|A Coruña,43.36,-8.41|Albacete,38.99,-1.86|Alicante,38.35,-.48|Almería,36.84,-2.46|Ávila,40.66,-4.7|Barcelona,41.39,2.17|Bilbao,43.26,-2.93|Burgos,42.34,-3.7|Cádiz,36.53,-6.29|Castellón,39.99,-.04|Ciudad Real,38.99,-3.93|Córdoba,37.88,-4.78|Cuenca,40.07,-2.13|Girona,41.98,2.82|Granada,37.18,-3.6|Guadalajara,40.63,-3.16|Huelva,37.26,-6.95|Huesca,42.14,-.41|Jaén,37.77,-3.79|Las Palmas,28.12,-15.43|León,42.6,-5.57|Lleida,41.62,.62|Logroño,42.47,-2.45|Lugo,43.01,-7.56|Madrid,40.42,-3.7|Málaga,36.72,-4.42|Murcia,37.99,-1.13|Ourense,42.34,-7.86|Oviedo,43.36,-5.85|Palencia,42.01,-4.53|Palma,39.57,2.65|Pamplona,42.81,-1.65|Pontevedra,42.43,-8.64|Salamanca,40.97,-5.66|San Sebastián,43.32,-1.98|Santa Cruz de Tenerife,28.46,-16.25|Santander,43.46,-3.81|Segovia,40.95,-4.12|Sevilla,37.39,-5.98|Soria,41.76,-2.46|Tarragona,41.12,1.25|Teruel,40.34,-1.11|Toledo,39.86,-4.02|Valencia,39.47,-.38|Valladolid,41.65,-4.72|Vitoria,42.85,-2.67|Zamora,41.5,-5.75|Zaragoza,41.65,-.88'.split('|').map(x=>{const p=x.split(',');return {n:p[0],lat:+p[1],lon:+p[2]};});

/* ---------- estado ---------- */
const INI=()=>({paso:1,nombre:'',modo:'red',lat:null,lon:null,sitio:'',tejado:'teja',tilt:25,az:0,m2:'',sombra:3,
 cons:{modo:'factura',entrada:'meses',meses:Array(12).fill(''),kwhMes:'',p1:'',p2:'',forma:'tarde',pp:'',pl:'',pv:'',equipos:['Nevera','Luces LED (cada una)','Televisor','Router','Lavadora','Microondas'].map(eqDe),simult:60},
 fases:1,cobertura:100,margen:20,bateria:false,respaldo:false,excedentes:'comp',pCompra:'0,15',pVenta:'0,06',presu:'',
 autonomia:2,quimica:'litio',generador:true,vbat:0,panel:{...PANELES[0]},lDC:15,lAC:10,lBat:2,perdidas:14,hechos:{},tab:'resumen'});
const mezcla=(a,b)=>{for(const k in b){if(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])&&a[k]&&typeof a[k]==='object')mezcla(a[k],b[k]);else if(b[k]!==undefined)a[k]=b[k];}return a;};
const lee=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d;}catch(e){return d;}},pon=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}};
let S=mezcla(INI(),lee('calcsolar-actual',{})),WX=null,NASA=null,R=null,errClima='',cargando=false,mapa=null,abiertos=new Set(),busq=null;
const guarda=()=>pon('calcsolar-actual',S);
const toast=t=>{const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2600);};

/* ---------- radiación por coordenadas ---------- */
const abre=()=>new Promise((ok,no)=>{const q=indexedDB.open('calcsolar',1);q.onupgradeneeded=()=>q.result.createObjectStore('clima');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error);});
const dbGet=async k=>{try{const d=await abre();return await new Promise(ok=>{const r=d.transaction('clima').objectStore('clima').get(k);r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null);});}catch(e){return null;}};
const dbSet=async(k,v)=>{try{const d=await abre();d.transaction('clima','readwrite').objectStore('clima').put(v,k);}catch(e){}};
const pide=async(u,ms)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw new Error('HTTP '+r.status);return await r.json();}finally{clearTimeout(t);}};
let turno=0;
async function clima(){
  if(S.lat==null) return; const mio=++turno,lat=S.lat,lon=S.lon,k=lat.toFixed(2)+','+lon.toFixed(2);
  cargando=true;errClima='';WX=null;NASA=null;R=null;pintaLugar();
  let g=await dbGet(k);
  if(!g&&!EMBEBIDA){
    const y=new Date().getUTCFullYear()-1;
    const nasa=pide(`https://power.larc.nasa.gov/api/temporal/climatology/point?parameters=ALLSKY_SFC_SW_DWN&community=RE&longitude=${lon.toFixed(4)}&latitude=${lat.toFixed(4)}&format=JSON`,20000).then(j=>{const o=j.properties.parameter.ALLSKY_SFC_SW_DWN,a=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'].map(m=>o[m]);return a.every(x=>x>0)?a:null;}).catch(()=>null);
    try{
      const j=await pide(`https://archive-api.open-meteo.com/v1/archive?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&start_date=${y-4}-01-01&end_date=${y}-12-31&hourly=shortwave_radiation,direct_normal_irradiance,diffuse_radiation,temperature_2m&timezone=GMT&timeformat=unixtime`,45000);
      const h=j.hourly,A=a=>Float32Array.from(a,x=>x==null?0:x),t=A(h.temperature_2m);
      let mn=99,mx=-99;for(const x of t){if(x<mn)mn=x;if(x>mx)mx=x;}
      if(h.time.length<8000) throw new Error('pocos datos');
      g={n:h.time.length,t0:h.time[0]*1000,ghi:A(h.shortwave_radiation),dni:A(h.direct_normal_irradiance),dhi:A(h.diffuse_radiation),temp:t,tmin:mn,tmax:mx,alt:j.elevation,fuente:'coord',años:[y-4,y],nasa:await nasa};
      dbSet(k,g);
    }catch(e){errClima=navigator.onLine===false?'Sin conexión':'No responde el servidor de radiación';}
  }
  if(mio!==turno) return;
  if(!g){const z=M.climaZona(lat,lon);if(z){g=M.serieSintetica(lat,lon,z);g.d=z.d;}}
  cargando=false;WX=g||null;NASA=g&&g.nasa||null;
  pintaLugar();escena();if(S.paso===4)pinta();
}
function fijar(lat,lon,sitio){if(!(Math.abs(lat)<=66&&Math.abs(lon)<=180)){toast('Esas coordenadas no valen');return;}S.lat=+lat.toFixed(5);S.lon=+lon.toFixed(5);S.sitio=sitio||'';busq=null;guarda();if(S.paso===1)pinta();clima();if(mapa&&mapa.pin){mapa.pin.setLatLng([lat,lon]);mapa.setView([lat,lon],18);}}
function leeCoord(t){ // «38.61, -6.63», enlace de Google Maps o 38°36'40"N 6°37'48"W
  let m=t.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)||t.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/)||t.match(/[?&]q=(-?\d+\.\d+),\+?(-?\d+\.\d+)/)||t.match(/^\s*\(?(-?\d+(?:\.\d+)?)\s*[,; ]\s*(-?\d+(?:\.\d+)?)\)?\s*$/)||t.match(/^\s*(-?\d+,\d+)\s*[;, ]\s*(-?\d+,\d+)\s*$/);
  if(m) return [num(m[1]),num(m[2])];
  const g=[...t.matchAll(/(\d+)\s*°\s*(\d+)\s*['′’]\s*(?:(\d+(?:[.,]\d+)?)\s*["″”]?)?\s*([NSEWO])/gi)];
  if(g.length===2) return g.map(x=>{const v=+x[1]+x[2]/60+num(x[3]||0)/3600;return /[SWO]/i.test(x[4])?-v:v;});
  return null;
}

/* ---------- entrada para el motor ---------- */
function consumoIn(){const c=S.cons,eq=c.modo==='equipos';
  return {modo:c.modo,equipos:c.equipos.map(e=>({w:num(e.w),u:num(e.u),d:num(e.d),n:num(e.n),a:num(e.a)||1,s:e.s})),simult:num(c.simult)||60,
   porMes:c.entrada==='meses',meses:c.meses.map(num),kwhMes:num(c.kwhMes),forma:c.forma,periodos:{p:num(c.pp),l:num(c.pl),v:num(c.pv)},pmax:Math.max(num(c.p1),num(c.p2))};}
function falta(){const c=S.cons,f=[];
  if(S.lat==null) f.push([1,'la ubicación de la casa']);
  if(c.modo==='factura'){if(!(num(c.p1)>0||num(c.p2)>0)) f.push([2,'la potencia '+(S.modo==='red'?'contratada':'máxima')]);
    if(c.entrada==='meses'?!c.meses.some(x=>num(x)>0):!(num(c.kwhMes)>0)) f.push([2,'el consumo en kWh']);}
  else if(!c.equipos.some(e=>num(e.w)*num(e.u)*(num(e.d)+num(e.n))>0)) f.push([2,'algún aparato con sus horas']);
  return f;}
function calcula(){
  const p={};for(const k in S.panel)p[k]=k==='id'||k==='t'?S.panel[k]:num(S.panel[k]);
  return M.calcular({modo:S.modo,lat:S.lat,lon:S.lon,tilt:num(S.tilt),az:num(S.az),tejado:S.tejado,m2:num(S.m2),sombra:num(S.sombra),perdidas:num(S.perdidas),margen:num(S.margen),cobertura:num(S.cobertura)||100,
   panel:p,lDC:num(S.lDC)||5,lAC:num(S.lAC)||5,lBat:num(S.lBat)||1.5,fases:+S.fases,bateria:S.bateria,respaldo:S.respaldo,compensa:S.excedentes==='comp',pCompra:num(S.pCompra),pVenta:num(S.pVenta),
   autonomia:num(S.autonomia)||2,quimica:S.quimica,generador:S.generador,vbat:+S.vbat||0,consumo:consumoIn()},WX,NASA);
}

/* ---------- escena: casa, sol y tejado ---------- */
function escena(){
  const lat=S.lat==null?40:S.lat,hv=M.alturaMediodia(lat,true),hi=M.alturaMediodia(lat,false),n=R?R.n:(S.lat==null?8:0);
  // altura del sol -> y en el dibujo
  const Y=h=>172-h*1.86,arco=h=>`M14 172Q200 ${172-(172-Y(h))*2} 386 172`;
  const d=new Date(),ini=Date.UTC(d.getUTCFullYear(),0,1),doy=Math.floor((d-ini)/864e5)+1,sd=M.solDia(doy),lon=S.lon==null?-3.7:S.lon;
  const hoy=90-Math.abs(lat-sd.dec*180/Math.PI),hs=d.getUTCHours()+d.getUTCMinutes()/60+lon/15+sd.eot,med=Math.acos(Math.max(-1,Math.min(1,-Math.tan(lat*Math.PI/180)*Math.tan(sd.dec))))*12/Math.PI;
  let t=(hs-12+med)/(2*med);const noche=t<0||t>1;t=Math.min(.93,Math.max(.07,noche?.72:t));
  const px=14+372*t,py=172*(1-t)*(1-t)+2*t*(1-t)*(172-(172-Y(hoy))*2)+172*t*t;
  const N=Math.min(n,24),fil=N<=6?1:N<=14?2:3,col=Math.ceil(N/fil),pw=Math.min(24,(196-col*2)/Math.max(col,1)),ph=fil===1?32:fil===2?26:18;let pan='';
  for(let i=0;i<N;i++){const f=(i/col)|0,c=i%col,x=(210-col*(pw+2))/2+c*(pw+2),y=(62-fil*(ph+2))/2+f*(ph+2);
    pan+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><rect width="${pw.toFixed(1)}" height="${ph}" fill="#17365F" stroke="#DCE7F5" stroke-width=".9"/><path d="M${(pw/2).toFixed(1)} 0V${ph}M0 ${ph/3}H${pw.toFixed(1)}M0 ${ph*2/3}H${pw.toFixed(1)}" stroke="#5B86BC" stroke-width=".6"/></g>`;}
  let tejas='';for(let y=0;y<66;y+=7)tejas+=`<path d="M0 ${y}H210" stroke="#A84F28" stroke-width=".8"/>`;for(let x=7;x<210;x+=9)tejas+=`<path d="M${x} 0V66" stroke="#D9825C" stroke-width=".5"/>`;
  $('escena').innerHTML=`<defs><linearGradient id="ci" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FC6EC"/><stop offset=".7" stop-color="#D8ECF8"/><stop offset="1" stop-color="#FFE6CC"/></linearGradient><radialGradient id="so"><stop offset="0" stop-color="#FFC24A" stop-opacity=".85"/><stop offset="1" stop-color="#FFC24A" stop-opacity="0"/></radialGradient></defs>
  <rect x="-400" width="1200" height="190" fill="url(#ci)"/>
  <path d="${arco(hv)}" fill="none" stroke="#EE6A1C" stroke-width="1.6" stroke-dasharray="2 5" stroke-linecap="round"/><path d="${arco(hi)}" fill="none" stroke="#17365F" stroke-width="1.6" stroke-dasharray="2 5" stroke-linecap="round"/>
  <circle cx="${px}" cy="${py}" r="34" fill="url(#so)"/><circle cx="${px}" cy="${py}" r="12.5" fill="#EE6A1C"/><circle cx="${px}" cy="${py}" r="9" fill="#FFB02E"/>
  <path d="M-400 172Q-60 142 80 164T420 158T800 172V190H-400Z" fill="#A9BE7C"/><path d="M-400 180Q100 164 400 176T800 180V190H-400Z" fill="#8DA763"/>
  <rect x="104" y="140" width="192" height="42" fill="#FBF7F0"/><path d="M104 140h192v5H104z" fill="#D9D2C5"/>
  <rect x="124" y="151" width="24" height="19" fill="#8FB7D6" stroke="#fff" stroke-width="2"/><rect x="252" y="151" width="24" height="19" fill="#8FB7D6" stroke="#fff" stroke-width="2"/><rect x="189" y="150" width="21" height="32" fill="#7A4A2C"/><circle cx="205" cy="167" r="1.3" fill="#FFC24A"/>
  <g transform="translate(${95+18} 76) matrix(1 0 -.28 1 0 0)"><g transform="translate(0 0)"><rect width="210" height="66" fill="#C4673F" transform="translate(-9 0)"/><g transform="translate(-9 0)">${tejas}<path d="M0 0H210" stroke="#8E3F1D" stroke-width="3"/>${pan}</g></g></g>
  <g font-size="10.5"><text x="${200}" y="${Math.max(12,Y(hv)-6)}" text-anchor="middle" fill="#A03F08">Junio ${Math.round(hv)}°</text><text x="392" y="186" text-anchor="end" fill="#17365F">Diciembre ${Math.round(hi)}°</text></g>`;
}

/* ---------- piezas ---------- */
const ruta=k=>k.split('.').reduce((o,p)=>o==null?o:o[p],S);
const poner=(k,v)=>{const p=k.split('.'),u=p.pop();p.reduce((o,q)=>o[q],S)[u]=v;};
const id=k=>'i-'+k.replace(/\./g,'-');
const campo=(k,t,u,n,ph)=>`<label class="f"><span>${t}</span><span class="u"><input id="${id(k)}" data-k="${k}" ${/^(az|panel\.(beta|gamma))$/.test(k)?'':'inputmode="decimal"'} autocomplete="off" value="${esc(typeof ruta(k)==='number'?String(ruta(k)).replace('.',','):ruta(k))}" placeholder="${ph||''}">${u?`<i>${u}</i>`:''}</span>${n?`<small>${n}</small>`:''}</label>`;
const seg=(k,o)=>`<div class="seg" role="group">${o.map(([v,t])=>`<button type="button" data-s="${k}" data-v="${v}" aria-pressed="${String(ruta(k))===String(v)}">${t}</button>`).join('')}</div>`;
const sw=(k,t,n)=>`<label class="sw"><input type="checkbox" id="${id(k)}" data-c="${k}" ${ruta(k)?'checked':''}><span><b>${t}</b><span>${n}</span></span></label>`;
const sig=(n,t)=>`<div class="fila"><button type="button" class="b p" data-ir="${n}">${t}</button></div>`;
const RUMBOS=[[-90,'Este'],[-45,'Sureste'],[0,'Sur'],[45,'Suroeste'],[90,'Oeste'],[180,'Norte']];

/* ---------- 1 · Casa ---------- */
function p1(){
  const n=num(S.az);
  return `<div class="card"><h2>¿Qué quieres montar?</h2><div class="modo" style="margin-top:12px">
   <button type="button" data-s="modo" data-v="red" aria-pressed="${S.modo==='red'}"><svg viewBox="0 0 46 34" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M3 32V17l9-8 9 8v15zM33 32l4-29 4 29M31 9h12M30 15h14M34.5 22l6 7M39.5 22l-6 7M21 18c4 2 7 0 10-7"/></svg><b>Conectada a la red</b><span>Ahorras en la factura y la red te cubre cuando no hay sol</span></button>
   <button type="button" data-s="modo" data-v="aislada" aria-pressed="${S.modo==='aislada'}"><svg viewBox="0 0 46 34" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M3 32V17l9-8 9 8v15zM21 26h6M27 14h15v18H27zM31 11v3M38 11v3M34 18l-3 5h6l-3 5"/></svg><b>Aislada</b><span>Sin compañía: todo sale de los paneles y las baterías</span></button></div></div>
  <div class="card"><h2>¿Dónde está la casa?</h2><p class="sub">Con las coordenadas busco la radiación de ese punto, hora a hora, de los últimos 5 años.</p>
   <label class="f"><span>Pueblo, coordenadas o enlace de Google Maps</span><input id="busca" autocomplete="off" placeholder="Santa Marta o 38.61, -6.63" value=""></label>
   <div id="sug"></div>
   <div class="fila"><button type="button" class="b p" id="bBusca">Buscar</button>${EMBEBIDA?'':`<button type="button" class="b" id="bGps">Usar mi ubicación</button><button type="button" class="b" id="bMapa">Marcar en el mapa</button>`}</div>
   <div id="mapa" hidden></div><div id="lugar"></div></div>
  <div class="card"><h2>¿Dónde van los paneles?</h2>
   <div class="f" style="margin-bottom:12px">${seg('tejado',[['teja','Tejado inclinado'],['plano','Azotea plana'],['suelo','Suelo']])}</div>
   <div class="f"><span>Hacia dónde miran${S.lat!=null&&S.lat<0?' (0° = norte)':''}</span>${seg('az',RUMBOS)}</div>
   <div class="f"><span>Inclinación: <output id="oT">${S.tilt}</output>°</span><input type="range" id="i-tilt" data-k="tilt" min="0" max="75" step="1" value="${S.tilt}"><small id="nT">${tiltNota()}</small></div>
   <div class="g2" style="margin-top:12px">${campo('m2','Superficie libre','m²','','sin límite')}<label class="f"><span>Sombras</span><select id="i-sombra" data-k="sombra">${[[0,'Ninguna'],[3,'Muy pocas'],[8,'Algo por la mañana o tarde'],[18,'Bastantes']].map(([v,t])=>`<option value="${v}" ${num(S.sombra)===v?'selected':''}>${t}</option>`).join('')}</select></label></div>
   <small class="nota">Cuenta solo el trozo limpio, sin chimeneas ni claraboyas. Cada panel ocupa unos 2,3 m² en tejado.</small>
   <details><summary>Poner la orientación exacta en grados</summary>${campo('az','Desviación respecto al sur','°','Este negativo, oeste positivo. Sur es 0.')}</details>
  </div>${sig(2,'Seguir: consumo')}`;
}
const tiltNota=()=>S.tejado==='teja'?'La de tu tejado. Una teja normal suele tener entre 15° y 30°.':S.modo==='aislada'?'En aislada conviene bastante inclinada (45-60°), para sacar más en invierno.':'Para producir más en el año, unos 30-35°.';
function pintaLugar(){
  const e=$('lugar');if(!e)return;if(S.lat==null){e.innerHTML='';return;}
  let t='';if(cargando)t='Descargando la radiación de este punto…';
  else if(!WX)t='No tengo datos de esta zona sin conexión. Conéctate a internet y vuelve a buscar.';
  else if(WX.fuente==='coord')t=`Datos horarios de ${WX.años[0]} a ${WX.años[1]} de este punto${WX.alt!=null?`, a ${nf(WX.alt)} m de altitud`:''}${NASA?', contrastados con la NASA':''}. Quedan guardados en el móvil.`;
  else t=`${errClima?errClima+'. ':''}Uso las medias de 25 años de la NASA para tu zona. Es una buena aproximación${EMBEBIDA?'; en la versión de GitHub se descargan los datos exactos del punto.':', pero vuelve a buscar con internet para el dato exacto.'}`;
  e.innerHTML=`<div class="lugar"><b>${esc(S.sitio||'Punto marcado')}</b>${nf(S.lat,4)}, ${nf(S.lon,4)}<br>${esc(t)}</div>`;
}
async function buscar(){
  const t=$('busca').value.trim();if(!t){toast('Escribe un pueblo o unas coordenadas');return;}
  const c=leeCoord(t);if(c){fijar(c[0],c[1],'');return;}
  const lim=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),q=lim(t);
  let l=CIU.filter(x=>lim(x.n).includes(q)).map(x=>({...x,d:'España'}));
  if(!EMBEBIDA){try{const j=await pide('https://geocoding-api.open-meteo.com/v1/search?count=8&language=es&name='+encodeURIComponent(t),12000);const o=(j.results||[]).map(r=>({n:r.name,d:[r.admin2,r.admin1,r.country].filter(Boolean).join(', '),lat:r.latitude,lon:r.longitude}));if(o.length)l=o.sort((a,b)=>/España/.test(b.d)-/España/.test(a.d));}catch(e){}}
  busq=l;$('sug').innerHTML=l.length?`<div class="res-l">${l.slice(0,6).map((x,i)=>`<button type="button" data-lug="${i}"><b>${esc(x.n)}</b> · ${esc(x.d)}</button>`).join('')}</div>`:`<small class="nota">No lo encuentro. Prueba con el pueblo de al lado o pega las coordenadas desde Google Maps (mantén pulsado el tejado y te salen arriba).</small>`;
}
function carga(u,css){return new Promise((ok,no)=>{const e=document.createElement(css?'link':'script');if(css){e.rel='stylesheet';e.href=u;}else e.src=u;e.onload=ok;e.onerror=no;document.head.append(e);});}
async function verMapa(){
  const e=$('mapa');if(!e.hidden){e.hidden=true;return;}e.hidden=false;
  try{if(!window.L){await carga('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',1);await carga('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js');}}catch(x){e.hidden=true;toast('El mapa necesita internet');return;}
  const p=[S.lat??39.5,S.lon??-4];mapa=L.map(e).setView(p,S.lat==null?6:18);
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:20,maxNativeZoom:19,attribution:'© Esri'}).addTo(mapa);
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',{maxZoom:20,maxNativeZoom:19}).addTo(mapa);
  mapa.pin=L.circleMarker(p,{radius:9,color:'#fff',weight:3,fillColor:'#EE6A1C',fillOpacity:1}).addTo(mapa);if(S.lat==null)mapa.pin.setStyle({opacity:0,fillOpacity:0});
  mapa.on('click',ev=>{mapa.pin.setLatLng(ev.latlng).setStyle({opacity:1,fillOpacity:1});S.lat=+ev.latlng.lat.toFixed(5);S.lon=+ev.latlng.lng.toFixed(5);S.sitio='';guarda();clima();toast('Casa marcada');});
}

/* ---------- 2 · Consumo ---------- */
function p2(){const c=S.cons,red=S.modo==='red',fac=c.modo==='factura';
  let h=`<div class="card"><h2>Tu consumo</h2><p class="sub">Es el dato que más cambia el resultado. Míralo en las facturas o en la web de tu distribuidora.</p>${seg('cons.modo',[['factura','Por la factura (kWh)'],['equipos','Por aparatos']])}</div>`;
  if(fac){
    h+=`<div class="card"><h2>${red?'Potencia contratada':'Potencia'}</h2><p class="sub">${red?'Viene en la factura como P1 (punta) y P2 (valle).':'Lo máximo que vas a tener encendido a la vez. Si tuviste contrato, vale esa potencia.'}</p>
     <div class="g2">${campo('cons.p1',red?'Punta (P1)':'Potencia máxima','kW','','4,6')}${red?campo('cons.p2','Valle (P2)','kW','','4,6'):''}</div>
     <div class="f"><span>Suministro</span>${red?seg('fases',[[1,'Monofásico 230 V'],[3,'Trifásico 400 V']]):'<small>Monofásico 230 V</small>'}</div></div>
    <div class="card"><h2>Consumo en kWh</h2><div style="margin:10px 0 12px">${seg('cons.entrada',[['meses','Mes a mes'],['media','Media mensual']])}</div>
     ${c.entrada==='meses'?`<div class="g4">${MES.map((m,i)=>campo('cons.meses.'+i,m,'')).join('')}</div><small class="nota">Si te falta algún mes, déjalo en blanco y pongo la media de los demás. Si la factura es de dos meses, reparte la mitad en cada uno.</small>`:campo('cons.kwhMes','kWh al mes','kWh','','300')}
     <div id="totC"></div>
     <div class="f"><span>¿Cuándo gastas más?</span>${seg('cons.forma',[['tarde','Por la tarde y noche'],['repartido','Repartido'],['dia','De día']])}</div>
     <details ${c.pp||c.pl||c.pv?'open':''}><summary>Afinar con punta, llano y valle</summary><p class="nota" style="margin:0 0 10px">Copia los kWh de cada periodo de una factura normal. Así reparto tu consumo por horas como es de verdad, y no con un perfil típico.</p><div class="g3">${campo('cons.pp','Punta','')}${campo('cons.pl','Llano','')}${campo('cons.pv','Valle','')}</div></details></div>`;
  } else {
    h+=`<div class="card"><h2>Aparatos</h2><p class="sub">Horas al día de media, separando las que hay sol de las que no. La nevera se pone por horas de motor en marcha.</p><div id="eqs">${c.equipos.map(filaEq).join('')}</div>
     <label class="f"><span>Añadir aparato</span><select id="addEq"><option value="">Elige uno…</option>${CAT.map(x=>`<option>${x[0]}</option>`).join('')}<option value="otro">Otro</option></select></label><div id="totC"></div>
     ${red?`<div class="g2" style="margin-top:12px">${campo('cons.p1','Potencia contratada','kW','','4,6')}</div><div class="f"><span>Suministro</span>${seg('fases',[[1,'Monofásico'],[3,'Trifásico']])}</div>`:''}
     <details><summary>Cuánto se enciende a la vez</summary>${campo('cons.simult','Simultaneidad','%','Con un 60 % supongo que nunca está todo encendido a la vez.')}</details></div>`;
  }
  return h+sig(3,'Seguir: opciones');
}
const filaEq=(e,i)=>`<div class="eq"><div class="cab"><input id="eq-${i}-nom" data-k="cons.equipos.${i}.nom" aria-label="Nombre" value="${esc(e.nom)}"><button type="button" class="x" data-del="${i}" aria-label="Quitar ${esc(e.nom)}">×</button></div>
 <div class="g4">${campo(`cons.equipos.${i}.u`,'Unidades','')}${campo(`cons.equipos.${i}.w`,'Vatios','')}<label class="f"><span>Temporada</span><select id="eq-${i}-s" data-k="cons.equipos.${i}.s">${[['a','Siempre'],['v','Verano'],['i','Invierno']].map(([v,t])=>`<option value="${v}" ${e.s===v?'selected':''}>${t}</option>`).join('')}</select></label>${campo(`cons.equipos.${i}.d`,'Horas con sol','')}${campo(`cons.equipos.${i}.n`,'Horas sin sol','')}${campo(`cons.equipos.${i}.a`,'Arranque ×','')}</div></div>`;
function totC(){const e=$('totC');if(!e)return;const f=falta().filter(x=>x[0]===2&&!/potencia/.test(x[1]));if(f.length){e.innerHTML='';return;}
  const C=M.consumo(consumoIn()),p=consumoIn().pmax,mx=C.dia.indexOf(Math.max(...C.dia));
  const h=p?C.anual/(p*8766)*100:0;
  e.innerHTML=`<div class="lugar"><b>${nf(C.anual)} kWh al año</b>${nf(C.anual/365.25,1)} kWh al día de media. El mes más fuerte es ${LARGO[mx]}, con ${nf(C.dia[mx],1)} al día.${S.cons.modo==='equipos'?` Potencia a la vez: ${nf(C.sim,1)} kW.`:p?` Usas de media un ${nf(h,h<10?1:0)} % de los ${nf(p,2)} kW.`:''}</div>`;}

/* ---------- 3 · Opciones ---------- */
function p3(){const red=S.modo==='red';
  return `<div class="card"><h2>Margen de seguridad</h2><p class="sub">Cubre años malos, suciedad y que con el tiempo gastes algo más.</p>${seg('margen',[[10,'Justo +10 %'],[20,'Normal +20 %'],[35,'Amplio +35 %']])}</div>
  ${red?`<div class="card"><h2>Red y batería</h2>
   ${campo('cobertura','Parte del consumo anual a cubrir','%','100 % es producir en el año lo mismo que gastas. El margen se suma aparte.')}
   <div class="f"><span>Energía que te sobra</span>${seg('excedentes',[['comp','La compenso en factura'],['cero','No vierto nada']])}</div>
   <div style="margin-top:14px">${sw('bateria','Con batería','Guarda lo del mediodía para la noche. Sube el autoconsumo, pero es lo más caro de la instalación.')}${sw('respaldo','Tener luz si hay apagón','Una instalación normal se apaga al irse la red, aunque haya sol. Para evitarlo hace falta batería y salida de respaldo.')}</div>
   <div class="g2">${campo('pCompra','Pagas la luz a','€/kWh','')}${S.excedentes==='comp'?campo('pVenta','Te pagan el excedente a','€/kWh',''):''}</div><small class="nota">Son precios de ejemplo: cambia los dos por los de tu factura o la oferta que te hagan.</small>
   ${campo('presu','Presupuesto que te han dado (opcional)','€','Para calcular en cuántos años se paga.')}</div>`
  :`<div class="card"><h2>Baterías y apoyo</h2>
   <div class="f"><span>Días que aguanta sin sol</span>${seg('autonomia',[[1,'1'],[2,'2'],[3,'3'],[4,'4'],[5,'5']])}<small>Lo habitual: 2 días con generador y 3 sin él.</small></div>
   <div class="f"><span>Tipo de batería</span>${seg('quimica',[['litio','Litio LiFePO4'],['plomo','Plomo OPzS']])}<small>El litio se descarga más, dura más ciclos y no hay que mantenerlo. El plomo necesita el doble de capacidad y ventilación.</small></div>
   <div style="margin-top:14px">${sw('generador','Con generador de apoyo','Para las rachas de nublado. Sin él hay que poner bastantes más paneles y baterías para no quedarse a oscuras.')}</div>
   <div class="f"><span>Tensión de batería</span>${seg('vbat',[[0,'Automática'],[12,'12 V'],[24,'24 V'],[48,'48 V']])}</div></div>`}
  <div class="card"><h2>Panel</h2><div style="margin-top:10px">${seg('panel.id',PANELES.map(p=>[p.id,p.t]))}</div>
   <details><summary>Datos de la ficha técnica</summary><p class="nota" style="margin:0 0 10px">Vienen valores típicos. Cuando elijas modelo, copia los suyos: cambian las ramas y los fusibles.</p>
   <div class="g3">${campo('panel.w','Potencia','W')}${campo('panel.voc','Voc','V')}${campo('panel.isc','Isc','A')}${campo('panel.vmp','Vmp','V')}${campo('panel.imp','Imp','A')}${campo('panel.noct','NOCT','°C')}${campo('panel.beta','Coef. Voc','%/°C')}${campo('panel.gamma','Coef. Pmáx','%/°C')}${campo('panel.g','Marco','mm')}${campo('panel.l','Largo','m')}${campo('panel.a','Ancho','m')}</div></details></div>
  <div class="card"><h2>Distancias de cable</h2><p class="sub">Solo ida, siguiendo el recorrido real.</p><div class="g2">${campo('lDC','Paneles a inversor','m')}${campo('lAC','Inversor a cuadro','m')}${red?'':campo('lBat','Batería a inversor','m')}</div>
   <details><summary>Pérdidas del sistema</summary>${campo('perdidas','Suciedad, cables, inversor y envejecimiento','%','14 % es el valor que usa por defecto PVGIS, la herramienta de la Comisión Europea.')}</details></div>${sig(4,'Calcular instalación')}`;
}

/* ---------- 4 · Resultado ---------- */
function p4(){
  const f=falta();if(f.length)return `<div class="card vacio"><h2 style="color:var(--ink);margin-bottom:8px">Faltan datos</h2><p>Necesito ${esc(f.map(x=>x[1]).join(', ').replace(/, ([^,]*)$/,' y $1'))}.</p><div class="fila" style="justify-content:center"><button type="button" class="b p" data-ir="${f[0][0]}">Completar</button></div></div>`;
  if(cargando)return `<div class="card vacio">Descargando 5 años de radiación de tu punto…</div>`;
  if(!WX)return `<div class="card vacio"><p>No hay datos de radiación de esta zona sin conexión.</p><div class="fila"><button type="button" class="b p" id="reint">Reintentar</button></div></div>`;
  R=calcula();const red=!R.ais,s=R.sim,T=s.T,b=R.bat;
  const c=[[`${R.n}`,`${R.n===1?'panel':'paneles'} de ${nf(num(S.panel.w))} W · ${nf(R.kwp,2)} kWp`],[R.micro?`${R.n} × ${nf(R.inv.p*1000)} W`:`${R.inv.u>1?R.inv.u+' × ':''}${nf(R.inv.p,2)} kW`,R.micro?'microinversores':red?(b?'inversor híbrido':'inversor'):'inversor de aislada'],
   b?[`${nf(b.kwh,1)} kWh`,`de batería${red?'':`, a ${R.Vb} V`}`]:[`${nf(T.prod)} kWh`,'producidos al año'],
   red?[`${nf(R.ahorro)} €`,'de ahorro al año, aproximado']:[T.dias<.5?'0 días':`${nf(T.dias,T.dias<3?1:0)} días`,S.generador?'al año tirando de generador':'al año sin energía suficiente']];
  const tabs=[['resumen','Resumen'],['esquema','Esquema'],['material','Material'],['calculos','Cálculos']],v=k=>S.tab===k?'':'hidden';
  return `<div class="cifras">${c.map(x=>`<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div>
  <div class="tabs" role="tablist">${tabs.map(([k,t])=>`<button type="button" role="tab" data-tab="${k}" aria-selected="${S.tab===k}">${t}</button>`).join('')}</div>
  <div class="panel" id="t-resumen" ${v('resumen')}>${resumen()}</div><div class="panel" id="t-esquema" ${v('esquema')}>${esquema()}</div><div class="panel" id="t-material" ${v('material')}>${material()}</div><div class="panel" id="t-calculos" ${v('calculos')}>${calculos()}</div>
  <div class="fila">${EMBEBIDA?'':'<button type="button" class="b" id="bPdf">Guardar en PDF</button>'}<button type="button" class="b" id="bCopia">Copiar lista</button><button type="button" class="b" id="bGuarda">Guardar proyecto</button></div>
  <p class="nota" style="margin-top:14px">Es un cálculo previo para saber qué necesitas y pedir presupuesto con criterio. La instalación la tiene que ejecutar y legalizar una empresa instaladora autorizada en baja tensión, y el fabricante del inversor y la batería manda en sus límites.</p>`;
}
function barras(a,b,ca,cb){ // dos series mensuales
  const W=Math.max(270,Math.min(690,innerWidth-64)),H=210,mx=Math.max(...a,...b)*1.08,g=W/12,y=v=>H-24-v/mx*(H-40);const p=Math.pow(10,Math.floor(Math.log10(mx))),st=[1,2,2.5,5,10].map(k=>k*p/2).find(k=>mx/k<=4.5)||p;
  let o='';for(let v=0;v<=mx;v+=st)o+=`<line x1="0" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="#E3E6EA"/><text x="0" y="${y(v)-3}">${nf(v,1)}</text>`;
  for(let i=0;i<12;i++){const x=i*g+34*(1-i/12);o+=`<rect x="${x+g*.08}" y="${y(a[i])}" width="${g*.34}" height="${y(0)-y(a[i])}" rx="2" fill="#EE6A1C"><title>${MES[i]}: ${ca} ${nf(a[i])} kWh</title></rect><rect x="${x+g*.45}" y="${y(b[i])}" width="${g*.34}" height="${y(0)-y(b[i])}" rx="2" fill="#17365F"><title>${MES[i]}: ${cb} ${nf(b[i])} kWh</title></rect><text x="${x+g*.43}" y="${H-6}" text-anchor="middle">${innerWidth<520?MES[i][0]:MES[i]}</text>`;}
  return `<div class="ley"><span><i style="background:#EE6A1C"></i>${ca}</span><span><i style="background:#17365F"></i>${cb}</span><span style="color:var(--muted)">kWh al mes</span></div><svg class="graf" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="height:auto" role="img" aria-label="${ca} y ${cb} por mes">${o}</svg>`;
}
function resumen(){
  const s=R.sim,T=s.T,b=R.bat,red=!R.ais;let h=R.avisos.map(a=>`<div class="aviso ${a[0]==='mal'?'mal':''}">${esc(a[1])}</div>`).join('');
  if(red){
    const pa=T.auto/T.prod*100,pc=T.auto/T.cons*100,pr=num(S.presu);
    h+=`<div class="card"><h2>Produces ${nf(T.prod)} kWh y gastas ${nf(T.cons)}</h2><p class="sub">El ${nf(pc)} % de lo que gastas sale directo del sol${b?' o de la batería':''}. Lo demás viene de la red. Del total producido usas el ${nf(pa)} % y ${S.excedentes==='comp'?`el resto (${nf(T.exc)} kWh) se compensa`:`el resto (${nf(T.exc)} kWh) no se llega a producir`}.</p>${barras(s.prod,s.cons,'Producción','Consumo')}</div>`;
    if(pr>0&&R.ahorro>0)h+=`<div class="aviso ok">Con ese presupuesto de ${nf(pr)} € lo recuperas en unos ${nf(pr/R.ahorro,1)} años, sin contar subvenciones ni subidas de la luz.</div>`;
    if(R.alt.length>1)h+=`<div class="card"><h2>¿Y si pongo más o menos?</h2><p class="sub">Cada panel de más ahorra menos que el anterior, porque se va a la red.</p><table><thead><tr><th>Paneles</th><th>kWp</th><th>Usas de lo que produces</th><th>Cubre del consumo</th><th>Ahorro al año</th></tr></thead><tbody>${R.alt.map(a=>`<tr class="${a.yo?'yo':''}"><td>${a.n}</td><td>${nf(a.kwp,1)}</td><td>${nf(a.s.T.auto/a.s.T.prod*100)} %</td><td>${nf(a.s.T.auto/a.s.T.cons*100)} %</td><td>${nf(a.ah)} €</td></tr>`).join('')}</tbody></table></div>`;
  } else {
    const a=R.ajuste,mc=LARGO[R.mesCritico],amp=[];if(a.n!==a.n0)amp.push(`${a.n0} a ${a.n} paneles`);if(a.q-a.q0>.1)amp.push(`${nf(a.q0,1)} a ${nf(a.q,1)} kWh de batería`);
    const D=T.dias<.5,uni=WX.fuente==='coord'?`${WX.años[1]-WX.años[0]+1} años de sol real de tu punto`:'5 años de sol simulado con las medias de tu zona';
    h+=`<div class="aviso ${T.dias<=a.meta+.5?'ok':'mal'}">He probado la instalación hora a hora con ${uni}. ${D?'No te quedas sin energía ningún día.':`Faltaría energía unos ${nf(T.dias,1)} días al año${S.generador?', que cubre el generador':''}.`}${amp.length&&a.antes>a.despues+.5?` Con el cálculo básico habrían sido ${nf(a.antes)} días, así que he subido de ${amp.join(' y de ')}.`:''}</div>
    <div class="card"><h2>El mes que manda es ${mc}</h2><p class="sub">Se dimensiona para ese mes, así que en los demás sobra. Aprovecha ese excedente para termo, riego o aire acondicionado.</p>${barras(s.prod.map((x,k)=>x),s.cons,'Pueden dar los paneles','Consumo')}</div>
    <div class="card"><h2>La peor semana en batería</h2><p class="sub">Nivel de carga útil durante la semana más floja${WX.fuente==='coord'?`, la del ${new Date(R.peor.t).toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}`:''}.</p>${linea(R.peor.soc)}</div>`;
  }
  const mejor=red?R.optA:R.optD,act=red?R.Y.anual:R.Y.e[11],gan=(mejor.valor/act-1)*100;
  h+=`<div class="card"><h2>Orientación e inclinación</h2><p>${gan<4?`Con ${S.tilt}° y esa orientación estás casi en lo mejor posible.`:`Mirando al sur con ${mejor.tilt}° sacarías un ${nf(gan)} % más ${red?'al año':'en diciembre'}. ${S.tejado==='teja'?'En tejado inclinado no suele compensar cambiarla: ya está contado en los paneles.':'Como van en estructura, merece la pena ponerlos así.'}`}</p><p class="nota">Ocupan unos ${nf(R.m2)} m²${num(S.m2)?` de los ${nf(num(S.m2))} que tienes`:''}. Cada kWp te da ${nf(R.Y.anual)} kWh al año.</p></div>`;
  return h;
}
function linea(d){const W=Math.max(270,Math.min(690,innerWidth-64)),H=190,y=v=>10+(100-v)/100*(H-38),x=i=>34+i/(d.length-1)*(W-36);let o='';for(const v of [0,50,100])o+=`<line x1="34" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="#E3E6EA"/><text x="0" y="${y(v)+4}">${v} %</text>`;
  for(let k=0;k<7;k++)o+=`<text x="${x(k*24+12)}" y="${H-6}" text-anchor="middle">Día ${k+1}</text>`;
  const p=d.map((v,i)=>`${i?'L':'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');return `<svg class="graf" style="height:auto" viewBox="0 0 ${W} ${H}" role="img" aria-label="Carga de la batería en la peor semana">${o}<path d="${p}L${x(d.length-1)} ${y(0)}L${x(0)} ${y(0)}Z" fill="#17365F" opacity=".12"/><path d="${p}" fill="none" stroke="#17365F" stroke-width="2.5" stroke-linejoin="round"/></svg>`;}

const IC={panel:'M9 9h24l5 24H4zM6.5 21h29M21 9v24M14 9l-2 24M28 9l2 24',caja:'M6 6h30v30H6zM13 12v10M21 12v10M29 12v10M10 22h22v8H10z',inv:'M7 5h28v32H7zM12 11h18v9H12zM13 29c2-5 4-5 6 0s4 5 6 0 3-4 4-2',bat:'M7 12h28v24H7zM12 7h5v5h-5zM25 7h5v5h-5zM12 24h6M24 24h6M27 21v6',casa:'M5 20L21 6l16 14M9 17v19h24V17M17 36V25h8v11',red:'M15 37l6-32 6 32M11 12h20M9 19h24M17 25l8 9M25 25l-8 9',gen:'M5 14h32v18H5zM10 32v4M32 32v4M23 17l-5 7h6l-4 6',reg:'M8 8h26v26H8zM14 21a7 7 0 0114 0M21 21l4-4M13 28h16'};
function esquema(){
  const K=R.K,b=R.bat,red=!R.ais,por=(t)=>{for(const g of R.mat)for(const i of g.items)if(i.t.startsWith(t))return i.por;return '';};
  const nodo=(ic,t,d,p)=>`<button type="button" class="nodo" data-nodo><svg viewBox="0 0 42 42" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${IC[ic]}"/></svg><span><b>${esc(t)}</b><span>${esc(d)}</span></span><span class="pq2" hidden>${esc(p)}</span></button>`;
  const hilo=(c,t)=>`<div class="hilo" style="--c:${c}"><span>${t}</span></div>`,DC='#C62828',AC='#7A5230',BT='#262A2F';
  let o=nodo('panel',`${R.n} paneles`,R.micro?`${nf(R.kwp,2)} kWp, cada uno con su microinversor`:R.txRamas,R.micro?por('Microinversor'):por('Panel'));
  if(!R.micro){o+=hilo(DC,`Continua, <b>${nf(K.dc.v)} V</b> y <b>${nf(K.dc.i,1)} A</b> por rama<br>Cable solar de <b>${K.dc.s} mm²</b>, ${nf(num(S.lDC))} m`);
   o+=nodo('caja','Protecciones de continua',`Seccionador y sobretensiones de ${K.spd} V${K.fusRama?`, fusibles de ${K.gpv} A`:''}`,'Aquí se corta la parte de los paneles para trabajar con seguridad, y se desvían a tierra los picos de una tormenta. Los paneles tienen tensión siempre que hay luz.');
   o+=hilo(DC,'Tramo corto hasta el equipo');}
  if(R.reg){o+=nodo('reg','Regulador MPPT',`${R.reg.u>1?R.reg.u+' de ':''}${R.reg.a} A, batería de ${R.Vb} V`,por('Regulador'));o+=hilo(BT,'A la batería, y de ella al inversor');}
  if(b&&!red){o+=(R.reg?nodo('bat',`Batería de ${nf(b.kwh,1)} kWh`,`${b.tipo==='litio'?`${b.u} módulos de litio`:`${b.u} vasos de ${b.ah} Ah`} a ${R.Vb} V`,por(b.tipo==='litio'?'Batería':'Vasos'))+hilo(BT,`<b>${nf(K.bat.i)} A</b>, cable de <b>${K.bat.doble?'2 × ':''}${K.bat.s} mm²</b> y fusible de <b>${K.bat.fus} A</b>`):'');}
  if(!R.micro)o+=nodo('inv',red?(b?'Inversor híbrido':'Inversor de red'):'Inversor de aislada',`${R.inv.u>1?R.inv.u+' × ':''}${nf(R.inv.p,2)} kW${!red&&!R.reg?', con regulador MPPT dentro':''}`,por('Inversor'));
  if(b&&!R.reg)o+=hilo(BT,red?'Cable de batería y de datos del fabricante':`Va y vuelve: <b>${nf(K.bat.i)} A</b>, cable de <b>${K.bat.doble?'2 × ':''}${K.bat.s} mm²</b> y fusible de <b>${K.bat.fus} A</b>`)+nodo('bat',`Batería de ${nf(b.kwh,1)} kWh`,b.tipo==='litio'?`${b.u} módulo${b.u>1?'s':''} de ${nf(b.mod,1)} kWh`:`${b.u} vasos de ${b.ah} Ah`,por(b.tipo==='litio'?'Batería':'Vasos'))+hilo(AC,`Desde el inversor, alterna: <b>${nf(K.ac.in,1)} A</b><br>Cable de <b>${nf(K.ac.s,1)} mm²</b>, ${nf(num(S.lAC))} m`);
  else o+=hilo(AC,`Alterna de ${K.ac.tri?400:230} V, <b>${nf(K.ac.in,1)} A</b><br>Cable de <b>${nf(K.ac.s,1)} mm²</b>, ${nf(num(S.lAC))} m`);
  if(!red&&S.generador)o+=nodo('gen',`Generador de ${nf(R.gen)} kW`,'A la entrada de alterna del inversor',por('Generador'))+hilo(AC,'Conmutado: nunca a la vez que el inversor');
  o+=nodo('caja','Protecciones de alterna',`Magnetotérmico ${K.ac.magn} A, diferencial ${K.dif.a} A clase A de 30 mA, sobretensiones`,por('Diferencial'));
  o+=hilo(AC,red?'Línea propia hasta el cuadro general':'Al cuadro de la casa');
  o+=nodo('casa','Cuadro de la casa',red?'Tus consumos se sirven primero del sol':`Neutro unido a tierra en un solo punto`,red?'La energía va siempre al consumo más cercano: primero tus aparatos, y solo lo que sobra sale a la red.':por('Pica'));
  if(red)o+=hilo(AC,'Medidor con pinzas junto al contador')+nodo('red','Red eléctrica',S.excedentes==='comp'?'Entra lo que falta y sale lo que sobra':'Entra lo que falta; no sale nada',por('Medidor'));
  o+=hilo('#3F8F3A',`Tierra de <b>${K.tierra} mm²</b> desde marcos y carriles hasta la barra de tierra`);
  return `<div class="card"><h2>Cómo va conectado</h2><p class="sub">Toca una pieza para ver para qué está.</p><div class="esq">${o}</div></div>`;
}
function material(){
  return R.mat.map((g,gi)=>`<div class="card"><h2>${g.g}</h2>${g.items.map((i,k)=>{const h=g.g+'|'+i.t.replace(/[\d,.]+/g,'');return `<div class="mat ${S.hechos[h]?'hecho':''}"><div class="l1"><input type="checkbox" id="m-${gi}-${k}" data-h="${esc(h)}" ${S.hechos[h]?'checked':''} aria-label="Ya lo tengo"><b>${esc(i.t)}</b><span class="q">${esc(i.q)}</span></div><p class="esp">${esc(i.esp)}</p><div class="pq">${esc(i.por)}${i.sin?`<em>${esc(i.sin)}</em>`:''}</div></div>`;}).join('')}</div>`).join('');
}
function calculos(){
  const K=R.K,Y=R.Y,p=S.panel,s=R.ser,red=!R.ais,b=R.bat,o=[],P=(t,x,f)=>o.push(`<div class="paso"><h3>${t}</h3><p>${x}</p>${f?`<div class="fo">${f}</div>`:''}</div>`),n1=x=>nf(x,1),n2=x=>nf(x,2);
  P('Radiación en tu punto',`Horas de sol pico (HSP) son las horas al día que daría el sol a plena potencia sobre tus paneles, con ${S.tilt}° y desviación ${S.az}° del sur.${R.comp?' Comparo dos bases de datos y cada mes uso la más baja, para no pasarme de optimista.':''}`);
  o.push(`<table><thead><tr><th>Mes</th><th>HSP plano</th><th>HSP panel</th><th>Consumo kWh/día</th><th>1 kWp da kWh/día</th></tr></thead><tbody>${MES.map((m,i)=>`<tr class="${i===R.mesCritico?'yo':''}"><td>${m}</td><td>${n2(Y.ghi[i])}</td><td>${n2(Y.poa[i])}</td><td>${n1((R.diaTot||R.C.dia)[i])}</td><td>${n2(Y.e[i]/M.DIAS[i])}</td></tr>`).join('')}</tbody></table>`);
  if(red)P('Número de paneles','Se busca producir en el año lo que gastas, más el margen.',`${nf(R.C.anual)} kWh × ${nf(num(S.cobertura))} % × ${n2(1+num(S.margen)/100)} = ${nf(R.objetivo)} kWh<br>${nf(R.objetivo)} ÷ ${nf(Y.anual)} kWh por kWp = ${n2(R.objetivo/Y.anual)} kWp<br>÷ ${n2(R.kp)} kW por panel → <b>${R.nIdeal} paneles</b>${R.n!==R.nIdeal?`<br>Ajustado por sitio o por ramas → <b>${R.n}</b>`:''}`);
  else {const mc=R.mesCritico;P('Consumo diario','Al gasto de la casa se le suma lo que el propio inversor consume las 24 horas, algo que casi siempre se olvida.',`${MES[mc]}: ${n1(R.C.dia[mc])} + ${n1(R.standby*24)} = <b>${n1(R.diaTot[mc])} kWh al día</b>`);
   P('Número de paneles',`Se calcula con el mes peor, ${LARGO[mc]}, comparando lo que gastas con lo que da el sol. El 0,9 es lo que se pierde al cargar y descargar la batería.`,`${n1(R.diaTot[mc])} ÷ 0,9 ÷ ${n2(Y.e[mc]/M.DIAS[mc])} × ${n2(1+num(S.margen)/100)} = ${n2(R.diaTot[mc]/.9/(Y.e[mc]/M.DIAS[mc])*(1+num(S.margen)/100))} kWp → ${R.ajuste.n0} paneles${R.n!==R.ajuste.n0?`<br>Tras la simulación y el reparto en ramas → <b>${R.n}</b>`:''}`);
   P('Batería',`Días de autonomía por el consumo del mes más fuerte, sin descargarla nunca del todo.`,`${n1(R.dMax)} kWh × ${S.autonomia} días ÷ (${n2(b.dod)} × 0,95) = ${n1(R.dMax*num(S.autonomia)/(b.dod*.95))} kWh<br>Comercial${R.ajuste.q>R.ajuste.q0+.1?' y ampliada tras simular':''} → <b>${n1(b.kwh)} kWh</b> (${nf(b.ah)} Ah a ${R.Vb} V)`);}
  if(red)P('Inversor',R.micro?'Uno por panel, de una potencia algo menor que la del panel.':'Se elige algo menor que los paneles, hasta 1,2 veces, porque casi nunca dan su máximo.',R.micro?`${R.n} × ${nf(R.inv.p*1000)} W = <b>${n2(R.pac)} kW</b>`:`${n2(R.kwp)} kWp ÷ 1,2 = ${n2(R.kwp/1.2)} kW${S.respaldo?`; y para el respaldo, ${n1(R.C.sim)} kW a la vez`:''} → <b>${n2(R.pac)} kW</b>`);
  else P('Inversor','Tiene que mover todo lo que enciendas a la vez, más el arranque de motores, y poder recibir los paneles.',`${n2(R.C.sim)} kW × 1,25 = ${n2(R.C.sim*1.25)} kW; pico de arranque ${n1(R.C.pico)} kW → <b>${R.inv.u>1?R.inv.u+' × ':''}${n2(R.inv.p)} kW</b>`);
  if(R.reg)P('Regulador',`Corriente máxima que entra en la batería, con un 25 % de margen.`,`${nf(R.kwp*1000)} W ÷ ${R.Vb} V × 1,25 = ${n1(R.reg.i)} A → <b>${R.reg.u>1?R.reg.u+' × ':''}${R.reg.a} A</b>`);
  if(b&&red)P('Batería','Se ajusta a lo que gastas cuando el sol no llega. Más grande se quedaría sin llenar muchos días.',`${n1(b.noc)} kWh por noche de media, con margen y usando el 90 % → <b>${n1(b.kwh)} kWh</b>`);
  if(!R.micro)P('Paneles en serie',`Con frío sube la tensión y podría quemar el equipo; con calor baja y podría no arrancar. Se calcula con ${R.tmin} °C y con ${nf(s.tc)} °C en la célula.`,`Voc con frío: ${n1(num(p.voc))} × [1 + (${String(p.beta).replace('.',',')} %) × (${R.tmin} − 25)] = ${n1(s.vocF)} V<br>Máximo ${nf(R.lim.vmax)} ÷ ${n1(s.vocF)} = ${s.nmax} en serie; mínimo ${s.nmin}<br><b>${R.txRamas}</b>, hasta ${nf(K.vdc)} V`);
  if(!R.micro)P('Cable de los paneles',`Caída máxima del ${nf(K.dc.cMax)} % y un 25 % más de corriente, por los días de sol muy fuerte.`,`S = 2 × ${nf(K.dc.l)} m × ${n1(K.dc.i)} A ÷ (45,5 × ${nf(K.dc.v)} V × ${nf(K.dc.cMax)} %) = ${n1(K.dc.scal)} mm²<br>→ <b>${K.dc.s} mm²</b>, caída ${n2(K.dc.cdt)} %, aguanta ${K.dc.iz} A frente a ${n1(K.dc.id)} A${K.troncal?`<br>Tramo común de las ${s.ramas.length} ramas (${n1(K.troncal.i)} A) → <b>${K.troncal.s} mm²</b>`:''}`);
  P('Cable de alterna','La ITC-BT-40 pide un cable para el 125 % de la corriente máxima y no más del 1,5 % de caída.',`I = ${n1(K.ac.in)} A; × 1,25 = ${n1(K.ac.ib)} A<br>Por caída de tensión: ${n1(K.ac.scal)} mm²<br>→ <b>${nf(K.ac.s,1)} mm²</b>, aguanta ${K.ac.iz} A, caída ${n2(K.ac.cdt)} %<br>Magnetotérmico: <b>${K.ac.magn} A</b>`);
  if(K.bat)P('Cable de batería','Se calcula con la batería baja, que es cuando más corriente pide.',`${nf(R.inv.p*1000)} W ÷ (${n1(R.Vb*.96)} V × 0,93) = ${nf(K.bat.i)} A<br>Fusible: × 1,25 → <b>${K.bat.fus} A</b><br>Cable → <b>${K.bat.doble?'2 × ':''}${K.bat.s} mm²</b> por polo, aguanta ${K.bat.doble?'2 × ':''}${K.bat.iz} A`);
  if(S.tejado!=='teja')P('Separación entre filas','Para que una fila no dé sombra a la de detrás en invierno.',`Entre el inicio de una fila y la siguiente: <b>${n2(R.paso)} m</b>`);
  const u=`https://re.jrc.ec.europa.eu/api/v5_3/PVcalc?lat=${S.lat}&lon=${S.lon}&peakpower=${R.kwp.toFixed(2)}&loss=${num(S.perdidas)}&angle=${num(S.tilt)}&aspect=${num(S.az)}&mountingplace=${S.tejado==='teja'?'building':'free'}&outputformat=basic`;
  o.push(`<div class="paso nover"><h3>Comprobarlo por otro lado</h3><p>PVGIS es la herramienta de la Comisión Europea. <a href="${esc(u)}" target="_blank" rel="noopener">Abrir este mismo cálculo en PVGIS</a> y compara la producción anual: aquí salen ${nf(Y.anual*R.kwp)} kWh. Una diferencia de hasta un 10 % es normal.</p></div>`);
  return `<div class="card">${o.join('')}</div>`;
}
const texto=()=>[`Instalación solar ${R.ais?'aislada':'conectada a red'}${S.sitio?' · '+S.sitio:''}`,`${R.n} paneles, ${nf(R.kwp,2)} kWp, inversor ${nf(R.pac,2)} kW${R.bat?`, batería ${nf(R.bat.kwh,1)} kWh`:''}`,...R.mat.flatMap(g=>['',g.g.toUpperCase(),...g.items.map(i=>`- ${i.t}: ${i.q}. ${i.esp}`)])].join('\n');

/* ---------- pintar y eventos ---------- */
const NAV=[['Casa','M4 12l8-7 8 7M6 10.5V20h12v-9.5'],['Consumo','M13 3L6 13h5l-1 8 8-11h-6z'],['Opciones','M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4'],['Resultado','M6 7h12l3 11H3zM4.5 12.5h15M12 7v11']];
function pinta(){
  for(let i=1;i<5;i++)$('s'+i).classList.toggle('on',i===S.paso);
  if(S.paso!==1)mapa=null;
  for(let i=1;i<5;i++)if(i!==S.paso)$('s'+i).innerHTML='';
  $('s'+S.paso).innerHTML=[p1,p2,p3,p4][S.paso-1]();
  $('nav').innerHTML=NAV.map(([t,d],i)=>`<button type="button" data-ir="${i+1}" ${S.paso===i+1?'aria-current="page"':''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>${t}</button>`).join('');
  $('subt').textContent=S.nombre||(S.modo==='red'?'Conectada a la red':'Instalación aislada')+(S.sitio?' · '+S.sitio:'');
  if(S.paso===1)pintaLugar();if(S.paso===2)totC();escena();
}
function ir(n){S.paso=n;guarda();pinta();scrollTo(0,0);}
document.addEventListener('input',e=>{const k=e.target.dataset.k;if(!k)return;poner(k,e.target.value);if(k==='tilt')$('oT').textContent=S.tilt;if(k.startsWith('cons.'))totC();R=null;guarda();});
document.addEventListener('change',e=>{const t=e.target;
  if(t.dataset.c){poner(t.dataset.c,t.checked);if(t.dataset.c==='respaldo'&&t.checked)S.bateria=true;if(t.dataset.c==='bateria'&&!t.checked)S.respaldo=false;R=null;guarda();pinta();}
  else if(t.dataset.h){if(t.checked)S.hechos[t.dataset.h]=1;else delete S.hechos[t.dataset.h];t.closest('.mat').classList.toggle('hecho',t.checked);guarda();}
  else if(t.id==='addEq'&&t.value){S.cons.equipos.push(t.value==='otro'?{nom:'Aparato',w:100,u:1,d:1,n:1,a:1,s:'a'}:eqDe(t.value));guarda();pinta();}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='busca'){e.preventDefault();buscar();}});
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.ir)return ir(+d.ir);
  if(d.s){const v=d.v;if(d.s==='panel.id'){S.panel={...PANELES.find(p=>p.id===v)};}else poner(d.s,isNaN(v)?v:+v);
    if(d.s==='modo'){if(v==='aislada'){S.cons.modo=S.cons.meses.some(x=>x)||S.cons.kwhMes?S.cons.modo:'equipos';if(S.tejado!=='teja')S.tilt=50;}}
    if(d.s==='tejado')S.tilt=v==='teja'?25:S.modo==='aislada'?50:30;
    R=null;guarda();const y=scrollY,q=mapa&&S.paso===1;pinta();scrollTo(0,y);if(q)mapa=null;return;}
  if(d.lug){const x=busq[+d.lug];return fijar(x.lat,x.lon,x.n);}
  if(d.del){S.cons.equipos.splice(+d.del,1);guarda();return pinta();}
  if(d.tab){S.tab=d.tab;guarda();document.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-selected',x.dataset.tab===d.tab));for(const p of document.querySelectorAll('.panel'))p.hidden=p.id!=='t-'+d.tab;return;}
  if('nodo' in d){const q=b.querySelector('.pq2');q.hidden=!q.hidden;return;}
  if(d.abre){const l=lee('calcsolar-proyectos',[]);S=mezcla(INI(),l[+d.abre].s);R=null;$('dlg').close();guarda();pinta();return clima();}
  if(d.borra){const l=lee('calcsolar-proyectos',[]);if(b.dataset.ok){l.splice(+d.borra,1);pon('calcsolar-proyectos',l);proyectos();}else{b.dataset.ok=1;b.textContent='¿Borrar?';b.style.cssText='width:auto;font-size:15px';}return;}
  switch(b.id){
    case 'bBusca':return buscar();
    case 'bGps':if(!navigator.geolocation)return toast('Este móvil no da la ubicación');toast('Buscando tu posición…');return navigator.geolocation.getCurrentPosition(p=>fijar(p.coords.latitude,p.coords.longitude,'Mi ubicación'),()=>toast('No he podido. Activa la ubicación o escribe el pueblo'),{enableHighAccuracy:true,timeout:15000});
    case 'bMapa':return verMapa();
    case 'reint':clima();return pinta();
    case 'bPdf':return print();
    case 'bCopia':try{await navigator.clipboard.writeText(texto());toast('Lista copiada. Pégala en WhatsApp');}catch(x){toast('No se ha podido copiar');}return;
    case 'bGuarda':case 'bProy':return proyectos();
    case 'gP':{const n=$('nomP').value.trim()||S.sitio||'Proyecto',l=lee('calcsolar-proyectos',[]),i=l.findIndex(x=>x.n===n);S.nombre=n;const o={n,f:Date.now(),s:JSON.parse(JSON.stringify(S))};if(i>=0)l[i]=o;else l.unshift(o);if(pon('calcsolar-proyectos',l))toast('Guardado');else toast('No se ha podido guardar aquí');guarda();$('dlg').close();return pinta();}
    case 'nP':S=INI();WX=R=NASA=null;guarda();$('dlg').close();return pinta();
    case 'cP':return $('dlg').close();
    case 'actB':return location.reload();
  }});
function proyectos(){const l=lee('calcsolar-proyectos',[]),d=$('dlg');
  d.innerHTML=`<h2>Proyectos</h2><label class="f"><span>Guardar el actual como</span><input id="nomP" value="${esc(S.nombre||S.sitio)}" placeholder="Casa de campo"></label><div class="fila"><button type="button" class="b p" id="gP">Guardar</button><button type="button" class="b" id="nP">Empezar otro</button></div><div style="margin-top:14px">${l.map((x,i)=>`<div class="proy"><button type="button" data-abre="${i}"><b>${esc(x.n)}</b><small>${x.s.modo==='red'?'Conectada':'Aislada'}, ${new Date(x.f).toLocaleDateString('es-ES')}</small></button><button type="button" class="eq x" style="border:0;background:none;color:var(--mal);width:44px;height:44px;font-size:22px" data-borra="${i}" aria-label="Borrar ${esc(x.n)}">×</button></div>`).join('')||'<p class="nota">Aún no hay ninguno guardado.</p>'}</div><div class="fila"><button type="button" class="b" id="cP">Cerrar</button></div>`;
  if(!d.open)d.showModal();}

pinta();if(S.lat!=null)clima();

/* ---------- instalación y actualizaciones ---------- */
if('serviceWorker' in navigator&&location.protocol.startsWith('http')&&!EMBEBIDA){
  const habia=!!navigator.serviceWorker.controller;let reg=null,ult=0;
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>reg=r).catch(()=>{});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(habia)$('act').classList.add('on');});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&reg&&navigator.onLine&&Date.now()-ult>60000){ult=Date.now();reg.update().catch(()=>{});}});
}
window.CS={get S(){return S;},get R(){return R;}};
}
