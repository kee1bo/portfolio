// Everything is drawn in three inks: black, bone white and one red.
export const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes,uOff,uLook;uniform float uT,uWide;
uniform vec3 uCam;uniform vec4 uAng; // yaw, pitch, roll, lens
uniform float uA,uB,uMix;            // two scenes, and the smoke between them
uniform float uZoom,uOpen,uSpin,uRed; // the eye
uniform sampler2D uBird;uniform float uCrow,uBirdPx,uHush;uniform vec4 uEye;uniform vec3 uPerch,uNear; // the bird; where it sits at the end; the last zoom
uniform float uWatch,uFlood,uBreak,uScrim,uAlarm;
out vec4 o;
const vec3 K=vec3(.008,.007,.009),W=vec3(.94,.92,.875),R=vec3(.80,.022,.05);
const float TAU=6.2831853;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){return vec2(h1(p),h1(p+17.7));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=rot(.6)*p*2.03+7.1;a*=.5;}return s;}
float cut(float e,float x,float w){return smoothstep(e-w,e+w,x);}
float ln(float d,float t,float w){return 1.-smoothstep(t-w,t+w,abs(d));}
float smoke(vec2 p,float t){vec2 q=vec2(fbm(p+vec2(0,-t*.22)),fbm(p+vec2(5.2,1.3-t*.17)));return fbm(p*1.1+2.6*q+vec2(t*.04,-t*.14));}

/* ---- the iris: three hooked arms turning round a hole, and another iris inside the hole ---- */
const float PUP=.27;
vec3 iris(vec2 p,float spin,float w,float red){
 float r=length(p),dir=1.;vec3 c=K;
 if(r>1.+w)return c;
 for(int i=0;i<5;i++){if(r>PUP)break;p/=PUP;r/=PUP;w/=PUP;p=rot(1.05)*p;dir=-dir;}
 if(r<PUP||w>.35)return mix(K,R*.4*red,.3);
 float a=atan(p.y,p.x)+spin*dir,n=vn(vec2(a*9.,r*3.))*.5+vn(vec2(a*31.,r*2.))*.5;
 vec3 base=mix(W*.62,R,red);
 float fib=cut(.44+.2*r,vn(vec2(a*46.+sin(r*9.),r*2.2)),.06+w);
 float fine=vn(vec2(a*170.,r*6.))*.6+vn(vec2(a*420.,r*11.))*.4;fib*=mix(1.,cut(.40,fine,.05+w*20.),1.-smoothstep(.004,.03,w));
 c=base*mix(.42,1.,fib)*mix(.6,1.1,smoothstep(.2,.7,r));
 for(int k=0;k<3;k++){ // thick at the head, thinning as they hook round
  float b=mod(a+float(k)*TAU/3.+TAU,TAU),at=mix(.68,.40,b/2.3),th=mix(.125,.0,smoothstep(0.,2.3,b));
  float arm=b<2.3?cut(0.,th-abs(r-at)+(n-.5)*.02,w+.006):0.;
  vec2 hd=.62*vec2(cos(-float(k)*TAU/3.),sin(-float(k)*TAU/3.)),pr=r*vec2(cos(a),sin(a));
  arm=max(arm,1.-cut(.145,length(pr-hd)+(n-.5)*.02,w+.006));c=mix(c,K,arm);}
 c=mix(c,K,1.-cut(PUP+.055,r,w+.008));c=mix(c,W,ln(r-PUP-.02,.011,w)*step(.3,n));
 c=mix(c,K,cut(.915+(n-.5)*.03,r,w+.006));c=mix(c,W,ln(r-.965+(n-.5)*.016,.014,w)*step(.25,vn(vec2(a*5.,2.))));
 return c;}

/* ---- the first eye, and the last ---- */
vec3 eye(vec2 p,float w){
 p/=uZoom;w/=uZoom;vec2 q=rot(-.07*(1.-smoothstep(1.,4.,uZoom)))*p;
 float x=q.x,e=max(0.,1.-x*x*1.02),up=mix(-.17,.50,uOpen)*pow(e,.72)+x*.03,lo=mix(-.19,-.33,uOpen)*pow(e,.9);
 float j=(vn(q*11.)-.5)*.022,wx=abs(x)<1.?1.:0.;vec3 c=K;
 float inside=cut(0.,min(up-q.y,q.y-lo)+j*.4,w+.002)*wx;
 vec2 ip=(q-vec2(0,.055)*(1.-smoothstep(1.,4.,uZoom))-uLook*.07*(1.-smoothstep(1.,3.,uZoom)))/.42;
 float ir=length(ip),sh=smoothstep(.0,.24,up-q.y);vec3 ball=W*.9;
 float ve=ln(vn(q*vec2(7,15)+3.)-.5,.022,.012+w*8.)*smoothstep(.45,.95,abs(x));ball=mix(ball,mix(K,R,uRed),ve*.9);
 ball*=mix(cut(.52,fract((q.x*.6+q.y)*34.+vn(q*9.)),.12+w*30.)*.55+.12,1.,smoothstep(.05,.32,sh*.5+.1*vn(q*6.)));
 ball=mix(iris(ip,uSpin,w/.42,uRed),ball,cut(1.,ir,w/.42+.005));
 vec2 gl=ip-vec2(-.34,.42);ball=mix(ball,W,1.-cut(.105,length(gl*vec2(1,1.5))+j,w*2.+.01));
 ball=mix(K,ball,smoothstep(.0,.045,up-q.y+j*.6));c=mix(c,ball,inside);
 float th=.022+.03*e*uOpen;c=mix(c,W,ln(q.y-up-.012+j,th*.5,w+.003)*wx*.98);
 c=mix(c,W,ln(q.y-lo+.008+j*.7,.0065,w+.002)*wx*step(.36,vn(vec2(x*9.,3.))+.25*e));
 float cr=up+.115+.06*e*uOpen;c=mix(c,W,ln(q.y-cr+j*1.6,.012*e+.002,w+.003)*wx*step(.3,vn(vec2(x*6.,8.))));
 for(int s=0;s<2;s++){float S=float(s),g=1.-2.*S,ed=s==0?up+.02:lo-.012,hh=(q.y-ed)*g,L=s==0?.24:.085,N=s==0?27.:32.;
  if(hh>0.&&hh<L){float u=(x-hh*(x*1.25+.15)*(1.+.5*S))*N,id=floor(u),f=fract(u)-.5,l=L*(.45+.55*h1(vec2(id,S)))*pow(max(0.,1.-pow(id/N,2.)),.35);
   c=mix(c,W,(1.-cut(.19*(1.-hh/l),abs(f+(h1(vec2(id,4.))-.5)*.4),.07+w*20.))*step(hh,l)*step(abs(id/N),.97));}}
 float d=max(q.y-cr,max(lo-.07-q.y,(abs(x)-.98)*.7));
 float st=ln(fract(d*17.+vn(q*3.)*1.5)-.5,.15*vn(q*vec2(26,5)+9.),.05+w*16.)*step(.5,vn(q*vec2(5,9)+4.))*exp(-max(d,0.)*4.2)*step(.03,d);
 return mix(c,W*.8,st*.8);}

/* ---- what a project's mirror shows ---- */
vec3 picture(int id,vec2 p,float w){
 vec3 c=mix(K,R*.55,.35+.3*fbm(p*3.));float v;w=w*1.4+.004;
 if(id==0){ // writing that comes out of noise
  vec2 q=p*vec2(11,9);float row=floor(q.y),keep=cut(-.25+.5*vn(p*4.),-p.y+.3*sin(uT*.35),.18);q.x+=row*3.7;
  q+=(1.-keep)*(h2(floor(p*46.))-.5)*7.;row=floor(q.y);vec2 cell=vec2(floor(q.x*2.2),row);
  float on=step(.3,h1(vec2(floor(q.x*.42+h1(vec2(row,2.))*3.),row)))*step(.24,h1(cell));
  v=on*step(.24,fract(q.y))*step(fract(q.y),.78)*step(.16,fract(q.x*2.2));c=mix(c*.8,W,v*mix(.55,1.,keep));
 }else if(id==1){ // steps going down and round
  vec2 q=p-vec2(.0,.08);float r=length(q),a=atan(q.y,q.x),l=log(r+.02)*2.4-uT*.12,st=(a/TAU+.5)*18.,k=floor(st),f=fract(st),dep=fract(l*.5+k/18.);
  c=mix(K,mix(R,W,cut(.5,dep,.012)),cut(.13,f,.012+w*2.)*cut(0.,1.-f,.012+w*2.)*cut(.08,dep,.03)*mix(.25,1.,dep*dep));c=mix(c,K,1.-cut(.10,r,.05));
 }else if(id==2){ // many cells, one lit, one line down to it
  vec2 q=p;q.x*=1.+.35*(p.y+.5);q.y=q.y*(1.2+.4*p.y);vec2 g=q*7.5,gi=floor(g),gf=abs(fract(g)-.5);
  c=mix(K,R*.30,step(.45,h1(gi))*.8);c=mix(c,W*.75,cut(.455,max(gf.x,gf.y),.02+w*4.)*.8);
  c=mix(c,W*.7,step(gf.y,.12)*step(gf.x,.3)*step(.45,h1(floor(q*vec2(52,8))))*step(.3,h1(gi+3.)));
  vec2 tg=vec2(2,-3);c=mix(c,W,step(abs(gi.x-tg.x),.1)*step(abs(gi.y-tg.y),.1));c=mix(c,W,ln(g.x-tg.x-.5,.07,.03+w*4.)*step(tg.y+1.,g.y));
 }else{ // a voice, then nothing, then a voice
  float x=p.x*1.05,gap=smoothstep(.12,.22,abs(x+.02)),amp=gap*(.18+.42*vn(vec2(x*5.-uT*.7,1.)))*smoothstep(1.,.5,abs(x));
  float hgt=amp*(.3+.7*h1(vec2(floor(x*17.),floor(uT*1.6))));c=mix(c*.7,W,step(.42,fract(x*17.))*cut(0.,hgt-abs(p.y),.012));
  c=mix(c,W,ln(p.y,.008,w)*(1.-gap));}
 return c;}

/* ---- a round mirror with a rope rim. s: 0 to 1 inside. dv: the way we look into it ---- */
vec4 mirror(vec2 s,vec2 dv,vec2 id,float w,int pic){
 float q=length(s),a=atan(s.y,s.x);q+=(vn(s*6.+id*5.)-.5)*.020;
 if(q>1.12+w)return vec4(0);
 vec3 c=K;
 if(q<.90){
  if(pic>=0){c=picture(pic,s*.95,w);c*=mix(1.,.35,smoothstep(.62,.9,q));}
  else{vec2 v=s*1.1+dv*.9+id*3.1;
   float col=vn(vec2(v.x*6.5,v.y*.7)),big=fbm(v*vec2(2.1,1.1)),hat=fract((v.x*1.4+v.y*.5)*22.);
   c=R*mix(.45,1.05,smoothstep(.3,.62,big));
   c=mix(c,K,cut(.60,col+.22*(vn(v*vec2(40,3))-.5),.03+w)*.95);
   c=mix(c,K,step(hat,.42)*smoothstep(.62,.38,big)*.75*(1.-smoothstep(.02,.09,w)));
   c=mix(c,K,cut(.60,fbm(v*vec2(3.,2.)+8.)+.1*(vn(v*30.)-.5),.02+w));
   c=mix(c,W,ln(s.x+s.y*.18-.16*(h1(id)-.5)*3.-dv.x*.6,.02+.02*h1(id+2.),w+.004)*.55*step(.42,vn(s*vec2(5,3)+id)));}
  float wt=clamp(uWatch*1.9-h1(id+.7)*.9,0.,1.);
  if(wt>.001){vec2 lk=(uLook*.5-dv*.35)*.35;float sy=s.y+.03*sin(s.x*9.),lid=wt*.72*pow(max(0.,1.-s.x*s.x*1.25),.65);
   vec3 e=W*.88*mix(.35,1.,smoothstep(0.,.22,lid-s.y));float ir=length(s-lk);
   if(ir<.5)e=mix(iris((s-lk)/.47,uSpin+h1(id)*6.,w*2.2+.01,1.),e,cut(.47,ir,w+.008));
   c=mix(mix(c,K,smoothstep(0.,.25,wt)),e,cut(0.,lid-abs(sy),w+.012));c=mix(c,W,ln(abs(sy)-lid-.015,.018,w+.006)*step(q,.88)*smoothstep(0.,.1,wt));}
 }
 float rope=cut(.23,abs(fract(a*58./TAU+(q-1.)*5.)-.5),.05+w*5.);
 float rim=max(max(ln(q-.915,.014,w),ln(q-1.075,.020,w)),rope*step(.93,q)*step(q,1.05));
 rim=mix(rim,.62*step(.9,q)*step(q,1.09),smoothstep(.0,.07,w));rim*=.55+.45*step(.2,vn(vec2(a*7.,q*9.)+id));
 return vec4(mix(c,W,rim),1.-cut(1.10,q,w+.01));}

/* ---- the hall ---- */
const float HW=3.1,FL=-1.62;const vec2 G=vec2(2.5,2.86);
vec3 wall(vec3 p,vec3 d,float side,float dist,float px){
 float col=floor(p.z/G.x+.5),w=dist*px/(max(abs(d.x),.06)*1.32);vec3 c=K;
 for(int i=-1;i<=1;i++){float cc=col+float(i),y0=mod(cc,2.)*G.y*.5,rr=floor((p.y-y0)/G.y+.5);
  vec2 s=vec2((p.z-cc*G.x)*-side,p.y-rr*G.y-y0)/1.32;if(dot(s,s)>1.35)continue;
  int pic=-1;if(side>0.&&rr==0.){if(cc==8.)pic=0;if(cc==12.)pic=1;if(cc==16.)pic=2;if(cc==20.)pic=3;}
  vec4 m=mirror(s,vec2(-side*d.z,d.y)/max(abs(d.x),.35),vec2(cc,rr+side*20.),w,pic);c=mix(c,m.rgb,m.a);}
 return c;}
vec3 hall(vec3 o_,vec3 d,float px){
 float fade=1.,add=0.;vec3 st=vec3(0);
 if(d.y<0.){float tf=(FL-o_.y)/d.y,tw=((d.x>0.?HW:-HW)-o_.x)/d.x;
  if(tf<abs(tw)){vec3 h=o_+d*tf;float n=vn(h.xz*vec2(1.2,5.))-.5;
   st=W*cut(.63,fbm(h.xz*vec2(5.5,1.1)),.03)*.5*exp(-tf*.13);d.y=-d.y;d.x+=n*.05;d=normalize(d);o_=h;fade=.36;add=tf;}}
 float s=d.x>0.?1.:-1.,t=(s*HW-o_.x)/d.x;vec3 p=o_+d*t;float D=t+add;
 vec3 c=t<90.?wall(p,d,s,D,px):K;c*=exp(-max(0.,D-5.)*.058);
 float tz=(uCam.z+46.-o_.z)/d.z;if(d.z>0.&&tz<t){vec2 q=(o_+d*tz).xy-vec2(0,.6);float r=length(q)/2.7;if(r<1.05)c=mix(iris(q/2.7,uSpin*.6,tz*px/2.7+.02,1.)*1.1,c,cut(1.,r,.03));}
 return c*fade+st;}

/* ---- the red world ---- */
vec3 sky(vec3 d,float px){
 vec2 u=vec2(atan(d.x,d.z),d.y);vec3 c=R*mix(1.12,.42,smoothstep(.0,.75,d.y));
 float cl=smoke(u*vec2(1.5,4.2)+vec2(uT*.012,0),uT*.12);c=mix(c,R*.42,cut(.50,cl,.03));c=mix(c,K,cut(.565+.10*smoothstep(.0,.5,d.y),cl,.022));
 vec2 m=(vec2(u.x,atan(d.y,length(d.xz)))-vec2(.30,.31))/.235;float r=length(m)+(vn(m*6.)-.5)*.02,a=atan(m.y,m.x);
 c=mix(c,K,cut(.60,vn(vec2(a*21.,r*.7-uT*.05)),.05)*smoothstep(2.3,1.05,r)*.75);
 c=mix(c,W,ln(r-1.05,.022,px*6.)*step(.22,vn(vec2(a*6.,1.))));c=mix(c,K,1.-cut(1.02,r,px*5.));
 if(r<1.){vec3 e=iris(m*1.02,-uT*.09,px*5.,1.);float arm=1.-smoothstep(.05,.3,e.r);c=mix(K,R*.95,arm*step(PUP+.09,r)*step(r,.90));c=mix(c,R,ln(r-PUP-.03,.014,px*5.));}
 return c;}
vec3 stand(vec3 o_,vec3 d,float px,vec3 c,float flip){ // mirrors half sunk in the sea
 for(int i=6;i>=0;i--){float f=float(i),sg=h1(vec2(f,3.))-.5;vec3 q=vec3(sg*(7.+f*3.4)+sign(sg)*2.2,.35+.5*h1(vec2(f,9.)),9.+f*5.2);if(i==0)q=vec3(0,.75,12.);
  float R0=i==0?1.75:1.5+h1(vec2(f,1.)),t=(q.z-o_.z)/d.z;if(t<=0.)continue;vec3 h=o_+d*t;if(h.y<0.)continue;
  vec2 s=(h.xy-q.xy)/R0;if(flip<0.)s.x+=.03*sin(s.y*24.+uT);
  vec4 m=mirror(s,d.xy*.8,vec2(f,40.),t*px/R0,-1);m.rgb*=exp(-max(0.,t-14.)*.02);c=mix(c,m.rgb,m.a);}
 return c;}
vec3 world(vec3 o_,vec3 d,float px){
 if(d.y>0.)return stand(o_,d,px,sky(d,px),1.);
 float t=-o_.y/d.y;vec3 h=o_+d*t;float n=vn(h.xz*vec2(.7,3.4)+vec2(0,uT*.25))-.5+.5*(vn(h.xz*vec2(2.1,9.)-uT*.2)-.5);
 vec3 e=normalize(vec3(d.x+n*.035,-d.y+abs(n)*.05,d.z)),c=stand(vec3(h.x,.001,h.z),e,px*1.6,sky(e,px*2.),-1.);
 float g=dot(c,vec3(.6,.3,.3));c=mix(K,c*.8,cut(.40-.35*exp(-t*.02),vn(h.xz*vec2(.9,5.)+vec2(3.,uT*.3))+g*.18,.05)*smoothstep(-.7,-.02,d.y)*.95);
 return mix(c,W,ln(d.y+.0015,.0012,px)*.7);}

/* ---- after ---- */
vec3 quiet(vec2 p){
 float s=smoke(p*.75+vec2(.4,0),uT*.42),e=smoke(p*.75+vec2(.43,.03),uT*.42);
 vec3 c=mix(K,W,pow(smoothstep(.42,.86,s),1.6)*.42);c+=W*max(0.,s-e)*1.1;
 for(int i=0;i<3;i++){float f=float(i);vec2 q=p*(5.+f*4.)+vec2(sin(uT*.2+f)*.4,uT*(.35+.1*f)),g=floor(q),v=fract(q)-.5-(h2(g)-.5)*.7;
  c=mix(c,W*.55,(1.-smoothstep(.012,.05,length(rot(h1(g)*6.)*v*vec2(1,2.6))))*step(.86,h1(g+3.)));}
 if(uPerch.z>0.){vec2 q=(uNear.xy+(p-uNear.xy)/uNear.z-uPerch.xy)/.62+vec2(0,1.075);float r=length(q)+(vn(q*7.)-.5)*.02,a=atan(q.x,q.y),w=.006/uNear.z+.003;
  float in_=cut(0.,1.02-abs(a)+.22*(vn(vec2(r*26.,sign(a)*3.))-.5),.01)*step(.88,r)*step(r,1.10);
  float rope=max(max(ln(r-.90,.012,w),ln(r-1.075,.017,w)),cut(.23,abs(fract(a*9.2+(r-1.)*5.)-.5),.06)*step(.93,r)*step(r,1.05));c=mix(c,mix(K,W,rope),in_*uPerch.z);}
 return c;}

vec3 scene(int k,vec2 p,float px){
 if(k==0)return eye(p-uOff,px);
 if(k==3)return quiet(p);
 vec3 d=normalize(vec3(rot(uAng.z)*(p-uOff),uAng.w));d.yz=rot(uAng.y)*d.yz;d.xz=rot(uAng.x)*d.xz;
 return k==1?world(uCam,d,px/uAng.w):hall(uCam,d,px/uAng.w);}

void main(){
 float px=2./uRes.y;vec2 p=(gl_FragCoord.xy*2.-uRes)/uRes.y,p0=p;int A=int(uA+.5),B=int(uB+.5);vec3 c;
 float redraw=floor(uT*7.);p+=(vec2(vn(p*13.+redraw*3.7),vn(p*13.+50.+redraw*5.3))-.5)*.0036;
 p*=1.-pow(max(0.,sin(uT*2.1)),12.)*.012*uAlarm; // a heartbeat, while it watches you
 if(uBreak>0.&&uBreak<1.){
  // glass: every piece keeps its own slightly wrong view, then goes
  vec2 q=p-uOff*.4;float rr=length(q);vec2 v=vec2(atan(q.y,q.x)*16./TAU,log(rr+.12)*3.2),g=floor(v),best=vec2(0);float m1=9.,m2=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 cc=g+vec2(x,y),id=vec2(mod(cc.x+3200.,16.),cc.y);float dd=length(cc+.15+.7*h2(id)-v);if(dd<m1){m2=m1;m1=dd;best=id;}else if(dd<m2)m2=dd;}
  float bd=(m2-m1)*.5,rn=h1(best+5.),grow=smoothstep(0.,.42,uBreak*1.5-rr*.33),go=smoothstep(.0,1.,(uBreak-.34-rn*.3-rr*.04)*3.2);
  vec2 sh=(h2(best+1.)-.5)*(.05*grow+.5*go);vec2 pp=rot((rn-.5)*(.05*grow+1.3*go))*(p+sh+vec2(0,go*go*.9))*(1.+go*.5);
  float gone=cut(bd,go*.55,.012);c=gone<1.?scene(A,pp,px)*(1.-.55*go):K;
  c=mix(c,W,(1.-smoothstep(.004,.022+.02*grow,bd))*grow*(1.-go));
  if(gone>0.)c=mix(c,scene(3,p0,px),gone);
 }else if(uMix<=0.)c=scene(A,p,px);
 else if(uMix>=1.)c=scene(B,p,px);
 else{ // smoke eats one picture and leaves the other
  float s=smoke(p*.85+3.,uT*.5+uMix*1.5),k=uMix*1.25-.12,e=(s-.22)/.56-k+.12*(length(p)-.8);
  vec3 sm=mix(K,R*.5,smoothstep(.10,.0,abs(e))*.8);
  if(e>.0)c=mix(sm,scene(A,p,px),smoothstep(.03,.22,e));else c=mix(sm,scene(B,p,px),smoothstep(.03,.24,-e));
  c=mix(c,W,ln(e-.03,.005,.006)*.55*step(.42,vn(p*9.)));}
 // the inks trade places: black turns red, red turns black
 if(uFlood>0.){float s=smoke(p0*.7+9.,uT*.3),on=cut(1.-uFlood*1.35,s*.75+.18-.12*length(p0),.012);
  float wh=smoothstep(.12,.5,min(c.g,c.b)),rd=smoothstep(.1,.62,c.r)*(1.-wh);
  if(uBreak<=0.||uBreak>=1.||wh<2.)c=mix(c,mix(mix(R,K,rd),W,wh),on*(1.-smoothstep(.3,.8,uBreak)));}
 // the crow: black ink, a white edge, and its eye
 if(uCrow>0.){vec2 uv=gl_FragCoord.xy/uRes;vec4 m=texture(uBird,uv);float hi=m.a,lo=m.a,df=0.,k=max(1.,uRes.y/900.)*(1.35+1.1*vn(p0*17.+redraw));
  for(int i=0;i<8;i++){vec2 q=vec2(cos(float(i)*.785),sin(float(i)*.785));vec4 t=texture(uBird,uv+q*k/uRes);hi=max(hi,t.a);lo=min(lo,t.a);
   if(i%2==0){vec4 e=texture(uBird,uv+q*.7*max(1.,uRes.y/900.)/uRes);df=max(df,abs(e.r-m.r)*step(.99,e.a)*step(.99,m.a));}}
  c=mix(c,W,(hi-m.a)*uCrow);
  // black, with the sheen of a wet feather: fine barbs on wings, loose strokes on the body
  float al=m.g,ac=abs(m.b-.5)*2.,plume=step(abs(m.r-.5),.01),bk=step(.8,m.r),on=step(.99,m.a),far=smoothstep(.6,2.2,uBirdPx*.006);
  float barb=cut(.60,abs(fract(al*15.-ac*2.6)-.5)*2.,.16)*smoothstep(.15,.55,al)*smoothstep(1.02,.35,al)*step(.10,ac)*step(m.b,.5);
  float rach=(1.-smoothstep(.05,.12,ac))*smoothstep(.98,.6,al);
  float hack=cut(.70,vn(vec2(m.b*74.,al*15.)),.05)*cut(.42,vn(vec2(m.b*9.,al*5.)+3.),.12)*smoothstep(0.,.12,al);
  float ink=mix(mix(barb*.34+rach*.42,hack*.50,plume),cut(.62,vn(vec2(m.b*30.,al*3.)),.06)*.35,bk)*far;
  vec3 bird=mix(K,mix(W,R,.0),ink*step(.02,al+plume));bird=mix(bird,W*.72,cut(.03,df,.012)*lo*(.45+.55*far));c=mix(c,bird,m.a*uCrow*mix(1.,on,.0));
  if(uEye.z>0.){vec2 q=(p0-uEye.xy)/uEye.z;float r=length(q);
   c+=R*uEye.w*uCrow*(.55*exp(-max(0.,r-1.)*1.1)+.10*exp(-max(0.,r-1.)*.22))*uRed;
   if(r<1.25){vec3 e=iris(q,uSpin*1.4,px/uEye.z,uRed);e=mix(e,W,ln(r-1.05,.05,px/uEye.z+.02));c=mix(c,e,(1.-cut(1.12,r,px/uEye.z))*uEye.w*uCrow);}}}
 // smoke in front of the lens, always moving
 float fs=smoke(p0*.62+vec2(uT*.03,-.3),uT*.45);c=mix(c,K,smoothstep(.55,.80,fs)*.8*(1.-uFlood*.6)*step(.5,float(A)+uMix));
 // black smoke gathers behind a sentence
 if(uHush>0.){vec2 q=p0/vec2(uWide>.5?1.45:.95,uWide>.5?.50:.62);float s=smoke(p0*.9+vec2(2.,uT*.02),uT*.6);c=mix(c,K,smoothstep(1.18,.62,length(q)+(s-.5)*1.5)*.93*uHush);}
 c=mix(c,K,smoothstep(.70,.98,p0.y+(fbm(p0*vec2(2.,5.)+4.)-.5)*.25)*.82*step(.5,float(A)+uMix));
 // a brushed dark place for the words
 float ed=(fbm(p0*vec2(2.2,5.))-.5)*.5,sd=uWide>.5?p0.x/(uRes.x/uRes.y)+.10+ed*.5:p0.y+.02+ed*.6;
 c=mix(c,K,(1.-smoothstep(-.12,.16,sd))*uScrim);
 c*=1.-.5*smoothstep(.75,2.1,length(p0*vec2(.72,1.)));c+=(h1(gl_FragCoord.xy+fract(uT)*91.)-.5)*.045;
 o=vec4(c,1);}
`;
