/* CalcSolar · motor de cálculo fotovoltaico (JDev)
   Todo en hora UTC, paso de 1 hora. Potencias en kW, energías en kWh. */
(function(root){
'use strict';
const RAD=Math.PI/180, H=3600e3;
const MESES=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];

/* ---------- 1. Radiación de reserva (sin conexión): medias NASA POWER 2001-2025 ---------- */
const ZONAS=[
 [38.61,-6.63,[2.3875,3.3698,4.494,5.6657,6.8458,7.7042,8.0172,7.0519,5.3858,3.7606,2.6412,2.1391],[7.54,8.5,11.17,13.97,18.2,23.41,26.66,26.96,23.12,17.61,11.27,8.22]],
 [37.39,-5.98,[2.5877,3.4402,4.5814,5.6762,6.8582,7.7479,7.9159,7.0099,5.3849,3.8671,2.7938,2.3186],[8.96,10.01,12.66,15.56,19.91,25.31,28.61,28.63,24.25,19.06,12.85,9.78]],
 [36.84,-2.46,[2.753,3.6703,4.8307,5.939,6.9557,7.6133,7.3363,6.5914,5.2682,3.9809,2.8915,2.4564],[8.41,8.9,11.27,13.86,17.71,22.63,25.68,25.49,21.47,17.41,11.89,9.24]],
 [39.47,-0.4,[2.3551,3.2057,4.3356,5.454,6.5023,7.4004,7.3205,6.282,4.8166,3.5734,2.4967,2.0462],[8.26,8.82,11.64,14.45,18.34,23.31,26.2,25.93,21.97,17.78,11.94,8.84]],
 [41.5,2.1,[2.0436,2.933,4.1909,5.2404,6.2635,7.0579,6.9322,6.0278,4.529,3.2086,2.2154,1.7806],[7.44,8.05,10.76,13.67,17.4,22.06,24.67,24.55,20.97,17.1,11.56,8.05]],
 [41.65,-0.88,[2.0338,3.09,4.3728,5.5282,6.6314,7.3342,7.4686,6.4906,5.0285,3.4675,2.2687,1.7513],[6.08,6.74,10.2,13.38,17.37,22.4,25.07,24.91,20.5,15.94,9.74,6.36]],
 [40.42,-3.7,[2.118,3.0497,4.2466,5.4456,6.5549,7.4722,7.7839,6.7603,5.1785,3.4915,2.3242,1.9178],[3.79,4.74,7.91,11.2,15.72,21.76,25.31,24.83,20.01,14.13,7.61,4.39]],
 [41.65,-4.72,[1.8154,2.8819,4.1551,5.3818,6.5508,7.289,7.6349,6.6737,5.1509,3.3866,2.1382,1.663],[3.87,4.71,7.71,10.68,14.72,19.73,22.41,22.2,18.35,13.31,7.37,4.3]],
 [43.1,-8.4,[1.4172,2.3239,3.5158,4.8506,5.8054,6.1594,6.2496,5.5214,4.4345,2.7912,1.6723,1.3008],[6.61,6.64,8.56,10.52,13.14,16.52,18.99,19.39,17.54,13.65,9.18,7.02]],
 [43.2,-3.0,[1.3841,2.2253,3.4517,4.5682,5.4386,5.8459,5.8325,5.1773,4.2007,2.7127,1.6339,1.273],[5.29,5.55,7.98,10.23,13.1,16.73,18.48,18.91,16.71,13.46,8.5,5.82]],
 [39.6,2.9,[2.215,3.0598,4.4321,5.6626,6.6655,7.4822,7.2823,6.3526,4.7849,3.493,2.3122,1.9301],[12.19,11.74,13.25,15.44,18.6,22.97,26.14,26.51,23.88,20.81,16.37,13.46]],
 [28.2,-16.5,[3.4622,4.2403,5.3201,6.1896,6.6763,6.9192,6.5422,6.2854,5.7233,4.5643,3.5246,3.0996],[17.88,17.53,17.93,18.63,19.73,21.16,22.13,23.03,23.28,22.75,20.8,19.13]]
];
function distKm(a,b,c,d){const x=(d-b)*RAD*Math.cos((a+c)/2*RAD),y=(c-a)*RAD;return 6371*Math.hypot(x,y);}
function climaZona(lat,lon){
  const ds=ZONAS.map(z=>({z,d:distKm(lat,lon,z[0],z[1])})).sort((a,b)=>a.d-b.d);
  if(ds[0].d>330) return null;
  const g=Array(12).fill(0),t=Array(12).fill(0);let W=0;
  for(const {z,d} of ds.slice(0,4)){ if(d>450) continue; const w=1/Math.pow(d+8,2);W+=w;for(let m=0;m<12;m++){g[m]+=w*z[2][m];t[m]+=w*z[3][m];}}
  return {ghi:g.map(x=>x/W),t:t.map(x=>x/W),d:ds[0].d};
}

/* ---------- 2. Posición del sol ---------- */
function solDia(doy){ // declinación (rad), ecuación del tiempo (h), radiación extraterrestre
  const B=2*Math.PI*(doy-1)/365;
  const dec=0.006918-0.399912*Math.cos(B)+0.070257*Math.sin(B)-0.006758*Math.cos(2*B)+0.000907*Math.sin(2*B)-0.002697*Math.cos(3*B)+0.00148*Math.sin(3*B);
  const eot=229.18*(0.000075+0.001868*Math.cos(B)-0.032077*Math.sin(B)-0.014615*Math.cos(2*B)-0.04089*Math.sin(2*B))/60;
  return {dec,eot,g0:1361*(1+0.033*Math.cos(2*Math.PI*doy/365))};
}
/* Altura del sol a mediodía */
const alturaMediodia=(lat,verano)=>90-Math.abs(lat-(verano?23.44:-23.44));

function base(n,t0){ // fechas precalculadas
  const mes=new Uint8Array(n),hora=new Uint8Array(n),doy=new Uint16Array(n);
  for(let i=0;i<n;i+=24){const d=new Date(t0+i*H),m=d.getUTCMonth(),y=Math.floor((Date.UTC(d.getUTCFullYear(),m,d.getUTCDate())-Date.UTC(d.getUTCFullYear(),0,1))/864e5)+1;
    for(let h=0;h<24&&i+h<n;h++){mes[i+h]=m;hora[i+h]=h;doy[i+h]=y;}}
  return {mes,hora,doy};
}

/* ---------- 3. Serie horaria sintética a partir de medias mensuales ---------- */
function serieSintetica(lat,lon,clima){
  let s=1234567; const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};
  const gauss=()=>Math.sqrt(-2*Math.log(rnd()+1e-9))*Math.cos(2*Math.PI*rnd());
  const t0=Date.UTC(2021,0,1), n=365*5*24+24, B=base(n,t0);
  const ghi=new Float32Array(n),dni=new Float32Array(n),dhi=new Float32Array(n),temp=new Float32Array(n);
  const nd=n/24,H0=new Float32Array(nd),kd=new Float32Array(nd),cz=new Float32Array(n);
  for(let d=0;d<nd;d++){const S=solDia(B.doy[d*24]);let e=0;
    for(let h=0;h<24;h++){const w=((h-0.5)+lon/15+S.eot-12)*15*RAD;const c=Math.max(0,Math.sin(lat*RAD)*Math.sin(S.dec)+Math.cos(lat*RAD)*Math.cos(S.dec)*Math.cos(w));cz[d*24+h]=c;e+=c*S.g0/1000;}
    H0[d]=e;}
  let z=0;
  for(let d=0;d<nd;d++){const m=B.mes[d*24],kt=clima.ghi[m]/H0[d];z=0.45*z+0.89*gauss();
    const sd=[.17,.17,.17,.15,.13,.09,.06,.07,.12,.16,.17,.17][m];kd[d]=Math.min(.76,Math.max(.07,kt+sd*z));}
  const sg=Array(12).fill(0),cg=Array(12).fill(0);
  for(let d=0;d<nd;d++){const m=B.mes[d*24];sg[m]+=kd[d]*H0[d];cg[m]++;}
  const f=clima.ghi.map((g,m)=>g/(sg[m]/cg[m]));
  for(let i=0;i<n;i++){const d=(i/24)|0,m=B.mes[i],c=cz[i];
    const hl=(B.hora[i]+lon/15+24)%24; temp[i]=clima.t[m]+5.5*Math.cos((hl-15)*15*RAD);
    if(c<=0.01) continue;
    const S=solDia(B.doy[i]),kt=Math.min(.82,kd[d]*f[m]*(0.82+0.34*c)),g=kt*S.g0*c;
    const kdif=kt<=.22?1-.09*kt:kt<=.8?.9511-.1604*kt+4.388*kt*kt-16.638*kt**3+12.336*kt**4:.165;
    ghi[i]=g;dhi[i]=g*kdif;dni[i]=Math.min(1000,(g-dhi[i])/Math.max(c,.06));}
  // la forma horaria no conserva exactamente la media: se reajusta
  const s2=Array(12).fill(0);for(let i=0;i<n;i++)s2[B.mes[i]]+=ghi[i]/1000;
  for(let i=0;i<n;i++){const k=clima.ghi[B.mes[i]]/(s2[B.mes[i]]/cg[B.mes[i]]);ghi[i]*=k;dhi[i]*=k;dni[i]*=k;}
  return {n,t0,ghi,dni,dhi,temp,tmin:Math.min(...clima.t)-12,tmax:Math.max(...clima.t)+16,fuente:'zona'};
}

/* ---------- 4. Radiación sobre el panel y producción por kWp ---------- */
/* az: 0 = sur, -90 = este, 90 = oeste (igual que PVGIS) */
function produccion(wx,lat,lon,tilt,az,o){
  o=Object.assign({perdidas:14,sombra:0,gamma:-0.29,noct:45,coplanar:true,fMes:null,paso:1},o);
  const B=wx.B||(wx.B=base(wx.n,wx.t0)),n=wx.n,out=new Float32Array(n);
  const b=tilt*RAD,g=az*RAD,sb=Math.sin(b),cb=Math.cos(b),sl=Math.sin(lat*RAD),cl=Math.cos(lat*RAD),sur=lat>=0?1:-1;
  const poaM=Array(12).fill(0),eM=Array(12).fill(0),ghiM=Array(12).fill(0),tM=Array(12).fill(0),nM=Array(12).fill(0);
  const kSis=(1-o.perdidas/100)*(1-o.sombra/100),dT=(o.noct-20)/800*(o.coplanar?1.15:1);
  let S=null,ld=-1;
  for(let i=0;i<n;i++){
    const m=B.mes[i];nM[m]++;tM[m]+=wx.temp[i];
    const f=o.fMes?o.fMes[m]:1,G=wx.ghi[i]*f; if(G<=0) continue;
    if(B.doy[i]!==ld){ld=B.doy[i];S=solDia(ld);S.sd=Math.sin(S.dec);S.cd=Math.cos(S.dec);}
    // el dato de cada hora es la media de la hora anterior: se usa el sol de media hora antes
    const w=((B.hora[i]-0.5)+lon/15+S.eot-12)*15*RAD,cw=Math.cos(w),sw=Math.sin(w);
    const cz=sl*S.sd+cl*S.cd*cw;
    const D=wx.dhi[i]*f,Bn=cz>0.03?Math.min(wx.dni[i]*f,1050):0;
    // vector sol: x sur, y oeste, z cenit
    const sx=sl*S.cd*cw-cl*S.sd, sy=S.cd*sw;
    const ct=Math.max(0,cz*cb+sb*(sx*Math.cos(g)*1+sy*Math.sin(g)));
    const Ai=Math.min(1,Bn/S.g0),Rb=ct/Math.max(cz,.087);
    const iam=ct>.09?Math.max(0,1-.05*(1/ct-1)):0;
    const poa=Bn*ct*iam+D*(Ai*Math.min(Rb,6)*iam+(1-Ai)*(1+cb)/2*.96)+G*.2*(1-cb)/2;
    const tc=wx.temp[i]+poa*dT;
    const p=poa/1000*(1+o.gamma/100*(tc-25))*kSis*(poa<200?.94+.0003*poa:1);
    out[i]=p>0?p:0; poaM[m]+=poa/1000;eM[m]+=out[i];ghiM[m]+=G/1000;
  }
  const años=n/8766;
  return {h:out,poa:poaM.map((x,m)=>x/(nM[m]/24)),e:eM.map(x=>x/años),ghi:ghiM.map((x,m)=>x/(nM[m]/24)),t:tM.map((x,m)=>x/nM[m]),anual:eM.reduce((a,c)=>a+c,0)/años};
}
function mejorInclinacion(wx,lat,lon,az,o,mes){
  let best=0,bi=0;for(let t=0;t<=75;t+=5){const r=produccion(wx,lat,lon,t,az,o),v=mes==null?r.anual:r.e[mes];if(v>best){best=v;bi=t;}}
  return {tilt:bi,valor:best};
}

/* ---------- 5. Consumo ---------- */
const FORMAS={ // reparto horario (hora local)
  tarde:[2.2,1.8,1.6,1.5,1.5,1.7,2.6,4,3.8,3,2.8,2.9,3.4,4.6,5.2,4.4,3.6,3.6,4.2,5.4,7.6,9.4,8.6,4.6],
  repartido:[2.2,1.8,1.6,1.5,1.5,1.7,2.6,3.8,4.6,4.8,5,5.2,5.6,6.2,6.2,5.2,4.6,4.4,4.6,5.2,6.4,7,6,3.7],
  dia:[1.8,1.5,1.4,1.4,1.4,1.6,2.4,4,6,7,7.4,7.6,7.6,7.4,7,6.4,5.6,4.6,3.8,3.6,3.6,3.4,2.8,2.1]
};
const TEMPS={a:[0,1,2,3,4,5,6,7,8,9,10,11],v:[5,6,7,8],i:[10,11,0,1,2]};
const DIAS=[31,28.25,31,30,31,30,31,31,30,31,30,31];
function consumo(c){ // -> perfil [mes][hora local] en kWh/día y potencias
  const P=[];
  if(c.modo==='equipos'){
    let pMax=0,pSum=0,arr=0;
    for(let m=0;m<12;m++){const h=Array(24).fill(0);
      for(const e of c.equipos){ if(!TEMPS[e.s||'a'].includes(m)) continue; const w=e.w*e.u/1000;
        const d=Math.min(10,e.d),nn=Math.min(14,e.n);
        for(let k=9;k<19;k++) h[k]+=w*d/10;
        if(nn>10){for(let k=0;k<24;k++) if(k<9||k>=19) h[k]+=w*nn/14;}
        else {const q=[[19,.16],[20,.2],[21,.22],[22,.18],[23,.1],[7,.07],[8,.07]];for(const [k,p] of q) h[k]+=w*nn*p;}
      } P.push(h);}
    for(const e of c.equipos){const w=e.w*e.u/1000;pSum+=w;pMax=Math.max(pMax,e.w/1000);arr=Math.max(arr,e.w/1000*((e.a||1)-1));}
    const sim=Math.max(pMax,pSum*(c.simult||60)/100);
    return fin(P,sim,sim+arr,pSum);
  }
  let f=(FORMAS[c.forma]||FORMAS.tarde).slice();const pr=ajustaPeriodos(f,c.periodos);if(pr) f=pr;const sf=f.reduce((a,b)=>a+b,0);
  // meses en blanco: media diaria de los que sí tienen dato
  let me=c.meses;if(c.porMes){let k=0,d=0;me.forEach((x,m)=>{if(x>0){k+=x;d+=DIAS[m];}});const md=d?k/d:0;me=me.map((x,m)=>x>0?x:md*DIAS[m]);}
  for(let m=0;m<12;m++){const k=(c.porMes?me[m]:c.kwhMes*(DIAS[m]/30.44))/DIAS[m];P.push(f.map(x=>x/sf*k));}
  return fin(P,c.pmax,c.pmax*1.6,c.pmax);
  function fin(P,sim,pico,sum){const dia=P.map(h=>h.reduce((a,b)=>a+b,0));return {P,dia,mes:dia.map((x,m)=>x*DIAS[m]),anual:dia.reduce((a,x,m)=>a+x*DIAS[m],0),sim,pico,sum};}
}
/* Reparto 2.0TD: ajusta la forma del día para que cuadre con punta/llano/valle de la factura */
const PER=h=>h<8?'v':(h>=10&&h<14)||(h>=18&&h<22)?'p':'l';
function ajustaPeriodos(f,q){
  if(!q||!(q.p>0&&q.l>0&&q.v>0)) return null;
  const t=q.p+q.l+q.v,F={p:0,l:0,v:0};f.forEach((x,h)=>F[PER(h)]+=x);
  // punta y llano solo existen de lunes a viernes; el fin de semana entero es valle
  const a={p:q.p/t*7/5/F.p,l:q.l/t*7/5/F.l};a.v=Math.max(.15/24/F.v,(q.v/t-2/7*(a.p*F.p+a.l*F.l))/F.v);
  return f.map((x,h)=>x*a[PER(h)]);
}
function desfase(lat,lon){ // hora oficial aproximada respecto a UTC [invierno, verano]
  const pen=lat>35&&lat<44.5&&lon>-10&&lon<5, can=lat>27&&lat<30&&lon>-19&&lon<-13;
  if(can) return [0,1]; if(pen) return [1,2]; const k=Math.round(lon/15); return [k,k];
}
function consumoHorario(wx,C,lat,lon,extra){
  const B=wx.B||(wx.B=base(wx.n,wx.t0)),of=desfase(lat,lon),L=new Float32Array(wx.n);
  for(let i=0;i<wx.n;i++){const m=B.mes[i],k=(m>2&&m<10)?of[1]:of[0];L[i]=C.P[m][(B.hora[i]+k+24)%24]+(extra||0);}
  return L;
}

/* ---------- 6. Simulación hora a hora ---------- */
function simular(wx,E,L,kwp,bat,pac,ais){ // bat: kWh útiles
  const n=wx.n,B=wx.B,ef=.96;let soc=bat;const M=()=>Array(12).fill(0);
  const r={prod:M(),auto:M(),exc:M(),imp:M(),falta:M(),cons:M(),diasFalta:M(),diasBat:M()};
  let fd=0,sd=null;const soH=ais?new Float32Array(n):null;let smin=bat;
  for(let i=0;i<n;i++){const m=B.mes[i],p=Math.min(E[i]*kwp,pac||1e9),l=L[i];r.prod[m]+=p;r.cons[m]+=l;
    let d=p-l,au=Math.min(p,l);
    if(d>0){const c=Math.min(d,(bat-soc)/ef);soc+=c*ef;r.exc[m]+=d-c;}
    else if(d<0){const q=Math.min(-d,soc*ef);soc-=q/ef;au+=q;const f=-d-q;r.imp[m]+=f;fd+=f;}
    r.auto[m]+=au;if(soH)soH[i]=soc;if(soc<smin)smin=soc;
    if(i%24===23){if(fd>.05)r.diasFalta[m]++;fd=0;}
  }
  const a=n/8766;for(const k in r) if(Array.isArray(r[k])) r[k]=r[k].map(x=>x/a);
  const s=x=>x.reduce((p,c)=>p+c,0);
  r.T={prod:s(r.prod),auto:s(r.auto),exc:s(r.exc),imp:s(r.imp),cons:s(r.cons),dias:s(r.diasFalta)};
  r.soc=soH;return r;
}

/* ---------- 7. Tablas de cables y calibres ---------- */
const SEC=[1.5,2.5,4,6,10,16,25,35,50,70,95,120,150,185];
const IZ_AC={1.5:15,2.5:21,4:27,6:36,10:50,16:66,25:84,35:104,50:125,70:160,95:194,120:225,150:260,185:297}; // bajo tubo, 40 °C (valores prudentes)
const IZ_DC={4:40,6:52,10:72,16:97,25:129,35:160,50:194}; // H1Z2Z2-K en tejado a 70 °C
const IZ_BAT={6:50,10:70,16:95,25:125,35:155,50:190,70:240,95:290,120:340,150:390,185:445};
const MAGN=[10,16,20,25,32,40,50,63,80,100,125],FUSB=[40,63,80,100,125,160,200,250,300,400];
const K_AC=48,K_DC=45.5; // conductividad del cobre a 70 °C y 90 °C (m/Ω·mm²)
const sube=(t,x)=>t.find(v=>v>=x-1e-9);
function cable(smin,imin,IZ){const s=Object.keys(IZ).map(Number).sort((a,b)=>a-b);return s.find(x=>x>=smin-1e-9&&IZ[x]>=imin-1e-9)||s[s.length-1];}

/* ---------- 8. Equipos ---------- */
const INV_MONO=[2,3,3.68,4.6,5,6,8,10],INV_TRI=[3,4,5,6,8,10,12,15,20,25,30,40,50];
const INV_AIS={12:[.8,1.2,1.6,2],24:[1.2,1.6,2,3],48:[3,5,6,8,10,12,15]};
function elegirInv(lista,need){const mx=lista[lista.length-1];if(need<=mx) return {p:sube(lista,need),u:1};const u=Math.ceil(need/mx);return {p:sube(lista,need/u),u};}

function series(n,pan,lim,tmin,tmax,coplanar){
  const vocF=pan.voc*(1+pan.beta/100*(tmin-25)),tc=tmax+(coplanar?35:28),vmpC=pan.vmp*(1+(pan.gamma-.02)/100*(tc-25));
  const nmax=Math.max(1,Math.floor(lim.vmax/vocF)),nmin=Math.max(1,Math.ceil(lim.vmin/vmpC));
  const R={vocF,vmpC,tc,nmin,nmax};
  if(nmin>nmax) return Object.assign(R,{ok:false,n,ramas:[n]});
  for(let k=n;k<n+12;k++){
    for(let s=Math.max(1,Math.ceil(k/nmax));k/s>=nmin;s++){
      if(s<=lim.mppt){const b=Math.floor(k/s),r=k%s;if(b>=nmin&&b+(r?1:0)<=nmax) return Object.assign(R,{ok:true,n:k,ramas:Array.from({length:s},(_,i)=>b+(i<r?1:0)),par:1});}
      else if(k%s===0) return Object.assign(R,{ok:true,n:k,ramas:Array(s).fill(k/s),par:Math.ceil(s/lim.mppt)});
    }}
  // no cabe ninguna rama: menos paneles de los que pide el inversor
  return Object.assign(R,{ok:false,n,ramas:[n],par:1});
}

/* ---------- 9. Cálculo completo ---------- */
function calcular(I,wx,nasa){
  const av=[],pan=I.panel,m=1+I.margen/100,ais=I.modo==='aislada',copl=I.tejado==='teja';
  const C=consumo(I.consumo);
  // contraste entre dos bases: se usa la más baja de cada mes (prudente)
  let fMes=null,comp=null;
  if(nasa){const r0=produccion(wx,I.lat,I.lon,0,0,{});fMes=r0.ghi.map((g,k)=>Math.min(1,Math.max(.85,nasa[k]/g)));comp={om:r0.ghi,nasa};}
  const opt={perdidas:I.perdidas,sombra:I.sombra,gamma:pan.gamma,noct:pan.noct,coplanar:copl,fMes};
  const Y=produccion(wx,I.lat,I.lon,I.tilt,I.az,opt);
  const optA=mejorInclinacion(wx,I.lat,I.lon,0,opt),optD=mejorInclinacion(wx,I.lat,I.lon,0,opt,11);
  const kp=pan.w/1000,area=pan.l*pan.a;
  const alt=Math.max(8,61-Math.abs(I.lat));
  const paso=pan.l*Math.cos(I.tilt*RAD)+pan.l*Math.sin(I.tilt*RAD)/Math.tan(alt*RAD);
  const m2pan=copl?area*1.12:Math.max(area*1.12,pan.a*1.03*paso);
  const nTejado=I.m2>0?Math.floor(I.m2/m2pan):1e6;
  const tmin=Math.floor(wx.tmin-3),tmax=Math.ceil(wx.tmax);
  const R={C,Y,optA,optD,tmin,tmax,comp,fMes,area,m2pan,nTejado,paso,avisos:av,kp,ais};
  let n,inv,ser,lim,bat=null,L,Vb=48;

  if(!ais){
    const obj=C.anual*I.cobertura/100*m;
    const nIdeal=Math.max(1,Math.ceil(obj/(Y.anual*kp)));n=Math.max(1,Math.min(nIdeal,nTejado));R.objetivo=obj;R.nIdeal=nIdeal;
    if(n<nIdeal) av.push(['mal',`En ${I.m2} m² ${n===1?'cabe 1 panel':`caben ${n} paneles`}, y para cubrir tu consumo con margen harían falta ${nIdeal}. El cálculo sigue con ${n}.`]);
    const tri=I.fases===3;lim=tri?{vmax:950,vmin:220,mppt:2}:{vmax:570,vmin:110,mppt:2};
    ser=series(n,pan,lim,tmin,tmax,copl);
    if(ser.ok&&ser.n>nTejado){for(let k=n-1;k>0;k--){const s=series(k,pan,lim,tmin,tmax,copl);if(s.ok&&s.n===k){ser=s;break;}}}
    let micro=false;
    if(!ser.ok||ser.n>nTejado){micro=true;ser=Object.assign(ser,{ok:true,n,ramas:Array(n).fill(1),par:1});
      av.push(['ojo',`Con ${n} panel${n>1?'es':''} no se llega a la tensión de arranque de un inversor de cadena (mínimo ${ser.nmin} en serie). Por eso salen microinversores, que van debajo de cada panel.`]);}
    n=ser.n;const kwp=n*kp;R.micro=micro;
    inv=elegirInv(tri?INV_TRI:INV_MONO,Math.max(kwp/1.2,I.respaldo?Math.min(C.sim,kwp*1.5):0));
    if(micro) inv={p:Math.max(.4,Math.round(kp/1.12*20)/20),u:n};
    if(!tri&&inv.p*inv.u>10) av.push(['ojo','Pasas de 10 kW en monofásico. Lo normal a partir de ahí es un suministro trifásico; en monofásico el tope de conexión a red es de 15 kW.']);
    L=consumoHorario(wx,C,I.lat,I.lon);
    if(I.bateria||I.respaldo){
      // noche media: consumo entre la puesta y la salida del sol
      let noc=0;for(let i=0;i<wx.n;i++) if(Y.h[i]*kwp<L[i]) noc+=L[i]-Y.h[i]*kwp;noc/=wx.n/24;
      const exMed=simular(wx,Y.h,L,kwp,0,inv.p*inv.u).T.exc/365.25;
      const util=Math.min(noc,Math.max(exMed,2))*Math.min(m,1.25);const mod=I.modBat||5.12;
      const u=Math.max(1,Math.ceil(util/.9/mod-.15));bat={mod,u,kwh:u*mod,dod:.9,util:u*mod*.9,noc,tipo:'litio'};
    }
    const S=simular(wx,Y.h,L,kwp,bat?bat.util:0,inv.p*inv.u);R.sim=S;
    R.alt=[];const vistos=new Set();
    for(const f of [.6,.8,1,1.25,1.5]){const k=Math.max(1,Math.round(n*f));if(k>nTejado||vistos.has(k)) continue;vistos.add(k);
      const ip=elegirInv(tri?INV_TRI:INV_MONO,k*kp/1.2),s=simular(wx,Y.h,L,k*kp,bat?bat.util:0,ip.p*ip.u);R.alt.push({n:k,kwp:k*kp,s,ah:ahorro(s,I),yo:k===n});}
    R.ahorro=ahorro(S,I);
    if(I.compensa&&S.T.exc>S.T.prod*.65&&!bat) av.push(['ojo',`Más del 65 % de lo que produces se iría a la red. La compensación se paga más barata que la luz que compras, así que te conviene mover consumos al mediodía (termo, lavadora, coche) o poner menos paneles.`]);
  } else {
    const cr=C.dia.map((d,k)=>d/(Y.e[k]/DIAS[k]));
    Vb=I.vbat||((C.sim<=1.2&&Math.max(...C.dia)<2)?12:(C.sim<=2.4&&Math.max(...C.dia)<5)?24:48);
    let need=Math.max(C.sim*1.25,C.pico/2);
    inv=elegirInv(INV_AIS[Vb],need);
    const standby=.008*inv.p*inv.u; // consumo propio del inversor, 24 h
    const dia=C.dia.map(d=>d+standby*24),req=dia.map((d,k)=>d/.9/(Y.e[k]/DIAS[k]));
    let mc=0;req.forEach((x,k)=>{if(x>req[mc])mc=k;});
    let n0=Math.max(1,Math.ceil(req[mc]*m/kp));const n00=n0;
    const lit=I.quimica==='litio',dod=lit?.85:.5,mod=lit?Vb*1.0667*100/1000:0,dMax=Math.max(...dia);
    const opz=[100,150,200,250,300,350,420,490,600,700,800,1000,1200,1500,2000];
    const bruto=dMax*I.autonomia/(dod*.95);
    const mk=q=>lit?{tipo:'litio',mod,u:q,kwh:q*mod,ah:q*100,dod,util:q*mod*dod}:{tipo:'plomo',ah:opz[q],u:Vb/2,kwh:opz[q]*Vb/1000,dod,util:opz[q]*Vb/1000*dod};
    let q=lit?Math.max(1,Math.ceil(bruto/mod),Math.ceil(C.sim/.5/mod)):Math.max(0,opz.findIndex(a=>a*Vb/1000>=bruto));
    if(!lit&&opz[opz.length-1]*Vb/1000<bruto){q=opz.length-1;av.push(['mal','La batería de plomo saldría demasiado grande. Usa litio o reduce días de autonomía.']);}
    const q0=q;L=consumoHorario(wx,C,I.lat,I.lon,standby);
    const metaD=I.generador?12:2,ev=(a,b)=>simular(wx,Y.h,L,a*kp,mk(b).util,0,true);
    if(n0>nTejado){av.push(['mal',`En ${I.m2} m² caben ${nTejado} paneles y harían falta ${n0}. Sin más sitio, dependerás del generador en invierno.`]);n0=Math.max(1,nTejado);}
    let S=ev(n0,q);const antes=S.T.dias;let it=0;
    const stP=Math.max(1,Math.round(n00*.08)),qM=lit?q0*3+3:opz.length-1;
    while(S.T.dias>metaD&&it++<30){
      const A=n0+stP<=Math.min(nTejado,n00*3)?ev(n0+stP,q):null,Bb=q+1<=qM?ev(n0,q+1):null;
      if(!A&&!Bb) break;
      const gA=A?(S.T.imp-A.T.imp)/(stP*kp*250):-1,gB=Bb?(S.T.imp-Bb.T.imp)/((mk(q+1).kwh-mk(q).kwh)*200):-1; // mejora por coste relativo
      if(gA>=gB){n0+=stP;S=A;}else{q++;S=Bb;}
    }
    bat=mk(q);n=n0;
    // regulador / entrada solar
    const kw0=n*kp;
    if(Vb===48){const t=Math.max(need,kw0/1.6);inv=elegirInv(INV_AIS[48],t);lim={vmax:480,vmin:130,mppt:2*inv.u};}
    else {lim={vmax:142,vmin:(Vb===12?14.6:29.2)+5,mppt:1};}
    ser=series(n,pan,lim,tmin,tmax,copl);
    if(!ser.ok){ if(Vb===48){lim={vmax:142,vmin:62,mppt:1};ser=series(n,pan,lim,tmin,tmax,copl);R.regAparte=true;} }
    if(Vb!==48) R.regAparte=true;
    n=ser.n;S=ev(n,q);
    if(n>nTejado&&nTejado>=1&&n0<=nTejado) av.push(['ojo',`Para que las ramas queden iguales salen ${n} paneles, algo más de lo que cabe en ${I.m2} m². Mira si puedes ganar sitio.`]);
    if(S.T.dias>metaD+.5) av.push(['mal',`Aun ampliando, faltaría energía unos ${Math.round(S.T.dias)} días al año. ${I.generador?'El generador trabajará más de lo normal.':'Necesitas un generador de apoyo o recortar consumo en invierno.'}`]);
    if(!lit&&I.autonomia<3) av.push(['ojo','Con plomo se recomienda un mínimo de 3 días de autonomía: descargarlas mucho cada día las gasta en pocos años.']);
    R.sim=S;R.ajuste={n0:n00,n,q0:mk(q0).kwh,q:bat.kwh,antes,despues:S.T.dias,meta:metaD};R.mesCritico=mc;R.standby=standby;R.dMax=dMax;R.need=need;R.diaTot=dia;
    if(R.regAparte){const it2=n*kp*1000/Vb*1.25;const cal=[15,20,30,35,45,60,70,85,100];const mx=100;const u=Math.max(1,Math.ceil(it2/mx));R.reg={a:sube(cal,it2/u),u,i:it2};}
    const gs=[2,3,4,5,6,8,10,12,15,20];R.gen=sube(gs,Math.max(C.sim*1.25,Math.min(bat.kwh*.2,8)))||20;
    // peor semana
    const so=S.soc;let pi=0,pv=1e9;for(let i=0;i+168<wx.n;i+=24){let s=0;for(let k=0;k<168;k+=6)s+=so[i+k];if(s<pv){pv=s;pi=i;}}
    R.peor={t:wx.t0+pi*H,soc:Array.from(so.slice(pi,pi+168)).map(x=>x/bat.util*100)};
  }
  const kwp=n*kp,pac=inv.p*inv.u;
  Object.assign(R,{n,kwp,inv,pac,ser,lim,bat,Vb,m2:n*m2pan,especifico:Y.anual});
  if(I.consumo.modo!=='equipos'&&I.consumo.pmax>0){const h=Math.max(...C.P.map(p=>Math.max(...p)));R.usoPot=h/I.consumo.pmax;
    if(h>I.consumo.pmax) av.push(['mal',`Con ese consumo la media de alguna hora (${h.toFixed(1).replace('.',',')} kW) supera la potencia contratada (${String(I.consumo.pmax).replace('.',',')} kW). Revisa los kWh o la potencia: algo no cuadra.`]);}
  if(copl&&I.tilt<8) av.push(['ojo','Con menos de 8-10° los paneles no se limpian solos con la lluvia.']);
  if(Math.abs(I.az)>100) av.push(['ojo','Ese tejado mira al norte. Si tienes otra agua mirando a sur, este u oeste, pon los paneles ahí.']);
  if(I.sombra>=15) av.push(['ojo','Con tantas sombras merece la pena poner optimizadores o microinversores: en una cadena normal, un panel sombreado frena a los demás.']);

  /* cables */
  const K={},vRama=Math.min(...ser.ramas)*ser.vmpC,iD=1.25*pan.isc;
  const cMax=vRama<70?.03:.01;let s1=2*I.lDC*pan.imp/(K_DC*vRama*cMax);K.dc={cMax:cMax*100,l:I.lDC,i:pan.imp,id:iD,v:vRama,scal:s1,s:cable(Math.max(4,s1),iD,IZ_DC)};K.dc.cdt=2*I.lDC*pan.imp/(K_DC*K.dc.s*vRama)*100;K.dc.iz=IZ_DC[K.dc.s];
  if(R.regAparte&&ser.ramas.length>1){const N=ser.ramas.length,it=pan.imp*N;const s=2*I.lDC*it/(K_DC*vRama*.015);K.troncal={i:it,id:iD*N,s:cable(Math.max(6,s),iD*N,IZ_DC)};}
  const tri=!ais&&I.fases===3,Pl=R.micro?inv.p*inv.u:inv.p,In=Pl*1000/(tri?Math.sqrt(3)*400:230),ib=1.25*In,vN=tri?400:230;
  const magn=sube(MAGN,In*1.1)||125,sA=(tri?1:2)*Pl*1000*I.lAC/(K_AC*(vN*.015)*vN);
  const sa=cable(Math.max(2.5,sA),Math.max(ib,magn),IZ_AC);
  K.ac={l:I.lAC,in:In,ib,magn,scal:sA,s:sa,iz:IZ_AC[sa],cdt:(tri?1:2)*Pl*1000*I.lAC/(K_AC*sa*vN*vN)*100,tri};
  K.dif={a:sube([25,40,63,80,100,125],magn),sens:30};
  if(ais){const vmin=Vb*.96,ibt=inv.p*1000/(vmin*.93),fus=sube(FUSB,ibt*1.25)||400,s=2*I.lBat*ibt/(K_AC*Vb*.01);const sc=cable(s,fus,IZ_BAT);K.bat={i:ibt,fus,scal:s,s:sc,l:I.lBat,cdt:2*I.lBat*ibt/(K_AC*sc*Vb)*100,iz:IZ_BAT[sc],doble:IZ_BAT[sc]<fus};}
  K.fusRama=ser.par>=3||(R.regAparte&&ser.ramas.length>=3);K.gpv=sube([10,15,16,20,25,30],pan.isc*1.4)||30;
  K.vdc=Math.max(...ser.ramas)*ser.vocF;K.spd=K.vdc<=125?150:K.vdc<=500?600:1000;
  K.tierra=Math.max(6,sa<=16?sa:sa<=35?16:sa/2);
  R.K=K;R.mat=materiales(I,R);
  R.precio=null;return R;
}
function ahorro(S,I){let e=0;for(let k=0;k<12;k++){const imp=S.imp[k]*I.pCompra,ex=I.compensa?S.exc[k]*I.pVenta:0;e+=S.auto[k]*I.pCompra+Math.min(ex,imp);}return e;}

/* ---------- 10. Lista de materiales con su porqué ---------- */
function materiales(I,R){
  const mic=R.micro,uAC=mic?1:R.inv.u;
  const {n,inv,ser,K,bat}=R,p=I.panel,ais=R.ais,G=[],f1=x=>(+x.toFixed(1)).toString().replace('.',','),f0=x=>Math.round(x).toString();
  const add=(g,t,q,esp,por,sin)=>{let o=G.find(x=>x.g===g);if(!o)G.push(o={g,items:[]});o.items.push({t,q,esp,por,sin});};
  const nr=ser.ramas.length,txR=nr===1?`1 rama de ${ser.ramas[0]} en serie`:(new Set(ser.ramas).size===1?`${nr} ramas de ${ser.ramas[0]} en serie`:`${nr} ramas: ${ser.ramas.join(' y ')} en serie`);
  R.txRamas=txR;
  // Paneles y estructura
  add('Tejado','Panel solar',`${n} ud`,`${p.w} Wp · Voc ${f1(p.voc)} V · Isc ${f1(p.isc)} A · ${f1(p.l*100)}×${f1(p.a*100)} cm`,`Son los que convierten el sol en corriente continua. ${n} paneles de ${p.w} W suman ${R.kwp.toFixed(2).replace('.',',')} kWp. Compra todos iguales: en una rama en serie manda el panel más flojo.`,'Mezclar modelos hace que toda la rama rinda como el peor.');
  const mx=8,filas=Math.max(nr,Math.ceil(n/mx)),rail=n*(p.a+.02)*2*1.05;
  if(I.tejado==='teja'){
    add('Tejado','Carril de aluminio',`${Math.ceil(rail)} m`,'Dos carriles por fila, con sus empalmes',`Sujeta los paneles y deja 10-15 cm de hueco para que corra el aire. Un panel pierde un ${f1(Math.abs(p.gamma)*10)} % de potencia por cada 10 °C de más.`,'Pegados a la teja se calientan y rinden menos.');
    add('Tejado','Salvatejas o varilla con junta',`${Math.ceil(rail/1.1)+filas*2} ud`,'Uno cada 1,1 m aprox., anclado a viga o forjado','Lleva el peso y el tirón del viento a la estructura del tejado, no a las tejas.','Atornillar a la teja acaba en goteras o en paneles volando.');
  } else {
    add('Tejado',I.tejado==='plano'?'Triángulo soporte':'Estructura de suelo',`${n+filas} ud`,`Aluminio o acero galvanizado, inclinación ${I.tilt}°`,`Da a los paneles la inclinación calculada (${I.tilt}°).`,'Tumbados se pierde mucho en invierno y se ensucian más.');
    add('Tejado','Carril de aluminio',`${Math.ceil(rail)} m`,'Dos carriles por fila','Une los triángulos y sujeta los paneles.','');
    add('Tejado',I.tejado==='plano'?'Lastre de hormigón':'Zapata o tornillo de cimentación',I.tejado==='plano'?`según viento`:`${n+filas} ud`,I.tejado==='plano'?'Lo calcula el fabricante de la estructura según zona de viento y altura; suelen ser decenas de kilos por panel':'Según el terreno','Evita que el viento levante la estructura. Antes de cargar una azotea hay que comprobar que aguanta el peso.','Es el fallo más peligroso: un panel suelto con viento.');
  }
  add('Tejado','Grapas intermedias y finales',`${2*(n-filas)} + ${4*filas} ud`,`Para marco de ${p.g||30} mm, en ${filas} fila${filas>1?'s':''}`,'Las intermedias aprietan dos paneles a la vez; las finales, los extremos de cada fila.','');
  // Continua
  if(!mic){const cm=Math.ceil((2*K.dc.l*nr+n*.6)*1.1/5)*5;
  add('Corriente continua',`Cable solar H1Z2Z2-K de ${K.dc.s} mm²`,`${Math.ceil(cm/2/5)*5} m rojo + ${Math.ceil(cm/2/5)*5} m negro`,`1.500 V CC, doble aislamiento, resistente al sol`,`Baja de los paneles al ${R.regAparte?'regulador':'inversor'}. Con ${K.dc.s} mm² solo se pierde un ${f1(K.dc.cdt)} % y aguanta de sobra la corriente (${f1(K.dc.id)} A con el 25 % de margen).`,'Un cable normal de casa se cuartea al sol en pocos años y puede provocar un arco.');
  add('Corriente continua','Conectores MC4',`${nr*2+2} parejas`,'Misma marca macho y hembra, crimpados con su alicate','Unen los paneles y el cable sin que entre agua.','Un MC4 mal crimpado o mezclando marcas se calienta: es la causa típica de incendios en tejados.');
  if(K.fusRama) add('Corriente continua',`Fusible gPV ${K.gpv} A con base`,`${nr*2} ud`,`Curva gPV, ${K.spd>600?1000:K.spd>150?1000:'600'} V CC, en positivo y negativo de cada rama`,`Hay ${nr} ramas en paralelo. Si una falla, las demás descargan sobre ella; el fusible la corta.`,'Los fusibles de alterna no sirven: la continua no pasa por cero y el arco no se apaga.');
  add('Corriente continua','Seccionador de continua',`${R.regAparte?1:Math.min(nr,2)} ud`,`≥ ${K.vdc<=125?150:K.vdc<=580?600:1000} V CC, ${sube([32,40,63,80,100],(R.regAparte?nr:ser.par||1)*K.dc.id)||125} A`,`Permite trabajar en el ${R.regAparte?'regulador':'inversor'} sin tensión. Con sol, los paneles dan hasta ${f0(K.vdc)} V aunque la casa esté apagada. Muchos inversores ya lo traen.`,'Soltar un conector con carga hace un arco que no se apaga solo.');
  add('Corriente continua','Protector de sobretensiones CC',`${R.regAparte?1:Math.min(nr,2)} ud`,`Tipo 2, Ucpv ${K.spd} V CC (tipo 1+2 si hay pararrayos)`,'Manda a tierra los picos que mete una tormenta cercana en los cables del tejado, que hacen de antena.','Es una pieza barata que protege al inversor, que es la cara.');
  if(!R.regAparte||K.spd>150) add('Corriente continua','Caja estanca con envolvente aislante','1 ud','IP65, doble aislamiento','Aloja las protecciones de continua junto al inversor.','');
  }
  // Inversor
  const ui=inv.u>1?`${inv.u} ud en paralelo`:'1 ud',tri=!ais&&I.fases===3;
  if(!ais){
    if(mic) add('Inversor y medida','Microinversor',`${n} ud`,`${f0(inv.p*1000)} W en alterna, monofásico, uno por panel (o la mitad si son dobles), con cable troncal de alterna`,'Pasa a 230 V debajo de cada panel. Con tan pocos paneles es la única forma, y además una sombra solo afecta al panel que la recibe.','Al irse la luz también se apaga.');
    else add('Inversor y medida',bat?'Inversor híbrido':'Inversor de conexión a red',ui,`${f1(inv.p)} kW ${tri?'trifásico':'monofásico'} · entrada máx. ≥ ${tri?1000:600} V · 2 MPPT · corriente por MPPT ≥ ${f1((ser.par||1)*p.isc*1.1)} A`,`Convierte la continua en alterna de 230 V sincronizada con la red. Va a ${f1(R.kwp/R.pac)} veces de paneles por kW de inversor: los paneles casi nunca dan su máximo, así que sale más barato y trabaja mejor cargado.`,'Si se va la luz se apaga a propósito, para no electrocutar a quien trabaje en la línea.');
    add('Inversor y medida','Medidor de energía (smart meter)','1 ud',`${tri?'Trifásico':'Monofásico'}, con pinzas, compatible con el inversor`,I.compensa?'Mide lo que entra y sale de casa. Con él ves tu autoconsumo'+(bat?' y la batería sabe cuándo cargar.':'.'):'Le dice al inversor cuánto gastas para que produzca solo eso y no vierta nada.',I.compensa?'':'Sin él no hay vertido cero, y es obligatorio si no tienes excedentes.');
  } else {
    add('Inversor y regulación',R.regAparte?'Inversor cargador de aislada':'Inversor híbrido de aislada con MPPT',ui,`${f1(inv.p)} kW · onda pura · batería de ${R.Vb} V · pico ≥ ${f1(Math.max(R.C.pico,inv.p*1.5)/inv.u)} kW${inv.u>1?' cada uno':''}${R.regAparte?'':` · entrada solar ≥ ${f1(R.kwp/inv.u)} kW y 500 V, 2 MPPT`}`,`Hace los 230 V de la casa a partir de la batería. Cubre ${f1(R.C.sim)} kW a la vez con un 25 % de margen y aguanta el arranque de motores (nevera, bomba), que piden varias veces su potencia.`,'De onda modificada no: motores y electrónica se calientan y se estropean.');
    if(R.reg) add('Inversor y regulación','Regulador de carga MPPT',`${R.reg.u} ud`,`${Math.max(R.lim.vmax>100?150:100,150)} V / ${R.reg.a} A, batería de ${R.Vb} V`,`Carga la batería sin pasarse y busca el punto en que los paneles dan más. Un PWM desperdiciaría buena parte con estos paneles.`,'Conectar paneles directos a la batería la destruye.');
  }
  // Batería
  if(bat){const gN=ais?'Batería':'Batería';
    if(bat.tipo==='litio') add(gN,'Batería de litio LiFePO4',`${bat.u} ud`,ais?`${f1(R.Vb*1.0667)} V 100 Ah (${f1(bat.mod)} kWh) con BMS · total ${f1(bat.kwh)} kWh`:`${f1(bat.mod)} kWh con BMS, de la lista compatible del inversor · total ${f1(bat.kwh)} kWh`,ais?`Guarda ${I.autonomia} día${I.autonomia>1?'s':''} de consumo como mínimo. Se aprovecha el ${f0(bat.dod*100)} % y se deja el resto para que dure más de 10 años.`:`Guarda lo que sobra de día para la noche: gastas de media ${f1(bat.noc)} kWh al día cuando el sol no llega.`,'El BMS la protege de descargas profundas, frío y sobrecarga. No compres celdas sin él.');
    else add(gN,'Vasos estacionarios OPzS de 2 V',`${bat.u} ud`,`${bat.ah} Ah (C100), en serie para ${R.Vb} V · ${f1(bat.kwh)} kWh`,`Solo se usa el 50 % de su capacidad para que duren. Por eso salen el doble de grandes que las de litio.`,'Necesitan ventilación (sueltan hidrógeno) y agua destilada.');
    if(ais){const b=K.bat;add(gN,`Cable de batería de ${b.s} mm²`,`${Math.ceil(b.l*2*inv.u*(b.doble?2:1)*1.15)} m`,`Cobre flexible, terminales prensados, rojo y negro${b.doble?', dos por polo':''}`,`A ${R.Vb} V la corriente es enorme: ${f0(b.i)} A. Por eso el cable es tan grueso y debe ser corto e igual de largo en cada polo.`,'Con cable fino se calienta y el inversor se corta al arrancar motores.');
      add(gN,`Fusible de batería ${b.fus} A`,`${inv.u} ud`,`Clase T o NH gG con poder de corte alto, en el positivo, pegado a la batería`,'Un cortocircuito en la batería suelta miles de amperios. Es la protección más importante de una aislada.','Sin él, una llave que caiga entre bornes acaba en incendio.');
      add(gN,'Seccionador y embarrado de cobre','1 juego',`≥ ${b.fus*inv.u} A, con tapa aislante`,'Une los módulos y permite aislar la batería para mantenimiento.','');}
    else add(gN,'Protección y cables de batería','1 kit','Los del fabricante, con fusible o magnetotérmico de CC y cable de comunicación','Cada batería necesita la suya; el cable de datos deja que el BMS mande al inversor.','');
  }
  // Alterna
  const pol=tri?'4P':'2P';
  add('Corriente alterna',`Magnetotérmico ${K.ac.magn} A`,`${uAC} ud`,`${pol}, curva C, 6 kA o más`,`Protege la línea del inversor, que da ${f1(K.ac.in)} A. Aguanta su corriente normal y salta antes de que sufra el cable (${K.ac.iz} A).`,'');
  add('Corriente alterna',`Diferencial ${K.dif.a} A / 30 mA`,`${uAC} ud`,`${pol}, clase A (superinmunizado si puedes; clase B solo si lo pide el inversor)`,'Corta si hay una fuga por una persona. Tiene que ser clase A porque el inversor puede meter fugas con componente continua que ciegan a uno clase AC. Lo pide la ITC-BT-40.','El diferencial general de la casa no vale para esto: la línea solar va aparte.');
  add('Corriente alterna','Protector de sobretensiones CA','1 ud',`Tipo 2 (transitorias)${ais?'':' + permanentes'}, ${pol}, Uc 275 V`,ais?'Protege los aparatos y el inversor por el lado de la casa.':'Protege el inversor de los picos que llegan por la red y de una subida de tensión mantenida.','');
  const nc=tri?5:3;
  add('Corriente alterna',`Cable RZ1-K (AS) de ${nc} × ${f1(K.ac.s)} mm²`,`${Math.ceil(I.lAC*1.1*uAC)} m`,`Libre de halógenos, 0,6/1 kV, bajo tubo`,`Une el inversor con el cuadro. Calculado para el 125 % de su corriente (${f1(K.ac.ib)} A) y menos del 1,5 % de caída (sale ${f1(K.ac.cdt)} %), como manda la ITC-BT-40.`,'Si se queda corto sube la tensión en el inversor y se desconecta los días de más sol.');
  add('Corriente alterna','Cuadro eléctrico y tubo','1 ud',`${ais?18:12} módulos · tubo rígido o corrugado reforzado, para exterior con protección UV`,'Mantiene la línea solar separada y localizada.','');
  if(!ais&&I.respaldo) add('Corriente alterna','Salida de respaldo con conmutación','1 ud',`Integrada en el híbrido o caja externa, para ${f1(Math.min(inv.p*inv.u,R.C.sim))} kW`,'Al irse la luz separa tu casa de la red en milisegundos y alimenta las líneas que elijas: nevera, luces, router.','Alimentar la casa sin separarla de la red es peligroso y está prohibido.');
  if(ais&&I.generador){add('Apoyo',`Generador de ${f1(R.gen)} kW`,'1 ud','Inverter o con AVR; mejor con arranque automático por contacto seco',`Para rachas largas de nublado. Según la simulación haría falta unos ${f0(Math.max(1,R.sim.T.dias))} días al año. Poner batería para evitarlos sale mucho más caro.`,'');
    add('Apoyo','Conmutador red-generador','1 ud',`${pol}, enclavado, ${K.ac.magn} A o más (si el inversor no trae entrada de generador)`,'Impide que generador e inversor se conecten a la vez.','Si coinciden, se destruyen.');}
  // Tierra y seguridad
  add('Tierra y seguridad',`Cable de tierra de ${K.tierra} mm²`,`${Math.ceil((I.lDC+I.lAC)*1.1)} m`,'Amarillo-verde, con terminal y arandela que muerda el anodizado','Une marcos, carriles, inversor y protectores a la tierra. Si un cable toca el marco, el inversor lo detecta y avisa.','Una estructura sin tierra puede quedar con tensión sin que nada salte.');
  if(ais) add('Tierra y seguridad','Pica de tierra',`${I.lDC>20?2:1}-2 ud`,'2 m, acero cobreado de 14 mm o más, con arqueta','Una aislada no tiene tierra de compañía: hay que hacerla. Además se une el neutro del inversor a tierra en un solo punto.','Sin esa unión de neutro a tierra el diferencial no salta nunca.');
  else add('Tierra y seguridad','Comprobar la tierra de la casa','1 medida','Lo ideal es quedar por debajo de 20 Ω; si no, añadir pica','Diferencial y protectores solo sirven si la tierra es buena. Va unida a la de la casa, nunca al neutro de la compañía.','');
  add('Tierra y seguridad','Etiquetas y señalización','1 juego','«Corriente continua, tensión con sol», esquema junto al cuadro','Avisa a un electricista o a los bomberos de que hay tensión aunque corten la luz.','');
  return G;
}
root.Motor={MESES,DIAS,ZONAS,climaZona,serieSintetica,produccion,mejorInclinacion,consumo,calcular,alturaMediodia,solDia,simular,base};
})(typeof window!=='undefined'?window:globalThis);
