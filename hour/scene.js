// The lake: one photo, repainted by the weather. Everything on screen comes from six numbers.
const Scene=(()=>{
const FS=`#version 300 es
precision highp float;out vec4 o;uniform sampler2D img,sky;uniform vec2 res,sun;uniform vec3 view;uniform float t,rain,wind,gold,dusk,flash,glass,quiet;
const float H=.4415;
float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n+7.1));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+17.3;a*=.5;}return s;}
vec3 rings(vec2 q,float k,float am){vec2 g=q*k,c=floor(g);vec3 r=vec3(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 id=c+vec2(x,y),rn=h2(id);float ph=t*1.15+rn.x*9.,l=fract(ph);vec2 e=h2(id+floor(ph)*3.7);if(e.x>am)continue;vec2 d=g-id-.2-.6*e.yx;float D=length(d),w=sin((D-l*.8)*34.)*exp(-abs(D-l*.8)*16.)*(1.-l)*(1.-l);r+=vec3(d/(D+.02)*w,w);}return r;}
// drops on the window pane: they stay sharp while the lake behind them is blurred
vec3 drops(vec2 u,float am){vec3 r=vec3(0);for(int L=0;L<2;L++){float k=L==0?7.:11.;vec2 a=vec2(k,k*.42),p=u*a+float(L)*5.3;float col=floor(p.x);p.y-=t*(.16+.2*h1(vec2(col,3.)))+h1(vec2(col,9.))*7.;vec2 id=floor(p),f=fract(p)-.5;float n=h1(id+col*.17);if(n>am*.62)continue;float y=.32*sin(t*1.1+n*40.+.5*sin(t+n*9.));vec2 c=vec2((n-.31)*.9+.05*sin(p.y*9.),y);vec2 d=(f-c)/a*k;float R=.15+.09*fract(n*17.);float m=smoothstep(R,R*.72,length(d*vec2(1.,.86)));r.xy+=d*m;r.z=max(r.z,m);float tr=smoothstep(.06,.02,abs(f.x-c.x))*step(f.y,c.y)*smoothstep(-.5,.0,f.y);r.z=max(r.z,tr*.45);r.x+=(f.x-c.x)*tr*1.6;}
 vec2 p=u*34.,id=floor(p),e=h2(id);vec2 d=fract(p)-.2-.6*e;float life=fract(t*.12+e.x);float m=smoothstep(.2,.1,length(d))*step(e.y,am*.7)*smoothstep(0.,.05,life)*(1.-life);r.xy+=d*m*.6;r.z=max(r.z,m);return r;}
vec3 pic(vec2 p,float b){return textureLod(img,clamp(p,.002,.998),b).rgb;}
void main(){vec2 fc=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y),uv=fc/res.x;
 vec3 dr=glass>.01?drops(uv,glass):vec3(0);
 vec2 p=view.xy+(fc-res*.5)/res.x/view.z-dr.xy*.16;
 float b=glass*2.1*(1.-smoothstep(0.,.5,dr.z)),W=smoothstep(H-.001,H+.003,p.y),d=max(0.,p.y-H)/(1.-H),e=d+.1;
 vec2 q=vec2((p.x-.5)/e,log(e)*1.9),off=vec2(0);float shine=0.,wv=0.;
 if(W>0.){
  float a=fbm(q*vec2(3.2,8.5)+t*vec2(.9,1.5)),c=fbm(q*vec2(9.,21.)-t*vec2(-1.7,1.9));wv=(a-.47)*1.3+(c-.47)*.8;
  off=vec2(wv*.022,wv*.19)*(.12+d)*(wind+.02);
  if(rain>.01){vec3 g=rings(q,2.3,rain*.9)+rings(q+3.7,4.1,rain);off+=g.xy*vec2(.02,.012)*(.25+d);shine+=g.z*.20*rain;}
 }
 vec3 c=pic(p+off,b);
 if(W>0.&&wind>.09){float s=(.012+.075*d)*wind;c=(c+pic(p+off+vec2(0,s),b+wind)+pic(p+off-vec2(0,min(s,d*.4)),b+wind)+pic(p+off+vec2(0,2.*s),b+wind*2.))*.25;}
 float up=W>.5?2.*H-(p.y+off.y):p.y;vec2 sp=vec2(p.x+off.x,up);float l=dot(c,vec3(.3,.59,.11));
 float S=W>.5?smoothstep(.30,.60,dot(pic(p+off,3.2),vec3(.3,.59,.11)))*.9:texture(sky,sp).r;
 vec3 day=mix(vec3(l),c,.8);day=mix(pow(max(day,0.),vec3(.88))*vec3(1.42,1.36,1.18),vec3(l*l*1.2+.04)*vec3(.66,.94,1.32)+vec3(.0,.02,.05),S*.92);
 vec3 hot=pow(max(mix(vec3(l),c,1.75),0.),vec3(1.12))*vec3(1.2,.98,.95);
 c=mix(day,hot,gold);
 // storm
 float cl=smoothstep(0.,.62,rain),cd=fbm(vec2(sp.x*3.+t*.06,sp.y*7.-t*.015)+fbm(sp*4.+t*.03)*1.3);
 vec3 st=vec3(pow(l,1.25))*vec3(.50,.62,.74)*mix(1.,.35+1.05*cd,S);
 c=mix(c,st,cl);
 float fog=max(rain*.75,.0)*exp(-abs(up-.36)*8.)*(.45+.8*fbm(vec2(p.x*3.-t*.09,p.y*6.)));c=mix(c,vec3(.36,.43,.49),clamp(fog,0.,.72));
 // wind on the water
 if(W>0.){float cr=smoothstep(.10,.42,wv)*wind*wind*(.35+1.5*d);c+=cr*mix(vec3(.34,.42,.50),vec3(.9,.55,.42),gold)*(.4+.6*S);c*=1.-.75*wind*smoothstep(.05,-.42,wv)*(.4+d);c+=shine*vec3(.7,.82,.95);}
 {float y=fc.y/res.y;c*=1.-(1.-.72*gold)*(1.-.5*smoothstep(.5,.6,view.y))*(y<.3?mix(.60-.24*(1.-cl),.20,y/.3):.20*(1.-smoothstep(.3,.46,y)));}
 // quiet corner under the headline: only the left of the sky goes deeper, the sunset on the right keeps its colour
 {float q=quiet*(1.-smoothstep(.215,.345,uv.y));c*=mix(vec3(1),mix(vec3(.60,.64,.70),vec3(.74,.62,.63),gold),q*mix(smoothstep(.98,.42,uv.x),smoothstep(.80,.16,uv.x),gold));c*=1.-.34*quiet*gold*smoothstep(.10,.03,uv.y)*smoothstep(.75,.45,uv.x);}
 // the sun, and its road on the water
 float open=1.-cl*.94,D=length(p-sun),sk=texture(sky,p).r;vec3 sc=mix(vec3(1.25,.98,.55),vec3(1.,.60,.30),gold);
 c+=open*sc*((smoothstep(.0245,.0215,D)*1.5)*sk+exp(-D*mix(11.,17.,gold))*mix(.72,.62,gold)*mix(.45,1.,sk)+exp(-D*4.6)*.22*(1.1+.25*gold));
 if(W>0.){float x=abs(p.x+off.x*3.-sun.x),w=.012+.05*d+wind*.09*(.3+d);float road=exp(-x*x/(w*w))*(.35+.65*smoothstep(-.12,.25,wv+.12))*exp(-abs((p.y-H)-(H-sun.y))*3.2);c+=open*sc*road*(.25+.75*gold)*.85;}
 c*=mix(1.,.34,dusk);c+=dusk*vec3(.0,.012,.05);
 // rain in the air
 if(rain>.01){float a=0.;for(int i=0;i<3;i++){float k=1.+float(i)*.8;vec2 r=uv*vec2(82.*k,1.7*k);r.x+=uv.y*(5.+wind*13.)*k;float co=floor(r.x),n=h1(vec2(co,float(i)*7.));r.y-=t*(5.6+n*2.8);float y=fract(r.y+n*13.),on=step(h1(vec2(co,floor(r.y+n*13.)+3.)),rain*.55);a+=on*smoothstep(.62,1.,y)*smoothstep(.30,.0,abs(fract(r.x)-.5))*(.34-.07*float(i));}c+=a*vec3(.62,.72,.82)*rain;}
 c+=flash*vec3(.50,.58,.74)*(.18+.9*S*(.4+cd));
 if(flash>.01&&p.y<.30){float bx=.735+(fbm(vec2(p.y*16.,floor(t*1.2)))-.47)*.17+(ns(vec2(p.y*90.,4.))-.5)*.016,B=abs(p.x-bx);c+=flash*S*(smoothstep(.0032,.0006,B)*2.4+exp(-B*70.)*.55)*vec3(.86,.93,1.)*smoothstep(.0,.02,.30-p.y);}
 c+=dr.z*glass*(.05+.10*smoothstep(.0,-.4,dr.y*6.));
 vec2 v=fc/res-.5;c*=1.-dot(v,v)*.5;c+=(h1(fc+fract(t)*61.)-.5)*.012;
 o=vec4(clamp(c,0.,1.),1);}`;
let gl,U={},ok=false;
function init(cv){gl=cv.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true});if(!gl)return Promise.resolve(false);
 const sh=(k,s)=>{const x=gl.createShader(k);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x},P=gl.createProgram();
 gl.attachShader(P,sh(gl.VERTEX_SHADER,`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0,1);}`));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(P));gl.useProgram(P);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(P,0,'a');gl.vertexAttribPointer(gl.getAttribLocation(P,'a'),2,gl.FLOAT,false,0,0);
 for(const n of['img','sky','res','sun','view','t','rain','wind','gold','dusk','flash','glass','quiet'])U[n]=gl.getUniformLocation(P,n);
 const tex=(src,i,mip)=>new Promise((r,j)=>{const m=new Image;m.onerror=j;m.onload=()=>{try{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m);if(mip)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);r()}catch(e){j(e)}};m.src=(window.PHOTOS||{})[src]||src}),
  disk=location.protocol!='file:'?Promise.resolve():new Promise((r,j)=>{const s=document.createElement('script');s.src='assets/photos.js';s.onload=r;s.onerror=j;document.head.append(s)});
 return disk.then(()=>Promise.all([tex('assets/lake.jpg',0,true),tex('assets/sky.png',1,false)])).then(()=>{gl.uniform1i(U.img,0);gl.uniform1i(U.sky,1);return ok=true})}
function draw(s){if(!ok)return;const c=gl.canvas;gl.viewport(0,0,c.width,c.height);gl.uniform2f(U.res,c.width,c.height);gl.uniform2f(U.sun,s.sun[0],s.sun[1]);gl.uniform3f(U.view,...s.view);for(const n of['t','rain','wind','gold','dusk','flash','glass','quiet'])gl.uniform1f(U[n],s[n]);gl.drawArrays(gl.TRIANGLES,0,3)}
return{init,draw}})();
