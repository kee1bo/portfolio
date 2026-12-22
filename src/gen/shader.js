// Everything is drawn in three inks: black, bone white and one red.
// Each scene is its own small program, so a page compiles only what it shows.
const COMMON = `#version 300 es
precision highp float;
uniform vec2 uRes,uOff,uLook;uniform float uT,uWide;
uniform vec3 uCam;uniform vec4 uAng; // yaw, pitch, roll, lens
uniform float uA,uB,uMix;            // two scenes, and the smoke between them
uniform float uZoom,uOpen,uSpin,uRed; // the eye
uniform sampler2D uBird;uniform float uFade,uSide,uRad,uPat;uniform vec2 uForm;uniform sampler2D uTA,uTB; // eye and power of the two pictures
uniform vec2 uBeak;uniform float uCrow,uBirdPx,uHush;uniform vec4 uEye;uniform vec3 uPerch,uNear; // the bird; where it sits at the end; the last zoom
uniform float uWatch,uFlood,uBreak,uScrim,uAlarm;
out vec4 o;
const vec3 K=vec3(.008,.007,.009),W=vec3(.94,.92,.875),R=vec3(.80,.022,.05);
const float TAU=6.2831853,PI_=3.1415927;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h2(vec2 p){return vec2(h1(p),h1(p+17.7));}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=rot(.6)*p*2.03+7.1;a*=.5;}return s;}
float cut(float e,float x,float w){return smoothstep(e-w,e+w,x);}
float ln(float d,float t,float w){return 1.-smoothstep(t-w,t+w,abs(d));}
float smoke(vec2 p,float t){vec2 q=vec2(fbm(p+vec2(0,-t*.22)),fbm(p+vec2(5.2,1.3-t*.17)));return fbm(p*1.1+2.6*q+vec2(t*.04,-t*.14));}

`;
const IRIS = `/* ---- fourteen eyes. Each returns how black the ink is at a point of the iris ---- */
const float PUP=.27;
float hook(vec2 p,float r,float a,float n,float w,float cnt){float m=0.;
 for(int k=0;k<3;k++){if(float(k)>=cnt)break;float st=float(k)*TAU/cnt,b=mod(a+st+TAU,TAU),at=mix(.68,.40,b/2.3),th=mix(.125,.0,smoothstep(0.,2.3,b));
  m=max(m,b<2.3?cut(0.,th-abs(r-at)+(n-.5)*.02,w+.006):0.);m=max(m,1.-cut(.145,length(p-.62*vec2(cos(-st),sin(-st)))+(n-.5)*.02,w+.006));}
 return m;}
float fold(float a,float n){float k=TAU/n;return mod(a+k*.5+TAU,k)-k*.5;}
float petals(vec2 p,float w,out float edge){float in_=0.;edge=0.;
 for(int k=0;k<3;k++){vec2 q=rot(float(k)*TAU/6.)*p;float d=(length(q/vec2(.88,.33))-1.)*.33;in_=max(in_,1.-cut(0.,d,w+.006));edge=max(edge,ln(d,.022,w+.004));}
 return in_;}
float pattern(int id,vec2 p,float r,float a,float n,float w){
 float j=(n-.5)*.03,m=0.,b,e;w+=.006;
 if(id==0)return hook(p,r,a,n,w,3.);
 if(id==10)return max(hook(p,r,a,n,w,1.),ln(r-.62,.012,w));
 if(id==11)return max(hook(p,r,a,n,w,2.),ln(r-.62,.012,w));
 if(id==1){b=fold(a-1.5*(r-.25),3.);float wd=.80*(1.-smoothstep(.22,.93,r));return cut(0.,(wd-abs(b+.18*r))*r+j,w);} // curved blades
 if(id==2){float in_=petals(p,w,e);return max(1.-in_,e);} // three crossing petals
 if(id==3){b=fold(a,3.);vec2 q=r*vec2(cos(b),sin(b));float d=length(q-vec2(.56,0));m=cut(0.,.045-abs(d-.145)+j,w);return max(m,cut(0.,.045-abs(q.y)+j,w)*step(.66,q.x));} // rings tied to the rim
 if(id==4){b=fold(a+2.3*(1.-r),3.);float wd=.62*smoothstep(.20,.80,r)*(1.-.35*smoothstep(.8,.92,r));m=cut(0.,(wd-abs(b))*r+j,w);return max(m,cut(0.,.09-abs(r-.36)+j,w)*cut(.0,b,w));} // scythes hooking inwards
 if(id==5){b=mod(a-.35*r+TAU,TAU/4.);float wd=1.15*(1.-smoothstep(.20,.94,r));return cut(0.,min(b,wd-b)*r+j,w);} // four-pointed star
 if(id==6||id==7){m=0.;for(int k=0;k<4;k++)m=max(m,ln(r-(.42+.15*float(k))+j*.3,.016,w));
  if(id==7)for(int k=0;k<3;k++){float R0=.42+.15*float(k)+.0;b=fold(a+float(k)*TAU/6.+.35*(r-R0)*6.,3.);vec2 q=vec2(r-R0,b*R0);m=max(m,1.-cut(.062,length(q),w));m=max(m,cut(0.,.034*(1.-(b*R0)/.17)-abs(r-R0-.03),w)*step(0.,b)*step(b*R0,.17));}
  return m;}
 if(id==8){float in_=petals(p,w,e);b=fold(a-1.5*(r-.25),3.);float wd=.62*(1.-smoothstep(.22,.80,r));return max(max(cut(0.,(wd-abs(b))*r+j,w),e),(1.-in_)*.0+ln(r-.84,.02,w));}
 if(id==9){b=fold(a,3.);vec2 q=r*vec2(cos(b),sin(b));m=cut(0.,.075-abs(q.y)+j,w)*step(r,.74);return max(m,cut(0.,.065-abs(r-.72)+j,w)*(1.-cut(.55,abs(b),.03)));}
 if(id==12){float v=sin(2.*a+8.5*log(r));return cut(.15,v+j*4.,w*8.);}
 b=fold(a,6.);return cut(0.,(.30*(1.-smoothstep(.25,.95,r))+.02-abs(b))*r+j,w);}
const int DEEP[7]=int[7](0,1,4,5,2,3,7);
/** pat below zero: the eye changes at every depth. */
vec3 iris(vec2 p,float spin,float w,float red,int pat){
 float r=length(p),dir=1.;vec3 c=K;int deep=0;
 if(r>1.+w)return c;
 for(int i=0;i<5;i++){if(r>PUP)break;p/=PUP;r/=PUP;w/=PUP;p=rot(1.05)*p;dir=-dir;deep++;}
 if(r<PUP||w>.35)return mix(K,R*.4*red,.3);
 if(pat<0)pat=DEEP[(deep+int(uPat+.5))%7];
 float a=atan(p.y,p.x)+spin*dir,n=vn(vec2(a*9.,r*3.))*.5+vn(vec2(a*31.,r*2.))*.5;
 vec3 base=mix(W*.62,R,red);
 float fib=cut(.44+.2*r,vn(vec2(a*46.+sin(r*9.),r*2.2)),.06+w);
 float fine=vn(vec2(a*170.,r*6.))*.6+vn(vec2(a*420.,r*11.))*.4;fib*=mix(1.,cut(.40,fine,.05+w*20.),1.-smoothstep(.004,.03,w));
 c=base*mix(.42,1.,fib)*mix(.6,1.1,smoothstep(.2,.7,r));
 c=mix(c,K,pattern(pat,r*vec2(cos(a),sin(a)),r,a,n,w));
 c=mix(c,K,1.-cut(PUP+.055,r,w+.008));c=mix(c,W,ln(r-PUP-.02,.011,w)*step(.3,n));
 c=mix(c,K,cut(.915+(n-.5)*.03,r,w+.006));c=mix(c,W,ln(r-.965+(n-.5)*.016,.014,w)*step(.25,vn(vec2(a*5.,2.))));
 return c;}

`;
const POWER = `/* ---- ten powers. s is measured from the eye: the rim sits at 1.08 ---- */
float drift(float k){return uT*k;}
vec3 power(int e,vec2 s,vec3 c,float w){
 float r=length(s),a=atan(s.y,s.x),out_=smoothstep(.98,1.10,r),L=log(max(r,.05));w+=.004;
 if(e==0||r<.9)return c;
 float far=1.-smoothstep(1.9,3.1,r);if(far<=0.)return c;
 c=mix(c,R*.55,exp(-(r-1.)*2.2)*.55*out_);
 if(e==1){ // black flames
  float d=length(vec2(s.x*(1.+.22*max(0.,s.y-.6)),s.y>0.?s.y*.52:s.y*1.12))-.98,t=drift(1.);
  float wob=.16*sin(s.y*3.2-t*2.6+s.x*2.)*smoothstep(.2,1.8,s.y);vec2 q=vec2(s.x+wob,s.y);
  float f=.62*vn(vec2(q.x*3.1,q.y*1.25-t*1.7))+.30*vn(vec2(q.x*6.7+4.,q.y*2.4-t*2.9))+.16*vn(vec2(q.x*14.,q.y*5.-t*4.4))-.80*d;
  c=mix(c,R*.75,smoothstep(1.25,.0,d)*.55*out_);c=mix(c,R*1.12,cut(.30,f,.035)*out_);c=mix(c,W,ln(f-.44,.016,.016)*out_*.92);c=mix(c,K,cut(.455,f,.014)*out_);
  c=mix(c,R*.85,cut(.66,vn(vec2(q.x*8.,q.y*1.7-t*2.6)),.03)*cut(.50,f,.02)*(1.-cut(.80,f,.05))*out_*.8);
 }else if(e==2){ // space wound into a spiral
  float v=a*3./TAU+1.55*L-drift(.22),n=vn(vec2(L*7.,floor(v*6.)*3.1)),st=abs(fract(v*6.)-.5)*2.;
  c=mix(c,K,cut(.35,fract(v),.02)*(1.-cut(.72,fract(v),.02))*.92*out_*far);c=mix(c,W,(1.-cut(.10+.18*n,st,.05))*step(.35,n)*out_*far*.85);
  c=mix(c,R,cut(.86,fract(v+.07),.03)*out_*far);
 }else if(e==3){ // ribs closing round it
  float x=abs(s.x),y=s.y-.42*x*x+.25+.03*sin(drift(1.1)),k=floor(y/.46),f=fract(y/.46)-.5,th=.34*(1.-smoothstep(.9,2.35,x))*(.75+.25*h1(vec2(k,2.)));
  float in_=cut(0.,(th-abs(f))*.46,w+.006)*step(abs(k+.0),3.)*step(-1.9,s.y),ed=ln((th-abs(f))*.46,.018,w+.004)*step(abs(k),3.);
  float ht=cut(.5+.45*(f/max(th,.02)),fract((x*2.+y)*13.),.12);vec3 bone=mix(K,W,mix(1.,ht,smoothstep(-.1,1.,f/max(th,.02))));
  c=mix(c,R*.9,exp(-abs(th-abs(f))*9.)*.5*step(abs(k),3.)*out_*far);c=mix(c,bone,in_*out_*far);c=mix(c,K,ed*out_*far);
 }else if(e==4||e==8){ // feathers thrown out, or sheets pulled in
  float go=e==4?-drift(.34):drift(.26);
  for(int i=0;i<3;i++){float N=9.+4.*float(i);vec2 u=vec2((a+L*(e==4?.5:1.3))*N/TAU,L*4.2+go*(1.+.35*float(i))+float(i)*.37),g=floor(u),v=fract(u)-.5;g.x=mod(g.x,N);
   vec2 h=h2(g+float(i)*7.);if(h.x<.45)continue;v-=(h-.5)*.35;v.x*=r*TAU/N*2.1;v.y*=.5*r;v=rot((h.y-.5)*3.+drift(.6)*(h.x-.5)*3.)*v/(.17*r);
   if(e==4){float th=.30*sqrt(max(0.,1.-v.y*v.y))*(1.-.35*v.y),d=th-abs(v.x+.12*v.y*v.y);float in_=cut(0.,d,.05);c=mix(c,W,cut(-.09,d,.04)*step(abs(v.y),1.05)*out_*far);c=mix(c,K,in_*out_*far);c=mix(c,W*.6,ln(v.x+.12*v.y*v.y,.03,.03)*in_*out_*far);}
   else{vec2 b=abs(v)-vec2(.55,.75);float d=max(b.x,b.y);c=mix(c,W*(.55+.4*h.y),(1.-cut(0.,d,.05))*out_*far);c=mix(c,K,(1.-cut(-.12,d,.04))*step(.45,fract(v.y*3.2))*step(abs(v.x),.4)*out_*far*.9);}}
 }else if(e==5){ // lightning
  float tk=floor(uT*2.6),fl=1.-.6*fract(uT*2.6);
  for(int i=0;i<7;i++){float k=float(i),b=k*TAU/7.+h1(vec2(k,tk))*1.1,d=a-b;d=mod(d+PI_,TAU)-PI_;float z=(vn(vec2(r*5.+k*9.,tk))-.5)*.75+(vn(vec2(r*17.+k*3.,tk))-.5)*.22,l=(d-z)*r,len=1.5+1.4*h1(vec2(k,tk+3.));
   float br=(d-z-.38*max(0.,r-1.35-.4*h1(vec2(k,5.))))*r;c+=R*exp(-abs(l)*9.)*fl*.9*out_*step(r,len);c=mix(c,W,max(ln(l,.022*(1.2-r/len*.9),w),ln(br,.010,w)*step(1.35,r))*step(r,len)*fl*out_);}
 }else if(e==6){ // one stem, many branches
  float g=clamp((r-1.02)/1.9,0.,1.)*3.6,lv=floor(g),u=fract(g),N=9.*exp2(lv),dl=TAU/N,aa=mod(a+.12*sin(r*4.+drift(.4))+TAU,TAU),j0=floor(aa/dl),m=0.;
  for(int i=-1;i<=1;i++){float j=j0+float(i),ch=(j+.5)*dl,pa=(floor(j*.5)+.5)*2.*dl,ctr=lv<.5?ch:mix(pa,ch,smoothstep(0.,1.,u));m=max(m,ln((aa-ctr)*r,.030*exp2(-lv*.75),w));}
  float live=.35+.65*step(.45,h1(vec2(floor(aa/(TAU/9.)),floor(uT*.5))));c=mix(c,mix(R,W,step(.6,live)),m*out_*far*live);
 }else if(e==7){ // script turning round it
  float k=floor((r-1.14)/.19),f=fract((r-1.14)/.19);if(k>=0.&&k<8.){float N=floor(26.+k*7.),dir=mod(k,2.)*2.-1.,u=(a/TAU+dir*drift(.012)*(1.+.2*k))*N,ci=mod(floor(u),N);vec2 q=vec2(fract(u),f);
   float g=step(.42,h1(floor(q*vec2(4.,5.))+vec2(ci*3.1,k*7.7)))*step(.12,q.x)*step(q.x,.88)*step(.14,q.y)*step(q.y,.86);float on=step(.22,h1(vec2(ci,k+4.)));c=mix(c,mix(W,R,step(.82,h1(vec2(ci,k)))),g*on*(1.-k/8.)*out_);}
 }else if(e==9){ // time, spreading in rings
  for(int i=0;i<2;i++){float q=r*2.6-drift(.5+.2*float(i))+float(i)*.5,k=floor(q),m=ln(fract(q)-.5,.05+.10*h1(vec2(k,2.)),w*3.+.01)*cut(.40,vn(vec2(a*2.+k*7.,k)),.03);c=mix(c,i==0?W:R,m*out_*far*far);}
  float tick=step(.86,cos(a*60.))*step(1.13,r)*step(r,1.13+.09*(1.+step(.99,cos(a*12.))));c=mix(c,W,tick*out_);
 }else{ // the same frame, again and again
  vec2 q=rot(L*.55+drift(.10))*s;float m=log(max(abs(q.x),abs(q.y)))*3.4-drift(.35),k=floor(m),f=fract(m);c=mix(c,mod(k,2.)<.5?K:R*.62,out_*far*.9);c=mix(c,W,ln(f-.5,.42,.02)*(1.-ln(f-.5,.34,.02))*out_*far);}
 return c;}

`;
const EYE = `/* ---- the first eye, and the last ---- */
vec3 eye(vec2 p,float w){
 p/=uZoom;w/=uZoom;vec2 q=rot(-.07*(1.-smoothstep(1.,4.,uZoom)))*p;
 float x=q.x,e=max(0.,1.-x*x*1.02),up=mix(-.17,.50,uOpen)*pow(e,.72)+x*.03,lo=mix(-.19,-.33,uOpen)*pow(e,.9);
 float j=(vn(q*11.)-.5)*.022,wx=abs(x)<1.?1.:0.;vec3 c=K;
 float inside=cut(0.,min(up-q.y,q.y-lo)+j*.4,w+.002)*wx;
 vec2 ip=(q-vec2(0,.055)*(1.-smoothstep(1.,4.,uZoom))-uLook*.07*(1.-smoothstep(1.,3.,uZoom)))/.42;
 float ir=length(ip),sh=smoothstep(.0,.24,up-q.y);vec3 ball=W*.9;
 float ve=ln(vn(q*vec2(7,15)+3.)-.5,.022,.012+w*8.)*smoothstep(.45,.95,abs(x));ball=mix(ball,mix(K,R,uRed),ve*.9);
 ball*=mix(cut(.52,fract((q.x*.6+q.y)*34.+vn(q*9.)),.12+w*30.)*.55+.12,1.,smoothstep(.05,.32,sh*.5+.1*vn(q*6.)));
 ball=mix(iris(ip,uSpin,w/.42,uRed,-1),ball,cut(1.,ir,w/.42+.005));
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

`;
const MIRROR = `/* ---- a round mirror with a rope rim. s: 0 to 1 inside. dv: the way we look into it ---- */
vec4 mirror(vec2 s,vec2 dv,vec2 id,float w,int pat){
 float q=length(s),a=atan(s.y,s.x);q+=(vn(s*6.+id*5.)-.5)*.020;
 if(q>1.12+w)return vec4(0);
 vec3 c=K;
 if(q<.90){
  float wt=pat>=0?0.:clamp(uWatch*1.9-h1(id+.7)*.9,0.,1.);
  if(pat<0&&wt<1.){vec2 v=s*1.1+dv*.9+id*3.1;
   float col=vn(vec2(v.x*6.5,v.y*.7)),big=fbm(v*vec2(2.1,1.1)),hat=fract((v.x*1.4+v.y*.5)*22.);
   c=R*mix(.45,1.05,smoothstep(.3,.62,big));
   c=mix(c,K,cut(.60,col+.22*(vn(v*vec2(40,3))-.5),.03+w)*.95);
   c=mix(c,K,step(hat,.42)*smoothstep(.62,.38,big)*.75*(1.-smoothstep(.02,.09,w)));
   c=mix(c,K,cut(.60,fbm(v*vec2(3.,2.)+8.)+.1*(vn(v*30.)-.5),.02+w));
   c=mix(c,W,ln(s.x+s.y*.18-.16*(h1(id)-.5)*3.-dv.x*.6,.02+.02*h1(id+2.),w+.004)*.55*step(.42,vn(s*vec2(5,3)+id)));}
  if(pat>=0||wt>.001){
   bool pj=pat>=0;vec2 lk=pj?uLook*.035:(uLook*.5-dv*.35)*.35;float R0=pj?.86:.47,sy=s.y+.03*sin(s.x*9.),lid=wt*.72*pow(max(0.,1.-s.x*s.x*1.25),.65),ir=length(s-lk);
   vec3 ic=iris((s-lk)/R0,pj?uSpin*.7:uSpin+h1(id)*6.,pj?w/R0:w*2.2+.006,1.,pj?pat:int(h1(id+9.)*13.99));
   if(pj){vec2 gl=s-vec2(-.30,.40);c=mix(ic,W,(1.-cut(.085,length(gl*vec2(1,1.5)),w+.01))*.95);}
   else{vec3 e=W*.88*mix(.35,1.,smoothstep(0.,.22,lid-s.y));e=mix(ic,e,cut(.47,ir,w+.008));
    c=mix(mix(c,K,smoothstep(0.,.25,wt)),e,cut(0.,lid-abs(sy),w+.012));c=mix(c,W,ln(abs(sy)-lid-.015,.018,w+.006)*step(q,.88)*smoothstep(0.,.1,wt));}}
 }
 float rope=cut(.23,abs(fract(a*58./TAU+(q-1.)*5.)-.5),.05+w*5.);
 float rim=max(max(ln(q-.915,.014,w),ln(q-1.075,.020,w)),rope*step(.93,q)*step(q,1.05));
 rim=mix(rim,.62*step(.9,q)*step(q,1.09),smoothstep(.0,.07,w));rim*=.55+.45*step(.2,vn(vec2(a*7.,q*9.)+id));
 return vec4(mix(c,W,rim),1.-cut(1.10,q,w+.01));}

`;
const HALL = `/* ---- the hall ---- */
const float HW=3.1,FL=-1.62;const vec2 G=vec2(2.5,2.86);
vec3 wall(vec3 p,vec3 d,float side,float dist,float px){
 // the spiral drags the whole wall in with it
 if(side<0.){vec2 q=vec2(p.z-12.*G.x,p.y);float r=length(q)/1.32,k=smoothstep(3.4,1.05,r)*smoothstep(.98,1.25,r);if(k>0.){q=rot(-2.3*k*k)*q*(1.+.25*k);p.z=q.x+12.*G.x;p.y=q.y;}}
 float col=floor(p.z/G.x+.5),w=dist*px/(max(abs(d.x),.06)*1.32);vec3 c=K;
 vec2 best=vec2(9.),id=vec2(0);float bd=99.;
 for(int i=-1;i<=1;i++){float cc=col+float(i),y0=mod(cc,2.)*G.y*.5,rr=floor((p.y-y0)/G.y+.5);vec2 s=vec2((p.z-cc*G.x)*-side,p.y-rr*G.y-y0)/1.32;float d2=dot(s,s);if(d2<bd){bd=d2;best=s;id=vec2(cc,rr);}}
 int pic=-1;if(id.y==0.){if(side>0.){if(id.x==8.)pic=2;if(id.x==16.)pic=3;}else{if(id.x==12.)pic=4;if(id.x==20.)pic=5;}}
 if(bd<1.35){vec4 m=mirror(best,vec2(-side*d.z,d.y)/max(abs(d.x),.35),vec2(id.x,id.y+side*20.),w,pic);c=mix(c,m.rgb,m.a);}
 float cc=clamp(floor((p.z/G.x-(side>0.?8.:12.))/8.+.5),0.,1.)*8.+(side>0.?8.:12.);vec2 s=vec2((p.z-cc*G.x)*-side,p.y)/1.32;
 if(dot(s,s)<9.6)c=power(int(cc)/4-1,s,c,w);
 return c;}
vec3 hall(vec3 o_,vec3 d,float px){
 float fade=1.,add=0.;vec3 st=vec3(0);
 if(d.y<0.){float tf=(FL-o_.y)/d.y,tw=((d.x>0.?HW:-HW)-o_.x)/d.x;
  if(tf<abs(tw)){vec3 h=o_+d*tf;float n=vn(h.xz*vec2(1.2,5.))-.5;
   st=W*cut(.63,fbm(h.xz*vec2(5.5,1.1)),.03)*.5*exp(-tf*.13);d.y=-d.y;d.x+=n*.05;d=normalize(d);o_=h;fade=.36;add=tf;}}
 float s=d.x>0.?1.:-1.,t=(s*HW-o_.x)/d.x;vec3 p=o_+d*t;float D=t+add;
 vec3 c=t<90.?wall(p,d,s,D,px):K;c*=exp(-max(0.,D-5.)*.058);
 float tz=(uCam.z+46.-o_.z)/d.z;if(d.z>0.&&tz<t){vec2 q=(o_+d*tz).xy-vec2(0,.6);float r=length(q)/2.7;if(r<1.05)c=mix(iris(q/2.7,uSpin*.6,tz*px/2.7+.02,1.,0)*1.1,c,cut(1.,r,.03));}
 return c*fade+st;}

`;
const WORLD = `/* ---- the red world ---- */
vec3 sky(vec3 d,float px){
 vec2 u=vec2(atan(d.x,d.z),d.y);vec3 c=R*mix(1.12,.42,smoothstep(.0,.75,d.y));
 float cl=smoke(u*vec2(1.5,4.2)+vec2(uT*.012,0),uT*.12);c=mix(c,R*.42,cut(.50,cl,.03));c=mix(c,K,cut(.565+.10*smoothstep(.0,.5,d.y),cl,.022));
 vec2 m=(vec2(u.x,atan(d.y,length(d.xz)))-vec2(.30,.31))/.235;float r=length(m)+(vn(m*6.)-.5)*.02,a=atan(m.y,m.x);
 c=mix(c,K,cut(.60,vn(vec2(a*21.,r*.7-uT*.05)),.05)*smoothstep(2.3,1.05,r)*.75);
 c=mix(c,W,ln(r-1.05,.022,px*6.)*step(.22,vn(vec2(a*6.,1.))));c=mix(c,K,1.-cut(1.02,r,px*5.));
 if(r<1.){vec3 e=iris(m*1.02,-uT*.09,px*5.,1.,0);float arm=1.-smoothstep(.05,.3,e.r);c=mix(K,R*.95,arm*step(PUP+.09,r)*step(r,.90));c=mix(c,R,ln(r-PUP-.03,.014,px*5.));}
 return c;}
vec3 stand(vec3 o_,vec3 d,float px,vec3 c,float flip){ // mirrors half sunk in the sea; the nearest one wins
 float bt=1e9,br=1.;vec2 bs=vec2(9.),bi=vec2(0);
 for(int i=0;i<7;i++){float f=float(i),sg=h1(vec2(f,3.))-.5;vec3 q=vec3(sg*(7.+f*3.4)+sign(sg)*2.2,.35+.5*h1(vec2(f,9.)),9.+f*5.2);if(i==0)q=vec3(0,.75,12.);
  float R0=i==0?1.75:1.5+h1(vec2(f,1.)),t=(q.z-o_.z)/d.z;vec3 h=o_+d*t;vec2 s=(h.xy-q.xy)/R0;if(flip<0.)s.x+=.03*sin(s.y*24.+uT);
  if(t>0.&&t<bt&&h.y>=0.&&dot(s,s)<1.22){bt=t;br=R0;bs=s;bi=vec2(f,40.);}}
 if(bt<1e8){vec4 m=mirror(bs,d.xy*.8,bi,bt*px/br,-1);m.rgb*=exp(-max(0.,bt-14.)*.02);c=mix(c,m.rgb,m.a);}
 return c;}
vec3 world(vec3 o_,vec3 d,float px){
 bool sea=d.y<=0.;vec3 h=o_,e=d;float t=0.,k=1.;
 if(sea){t=-o_.y/d.y;h=o_+d*t;float n=vn(h.xz*vec2(.7,3.4)+vec2(0,uT*.25))-.5+.5*(vn(h.xz*vec2(2.1,9.)-uT*.2)-.5);e=normalize(vec3(d.x+n*.035,-d.y+abs(n)*.05,d.z));k=1.6;}
 vec3 c=stand(sea?vec3(h.x,.001,h.z):o_,e,px*k,sky(e,px*k),sea?-1.:1.);
 if(!sea)return c;
 float g=dot(c,vec3(.6,.3,.3));c=mix(K,c*.8,cut(.40-.35*exp(-t*.02),vn(h.xz*vec2(.9,5.)+vec2(3.,uT*.3))+g*.18,.05)*smoothstep(-.7,-.02,d.y)*.95);
 return mix(c,W,ln(d.y+.0015,.0012,px)*.7);}

`;
const QUIET = `/* ---- after ---- */
vec3 quiet(vec2 p){
 float s=smoke(p*.75+vec2(.4,0),uT*.42),e=smoke(p*.75+vec2(.43,.03),uT*.42);
 vec3 c=mix(K,W,pow(smoothstep(.42,.86,s),1.6)*.42);c+=W*max(0.,s-e)*1.1;
 for(int i=0;i<3;i++){float f=float(i);vec2 q=p*(5.+f*4.)+vec2(sin(uT*.2+f)*.4,uT*(.35+.1*f)),g=floor(q),v=fract(q)-.5-(h2(g)-.5)*.7;
  c=mix(c,W*.55,(1.-smoothstep(.012,.05,length(rot(h1(g)*6.)*v*vec2(1,2.6))))*step(.86,h1(g+3.)));}
 if(uPerch.z>0.){vec2 q=(uNear.xy+(p-uNear.xy)/uNear.z-uPerch.xy)/.62+vec2(0,1.075);float r=length(q)+(vn(q*7.)-.5)*.02,a=atan(q.x,q.y),w=.006/uNear.z+.003;
  float in_=cut(0.,1.02-abs(a)+.22*(vn(vec2(r*26.,sign(a)*3.))-.5),.01)*step(.88,r)*step(r,1.10);
  float rope=max(max(ln(r-.90,.012,w),ln(r-1.075,.017,w)),cut(.23,abs(fract(a*9.2+(r-1.)*5.)-.5),.06)*step(.93,r)*step(r,1.05));c=mix(c,mix(K,W,rope),in_*uPerch.z);}
 return c;}

`;
const FORM = `/* ---- the picture of a page: one eye, and what it can do ---- */
vec3 form(vec2 p,float px,vec2 fm){
 vec2 s=(p-uOff)/uRad;float w=px/uRad;int e=int(fm.y+.5);
 if(e==2){float r=length(s),k=smoothstep(3.4,1.05,r)*smoothstep(.98,1.25,r);p=uOff+rot(-2.3*k*k)*(p-uOff);}
 vec3 c=quiet(p)*.55;c=power(e,s,c,w);vec4 m=mirror(s,vec2(0),vec2(3,7),w,int(fm.x+.5));return mix(c,m.rgb,m.a);}
`;

// lines are redrawn a few times a second, like an animation; the picture has a heartbeat while it watches you
const draw = call => `
void main(){
 float px=2./uRes.y,redraw=floor(uT*7.);vec2 p=(gl_FragCoord.xy*2.-uRes)/uRes.y;
 p+=(vec2(vn(p*13.+redraw*3.7),vn(p*13.+50.+redraw*5.3))-.5)*.0036;p*=1.-pow(max(0.,sin(uT*2.1)),12.)*.012*uAlarm;
 ${call}}`;
const RAY = 'vec3 d=normalize(vec3(rot(uAng.z)*(p-uOff),uAng.w));d.yz=rot(uAng.y)*d.yz;d.xz=rot(uAng.x)*d.xz;';
/** In the order the engine numbers them. */
export const SCENES = [
  COMMON + IRIS + EYE + draw('o=vec4(eye(p-uOff,px),1);'),
  COMMON + IRIS + MIRROR + WORLD + draw(RAY + 'o=vec4(world(uCam,d,px/uAng.w),1);'),
  COMMON + IRIS + POWER + MIRROR + HALL + draw(RAY + 'o=vec4(hall(uCam,d,px/uAng.w),1);'),
  COMMON + QUIET + draw('o=vec4(quiet(p),1);'),
  COMMON + IRIS + POWER + MIRROR + QUIET + FORM + draw('o=vec4(form(p,px,uForm),1);'),
];
/** Puts the scenes together: smoke, shattering, the crow, darkness behind the words. */
export const FINISH = COMMON + IRIS + `
vec3 shot(sampler2D t,vec2 p){return texture(t,(p*uRes.y/uRes+1.)*.5).rgb;}
void main(){
 float px=2./uRes.y;vec2 p=(gl_FragCoord.xy*2.-uRes)/uRes.y,p0=p;int A=int(uA+.5),B=int(uB+.5);vec3 c;
 float redraw=floor(uT*7.);
 if(uBreak>0.&&uBreak<1.){
  // glass: every piece keeps its own slightly wrong view, then goes
  vec2 q=p-uOff*.4;float rr=length(q);vec2 v=vec2(atan(q.y,q.x)*16./TAU,log(rr+.12)*3.2),g=floor(v),best=vec2(0);float m1=9.,m2=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 cc=g+vec2(x,y),id=vec2(mod(cc.x+3200.,16.),cc.y);float dd=length(cc+.15+.7*h2(id)-v);if(dd<m1){m2=m1;m1=dd;best=id;}else if(dd<m2)m2=dd;}
  float bd=(m2-m1)*.5,rn=h1(best+5.),grow=smoothstep(0.,.42,uBreak*1.5-rr*.33),go=smoothstep(.0,1.,(uBreak-.34-rn*.3-rr*.04)*3.2);
  vec2 sh=(h2(best+1.)-.5)*(.05*grow+.5*go);vec2 pp=rot((rn-.5)*(.05*grow+1.3*go))*(p+sh+vec2(0,go*go*.9))*(1.+go*.5);
  float gone=cut(bd,go*.55,.012);c=gone<1.?shot(uTA,pp)*(1.-.55*go):K;
  c=mix(c,W,(1.-smoothstep(.004,.022+.02*grow,bd))*grow*(1.-go));
  if(gone>0.)c=mix(c,shot(uTB,p0),gone);
 }else if(uMix<=0.)c=shot(uTA,p);
 else if(uMix>=1.)c=shot(uTB,p);
 else{ // smoke eats one picture and leaves the other
  float s=smoke(p*.85+3.,uT*.5+uMix*1.5),k=uMix*1.25-.12,e=(s-.22)/.56-k+.12*(length(p)-.8);
  vec3 sm=mix(K,R*.5,smoothstep(.10,.0,abs(e))*.8);
  if(e>.0)c=mix(sm,shot(uTA,p),smoothstep(.03,.22,e));else c=mix(sm,shot(uTB,p),smoothstep(.03,.24,-e));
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
  float big=smoothstep(1.6,6.,uBirdPx*.006),bar=vn(vec2(m.b*74.,al*15.));bar=mix(bar,vn(vec2(m.b*230.+al*9.,al*21.))*.62+vn(vec2(m.b*95.,al*34.))*.38,big);float hack=cut(mix(.70,.63,big),bar,.05)*cut(.42,vn(vec2(m.b*9.,al*5.)+3.),.12)*smoothstep(0.,.12,al);
  float ink=mix(mix(barb*.34+rach*.42,hack*.50,plume),cut(.62,vn(vec2(m.b*30.,al*3.)),.06)*.35,bk)*far;
  vec3 bird=mix(K,mix(W,R,.0),ink*step(.02,al+plume));bird=mix(bird,W*.72,cut(.03,df,.012)*lo*(.45+.55*far));c=mix(c,bird,m.a*uCrow*mix(1.,on,.0));
  if(uEye.z>0.){vec2 d=(p0-uEye.xy)/uEye.z,q=vec2(dot(d,uBeak),dot(d,vec2(-uBeak.y,uBeak.x))*(uBeak.x<0.?-1.:1.));float r=length(q),ew=px/uEye.z+.012,vis=uEye.w*uCrow;
   c+=R*vis*(.50*exp(-max(0.,r-1.)*.95)*m.a+.13*exp(-max(0.,r-1.)*.30))*uRed;
   // set into the skull: a dark socket, a heavy brow sloping to the beak, a thin lower lid
   float brow=.66-.34*q.x-.10*q.x*q.x,low=-.80+.10*q.x+.22*q.x*q.x,open_=cut(0.,min(brow-q.y,q.y-low),ew)*step(abs(q.x),1.5);
   if(r<2.4){vec2 so=q*vec2(.70,.86)-vec2(.05,.0);c=mix(c,K,(1.-cut(1.08,length(so),.10))*m.a*vis);
    vec3 e=iris(q/1.02,uSpin*1.4,px/uEye.z,uRed,1);e*=mix(.25,1.,smoothstep(.0,.5,brow-q.y));e=mix(e,W,1.-cut(.13,length(q-vec2(.34,.20)),ew));
    c=mix(c,e,(1.-cut(1.,r,ew))*open_*m.a*vis);
    float bl=ln(q.y-brow-.05,.075*smoothstep(-1.75,.2,q.x)*smoothstep(1.55,.9,q.x)+.004,ew)*step(-1.7,q.x)*step(q.x,1.5);c=mix(c,W*.9,bl*m.a*vis);
    c=mix(c,W*.6,ln(q.y-low+.05,.026,ew)*smoothstep(1.35,.6,abs(q.x))*m.a*vis);}}}
 // smoke in front of the lens, always moving
 float fs=smoke(p0*.62+vec2(uT*.03,-.3),uT*.45);c=mix(c,K,smoothstep(.55,.80,fs)*.8*(1.-uFlood*.6)*step(.5,float(A)+uMix));
 // black smoke gathers behind a sentence
 if(uHush>0.){vec2 q=p0/vec2(uWide>.5?1.45:.95,uWide>.5?.50:.62);float s=smoke(p0*.9+vec2(2.,uT*.02),uT*.6);c=mix(c,K,smoothstep(1.18,.62,length(q)+(s-.5)*1.5)*.93*uHush);}
 c=mix(c,K,smoothstep(.70,.98,p0.y+(fbm(p0*vec2(2.,5.)+4.)-.5)*.25)*.82*step(.5,float(A)+uMix));
 // a brushed dark place for the words
 float ed=(fbm(p0*vec2(2.2,5.))-.5)*.5,sd=uWide>.5?uSide*p0.x/(uRes.x/uRes.y)+.10+ed*.5:p0.y+.02+ed*.6;
 c=mix(c,K,(1.-smoothstep(-.12,.16,sd))*uScrim);
 c*=1.-.5*smoothstep(.75,2.1,length(p0*vec2(.72,1.)));c+=(h1(gl_FragCoord.xy+fract(uT)*91.)-.5)*.040;
 o=vec4(max(c,0.)*uFade,1);}
`;
