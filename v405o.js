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
function laptopOLD(p){const B=sh(p.b),A=sh(p.a);let s=shadow+tile(p);
s+=box(1.2,1.5,.8,7.4,7,.45,B);
s+=top(2,7.8,3.2,6.6,1.26,sh(mix(p.b,'#000000',.2)).l);
for(let r=0;r<3;r++)s+=top(2.1,7.7,3.4+r*.9,3.9+r*.9,1.27,mix(p.b,'#ffffff',.25));
s+=top(4.3,5.9,7,8.1,1.27,mix(p.b,'#000000',.1));
s+=box(1.2,1.5,1.25,7.4,.45,4.6,B);
s+=wL(1.55,8.25,1.6,5.4,1.96,p.c);
s+=wL(1.9,4.6,3.8,5.1,1.97,mix(p.c,'#ffffff',.25))+wL(5,7.9,4.3,5.1,1.97,mix(p.c,'#ffffff',.15));
s+=wL(4.5,5.3,5.5,5.62,1.96,A.l);
return s}
function hpOLD(p){const B=sh(p.b),A=sh(p.a);let s=shadow+tile(p);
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
function headphoneOLD(p){const A=sh(p.a),B=sh(p.b);let s=shadow+tile(p);
const N=30;for(let k=0;k<=N;k++){const a=Math.PI*k/N,x=5+3.45*Math.cos(a),z=2.2+5.6*Math.sin(a);s+=box(x-.32,4.55,z-.32,.64,.9,.64,sh(mix(p.b,p.a,.15+.25*Math.sin(a))))}
[[1.0,0],[8.0,1]].forEach(q=>{const x=q[0];s+=box(x,3.2,1.4,1.1,3.6,3.2,A);s+=box(q[1]?x-.28:x+1.1,3.35,1.6,.28,3.3,2.8,sh(mix(p.a,'#000000',.45)));s+=box(x+.25,3.05,2.0,.6,.2,.4,sh(p.c))});
s+=box(1.2,4.3,3.3,.4,.6,.5,B)+box(8.4,4.3,3.3,.4,.6,.5,B);
return s}
function jamOLD(p){const A=sh(p.a),B=sh(p.b);let s=shadow+tile(p);
s+=box(3.8,4.2,.8,2.4,.7,2.9,B);s+=box(3.8,4.2,6.4,2.4,.7,2.9,B);
for(let k=0;k<4;k++)s+=wL(4.3,5.7,1.4+k*.55,1.62+k*.55,4.93,mix(p.b,'#000000',.25));
s+=box(3.1,3.9,3.7,3.8,1.2,3.5,A);s+=box(6.9,4.2,5.1,.45,.5,.7,sh(p.b));
s+=wL(3.45,6.55,4.1,7.0,5.11,mix(p.a,'#ffffff',.55));s+=wL(3.7,6.3,4.4,6.7,5.12,p.c);
for(let k=0;k<12;k++){const a=k/12*Math.PI*2,r=1.12;s+=wL(5+r*Math.cos(a)-.05,5+r*Math.cos(a)+.05,5.55+r*Math.sin(a)-.05,5.55+r*Math.sin(a)+.05,5.13,'#ffffff')}
s+=ln([5,5.14,5.55],[5,5.14,6.45],1.6,'#ffffff')+ln([5,5.14,5.55],[5.65,5.14,5.2],1.6,'#f2a541');
return s}

let UID=0;
const grad=(id,a,b,v)=>'<linearGradient id="'+id+'" x1="0" y1="0" x2="'+(v?0:1)+'" y2="'+(v?1:1)+'"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
const SH='<ellipse cx="110" cy="203" rx="78" ry="9" fill="#000" opacity=".14"/>';
function headphone(p){const u='h'+(++UID),A=p.a,Bk=mix(p.b,'#000000',.1);
let s='<defs>'+grad(u+'a',mix(A,'#ffffff',.25),mix(A,'#000000',.35))+grad(u+'b',mix(Bk,'#ffffff',.2),mix(Bk,'#000000',.3),1)+'<radialGradient id="'+u+'c"><stop offset="0" stop-color="'+mix(Bk,'#ffffff',.1)+'"/><stop offset="1" stop-color="'+mix(Bk,'#000000',.5)+'"/></radialGradient></defs>'+SH;
s+='<path d="M44 132C40 62 70 26 110 26s70 36 66 106" fill="none" stroke="'+mix(Bk,'#000000',.25)+'" stroke-width="17" stroke-linecap="round"/>';
s+='<path d="M44 132C40 62 70 26 110 26s70 36 66 106" fill="none" stroke="url(#'+u+'b)" stroke-width="12" stroke-linecap="round"/>';
s+='<path d="M60 70C72 44 90 36 110 36" fill="none" stroke="#ffffff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>';
s+='<path d="M52 120v24M168 120v24" stroke="'+mix(Bk,'#000000',.4)+'" stroke-width="9" stroke-linecap="round"/>';
[[52,0],[168,1]].forEach(q=>{const x=q[0],r=q[1];
s+='<ellipse cx="'+(x+(r?-7:7))+'" cy="150" rx="25" ry="40" fill="'+mix(A,'#000000',.55)+'"/>';
s+='<ellipse cx="'+x+'" cy="148" rx="27" ry="42" fill="url(#'+u+'a)"/>';
s+='<ellipse cx="'+x+'" cy="148" rx="19" ry="33" fill="none" stroke="#ffffff" stroke-opacity=".22" stroke-width="2"/>';
s+='<ellipse cx="'+x+'" cy="148" rx="9" ry="15" fill="url(#'+u+'c)"/>';
s+='<ellipse cx="'+(x+(r?-2:2))+'" cy="132" rx="5" ry="10" fill="#fff" fill-opacity=".2"/>';
s+='<circle cx="'+x+'" cy="176" r="2.4" fill="'+p.c+'"/>'});
return s}
function earphone(p){const u='e'+(++UID),A=p.a,W=mix(p.b,'#ffffff',.5);
let s='<defs>'+grad(u+'a',mix(W,'#ffffff',.5),mix(W,'#000000',.18),1)+grad(u+'b',mix(A,'#ffffff',.35),mix(A,'#000000',.2))+'</defs>'+SH;
s+='<rect x="52" y="122" width="116" height="70" rx="30" fill="'+mix(W,'#000000',.28)+'"/>';
s+='<rect x="52" y="116" width="116" height="70" rx="30" fill="url(#'+u+'a)"/>';
s+='<path d="M54 146h112" stroke="'+mix(W,'#000000',.3)+'" stroke-width="2"/>';
s+='<circle cx="110" cy="166" r="4" fill="'+A+'"/><rect x="98" y="146" width="24" height="3" rx="1.5" fill="#000" fill-opacity=".12"/>';
[[84,-14],[136,14]].forEach(q=>{const x=q[0],t=q[1];
s+='<g transform="rotate('+t+' '+x+' 70)"><rect x="'+(x-5)+'" y="70" width="10" height="56" rx="5" fill="url(#'+u+'a)"/><ellipse cx="'+x+'" cy="62" rx="20" ry="23" fill="url(#'+u+'a)"/><ellipse cx="'+(x+(t<0?-4:4))+'" cy="66" rx="11" ry="12" fill="url(#'+u+'b)"/><ellipse cx="'+(x-6)+'" cy="52" rx="6" ry="9" fill="#fff" fill-opacity=".5"/></g>'});
return s}
function jam(p){const u='j'+(++UID),A=p.a,Bk=p.b;
let s='<defs>'+grad(u+'a',mix(A,'#ffffff',.3),mix(A,'#000000',.4))+grad(u+'s',mix(Bk,'#ffffff',.15),mix(Bk,'#000000',.4),1)+'<radialGradient id="'+u+'f" cx=".35" cy=".3"><stop offset="0" stop-color="'+mix(p.c,'#ffffff',.18)+'"/><stop offset="1" stop-color="'+mix(p.c,'#000000',.3)+'"/></radialGradient></defs>'+SH;
s+='<path d="M80 12h60l8 62H72z" fill="url(#'+u+'s)"/><path d="M72 142h76l-8 62H80z" fill="url(#'+u+'s)"/>';
for(let k=0;k<4;k++)s+='<circle cx="110" cy="'+(166+k*9)+'" r="2.2" fill="#000" fill-opacity=".3"/>';
s+='<rect x="143" y="96" width="9" height="20" rx="3" fill="'+mix(A,'#000000',.2)+'"/>';
s+='<circle cx="110" cy="108" r="46" fill="url(#'+u+'a)"/><circle cx="110" cy="108" r="39" fill="'+mix(A,'#000000',.55)+'"/><circle cx="110" cy="108" r="36" fill="url(#'+u+'f)"/>';
for(let k=0;k<12;k++){const a=k/12*Math.PI*2,r1=k%3?30:27,r2=33;s+='<line x1="'+(110+r1*Math.cos(a)).toFixed(1)+'" y1="'+(108+r1*Math.sin(a)).toFixed(1)+'" x2="'+(110+r2*Math.cos(a)).toFixed(1)+'" y2="'+(108+r2*Math.sin(a)).toFixed(1)+'" stroke="#fff" stroke-width="'+(k%3?1.2:2.2)+'" stroke-opacity=".85"/>'}
s+='<line x1="110" y1="108" x2="110" y2="86" stroke="#fff" stroke-width="3" stroke-linecap="round"/><line x1="110" y1="108" x2="127" y2="116" stroke="#fff" stroke-width="3" stroke-linecap="round"/><line x1="110" y1="108" x2="96" y2="124" stroke="#f2a541" stroke-width="1.4"/><circle cx="110" cy="108" r="3.2" fill="#f2a541"/>';
s+='<path d="M80 84a36 36 0 0 1 36-18" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/>';
return s}
function hp(p){const u='p'+(++UID),A=p.a,Bk=mix(p.b,'#000000',.1);
let s='<defs>'+grad(u+'a',mix(A,'#ffffff',.35),mix(A,'#000000',.28))+grad(u+'f',mix(Bk,'#ffffff',.55),mix(Bk,'#000000',.2),1)+'<linearGradient id="'+u+'w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+mix(p.c,'#ffffff',.25)+'"/><stop offset=".55" stop-color="'+p.c+'"/><stop offset="1" stop-color="'+mix(A,'#000000',.35)+'"/></linearGradient><radialGradient id="'+u+'l"><stop offset="0" stop-color="#2b3340"/><stop offset=".55" stop-color="#0b0f14"/><stop offset="1" stop-color="#000"/></radialGradient></defs>'+SH;
/* belakang: titanium, sudut tegas, 4 lensa vertikal */
s+='<g transform="rotate(7 150 110)"><rect x="104" y="20" width="78" height="166" rx="7" fill="'+mix(A,'#000000',.45)+'"/><rect x="105" y="21" width="76" height="164" rx="6" fill="url(#'+u+'a)"/>';
[38,58,78,98].forEach((y,k)=>{s+='<circle cx="123" cy="'+y+'" r="'+(k==3?6.5:8.5)+'" fill="'+mix(Bk,'#000000',.2)+'"/><circle cx="123" cy="'+y+'" r="'+(k==3?4.8:6.6)+'" fill="url(#'+u+'l)"/><circle cx="'+(121.4)+'" cy="'+(y-1.8)+'" r="1.4" fill="#fff" fill-opacity=".55"/>'});
s+='<circle cx="146" cy="36" r="3" fill="#f3f4f6" fill-opacity=".85"/><circle cx="146" cy="50" r="2" fill="#0b0f14"/><circle cx="146" cy="62" r="1.6" fill="#0b0f14" fill-opacity=".7"/>';
s+='<path d="M112 140l60-24" stroke="#fff" stroke-opacity=".16" stroke-width="12" stroke-linecap="round"/></g>';
/* depan: layar datar, bingkai titanium, punch-hole, S Pen */
s+='<rect x="52" y="16" width="82" height="178" rx="9" fill="'+mix(Bk,'#000000',.45)+'"/><rect x="53" y="17" width="80" height="176" rx="8.5" fill="url(#'+u+'f)"/><rect x="56.5" y="20.5" width="73" height="169" rx="6" fill="#06080b"/><rect x="58" y="22" width="70" height="166" rx="5" fill="url(#'+u+'w)"/>';
s+='<circle cx="93" cy="29" r="2.6" fill="#05070a"/><circle cx="92.4" cy="28.4" r=".8" fill="#4b6a8f"/>';
s+='<path d="M58 120c22-6 38-30 70-30v98H58z" fill="#000" fill-opacity=".12"/>';
s+='<text x="93" y="68" text-anchor="middle" font-family="Poppins,Arial,sans-serif" font-weight="300" font-size="22" fill="#fff" fill-opacity=".92">09:41</text><rect x="75" y="76" width="36" height="3" rx="1.5" fill="#fff" fill-opacity=".35"/>';
s+='<rect x="68" y="172" width="50" height="3.5" rx="1.7" fill="#fff" fill-opacity=".55"/><rect x="133.5" y="58" width="2.4" height="22" rx="1.2" fill="'+mix(Bk,'#000000',.35)+'"/><rect x="133.5" y="88" width="2.4" height="12" rx="1.2" fill="'+mix(Bk,'#000000',.35)+'"/><rect x="62" y="193" width="9" height="2.4" rx="1.2" fill="'+mix(Bk,'#000000',.5)+'"/>';
return s}
function iphone(p){const u='i'+(++UID),A=p.a,Bk=mix(p.b,'#000000',.05);
let s='<defs>'+grad(u+'a',mix(A,'#ffffff',.4),mix(A,'#000000',.2))+grad(u+'f',mix(Bk,'#ffffff',.6),mix(Bk,'#000000',.15),1)+'<linearGradient id="'+u+'w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+mix(p.c,'#ffffff',.3)+'"/><stop offset=".5" stop-color="'+p.c+'"/><stop offset="1" stop-color="'+mix(p.c,'#000000',.45)+'"/></linearGradient><radialGradient id="'+u+'l"><stop offset="0" stop-color="#303a4a"/><stop offset=".5" stop-color="#0a0e14"/><stop offset="1" stop-color="#000"/></radialGradient></defs>'+SH;
/* belakang: bodi membulat + plateau kamera melintang */
s+='<g transform="rotate(7 150 110)"><rect x="104" y="20" width="78" height="166" rx="17" fill="'+mix(A,'#000000',.4)+'"/><rect x="105" y="21" width="76" height="164" rx="16" fill="url(#'+u+'a)"/>';
s+='<path d="M105 38a17 17 0 0 1 17-17h42a17 17 0 0 1 17 17v32a10 10 0 0 1-10 10h-56a10 10 0 0 1-10-10z" fill="'+mix(A,'#ffffff',.18)+'" stroke="'+mix(A,'#000000',.25)+'" stroke-width="1"/>';
[[124,34],[124,56],[145,45]].forEach(q=>{s+='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="9.5" fill="'+mix(Bk,'#000000',.15)+'" stroke="'+mix(A,'#ffffff',.5)+'" stroke-width="1"/><circle cx="'+q[0]+'" cy="'+q[1]+'" r="7" fill="url(#'+u+'l)"/><circle cx="'+(q[0]-2)+'" cy="'+(q[1]-2.2)+'" r="1.5" fill="#fff" fill-opacity=".55"/>'});
s+='<circle cx="164" cy="30" r="3.4" fill="#f5f0dc"/><circle cx="164" cy="44" r="3.8" fill="#0a0e14"/><circle cx="164" cy="58" r="1.8" fill="#0a0e14" fill-opacity=".6"/>';
s+='<path d="M112 156l62-26" stroke="#fff" stroke-opacity=".18" stroke-width="12" stroke-linecap="round"/></g>';
/* depan: sudut sangat membulat, dynamic island */
s+='<rect x="52" y="16" width="82" height="178" rx="19" fill="'+mix(Bk,'#000000',.4)+'"/><rect x="53" y="17" width="80" height="176" rx="18.5" fill="url(#'+u+'f)"/><rect x="56" y="20" width="74" height="170" rx="16" fill="#05070a"/><rect x="57.5" y="21.5" width="71" height="167" rx="14.5" fill="url(#'+u+'w)"/>';
s+='<rect x="78" y="27" width="30" height="9" rx="4.5" fill="#05070a"/><circle cx="102" cy="31.5" r="2" fill="#16202e"/>';
s+='<path d="M58 130c20-4 36-26 70-26v84H58z" fill="#000" fill-opacity=".14"/>';
s+='<text x="93" y="76" text-anchor="middle" font-family="Poppins,Arial,sans-serif" font-weight="600" font-size="24" fill="#fff" fill-opacity=".94">9:41</text><rect x="76" y="84" width="34" height="3" rx="1.5" fill="#fff" fill-opacity=".35"/>';
s+='<rect x="75" y="178" width="36" height="3.5" rx="1.7" fill="#fff" fill-opacity=".6"/><rect x="134.2" y="56" width="2.2" height="12" rx="1.1" fill="'+mix(Bk,'#000000',.3)+'"/><rect x="134.2" y="74" width="2.2" height="22" rx="1.1" fill="'+mix(Bk,'#000000',.3)+'"/><rect x="49.6" y="64" width="2.2" height="30" rx="1.1" fill="'+mix(Bk,'#000000',.3)+'"/>';
return s}
function laptop(p){const u='l'+(++UID),A=p.a,Bk=mix(p.b,'#000000',.05);
let s='<defs>'+grad(u+'a',mix(Bk,'#ffffff',.5),mix(Bk,'#000000',.15),1)+'<linearGradient id="'+u+'s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+mix(A,'#ffffff',.1)+'"/><stop offset=".55" stop-color="'+A+'"/><stop offset="1" stop-color="'+mix(p.c,'#ffffff',.2)+'"/></linearGradient></defs>'+SH;
s+='<path d="M52 34h116l8 108H44z" fill="'+mix(Bk,'#000000',.45)+'"/><path d="M57 40h106l6.5 96H50.5z" fill="url(#'+u+'s)"/><circle cx="110" cy="37" r="1.8" fill="#222"/>';
s+='<path d="M64 52c30 6 60 20 90 54" stroke="#fff" stroke-opacity=".25" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M70 120c34-6 62-24 84-60" stroke="#000" stroke-opacity=".12" stroke-width="10" fill="none" stroke-linecap="round"/>';
s+='<path d="M44 142h132l16 36c1 3-1 6-5 6H33c-4 0-6-3-5-6z" fill="url(#'+u+'a)"/><path d="M44 142h132l3 7H41z" fill="#000" fill-opacity=".15"/>';
for(let r=0;r<3;r++)for(let c=0;c<11;c++)s+='<rect x="'+(56+c*10.6+r*1.6)+'" y="'+(152+r*8)+'" width="8.6" height="5.4" rx="1.2" fill="#000" fill-opacity=".22"/>';
s+='<rect x="92" y="177" width="36" height="4" rx="2" fill="#000" fill-opacity=".18"/><path d="M90 183h40" stroke="#fff" stroke-opacity=".4"/>';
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
 hp:{n:'Samsung S24 Ultra',g:'Elektronik',f:hp,i:F('<rect x="7" y="3" width="10" height="18" rx="1.5"/><path d="M11 18h2"/>'),d:{a:'#8f8a80',b:'#cfd2d6',c:'#2a3b5c',t:'#b0a9bf'}},
 iphone:{n:'iPhone 18',g:'Elektronik',f:iphone,i:F('<rect x="7" y="3" width="10" height="18" rx="3"/><path d="M10.5 6h3"/>'),d:{a:'#c9ced8',b:'#e5e7eb',c:'#1d3a5e',t:'#9aa3b2'}},
 earphone:{n:'Earphone',g:'Elektronik',f:earphone,i:F('<circle cx="8" cy="7" r="3"/><path d="M8 10v8M16 7a3 3 0 1 1 0 .1M16 10v8"/>'),d:{a:'#2f6fb0',b:'#e5e7eb',c:'#1f2937',t:'#a9b4c2'}},
 headphone:{n:'Headphone',g:'Elektronik',f:headphone,i:F('<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>'),d:{a:'#2f6fb0',b:'#4b5563',c:'#f2a541',t:'#a9b4c2'}},
 jam:{n:'Jam tangan',g:'Elektronik',f:jam,i:F('<rect x="7" y="6" width="10" height="12" rx="3"/><path d="M9 6l1-3h4l1 3M9 18l1 3h4l1-3M12 10v2.5l1.5 1"/>'),d:{a:'#4b5563',b:'#1f2937',c:'#2a3340',t:'#9ca3af'}},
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
