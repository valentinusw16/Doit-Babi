/* Do it v4.0.5 - objek 3D isometrik (properti, kendaraan, elektronik, emas) untuk kartu akun. */
window.OBJ4=(function(){
const S=11,OX=110,OY=92;
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{const A=hx(a),B=hx(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const sh=c=>({t:mix(c,'#ffffff',.2),l:c,r:mix(c,'#000000',.24)});
const pt=(x,y,z)=>[OX+(x-y)*0.866*S,OY+(x+y)*0.5*S-z*S];
const P=(x,y,z)=>pt(x,y,z).map(v=>v.toFixed(1)).join(',');
const poly=(pts,f)=>'<polygon points="'+pts.map(p=>P(p[0],p[1],p[2])).join(' ')+'" fill="'+f+'"/>';
const box=(x,y,z,w,d,h,c)=>{const t=z+h;return poly([[x,y,t],[x+w,y,t],[x+w,y+d,t],[x,y+d,t]],c.t)+poly([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,t],[x,y+d,t]],c.l)+poly([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,t],[x+w,y,t]],c.r)};
const wL=(x1,x2,z1,z2,y,f)=>poly([[x1,y,z1],[x2,y,z1],[x2,y,z2],[x1,y,z2]],f);
const wR=(y1,y2,z1,z2,x,f)=>poly([[x,y1,z1],[x,y2,z1],[x,y2,z2],[x,y1,z2]],f);
const top=(x1,x2,y1,y2,z,f)=>poly([[x1,y1,z],[x2,y1,z],[x2,y2,z],[x1,y2,z]],f);
const GL='#cfe7f5',GR='#97bcd3',DK='#2b2f36',HUB='#b9bec6';
const shadow='<ellipse cx="110" cy="204" rx="96" ry="14" fill="#000" opacity=".12"/>';
const tile=p=>box(0,0,0,10,10,.8,sh(p.t));
const circ=(cx,cz,r,y,n)=>Array.from({length:n||16},(_,i)=>{const a=i/(n||16)*Math.PI*2;return [cx+r*Math.cos(a),y,cz+r*Math.sin(a)]});
const hdisc=(cx,cy,r,z,a0,a1,n)=>{n=n||20;a0=a0===undefined?0:a0;a1=a1===undefined?Math.PI*2:a1;const o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push([cx+r*Math.cos(a),cy+r*Math.sin(a),z])}return o};
const wheel=(cx,cz,r,y,th,tire)=>{let s='';for(let k=0;k<=4;k++)s+=poly(circ(cx,cz,r,y-th+th*k/4),k<4?mix(tire,'#000000',.2):tire);return s+poly(circ(cx,cz,r*.52,y),HUB)+poly(circ(cx,cz,r*.18,y),mix(HUB,'#000000',.4))};
const ringp=(cx,cz,r1,r2,y,f,n)=>{const d=a=>'M'+a.map(p=>P(p[0],p[1],p[2])).join('L')+'Z';return '<path d="'+d(circ(cx,cz,r1,y,n||22))+d(circ(cx,cz,r2,y,n||22))+'" fill="'+f+'" fill-rule="evenodd"/>'};
const ln=(a,b,w,c)=>{const p=pt(a[0],a[1],a[2]),q=pt(b[0],b[1],b[2]);return '<line x1="'+p[0].toFixed(1)+'" y1="'+p[1].toFixed(1)+'" x2="'+q[0].toFixed(1)+'" y2="'+q[1].toFixed(1)+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>'};
const frus=(x,y,z,w,d,h,ins,c)=>{const t=z+h,X1=x+ins,X2=x+w-ins,Y1=y+ins,Y2=y+d-ins;return poly([[x,y+d,z],[x+w,y+d,z],[X2,Y2,t],[X1,Y2,t]],c.l)+poly([[x+w,y,z],[x+w,y+d,z],[X2,Y2,t],[X2,Y1,t]],c.r)+poly([[X1,Y1,t],[X2,Y1,t],[X2,Y2,t],[X1,Y2,t]],c.t)};
const coin=(cx,cy,z,r,h,c,a,cc)=>{const e=sh(c);let s='';const n=Math.max(2,Math.round(h/.12));for(let k=0;k<=n;k++)s+=poly(hdisc(cx,cy,r,z+h*k/n),e.l);for(let k=0;k<=n;k++)s+=poly(hdisc(cx,cy,r,z+h*k/n,-1.2,.5),e.r);const zt=z+h;s+=poly(hdisc(cx,cy,r,zt),mix(c,a,.35))+poly(hdisc(cx,cy,r*.8,zt+.01),e.t)+poly(hdisc(cx,cy,r*.34,zt+.02),cc);return s};

function rumah(p){const A=sh(p.a),B=sh(p.b);let s=shadow+tile(p);
s+=box(2,2.2,.8,6,5,3.5,B);
s+=wL(3.2,4.4,.8,2.9,7.2,p.c)+wL(5.2,6.9,1.7,3.1,7.2,GL);
s+=wR(3,4.3,1.7,3.1,8,GR)+wR(5.3,6.6,1.7,3.1,8,GR);
s+=box(6.1,3,5,1,1,2.4,A);
s+=poly([[8.5,1.7,4.2],[8.5,7.7,4.2],[8.5,4.7,6.4]],A.r);
s+=poly([[1.5,7.7,4.2],[8.5,7.7,4.2],[8.5,4.7,6.4],[1.5,4.7,6.4]],A.t);
s+=poly([[1.5,7.7,4.2],[8.5,7.7,4.2],[8.5,7.7,3.95],[1.5,7.7,3.95]],A.r);
return s}
function tanah(p){const wood=sh('#a9824f'),soil=sh(mix(p.b,'#9b7b52',.5)),gr=sh(mix('#4caf6a',p.a,.2)),gr2=sh(mix('#72c98a',p.a,.2));let s=shadow+tile(p);
s+=poly([[1,1,.8],[9,1,.8],[9,9,.8],[1,9,.8]],soil.t);
s+=box(7.4,1.3,.8,.6,.6,1.3,wood)+box(6.7,.6,2.1,2,2,1.5,gr)+box(7.15,1.05,3.6,1.1,1.1,1,gr2);
s+=box(.9,.9,.8,.35,.35,1.7,wood)+poly([[1.25,1.05,2.5],[1.25,1.05,1.8],[2.3,1.05,2.15]],p.c);
s+=box(8.8,.9,.8,.35,.35,1.7,wood);
s+=box(.9,8.8,.8,.35,.35,1.7,wood);
s+=box(8.8,8.8,.8,.35,.35,1.7,wood)+poly([[9.15,8.95,2.5],[9.15,8.95,1.8],[9.15,8.0,2.15]],p.c);
return s}
function apartemen(p){const A=sh(p.a),B=sh(p.b);let s=shadow+tile(p);
s+=box(1.8,1.8,.8,4.4,4.6,8.4,B);
for(let i=0;i<6;i++){const z=1.6+i*1.25;for(let j=0;j<3;j++)s+=wL(2.3+j*1.2,3.0+j*1.2,z,z+.7,6.4,GL);for(let j=0;j<3;j++)s+=wR(2.3+j*1.35,3.0+j*1.35,z,z+.7,6.2,GR)}
s+=box(6.2,3,.8,3,4,3.2,sh(mix(p.b,p.a,.18)));
for(let i=0;i<2;i++){const z=1.5+i*1.2;for(let j=0;j<2;j++)s+=wL(6.7+j*1.3,7.4+j*1.3,z,z+.7,7,GL);s+=wR(3.6,4.3,z,z+.7,9.2,GR)+wR(5.2,5.9,z,z+.7,9.2,GR)}
s+=wL(6.7,7.4,.8,1.2,7,p.c);
s+=box(1.6,1.6,9.2,4.8,5,.35,A)+box(3,3,9.55,1.6,1.6,.8,A);
s+=box(6,2.8,4,3.4,4.4,.3,A);
return s}

function mobil(p){const A=sh(p.a),B=sh(p.b);let s=shadow+tile(p);
s+=box(.9,2.6,1.4,8.2,3.8,1.5,B);
s+=box(2.6,2.9,2.9,3.8,3.2,1.5,B);
s+=box(2.5,2.8,4.4,4,3.4,.25,A);
s+=wL(2.85,4.35,3.15,4.2,6.1,GL)+wL(4.65,6.15,3.15,4.2,6.1,GL)+wR(3.15,5.85,3.15,4.2,6.4,GR);
s+=wL(.9,9.1,2.1,2.35,6.4,p.a);
s+=wR(3,3.9,1.85,2.5,9.1,p.c)+wR(5.1,6,1.85,2.5,9.1,p.c);
s+=wheel(2.6,1.9,1.15,6.7,.6,DK)+wheel(7.4,1.9,1.15,6.7,.6,DK);
return s}
function motor(p){const B=sh(p.b),A=sh(p.a),D=sh(DK);let s=shadow+tile(p);
const y=5;
s+=wheel(2,2.2,1.4,y+.4,.8,DK)+wheel(8,2.2,1.4,y+.4,.8,DK);
s+=ln([2,y,2.2],[3.1,y,3.4],4.5,p.b)+ln([3.1,y,3.4],[4.6,y,2.9],4.5,p.b)+ln([4.6,y,2.9],[7.3,y,5],4.5,p.b)+ln([8,y,2.2],[7.4,y,5.3],3.6,DK);
s+=box(3.7,y-.5,1.5,2.2,1,1.3,D);
s+=box(4.8,y-.55,3.2,2.2,1.1,.9,B);
s+=box(2,y-.6,3.4,2.8,1.2,.5,A);
s+=ln([7.4,y,5.3],[7,y,6],3.2,DK)+ln([7,y-1.1,6],[7,y+1.1,6],3.2,DK);
s+=box(7.5,y-.45,4.4,.7,.9,.7,sh(p.c));
s+=ln([3.6,y+.3,1.7],[1,y+.3,1.5],3.4,'#8a8f98');
return s}
function sepeda(p){let s=shadow+tile(p);
const y=5.2,R=[2,2.9],F=[8,2.9],BB=[4.6,2.4],S=[3.7,5.3],H=[7,5.2];
for(let k=0;k<3;k++){const yy=y-.3+k*.3;s+=ringp(R[0],R[1],2.1,1.7,yy,DK)+ringp(F[0],F[1],2.1,1.7,yy,DK)}
for(let i=0;i<6;i++){const a=i/6*Math.PI*2;s+=ln([R[0],y,R[1]],[R[0]+1.8*Math.cos(a),y,R[1]+1.8*Math.sin(a)],.8,'#9aa0a8')+ln([F[0],y,F[1]],[F[0]+1.8*Math.cos(a),y,F[1]+1.8*Math.sin(a)],.8,'#9aa0a8')}
const fr=(a,b)=>ln([a[0],y,a[1]],[b[0],y,b[1]],4.5,p.a);
s+=fr(R,BB)+fr(R,S)+fr(S,BB)+fr(BB,H)+fr(S,H)+fr(H,F);
s+=box(S[0]-.9,y-.4,S[1]+.2,1.5,.8,.35,sh(p.b));
s+=ln([H[0],y,H[1]],[H[0]-.3,y,H[1]+.8],3.2,DK)+ln([H[0]-.3,y-1,H[1]+.8],[H[0]-.3,y+1,H[1]+.8],3.2,DK);
s+=ln([BB[0],y+.2,BB[1]],[BB[0]+.6,y+.2,BB[1]-.7],3.2,p.c)+ln([BB[0],y+.2,BB[1]],[BB[0]-.6,y+.2,BB[1]+.7],3.2,p.c);
return s}
function laptop(p){const B=sh(p.b),A=sh(p.a);let s=shadow+tile(p);
s+=box(1.2,1.5,.8,7.4,7,.45,B);
s+=top(2,7.8,3.2,6.6,1.26,sh(mix(p.b,'#000000',.2)).l);
for(let r=0;r<3;r++)s+=top(2.1,7.7,3.4+r*.9,3.9+r*.9,1.27,mix(p.b,'#ffffff',.25));
s+=top(4.3,5.9,7,8.1,1.27,mix(p.b,'#000000',.1));
s+=box(1.2,1.5,1.25,7.4,.45,4.6,B);
s+=wL(1.55,8.25,1.6,5.4,1.96,p.c);
s+=wL(1.9,4.6,3.8,5.1,1.97,mix(p.c,'#ffffff',.25))+wL(5,7.9,4.3,5.1,1.97,mix(p.c,'#ffffff',.15));
s+=wL(4.5,5.3,5.5,5.62,1.96,A.l);
return s}
function hp(p){const B=sh(p.b),A=sh(p.a);let s=shadow+tile(p);
s+=box(2.9,4.4,.8,4.2,.6,7.4,B);
s+=wL(3.15,6.85,1.2,7.7,5.01,p.c);
const cx=[3.55,5.35],cz=[5.3,3.95,2.6];
cx.forEach((x,i)=>cz.forEach((z,j)=>{s+=wL(x,x+1.1,z,z+1,5.02,(i+j)%2?mix(p.a,'#ffffff',.3):p.a)}));
s+=wL(4.4,5.6,7.15,7.35,5.02,mix(p.c,'#ffffff',.3));
s+=wR(4.5,4.9,3.4,4.7,7.1,sh(p.b).t);
return s}
function kamera(p){const A=sh(p.a),B=sh(p.b);let s=shadow+tile(p);
s+=box(1.4,2.6,1.2,7.2,4.2,3,B);
s+=box(1.4,2.6,4.2,7.2,4.2,.55,A);
s+=box(3.9,3.5,4.75,2,2,.9,A);
s+=box(7.1,3.1,4.75,1,.9,.35,sh(p.c));
for(let k=0;k<=6;k++)s+=poly(circ(5,3.3,2.0,6.8+k*.18),mix(DK,'#ffffff',.04*k));
s+=poly(circ(5,3.3,1.55,8.0),'#15181d')+poly(circ(5,3.3,1.15,8.0),mix(p.c,'#000000',.35))+poly(circ(5,3.3,.7,8.0),mix(p.c,'#ffffff',.1));
s+=poly(circ(4.55,3.3+0,.22,8.0).map(q=>[q[0]-.1,q[1],q[2]+.45]),'#ffffff');
s+=wL(1.8,2.4,3.4,3.8,6.82,A.l);
return s}

function batang(p){const G=sh(p.b),A=sh(p.a);let s=shadow+tile(p);
s+=frus(1.5,1.4,.8,7,2.6,1.3,.35,G);
s+=frus(1.5,4.8,.8,7,2.6,1.3,.35,G);
s+=frus(1.5,3.1,2.1,7,2.6,1.3,.35,G);
s+=top(2.9,7.1,3.7,5.2,3.4,mix(p.b,p.a,.5));
s+=top(3.6,6.4,4.05,4.85,3.41,p.c);
s+=top(2.2,7.8,5.25,6.9,2.1,mix(p.b,p.a,.5));
s+=top(2.7,7.3,6.0,6.2,2.11,p.c);
return s}
function koin(p){let s=shadow+tile(p);const st=[[3.3,3.2,5],[6.6,3.7,3],[4.9,6.6,4]];
st.sort((a,b)=>(a[0]+a[1])-(b[0]+b[1]));
st.forEach(q=>{for(let k=0;k<q[2];k++)s+=coin(q[0],q[1],.8+k*.34,1.55,.3,p.b,p.a,p.c)});
return s}
function cincin(p){const G=sh(p.b);let s=shadow+tile(p);
s+=box(3.3,3.3,.8,3.4,3.4,.8,sh('#cdbfae'));
const cx=5,cz=4.5,y=5.6,r1=2.9,r2=1.95;
for(let k=0;k<=5;k++)s+=ringp(cx,cz,r1,r2,y-1+.2*k,k<5?(k%2?G.r:G.l):G.t,26);
s+=ringp(cx,cz,r1,r2,y,G.t,26);
const gz=cz+r1-.3,gem=p.c;
s+=poly([[cx-.7,y,gz],[cx+.7,y,gz],[cx+1,y,gz+.8],[cx-1,y,gz+.8]],mix(gem,'#000000',.2));
s+=poly([[cx-1,y,gz+.8],[cx+1,y,gz+.8],[cx+.45,y,gz+1.7],[cx-.45,y,gz+1.7]],gem);
s+=poly([[cx-.45,y,gz+1.7],[cx+.45,y,gz+1.7],[cx,y,gz+1.35]],mix(gem,'#ffffff',.6));
s+=poly([[cx-1,y,gz+.8],[cx-.1,y,gz+.8],[cx-.45,y,gz+1.7]],mix(gem,'#ffffff',.3));
return s}
const F=(d)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>';
const M={
 rumah:{n:'Rumah',g:'Properti',f:rumah,i:F('<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/><path d="M10 20v-6h4v6"/>'),d:{a:'#e4572e',b:'#f3e3cf',c:'#b8431f',t:'#9aa0a6'}},
 tanah:{n:'Tanah',g:'Properti',f:tanah,i:F('<path d="M3 17l4-9h10l4 9z"/><path d="M12 8V3l4 1.5L12 6"/>'),d:{a:'#2f7a62',b:'#efe9d6',c:'#e4572e',t:'#a3ada6'}},
 apartemen:{n:'Apartemen',g:'Properti',f:apartemen,i:F('<rect x="6" y="3" width="12" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M11 21v-3h2v3"/>'),d:{a:'#2f6fb0',b:'#e6eef7',c:'#f2a541',t:'#a9b4c2'}},
 mobil:{n:'Mobil',g:'Kendaraan',f:mobil,i:F('<path d="M4 15l1.5-5a2 2 0 0 1 2-1.5h9a2 2 0 0 1 2 1.5L20 15v3H4z"/><circle cx="8" cy="15.5" r="1.4"/><circle cx="16" cy="15.5" r="1.4"/>'),d:{a:'#2f6fb0',b:'#e6eef7',c:'#f2c14a',t:'#a9b4c2'}},
 motor:{n:'Motor',g:'Kendaraan',f:motor,i:F('<circle cx="5.5" cy="17" r="2.8"/><circle cx="18.5" cy="17" r="2.8"/><path d="M5.5 17l3-5h6l2 5M8.5 12l-1-2.5h3M15.5 12l.5-4h3"/><path d="M10 17h4"/>'),d:{a:'#d9566b',b:'#4b5563',c:'#f0b429',t:'#b7a9ad'}},
 sepeda:{n:'Sepeda',g:'Kendaraan',f:sepeda,i:F('<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-8h6l2 8M10 8l3 8 3-8M8.5 6H11"/>'),d:{a:'#35a88e',b:'#4b5563',c:'#f0b429',t:'#a9bdb7'}},
 laptop:{n:'Laptop',g:'Elektronik',f:laptop,i:F('<rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M3 19h18"/>'),d:{a:'#7b61c4',b:'#c9cdd4',c:'#1f2937',t:'#b0a9bf'}},
 hp:{n:'Ponsel',g:'Elektronik',f:hp,i:F('<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>'),d:{a:'#e56b9b',b:'#e5e7eb',c:'#1f2937',t:'#b0a9bf'}},
 kamera:{n:'Kamera',g:'Elektronik',f:kamera,i:F('<path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),d:{a:'#e0a526',b:'#4b5563',c:'#2f6fb0',t:'#b5b2a4'}},
 batang:{n:'Emas batang',g:'Emas',f:batang,i:F('<path d="M3 17l2-6h14l2 6z"/><path d="M8 11l1-4h6l1 4"/>'),d:{a:'#f6e08a',b:'#d9a62b',c:'#a8791a',t:'#b5b2a4'}},
 koin:{n:'Koin emas',g:'Emas',f:koin,i:F('<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>'),d:{a:'#f6e08a',b:'#d9a62b',c:'#a8791a',t:'#b5b2a4'}},
 cincin:{n:'Cincin',g:'Emas',f:cincin,i:F('<circle cx="12" cy="15" r="5.5"/><path d="M9.5 6l2.5-3 2.5 3-2.5 3z"/>'),d:{a:'#f6e08a',b:'#d9a62b',c:'#5aa7e8',t:'#b5b2a4'}}
};
const PALS=[['Terakota','#e4572e','#f3e3cf','#b8431f','#9aa0a6'],['Laut','#2f6fb0','#e6eef7','#f2a541','#a9b4c2'],['Hutan','#2f7a62','#efe9d6','#8a5a2b','#a3ada6'],['Lavender','#7b61c4','#f1ecf9','#e56b9b','#b0a9bf'],['Mentega','#e0a526','#fbf3dc','#c2563b','#b5b2a4'],['Karang','#d9566b','#fbe9e7','#2f8f9d','#b7a9ad'],['Grafit','#4b5563','#e5e7eb','#f0b429','#9ca3af'],['Mint','#35a88e','#e7f6f1','#3a6fb5','#a9bdb7'],['Emas','#f6e08a','#d9a62b','#a8791a','#b5b2a4'],['Rose gold','#f7d4c4','#d99a86','#a8604e','#b7a9ad'],['Perak','#f1f3f6','#c3c9d2','#7b8594','#a9b4c2']].map(a=>({n:a[0],a:a[1],b:a[2],c:a[3],t:a[4]}));
const svg=(m,p,cls)=>'<svg viewBox="0 0 220 215" width="100%" role="img" aria-label="'+M[m].n+'"'+(cls?' class="'+cls+'"':'')+'>'+M[m].f(Object.assign({},M[m].d,p||{}))+'</svg>';
const flat=m=>M[m].i;
return {M,PALS,svg,flat,mix};
})();
