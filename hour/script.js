;(()=>{
const $=i=>document.getElementById(i),app=$('app'),W=1440,Hh=1373,TABS=['rain','wind','light','plan'];
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
// ---- the forecast. h = hour of the day, s = place on the shore (0 north dock, 1 east cove)
const RAIN=[92,96,71,30,0,0,0,24],NOW={h:14,s:0},SET=19.2;
const rainAt=h=>{const x=cl(h-14,0,7),i=Math.min(6,Math.floor(x));return mix(RAIN[i],RAIN[i+1],x-i)};
const windAt=s=>mix(18,2,ss(0,1,s)),goldAt=h=>ss(18.05,19.15,h);
const clock=h=>{let m=Math.round(h*60),H=Math.floor(m/60);m%=60;return[(H-1)%12+1+(m?':'+String(m).padStart(2,'0'):''),'PM']};
const SUN=h=>{const k=cl((h-18)/1.2,-.6,1.5);const u=Math.max(0,k);return[mix(.62,.312,u**1.6),.085+.198*u**.62]};   // the arc down to the ridge
const VIEW={rain:[.5,.475,1.06],wind:[.5,.585,1.2],light:[.41,.365,1.22],plan:[.5,.475,1.06]};
// ---- state and its animated copy
const S={tab:'rain',h:NOW.h,s:NOW.s,got:{},rem:false},A={h:NOW.h,s:NOW.s,v:[...VIEW.rain],on:{rain:1,wind:0,light:0,plan:0},hl:0,hw:1,card:0,rem:0,press:{},pop:{}};
let clockT=0,last=0,moving=null,rew=0;
// ---- build
$('bars').innerHTML=RAIN.map((r,i)=>`<div><i></i><span>${14+i-12} PM</span></div>`).join('');const bars=[...$('bars').children],D0=RAIN.indexOf(0),D1=RAIN.lastIndexOf(0);$('dry').style.left=36+158*(D0+.5)-6+'px';$('dry').style.width=158*(D1-D0+.5)-8+'px';
const LAKE='M70 150C120 60 300 40 520 62S860 20 1010 58s260 40 236 128-190 118-420 96-330 40-520 22S30 238 70 150Z',SHORE='M150 236C300 318 470 262 640 262S1000 330 1160 196';
$('map').innerHTML=`<path d="${LAKE}" fill="rgba(126,180,230,.20)" stroke="rgba(214,234,252,.55)" stroke-width="3"/><g id="flow" stroke="#D9EDFF" stroke-width="5"></g><path id="shore" d="${SHORE}" stroke="rgba(255,255,255,.55)" stroke-width="5" stroke-dasharray="2 16"/><path d="M1060 4q60-40 100 6 50-46 104 14l30 62q-120-52-262-26Z" fill="#5E7F72" stroke="none"/><text x="1174" y="38" text-anchor="middle" fill="#fff" stroke="none" font-size="32" font-weight="600">Ridge</text>`;
const shore=$('shore'),SL=shore.getTotalLength();const FL=[...Array(13)].map((_,i)=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');$('flow').append(p);return p});
const NAMES=[[0,'North dock'],[.34,'Long beach'],[.72,'East cove']];
// how much colour the sky has, 6 to 8 PM: the peak is the answer
const CY=u=>{const x=(u-.6)/(u<.6?.27:.15);return 218-196*Math.exp(-x*x/2)},CP=[...Array(80)].map((_,i)=>`${i?'L':'M'}${(i/79*1264).toFixed(1)} ${CY(i/79).toFixed(1)}`).join('');
$('sky').innerHTML=`<svg viewBox="0 0 1264 222"><defs><linearGradient id="sg"><stop offset="0" stop-color="#7FB2E6"/><stop offset=".3" stop-color="#D9C6B8"/><stop offset=".5" stop-color="#FFB45E"/><stop offset=".6" stop-color="#FF6A4D"/><stop offset=".74" stop-color="#B0447A"/><stop offset="1" stop-color="#34346B"/></linearGradient><clipPath id="pc"><rect id="past" x="0" y="-20" height="260" width="0"/></clipPath></defs><path d="${CP}V222H0Z" fill="url(#sg)" opacity=".34" stroke="none"/><path d="${CP}V222H0Z" fill="url(#sg)" clip-path="url(#pc)" stroke="none"/><path d="${CP}" stroke="url(#sg)" stroke-width="8"/></svg><b>Color in the sky</b>`;
const CHECK='<path d="M4.500 12.500 10 18 19.500 7" stroke-width="2.600"/>',ICON={};$('tabs').insertAdjacentHTML('beforeend','<div id="tabs2" aria-hidden="true"></div>');for(const b of $('tabs').querySelectorAll('button')){ICON[b.dataset.tab]=b.firstElementChild.innerHTML;const d=document.createElement('div');d.innerHTML=b.innerHTML;$('tabs2').append(d)}
// ---- input: one way to drag for the three handles
const pt=e=>{const r=app.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*Hh/r.height]};
const project=p=>{const v=A.v;return[(p[0]-v[0])*v[2]*W+W/2,(p[1]-v[1])*v[2]*W+Hh/2]};
const near=(f,a,b,x,y,n=90)=>{let k=a,m=1e9;for(let i=0;i<=n;i++){const u=a+(b-a)*i/n,q=f(u),d=(q[0]-x)**2+(q[1]-y)**2;if(d<m){m=d;k=u}}return k};
const KX=h=>52+36+(h-14+.5)*158;
const DR={knob:{set:(x)=>S.h=cl(14+(x-88)/158-.5,14,21),end(){S.h=Math.round(S.h*4)/4;settle()},key:d=>S.h=cl(S.h+d*.25,14,21)},
 pin:{set:(x,y)=>S.s=near(u=>{const p=shore.getPointAtLength(u*SL);return[p.x+64,p.y+836]},0,1,x,y),end(){if(S.s>.9)S.s=1;settle()},key:d=>S.s=cl(S.s+d*.1)},
 sun:{set:(x,y)=>S.h=near(h=>project(SUN(h)),18,20,x,y,120),end(){if(Math.abs(S.h-SET)<.12)S.h=SET;settle()},key:d=>S.h=cl(S.h+d*.1,18,20)}};
// the ticks always describe the hour and the place chosen now; moving away takes them back
const MET={rain:()=>rainAt(S.h)<1,wind:()=>windAt(S.s)<5,light:()=>Math.abs(S.h-SET)<.2};let was='';
function settle(){for(const k in MET){if(!MET[k]())delete S.got[k];else if(!S.got[k]){S.got[k]=1;A.pop[k]=1}}const now=S.h+'/'+S.s;if(was&&was!==now)S.rem=false;was=now}
for(const id in DR){const el=$(id);let off;el.addEventListener('pointerdown',e=>{const p=pt(e),r=el.getBoundingClientRect(),c=pt({clientX:r.left+r.width/2,clientY:r.top+r.height/2});off=[id=='knob'?p[0]-KX(S.h):p[0]-c[0],id=='knob'?0:p[1]-c[1]];moving=id;rew=0;try{el.setPointerCapture(e.pointerId)}catch{}});
 el.addEventListener('pointermove',e=>{if(moving!==id)return;const p=pt(e);DR[id].set(p[0]-off[0],p[1]-off[1])});
 const up=()=>{if(moving===id){moving=null;DR[id].end()}};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
 el.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(d){e.preventDefault();DR[id].key(d);DR[id].end()}})}
function go(t){if(t=='light'&&(S.h<18||S.h>20)){S.h=18;settle()}S.tab=t;app.dataset.tab=t;for(const b of $('tabs').querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.tab==t)}
$('tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(b.dataset.tab)});
$('cta').addEventListener('click',()=>{S.rem=!S.rem;A.pop.rem=1});
$('now').addEventListener('click',()=>{Object.assign(S,{...NOW,got:{},rem:false});was='';rew=1;go('rain')});
// ---- every frame
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const T=(n,x)=>{const e=typeof n=='string'?$(n):n;if(e._t!==x){e._t=x;e.innerHTML=x}};
function step(dt){const f=r=>calm?1:1-Math.exp(-dt*r);if(!calm)clockT+=dt;
 A.h=mix(A.h,S.h,f(moving?26:rew?6:9));A.s=mix(A.s,S.s,f(moving?26:rew?5:9));const v=VIEW[S.tab];for(let i=0;i<3;i++)A.v[i]=mix(A.v[i],v[i],f(rew?4.2:5.2));
 for(const k of TABS)A.on[k]=mix(A.on[k],S.tab==k?1:0,f(S.tab==k?8:24));A.card=mix(A.card,S.tab=='plan'?1:0,f(rew?5.5:6.4));A.rem=mix(A.rem,S.rem?1:0,f(9));
 const i=TABS.indexOf(S.tab),o=A.hl;A.hl=mix(A.hl,i,f(9));A.hw=mix(A.hw,1+Math.min(.5,Math.abs(i-A.hl)*.42),f(20));for(const k in A.pop)A.pop[k]=Math.max(0,A.pop[k]-dt*2.2);if(rew&&Math.abs(A.h-S.h)<.035){A.h=S.h;A.s=S.s;rew=0}}
const show=(el,k,y=46)=>{el.style.opacity=k;el.style.transform=`translateY(${(1-k)*y}px) scale(${.97+.03*k})`;el.style.visibility=k<.01?'hidden':'visible';el.style.pointerEvents=k>.6?'auto':'none'};
function draw(){const h=A.h,r=rainAt(h)/100,w=windAt(A.s),g=goldAt(h),R=r>.004?.12+.88*r:0,c=A.card,sun=SUN(h);
 const fl=R>.6?[2.9,3.05].reduce((m,a)=>Math.max(m,Math.exp(-Math.max(0,((clockT+2.54)%5.6)-a)*9)*(((clockT+2.54)%5.6)>=a)),0):0;
 Scene.draw({t:clockT,rain:R,wind:Math.max(.07,w/18*.95),gold:g,dusk:ss(19.35,20.6,h),flash:fl*(calm?0:1),glass:cl(R*1.05)*.9,sun,view:A.v,quiet:1-c});
 // the lake folds into the plan card
 const L=52*c,Tp=126*c,B=(Hh-800)*c;$('scene').style.clipPath=c<.002?'none':`inset(${Tp}px ${L}px ${B}px round ${48*Math.min(1,c*3)}px)`;
 // the big number
 let lab,num;const t=clock(h);if(S.tab=='rain'){lab=`Rain at ${t.join(' ')}`;num=Math.round(r*100)+'<small>%</small>'}
 else if(S.tab=='wind'){lab=`Wind at ${place()}`;num=Math.round(w)+'<small>mph</small>'}
 else{lab=S.tab=='light'?(Math.abs(h-SET)<.06?'The best light':'Evening light'):'Saturday, '+place();num=t[0]+'<small>PM</small>'}
 T('lab',lab);T('num',num);$('big').style.transform=`translate(${40*c}px,${392*c}px) scale(${1-.14*c})`;
 // rain
 show($('p-rain'),ss(.2,.9,A.on.rain));bars.forEach((b,i)=>{const e=b.firstChild,q=RAIN[i]/100;e.style.transform=`scaleY(${Math.max(.0,q)})`;e.style.borderRadius=q?`24px/${24/q}px`:0;e.style.opacity=14+i<h-.4?.32:1;b.className=Math.round(h)==14+i?'on':''});
 $('knob').style.transform=`translateX(${KX(h)-52}px)`;T('kt',t.join(' '));$('knob').setAttribute('aria-valuenow',Math.round(S.h*60));$('knob').setAttribute('aria-valuetext',`${t.join(' ')}, rain ${Math.round(r*100)}%`);
 // wind
 show($('p-wind'),ss(.2,.9,A.on.wind));const q=shore.getPointAtLength(A.s*SL);$('pin').style.transform=`translate(${q.x+12}px,${q.y+20}px)`;T('pl',place());$('pin').setAttribute('aria-valuenow',Math.round(S.s*100));$('pin').setAttribute('aria-valuetext',`${place()}, ${Math.round(w)} mph`);
 if(A.on.wind>.01)FL.forEach((p,i)=>{const y=84+(i%7)*29,sp=230+37*(i%5),x=((clockT*sp+i*197)%1240)+40,sh=ss(1080,720,x),len=(40+70*((i*7)%5)/4)*(.25+.75*sh);p.setAttribute('d',`M${x} ${y}q${len/2} ${-7*sh} ${len} 0`);p.style.opacity=.85*sh*ss(40,170,x)});
 // light
 show($('p-light'),ss(.2,.9,A.on.light));{const u=cl((h-18)/2);$('skym').style.transform=`translate(${36+u*1264}px,${CY(u)+36}px)`;$('past').setAttribute('width',u*1264)};
 const sp=project(sun),se=$('sun');se.style.transform=`translate(${sp[0]}px,${sp[1]}px) scale(${.7+.3*A.on.light})`;se.style.opacity=A.on.light*(moving=='sun'?0:1)*(1-.85*ss(.3,1,A.on.light)*(S.got.light?1:0));se.style.visibility=A.on.light<.02?'hidden':'visible';se.style.pointerEvents=S.tab=='light'?'auto':'none';se.setAttribute('aria-valuenow',Math.round(S.h*60));se.setAttribute('aria-valuetext',t.join(' '));
 // plan
 show($('plan'),ss(.55,1,A.on.plan),70);$('line').firstChild.style.transform=`scaleX(${ss(.5,1,A.on.plan)})`;$('cta').style.background=`rgb(${mix(255,255,A.rem)},${mix(255,194,A.rem)},${mix(255,122,A.rem)})`;$('cta').style.scale=1-.035*Math.sin((A.pop.rem||0)*Math.PI);{const lv=clock(S.h-.8).join(' '),R=rainAt(S.h),V=windAt(S.s),st=$('plan').querySelectorAll('.stops b, .stops span');[lv,'Leave, 48 min drive',clock(S.h).join(' '),R>=1?Math.round(R)+'% rain':V>=5?Math.round(V)+' mph wind':MET.light()?'Sunset, no wind':'Dry, no wind',S.h<18?'6 PM':'9 PM',S.h<18?'Rain stops':'Rain is back'].forEach((x,i)=>T(st[i],x));T('ctat',(S.rem?'Reminder set for ':'Remind me at ')+lv)}$('cta').firstElementChild.style.rotate=`${Math.sin(clockT*38)*22*(S.rem?A.pop.rem||0:0)}deg`;
 // tabs
 const GOT={rain:'Dry',wind:'Calm',light:clock(S.h).join(' ')},NM={rain:'Rain',wind:'Wind',light:'Light',plan:'Plan'};
 for(const b of $('tabs').querySelectorAll('button')){const k=b.dataset.tab,i=TABS.indexOf(k),d=$('tabs2').children[i],got=S.got[k],ic=got?CHECK:ICON[k];for(const e of[b,d]){T(e.firstElementChild,ic);T(e.lastElementChild,got?GOT[k]:NM[k]);e.style.transform=`scale(${1+.13*Math.sin((A.pop[k]||0)*Math.PI)})`}b.className=got?'got':''}
 {const l=A.hl*328-(A.hw-1)*164,w=328*A.hw;$('tabs2').style.clipPath=`inset(0 ${1312-l-w}px 0 ${Math.max(0,l)}px)`}
 $('hl').style.transform=`translateX(${A.hl*328-(A.hw-1)*164}px) scaleX(${A.hw})`;for(const e of[$('now'),$('now').nextElementSibling]){const k=ss(.5,1,c);e.style.opacity=k;e.style.visibility=k<.01?'hidden':'visible'}
}
const place=()=>NAMES.filter(n=>A.s>=n[0]-1e-6).pop()[1];
const fit=()=>{const k=Math.min(innerWidth/W,innerHeight/Hh);app.style.transform=`translate(${(innerWidth-W*k)/2}px,${(innerHeight-Hh*k)/2}px) scale(${k})`};addEventListener('resize',fit);fit();
go('rain');window.appReady=Promise.all([Scene.init($('cv')).catch(()=>false),document.fonts.ready]).then(([ok])=>{if(!ok)$('scene').className='still';last=performance.now();requestAnimationFrame(function tick(n){step(Math.min(.05,Math.max(0,(n-last)/1000)));last=n;draw();requestAnimationFrame(tick)})});
const MOOD=[[74,132,204],[126,160,196],[255,122,66]];window.appMood=()=>{const a=MOOD[0].map((v,i)=>mix(MOOD[1][i],v,ss(0,.5,rainAt(A.h)/100)));return a.map((v,i)=>Math.round(mix(v,MOOD[2][i],goldAt(A.h))))};
window.appState=()=>({tab:S.tab,h:+A.h.toFixed(3),s:+A.s.toFixed(3),card:+A.card.toFixed(3),num:$('num').textContent,lab:$('lab').textContent,got:Object.keys(S.got).join(),rem:S.rem});
})();
