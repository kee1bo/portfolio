// All the matter on the site is one set of grains. A grain has no stored
// position: its index is turned into a place on whichever form is being held,
// so moving between two projects is the same million grains changing their mind.

const LIB = `
uint h1(uint x){x^=x>>16;x*=0x7feb352du;x^=x>>15;x*=0x846ca68bu;x^=x>>16;return x;}
float u01(uint x){return float(x>>8)*5.9604645e-8;}
float h2(ivec2 p){return u01(h1(uint(p.x)*0x9E3779B1u^h1(uint(p.y)+77u)));}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);ivec2 q=ivec2(i);
 return mix(mix(h2(q),h2(q+ivec2(1,0)),f.x),mix(h2(q+ivec2(0,1)),h2(q+ivec2(1,1)),f.x),f.y);}
vec3 vn3(vec3 p){return vec3(vn(p.xy+p.z*.7),vn(p.yz+31.7+p.x*.6),vn(p.zx-17.3+p.y*.8))-.5;}
`;

const INK = `
// writing nobody can read yet
float inkAt(vec2 p){
 float row=floor(p.y/2.1),fy=p.y/2.1-row;int R=int(row)+400;
 float len=28.*(.55+.45*u01(h1(uint(R)*7u+3u)))-14.;if(u01(h1(uint(R)*13u+5u))<.14)len=-9.;
 float col=floor(p.x/1.16),fx=p.x/1.16-col;int C=int(col)+100;
 if(p.x>len||p.x<-13.8||h2(ivec2(C,R))<.17)return 0.;
 int sx=int(fx*4.),sy=int(fy*6.6);if(sx>2||sy>4)return 0.;
 uint gl=h1(uint(C)*31u+uint(R)*1777u)%23u;
 return step(.42,u01(h1(gl*64u+uint(sx+sy*4)+9u)));}
`;

export const GRAIN_V = `
precision highp float;precision highp int;precision highp sampler2DShadow;
${LIB}${INK}
uniform mat4 uVP,uSM;uniform vec3 uCam,uL,uC;uniform vec2 uOff;
uniform int uA,uB,uPass;uniform float uYA,uYB,uM,uF,uK,uFill,uFog,uAmp,uFlow,uGrow,uT,uSc,uMax,uRad,uUp,uAsp,uBias;
uniform vec4 uHot,uHead;uniform vec3 uHotC;uniform sampler2DShadow uS;
out vec3 vC;out float vZ;flat out float vP;
struct G{vec3 p,n;float s,a,o,e,l;}; // place, normal, size, tone, order of leaving, light of its own, looseness
const float TAU=6.2831853;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}

// a sound, frozen, and pulled out into land
float sea(vec2 c){
 float q=c.x+1.8*sin(c.y*.04)+(vn(c*vec2(.05,.028))-.5)*6.,ax=abs(q),r=length(c);
 float loud=smoothstep(2.,20.,ax)*(.62+.38*sin(q*.11+1.2))*(.6+.8*vn(vec2(q*.05+9.,c.y*.016)))*smoothstep(15.,40.,r+ax*.4);
 float w=sin(q*.42+uFlow)+.42*sin(q*.97+.6-uFlow*.7)+.2*sin(q*2.3+1.7+uFlow*1.6);
 w=w>0.?pow(w,1.35)*1.25:w*.6;
 return uAmp*(loud*w*9.+(.05+.1*loud)*sin(q*7.5+1.5*vn(c*.2)))-12.*exp(-max(r-19.,0.)*.42)*step(.25,uAmp);}
float strat(vec2 c){
 float s=c.y+10.*sin(c.x*.047+.9*sin(c.y*.035)+.6)+5.*sin(c.x*.021-c.y*.055+2.)+3.5*(vn(c*.07)-.5);
 float k=s/3.4+.35*sin(s*.31),i=floor(k),f=k-i,a=u01(h1(uint(int(i)+500))),b=u01(h1(uint(int(i)+501)));
 float z=mix(a,b,smoothstep(.82,1.,f))*6.5;
 float k2=s/.62,i2=floor(k2),f2=k2-i2,a2=u01(h1(uint(int(i2)+9000))),b2=u01(h1(uint(int(i2)+9001)));
 z+=mix(a2,b2,smoothstep(.6,1.,f2))*.75;
 return z+.5*vn(c*.6);}
float rip(vec2 c){float r=length(c);return .42*sin(r*.95)*exp(-r*.05)*smoothstep(0.,3.,r)+.05*vn(c*.35);}
// a market with three moods, left to right: calm, climbing, storm
float mood(vec2 c){
 float a=smoothstep(-20.,-8.,c.x),b=smoothstep(8.,20.,c.x);
 float calm=.35*sin(c.x*1.3+c.y*.2)+.12*sin(c.x*5.),up=(c.x+14.)*.42+1.6*sin(c.x*.5+c.y*.12);
 float n=1.-abs(2.*vn(c*vec2(.3,.13)+5.)-1.),n2=1.-abs(2.*vn(c*vec2(.8,.3)+15.)-1.),st=8.+13.*(n*n-.42)+3.5*(n2*n2-.4);
 return mix(mix(calm,up,a),st,b)+.12*sin(c.x*9.+c.y*.6);}
void box(vec3 h,float r,float u,float v,out vec3 p,out vec3 n){
 vec3 A=vec3(h.y*h.z,h.x*h.z,h.x*h.y);r*=A.x+A.y+A.z;vec2 q=vec2(u,v)*2.-1.;float s;
 if(r<A.x){s=r<A.x*.5?-1.:1.;p=vec3(s*h.x,q.x*h.y,q.y*h.z);n=vec3(s,0,0);}
 else if(r<A.x+A.y){r-=A.x;s=r<A.y*.12?-1.:1.;p=vec3(q.x*h.x,s*h.y,q.y*h.z);n=vec3(0,s,0);}
 else{r-=A.x+A.y;s=r<A.z*.25?-1.:1.;p=vec3(q.x*h.x,q.y*h.y,s*h.z);n=vec3(0,0,s);}}
float stone(vec3 d,float s){return 1.+.30*(vn3(d*1.3+s).x+vn3(d*1.3+s).y)+.10*vn3(d*4.+s).z+.03*vn3(d*13.+s).x;}

G form(int k,float u,float v,uint id){
 G g;uint a=h1(id*3u+1u),b=h1(a+7u),c=h1(b+13u);float r1=u01(a),r2=u01(b),r3=u01(c);
 g.n=vec3(0,1,0);g.s=.08;g.a=1.;g.o=r1;g.e=0.;g.l=0.;g.p=vec3(0);
 if(k<=1){ // the frozen sound
  float d=5.*exp(v*3.7);vec2 q=vec2((2.*u-1.)*d*uAsp,64.-d);
  float h=sea(q),e=.1+d*.0012;g.p=vec3(q.x,h,q.y);
  g.n=normalize(vec3(h-sea(q+vec2(e,0)),e,h-sea(q+vec2(0,e))));
  g.s=d*.0050*min(1./max(g.n.y,.1),2.);g.a=.55+.45*r1;if(uAmp>.25&&length(q)<19.)g.s=0.;
  g.o=smoothstep(15.,110.,length(q))*.75+.25*r1;
 }else if(k==2){ // a slab of writing that condenses out of noise
  float W=32.,H=66.,T=5.;vec3 p;float y=(v-.5)*H;
  if(r1<.8){vec2 q=vec2((u-.5)*W,y);float i=inkAt(q),e=.13;p=vec3(q,T*.5+.4*i);
   g.n=normalize(vec3((i-inkAt(q+vec2(e,0)))*1.6,(i-inkAt(q+vec2(0,e)))*1.6,1.));g.a=mix(.26,1.15,i);
  }else if(r1<.95){float s=r2<.8?1.:-1.;p=vec3(s*W*.5,y,(u-.5)*T);g.n=vec3(s,0,0);g.a=.55;}
  else{p=vec3((u-.5)*W,H*.5,(v-.5)*T);g.n=vec3(0,1,0);g.a=.6;}
  float ch=smoothstep(-1.,30.,p.y+(vn(p.xy*.16)-.5)*20.+(vn(p.xy*.6)-.5)*7.-uGrow*22.+10.);
  vec3 fl=vn3(p*.07+vec3(0,0,uT*.02))*2.+vn3(p*.23+4.)*.8;
  p+=(fl*vec3(26,20,30)+vec3(0,10.*r2,0)+(vec3(r1,r2,r3)-.5)*5.)*ch*ch+(vec3(r3,r1,r2)-.5)*smoothstep(0.,.25,ch)*1.1;
  g.l=smoothstep(.02,.6,ch);g.a=mix(g.a,.55,g.l);
  g.p=p+vec3(0,0,-9.);g.s=.085;g.o=.65*(1.-v)+.35*r1;
 }else if(k==3){ // steps, the last ones still arriving
  float i=floor(u*76.),fu=u01(h1(id+4001u)),st=TAU/19.,ag=i*st+.6,y=31.-i*.98,r=4.2,R=21.,th=.6;vec3 p,n;float an,rr;
  if(r1<.52){rr=sqrt(mix(r*r,R*R,fu));an=ag+st*v*1.04;p=vec3(cos(an)*rr,0,sin(an)*rr);n=vec3(0,1,0);
   float ln=fract((rr-r)*.75),tx=step(.35,ln)*step(.12,v)*step(v,.55+.35*u01(h1(uint(i)*91u+uint((rr-r)*.75))));g.a=.72+.28*(1.-tx*step(6.,rr)*step(rr,19.5));}
  else if(r1<.70){rr=mix(r,R,fu);p=vec3(cos(ag)*rr,-th*v,sin(ag)*rr);n=vec3(sin(ag),0,-cos(ag));}
  else if(r1<.86){an=ag+st*fu*1.04;p=vec3(cos(an)*R,-th*v,sin(an)*R);n=vec3(cos(an),0,sin(an));}
  else if(r1<.92){an=ag+st*fu;p=vec3(cos(an)*r,-th*v,sin(an)*r);n=-vec3(cos(an),0,sin(an));}
  else{rr=sqrt(mix(r*r,R*R,fu));an=ag+st*v;p=vec3(cos(an)*rr,-th,sin(an)*rr);n=vec3(0,-1,0);}
  float ch=smoothstep(26.+uGrow*22.,62.+uGrow*22.,i);uint hs=h1(uint(i)+400u);float q1=u01(hs),q2=u01(h1(hs));
  float am=ag+st*.5;vec3 m=vec3(cos(am)*12.5,0,sin(am)*12.5);p-=m;
  mat2 A=rot((q1-.5)*3.4*ch),B=rot((q2-.5)*2.6*ch);p.xy=A*p.xy;n.xy=A*n.xy;p.yz=B*p.yz;n.yz=B*n.yz;
  p+=m*(1.+ch*(.3+1.2*q2));p.y+=y-ch*(6.+16.*q1);p+=(vec3(r3,r2,r1)-.5)*7.*ch*ch*step(.55,r2);
  g.p=p;g.n=n;g.s=.135;g.o=.7*i/76.+.3*r2;g.l=.3*ch;
 }else if(k==4){ // cells, all of them leading down to one
  vec2 q=2.*vec2(u,v)-1.;q=sign(q)*pow(abs(q),vec2(1.3))*vec2(62.,57.)+vec2(4.,-19.);vec2 ce=floor(q/4.+.5),f=(q-ce*4.)/2.;
  float r=length(ce)*4.,hh=h2(ivec2(ce)+50);bool mid=ce.x==0.&&ce.y==0.;
  float y=-34.*exp(-pow(r/19.,1.15))+(mid?0.:hh*1.5)+1.2*sin(ce.x*.33)*sin(ce.y*.27)*smoothstep(10.,40.,r);
  float w=1.78;vec3 p,n;
  if(r2<.6){p=vec3(ce.x*4.+f.x*w,y,ce.y*4.+f.y*w);vec2 ed=smoothstep(.86,1.,abs(f))*sign(f);n=normalize(vec3(ed.x,1.,ed.y));g.a=.5+.35*hh;if(mid)g.e=1.;}
  else{float d=r3*r3*13.;bool sx=r1<.4;float sg=sx?(ce.x>1.?-1.:1.):1.;
   p=vec3(ce.x*4.+(sx?sg*w:f.x*w),y-d,ce.y*4.+(sx?f.y*w:sg*w));n=sx?vec3(sg,0,0):vec3(0,0,sg);g.a=.6;}
  g.p=p;g.n=n;g.s=.112+.0016*length(q);g.o=.75*smoothstep(0.,70.,r)+.25*r1;
 }else if(k==5){ // years, laid down and folded
  vec2 q=vec2((2.*u-1.)*80.,(2.*v-1.)*50.);float z=strat(q),e=.16;
  g.n=normalize(vec3((z-strat(q+vec2(e,0)))/e-.0156*q.x,(z-strat(q+vec2(0,e)))/e,1.));
  g.p=vec3(q,-32.+.0085*q.x*q.x+z);g.s=.115;g.a=.45+.55*r1;g.o=.7*(.5-q.y/100.)+.3*r1;
 }else if(k==6){ // the floor
  float d=6.*exp(v*3.4);vec2 q=vec2((2.*u-1.)*d*uAsp,50.-d);float h=rip(q),e=.1+.001*d;
  g.p=vec3(q.x,h,q.y);g.n=normalize(vec3(h-rip(q+vec2(e,0)),e,h-rip(q+vec2(0,e))));g.s=d*.0042;g.a=.5+.5*r1;
 }else if(k==8){ // one past, many possible quarters
  float i=floor(u*520.),t=v;uint h=h1(uint(i)+31u);float s1=u01(h),s2=u01(h1(h)),s3=u01(h1(h+3u));
  float ga=(s1+s2+s3-1.5)*1.9,o=smoothstep(.26,1.,t),x=mix(-44.,40.,t);
  float y=ga*14.*pow(o,1.15)+(vn(vec2(t*13.,i*1.7))-.5)*7.*o+(vn(vec2(t*5.,3.))-.5)*7.*(1.-o)+sin(t*9.)*1.2;
  float z=(s2-.5)*46.*pow(o,1.3)+(vn(vec2(t*9.,i*2.3+70.))-.5)*7.*o;
  float w=.55*(1.-o)+.10;float an=r1*TAU;g.n=vec3(0,cos(an),sin(an));g.p=vec3(x,y,z)+g.n*w;g.s=.07;
  g.a=mix(1.,.35+.65*exp(-ga*ga*1.3),o);g.o=.7*t+.3*r2;
 }else if(k==9){ // three moods in one block of ground
  vec2 q=vec2((2.*u-1.)*42.,0.);float e=.14;
  if(r1<.68){q.y=(2.*v-1.)*17.;float h=mood(q);g.p=vec3(q.x,h,q.y);g.n=normalize(vec3(h-mood(q+vec2(e,0)),e,h-mood(q+vec2(0,e))));g.a=.6+.4*r2;}
  else if(r1<.95){q.y=17.;float h=mood(q),y=mix(h,-17.,v);g.p=vec3(q.x,y,17.);float ly=fract((h-y)*.38+.3*vn(vec2(q.x*.2,y*.3)));g.n=normalize(vec3(0,.5*(ly-.5),1.));g.a=.28+.3*step(.5,ly);}
  else{float s=r2<.5?-1.:1.;q=vec2(s*42.,(2.*u-1.)*17.);float h=mood(q);g.p=vec3(q.x,mix(h,-17.,v),q.y);g.n=vec3(s,0,0);g.a=.35;}
  g.s=.095;g.o=.7*u+.3*r2;
 }else if(k==10){ // a hundred thousand papers, a few of them pulled out
  float dz=1./(.0383-v*.0307),zz=(dz-26.)/3.4,X=floor(u*44.),Z=floor(zz),fu=u*44.-X,fv=zz-Z;float hh=h2(ivec2(X,Z)+9),h3=h2(ivec2(Z,X)+90);bool up=hh>.978&&Z>7.&&X>9.&&X<36.;
  vec3 p,n;fu=fu*2.-1.;float fw=r3*2.-1.,sd=X>16.?-1.:1.;if(r1<.7){p=vec3(fu*1.3,fw*2.3,.3);n=vec3(0,0,1);}else if(r1<.86){p=vec3(fu*1.3,2.3,fw*.3);n=vec3(0,1,0);}else{p=vec3(sd*1.3,fw*2.3,(fv*2.-1.)*.3);n=vec3(sd,0,0);}p.xz=rot((h3-.5)*.22)*p.xz;n.xz=rot((h3-.5)*.22)*n.xz;
  float x=(X-21.5)*3.15+(h3-.5)*.4,z=16.-Z*3.4;p+=vec3(x,(up?7.5+3.*h3:(hh-.5)*.5)-9.+1.6*sin(x*.05+z*.06),z);
  g.p=p;g.n=n;g.a=(up?1.5:.42+.2*h3)*(.35+.65*smoothstep(-2.3,1.8,p.y+9.-(up?7.5+3.*h3:0.)));g.s=.0037*dz;g.o=.6*Z/30.+.4*hh;
 }else if(k==11){ // a cairn
  float pick=u;int i=pick<.30?0:pick<.52?1:pick<.70?2:pick<.84?3:pick<.94?4:5;float lo_=i==0?0.:i==1?.30:i==2?.52:i==3?.70:i==4?.84:.94,hi_=i==0?.30:i==1?.52:i==2?.70:i==3?.84:i==4?.94:1.;
  float w=(pick-lo_)/(hi_-lo_),fi=float(i);
  vec3 R=i==0?vec3(17.5,6.6,13.):i==1?vec3(13.5,5.4,10.5):i==2?vec3(11.,4.2,8.6):i==3?vec3(7.4,4.4,6.6):i==4?vec3(5.4,2.9,4.6):vec3(2.9,2.5,2.6);
  float Y=i==0?-17.:i==1?-8.2:i==2?-1.1:i==3?5.6:i==4?11.2:15.2;
  float z=2.*v-1.,an=w*TAU,s=sqrt(1.-z*z);vec3 d=vec3(s*cos(an),z,s*sin(an));float sd=fi*7.3;
  vec3 t1=normalize(cross(d,vec3(.3,1.,.2))),t2=cross(d,t1);float e=.05,h=stone(d,sd),hx=stone(normalize(d+t1*e),sd),hy=stone(normalize(d+t2*e),sd);
  vec3 q=d*h*R,qx=normalize(d+t1*e)*hx*R,qy=normalize(d+t2*e)*hy*R;g.n=normalize(cross(qx-q,qy-q));if(dot(g.n,d)<0.)g.n=-g.n;
  g.p=q+vec3((u01(h1(uint(i)+61u))-.5)*4.5,Y,(u01(h1(uint(i)+81u))-.5)*3.);g.a=(.5+.35*u01(h1(uint(i)+3u)))*(.8+.3*r2);g.s=.085;g.o=.6*(1.-fi/6.)+.4*r1;
  if(r3<.16){float rr=8.+54.*sqrt(r1);an=v*TAU;g.p=vec3(cos(an)*rr,-22.6+.7*vn(vec2(cos(an),sin(an))*rr*.3),sin(an)*rr);g.n=normalize(vec3(r1-.5,3.,r2-.5));g.s=.14;g.a=.4;}
 }else if(k==12){ // calls, pressed into one long groove
  float r=sqrt(mix(30.,1000.,u)),an=v*TAU,gr=floor(r/.92),f=r/.92-gr;
  float sp=vn(vec2(an*9.+gr*17.,gr*3.1)),tk=smoothstep(.38,.62,sp),am=(.10+.72*tk*vn(vec2(an*34.,gr)))*smoothstep(4.,8.,r);
  float h=am*sin(f*PI_)*(.6+.4*sin(an*r*4.)),dr=am*cos(f*PI_)*3.;
  g.p=vec3(cos(an)*r,h*1.3,sin(an)*r);g.n=normalize(vec3(-cos(an)*dr,1.,-sin(an)*dr));g.a=.5+.5*tk;g.s=.085;
  if(r1<.05){g.p=vec3(cos(an)*31.6,-1.4*r2,sin(an)*31.6);g.n=vec3(cos(an),0,sin(an));g.a=.8;}g.o=.6*(r/32.)+.4*r3;
 }else if(k==13){ // a heap that turned out to be five piles
  float i=floor(u*5.),fu=u*5.-i;int I=int(i);float N=I==0?22.:I==1?38.:I==2?15.:I==3?30.:19.;
  vec3 H=I==0?vec3(6.6,.2,8.8):I==1?vec3(5.,.2,7.4):I==2?vec3(8.,.2,5.8):I==3?vec3(5.8,.2,5.8):vec3(4.2,.2,9.);
  float j=floor(r2*N),h=h2(ivec2(I*50+int(j),3)),hb=h2(ivec2(int(j),I+77));bool top=r3<.4;if(top)j=N-1.;vec3 p,n;
  if(top){p=vec3((fu*2.-1.)*H.x,H.y,(v*2.-1.)*H.z);n=vec3(0,1,0);float ln=fract(p.z*.8);
   float ink=I==0?step(.55,ln)*step(p.x,2.):I==1?step(.5,ln)*step(abs(p.x),2.6)*step(p.z,1.):I==2?step(.5,fract(p.x*.6))*step(.5,ln):I==3?step(length(p.xz),2.6):step(.6,ln)*step(-.6,p.x);g.a=1.-.6*ink;h=.5;hb=.5;}
  else{box(H,r1*.8,fu,v,p,n);g.a=.45+.5*hb;}
  float a1=(h-.5)*.24;p.xz=rot(a1)*p.xz;n.xz=rot(a1)*n.xz;p.xz+=(vec2(h,hb)-.5)*1.1;
  float an=(i-2.)*.52;p.y+=j*.62;p.xz=rot(-an*.6)*p.xz;n.xz=rot(-an*.6)*n.xz;p+=vec3(sin(an)*28.,-13.,-cos(an)*24.+16.);
  g.p=p;g.n=n;g.s=.075;g.o=.6*fract(i*.37)+.4*r1;
 }else if(k==14){ // a yard, some bays empty
  float R=floor(v*5.),X=floor(u*15.),fu=u*15.-X,fv=v*5.-R;float hh=h2(ivec2(X,R)+21);bool out_=hh<.3;vec3 p,n;
  if(out_||r3<.12){float q=r1;p=vec3(q<.6?(r2<.5?-1.:1.)*2.2:(r1-.8)*20.,0,(fv*2.-1.)*6.6);if(q>=.6)p=vec3((fu*2.-1.)*2.2,0.,(fv*2.-1.)*6.6);n=vec3(0,1,0);g.a=q<.6?.9:.13;p.x+=(q<.6?(r3*8.-.5)*.1:0.);}
  else{box(vec3(1.5,1.75,5.6),r1,fu,fv,p,n);float rib=step(.5,fract(p.z*1.1));if(abs(n.x)>.5)n=normalize(n+vec3(0,0,(rib-.5)*.8));p.y+=2.5;g.a=.5+.45*hh;}
  p+=vec3((X-7.)*4.6,-8.,(R-2.)*17.);g.p=p;g.n=n;g.s=.1;g.o=.6*hh+.4*r2;
 }else if(k==15){ // a page, and the part that was changed
  vec2 q=(vec2(u,v)-.5)*vec2(36,50);vec4 pt=vec4(-1.4,-6.4,9.6,3.3);vec2 d=q-pt.xy;bool in_=abs(d.x)<pt.z*.5&&abs(d.y)<pt.w*.5;
  float e=.13,i=inkAt(q),z=.25*i;g.n=normalize(vec3((i-inkAt(q+vec2(e,0)))*1.4,(i-inkAt(q+vec2(0,e)))*1.4,1.));g.a=mix(.62,.14,i);vec3 p=vec3(q,z);
  if(in_){d=rot(.075)*d;p=vec3(pt.xy+d+vec2(.5,.25),4.2+z+.18*d.x);g.a=mix(.85,.12,i);g.n=normalize(g.n+vec3(-.18,0,0));}
  else if(r1<.05){float s=r2<.5?-1.:1.;p=r3<.5?vec3(s*18.,q.y,-r1*16.):vec3(q.x,s*25.,-r1*16.);g.n=r3<.5?vec3(s,0,0):vec3(0,s,0);g.a=.7;}
  g.p=p;g.s=.062;g.o=.7*(.5-q.y/50.)+.3*r1;
 }else if(k==16){ // a small dark thing at the top of the screen that listens
  float R=5.2,L=12.;
  if(r1<.42){float s=(2.*u-1.)*(L+R),an=v*TAU,rr=abs(s)<L?R:sqrt(max(R*R-pow(abs(s)-L,2.),0.));vec3 d=vec3(abs(s)<L?0.:(s-sign(s)*L)/R,cos(an)*rr/R,sin(an)*rr/R);
   float w=smoothstep(.5,.9,d.z)*smoothstep(9.,6.,abs(s))*step(abs(d.y*R),(.35+2.3*abs(sin(s*1.7)*sin(s*.63+1.)))) *step(.45,fract(s*.9));
   g.p=vec3(s,cos(an)*rr+9.,sin(an)*rr);g.n=normalize(d);g.a=.16+1.6*w;g.e=0.;g.s=.07;}
  else{float d=7.*exp(v*2.9);vec2 q=vec2((2.*u-1.)*d*uAsp,52.-d);float rr=length(q*vec2(.62,1.)),h=1.5*sin(rr*.9)*exp(-rr*.045)*smoothstep(0.,5.,rr),e=.12;
   vec2 q2=q+vec2(e,0),q3=q+vec2(0,e);float ra=length(q2*vec2(.62,1.)),rb=length(q3*vec2(.62,1.));
   float ha=1.5*sin(ra*.9)*exp(-ra*.045)*smoothstep(0.,5.,ra),hb=1.5*sin(rb*.9)*exp(-rb*.045)*smoothstep(0.,5.,rb);
   g.p=vec3(q.x,h-14.,q.y);g.n=normalize(vec3(h-ha,e,h-hb));g.a=.6+.4*r2;g.s=d*.0048;}
 }
 return g;}
void main(){
 uint id=uint(gl_VertexID);float u=fract(u01(id*3242174889u)+(u01(h1(id+771u))-.5)*.0010),v=fract(u01(id*2447445414u)+(u01(h1(id+1371u))-.5)*.0010);
 G g;
 if(uM<=0.){g=form(uA,u,v,id);g.p.y+=uYA;}else if(uM>=1.){g=form(uB,u,v,id);g.p.y+=uYB;}
 else{G a=form(uA,u,v,id),b=form(uB,u,v,id);a.p.y+=uYA;b.p.y+=uYB;float r=u01(h1(id+99u)),r2=u01(h1(id+5u));
  float o=mix(a.o,b.o,.35),m=clamp((uM-o*.62)/.38,0.,1.),e=m*m*(3.-2.*m),mid=4.*m*(1.-m);
  vec3 p=vec3(mix(a.p.xz,b.p.xz,e),mix(a.p.y,b.p.y,mix(m*m,e,m))).xzy;
  p.xz=rot(mid*(.5+r*1.3))*p.xz;
  float rr=length(p.xz)+.001;p.xz*=mix(1.,(9.+.55*rr+10.*r*r2)/rr,mid*.8);
  p+=vn3(p*.045)*mid*22.+vn3(p*.2)*mid*5.;
  g.p=p;g.n=normalize(mix(a.n,b.n,e)+vn3(vec3(r,r2,r)*50.)*mid*2.);g.s=mix(a.s,b.s,e)*(1.-.45*mid);g.a=mix(a.a,b.a,e);g.e=mix(a.e,b.e,smoothstep(.8,1.,m));g.l=max(mix(a.l,b.l,e),min(1.,mid*1.6));}
 if(uPass==1){gl_Position=uSM*vec4(g.p,1);gl_Position.xyz=gl_Position.xyz*2.-1.;gl_PointSize=2.4;if(g.s<=0.)gl_Position=vec4(9);vC=vec3(0);vZ=0.;vP=1.;return;}
 vec3 D=uCam-g.p;float dist=length(D);vec3 V=D/dist;
 vec4 cp=uVP*vec4(g.p,1);cp.xy+=uOff*cp.w;gl_Position=cp;
 float px=g.s*uF/max(cp.w,.1)*uSc;px=mix(px,min(px,uMax*.17),max(smoothstep(.1,.5,g.l),clamp(min(uM,1.-uM)*14.,0.,1.)));gl_PointSize=clamp(px,1.,uMax);vP=gl_PointSize;vC=vec3(0);vZ=cp.w;
 float nv=dot(g.n,V);
 if(g.s<=0.||cp.w<.3||(nv<-.12&&g.l<.2)||abs(cp.x)>cp.w*1.05||abs(cp.y)>cp.w*1.05){gl_Position=vec4(9);gl_PointSize=1.;return;}
 uint q=h1(id*7u+3u);vec3 jit=vec3(u01(q),u01(h1(q)),u01(h1(q+1u)))-.5;
 vec3 n=normalize(g.n+jit*.2);
 float sh=1.;if(uK>0.){sh=0.;for(int i=0;i<4;i++){vec2 o=vec2(i&1,i>>1)*2.-1.;vec4 s=uSM*vec4(g.p+g.n*uBias+vec3(o.x,o.y,-o.x)*.09,1);
  sh+=(any(lessThan(s.xy,vec2(.002)))||any(greaterThan(s.xy,vec2(.998))))?1.:texture(uS,vec3(s.xy,s.z-.0012));}sh*=.25;}
 vec3 rel=g.p-uC;float ax=length(rel-uL*dot(rel,uL)),spot=smoothstep(uRad,uRad*.25,ax);
 float dl=mix(max(dot(n,uL),0.),.32,g.l*.75),c=uK*sh*spot*dl;
 vec3 hv=normalize(uL+V);c+=pow(max(dot(n,hv),0.),42.)*sh*spot*uK*.55*(1.-g.l);
 c+=step(.9965,u01(h1(q+5u)))*pow(max(dot(normalize(g.n+jit*1.4),hv),0.),20.)*4.*uK*sh*spot;
 c+=uFill*(.35+.65*max(g.n.y*.5+.5,0.))*(.35+.65*max(nv,0.));
 vec3 col=vec3(.86,.93,1.)*c;
 {vec3 l=uHead.xyz-g.p;float d=length(l);col+=vec3(.86,.93,1.)*uHead.w*max(mix(dot(n,l/d),.4,g.l*.7),0.)/(1.+d*d*.012);}
 {vec3 l=uHot.xyz-g.p;float d=length(l);col+=uHotC*uHot.w*max(dot(n,l/d),0.)/(1.+d*d*.035);}
 col*=g.a;col+=uHotC*g.e*uHot.w*.5;
 // while everything is moving, matter this close would be a blur of discs: let it thin out
 float mv=clamp(min(uM,1.-uM)*14.,0.,1.);if(mv>0.&&u01(h1(q+11u))>mix(1.,smoothstep(24.,78.,dist),mv)){gl_Position=vec4(9);gl_PointSize=1.;return;}
 if(g.l>.6&&(max(col.r,col.b)*g.a<.03||u01(h1(q+9u))<.5)){gl_Position=vec4(9);gl_PointSize=1.;return;}
 col*=exp(-dist*uFog)*smoothstep(1.,mix(5.,22.,g.l),dist);
 vC=col*mix(1.,min(px,1.),g.l);}
`.replaceAll('PI_', '3.14159265');

export const GRAIN_F = `
precision highp float;in vec3 vC;in float vZ;flat in float vP;out vec4 o;
void main(){if(vP>2.4){vec2 q=gl_PointCoord*2.-1.;if(dot(q,q)>1.)discard;}o=vec4(vC,vZ);}
`;

export const LINE_V = `
precision highp float;uniform mat4 uVP;uniform vec2 uOff,uRes;uniform vec3 uCam;
uniform float uLy,uBend,uVoice,uVt,uW,uI,uBot,uKind,uFlip,uN,uWarm;uniform vec4 uPulse;
out float vS;out vec3 vC;
float g(float s,float c,float w){return exp(-pow((s-c)/w,2.));}
float amp(float s){
 if(uKind<.5)return g(s,-15.,3.)*.8+g(s,-5.,4.2)+g(s,4.,2.3)*.7+g(s,14.,4.6)*1.05;
 return g(s,-19.,2.2)*.6+g(s,-11.,3.4)+g(s,1.,5.2)*.95+g(s,13.,3.)*.8+g(s,21.,2.8)*.7;}
vec3 L(float s){
 float R=16.*max(uBend,.02),k=1.5707963*uBend;vec3 p;
 if(s<0.||uBend<.002)p=vec3(s,0,0);else{float a=min(s,R)/R*k,q=k<.001?1e6:R/k;p=vec3(q*sin(a),-q*(1.-cos(a)),0);if(s>R)p+=(s-R)*vec3(cos(k),-sin(k),0);}
 if(uBend>=.002)p.x-=R/k*uBend*sin(k);
 p.y+=uLy+uVoice*amp(s)*(sin(s*3.1-uVt*5.)*.6+sin(s*5.3+uVt*3.4)*.34+sin(s*9.1-uVt*8.)*.2)*3.4;
 p.y=max(p.y,uBot);if(uFlip>.5)p.y=2.*uBot-p.y;return p;}
float S(float i){float t=i/uN;return t<.8?mix(-75.,75.,t/.8):75.+pow((t-.8)/.2,1.4)*720.;}
void main(){float i=float(gl_VertexID>>1),sd=float(gl_VertexID&1)*2.-1.;float s=S(i);vec3 a=L(s),b=L(S(i+1.));
 vec4 p=uVP*vec4(a,1),q=uVP*vec4(b,1);if(p.w<.4||q.w<.4){gl_Position=vec4(9,9,9,1);vS=0.;vC=vec3(0);return;}
 vec2 d=(q.xy/q.w-p.xy/p.w)*uRes;d=length(d)>1e-5?normalize(d):vec2(1,0);
 float ds=length(uCam-a);p.xy+=(vec2(-d.y,d.x)*sd*uW/uRes+uOff)*p.w;p.z-=.0004*p.w;gl_Position=p;vS=sd;
 float pu=exp(-pow((a.y-uPulse.x)/uPulse.y,2.))*uPulse.z;
 vC=(mix(vec3(.88,.94,1.),vec3(1.,.8,.58),uWarm)*uI+vec3(1.,.8,.58)*pu)*mix(exp(-ds*.006),1.,.12)*smoothstep(1.,6.,ds);}
`;
export const LINE_F = `
precision highp float;in float vS;in vec3 vC;out vec4 o;uniform float uFoc;void main(){float a=smoothstep(0.,.6,1.-abs(vS));o=vec4(vC*a,a>.2?-uFoc:999.);}
`;
export const MOTE_V = `
precision highp float;precision highp int;
${LIB}
uniform mat4 uVP;uniform vec3 uCam;uniform vec2 uOff;uniform float uV,uI,uT;out float vA;
void main(){uint i=uint(gl_VertexID>>1);uint a=h1(i+1u),b=h1(a),c=h1(b),d=h1(c);
 vec3 H=vec3(56,70,56),p=vec3(u01(a),u01(b),u01(c))*H;p.y+=sin(uT*.05+u01(d)*6.)*.4;
 vec3 o=uCam-H*.5;p=o+mod(p-o,H);float ln=(.05+abs(uV)*.055)*(.4+u01(d));if((gl_VertexID&1)==1)p.y+=ln;
 vec4 q=uVP*vec4(p,1);q.xy+=uOff*q.w;gl_Position=q;float ds=length(p-uCam);
 vA=uI*(.25+.75*u01(d)*u01(d))*smoothstep(28.,12.,ds)*smoothstep(2.,6.,ds)/(1.+ln*.35);if(q.w<.3)vA=0.;}
`;
export const MOTE_F = `
precision highp float;in float vA;out vec4 o;void main(){o=vec4(vec3(.8,.9,1.)*vA,0.);}
`;
export const QUAD_V = `
precision highp float;out vec2 uv;void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0,1);}
`;
// light in the air: march each ray through the same shadow map the grains use
export const VOL_F = `
precision highp float;precision highp sampler2DShadow;in vec2 uv;out vec4 o;
uniform sampler2D uTex;uniform sampler2DShadow uS;uniform mat4 uSM;uniform vec3 uCam,uX,uY,uZ,uL,uC;uniform vec2 uOff,uTan;uniform float uVol,uRad,uSeed,uFog;uniform vec4 uHot;uniform vec3 uHotC;
void main(){vec2 n=uv*2.-1.-uOff;vec3 d=uZ+uX*n.x*uTan.x+uY*n.y*uTan.y;float ld=length(d);d/=ld;
 float z=abs(texture(uTex,uv).a)*ld,mx=min(z,140.),j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uSeed);
 float st=mx/26.,t=st*j,s=0.,g=.55,ph=(1.-g*g)/pow(1.+g*g-2.*g*dot(d,uL),1.5)*.5+.35;
 for(int i=0;i<26;i++){vec3 p=uCam+d*t,r=p-uC;float sp=smoothstep(uRad,uRad*.15,length(r-uL*dot(r,uL)));
  if(sp>0.){vec3 q=(uSM*vec4(p,1)).xyz;float sh=any(lessThan(q.xy,vec2(0)))||any(greaterThan(q.xy,vec2(1)))?1.:texture(uS,vec3(q.xy,q.z-.002));s+=sp*sh*exp(-t*uFog*.7);}
  t+=st;}
 vec3 c=vec3(.8,.9,1.)*s*st*uVol*ph,h=uHot.xyz-uCam;
 float b=dot(h,d),c2=dot(h,h)-b*b,k=1./sqrt(c2+2.);c+=uHotC*uHot.w*.012*k*(atan((mx-b)*k)+atan(b*k));
 o=vec4(c,1);}
`;
export const DOWN_F = `
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D uTex;uniform vec2 uPx;uniform float uTh;
vec3 s(vec2 a){vec3 c=min(texture(uTex,uv+a*uPx).rgb,vec3(12));return uTh>0.?c*smoothstep(uTh*.4,uTh*1.6,max(c.r,c.b)):c;}
void main(){o=vec4((s(vec2(-1))+s(vec2(1))+s(vec2(-1,1))+s(vec2(1,-1)))*.125+(s(vec2(0))*2.+s(vec2(2,0))+s(vec2(-2,0))+s(vec2(0,2))+s(vec2(0,-2)))*.0833,1);}
`;
export const UP_F = `
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D uTex;uniform vec2 uPx;
void main(){vec3 c=vec3(0);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++)c+=texture(uTex,uv+vec2(x,y)*uPx).rgb*float((2-abs(x))*(2-abs(y)));o=vec4(c/16.,1);}
`;
// focus and speed in one half-size pass
export const DOF_F = `
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D uTex;uniform vec2 uAsp,uVan;uniform float uFoc,uCoc,uMot;
float coc(float z){z=abs(z);return z>300.?0.:clamp(abs(1./max(z,.5)-1./uFoc)*uCoc,0.,.011);}
void main(){float c0=coc(texture(uTex,uv).a);vec2 dr=uv-uVan;float mo=uMot*min(length(dr*uAsp),.8);dr*=uMot*.5;
 float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec4 s=vec4(0);
 for(int i=0;i<22;i++){float f=(float(i)+j)/22.,a=float(i)*2.399963+j*6.28,r=sqrt(f);vec2 q=vec2(cos(a),sin(a))*r*max(c0,.0012)/uAsp+dr*(f-.5);
  vec4 t=texture(uTex,uv+q);float w=mix(1.,smoothstep(0.,1.,coc(t.a)/max(r*max(c0,.0012),1e-5)),step(.0014,c0)*step(uMot,.02));s+=vec4(min(t.rgb,vec3(10)),1.)*(w+.02)*(t.a<0.?.04:1.);}
 o=vec4(s.rgb/s.a,clamp(max(smoothstep(.0006,.0022,c0),smoothstep(.002,.012,mo)),0.,1.));}
`;
export const COMP_F = `
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D uTex,uDof,uVolT,uB1,uB2;uniform vec2 uRes;uniform float uSeed,uFade,uScrim,uWide,uExp,uTop,uHigh,uCorner,uReach;
void main(){vec4 d=texture(uDof,uv),m=texture(uTex,uv);vec3 c=mix(m.rgb,d.rgb,m.a<0.?0.:d.a)+texture(uVolT,uv).rgb+texture(uB1,uv).rgb*.16+texture(uB2,uv).rgb*.2;
 float sc=uWide>.5?1.-uScrim*smoothstep(.60+uReach,.31+uReach,uv.x):1.-uScrim*smoothstep(.50+uHigh,.34+uHigh,uv.y);c*=sc*sc*(1.-uTop*smoothstep(.78,.95,uv.y))*(1.-uCorner*smoothstep(.20,.055,uv.y)*(uWide>.5?smoothstep(.46,.22,uv.x):1.));
 vec2 q=uv-.5;c*=(1.-dot(q,q)*.75)*uExp*uFade;
 c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));
 float n=fract(sin(dot(floor(uv*uRes)+uSeed*91.7,vec2(12.9898,78.233)))*43758.5453)-.5;c+=n*(.012+.03*c.g*(1.-c.g));
 o=vec4(c,1);}
`;

/* The walls of a fall. One continuous surface, shaded per pixel, because you pass close to it.
   Each fall has its own: 1 the sound wrapped round, 2 a shaft of writing, 3 one long stair,
   4 a well of blocks, 5 a crack through the years. */
const WALL = `
${LIB}${INK}
uniform int uStyle;uniform float uD[6];uniform vec3 uCam;
const float TAU=6.2831853;
float near_(float y){float d=1e3;for(int i=0;i<6;i++)d=min(d,abs(y-uD[i]));return d;}
float wallR(float a,float y){
 float c=cos(a),s=sin(a),R;
 if(uStyle==1){
  float q=y*.30+1.1*sin(a+y*.05)+.7*sin(a*2.-y*.03);float w=sin(q)+.45*sin(q*2.3+1.);w=w>0.?pow(w,1.3):w*.5;
  R=17.+3.2*sin(a*2.+y*.05)+2.*sin(a*3.-y*.033)-3.4*w-.13*sin(q*17.);
 }else if(uStyle==2){
  float k=pow(pow(abs(c),14.)+pow(abs(s),14.),-1./14.);R=14.5*k;
  float side=abs(c)>abs(s)?(c>0.?0.:1.):(s>0.?2.:3.),t=abs(c)>abs(s)?s/abs(c):c/abs(s);
  R-=.34*k*inkAt(vec2(t*14.5,y+side*21.))*step(abs(t),.94);
 }else if(uStyle==3){
  float n=22.,f=fract(y/17.+floor(a/TAU*n)/n);R=19.+.5*sin(a*3.+y*.1);
  R-=10.*smoothstep(0.,.014,f)*smoothstep(.10,.086,f)-.25*vn(vec2(a*8.,y*.6));
 }else if(uStyle==4){
  float ca=floor(a/TAU*20.),ry=y/5.2+.5*mod(ca,2.),r=floor(ry),fa=fract(a/TAU*20.),fy=fract(ry),h=h2(ivec2(int(ca)+3,int(r)+900));
  float b=smoothstep(0.,.035,fa)*smoothstep(1.,.965,fa)*smoothstep(0.,.035,fy)*smoothstep(1.,.965,fy);
  R=21.-b*(1.2+5.5*h*h);
 }else{
  R=1./sqrt(c*c/110.+s*s/2100.);float x=R*s;
  float g=y+5.*sin(x*.09+.6)+2.*sin(x*.21+y*.05),k=g/2.7+.3*sin(g*.3),i=floor(k),f=k-i;
  float u=u01(h1(uint(int(i)+700))),v=u01(h1(uint(int(i)+701)));
  R-=(mix(u,v,smoothstep(.5,1.,f))*3.8+.10*sin(g*5.)*u)*min(1.,R/16.);
 }
 return mix(R,120.,smoothstep(52.,24.,near_(y)));}
`;
export const WALL_V = `
precision highp float;precision highp int;
${WALL}
uniform mat4 uVP;uniform vec2 uOff;uniform float uUp,uRows,uCols;
out vec3 vP;out float vA;
void main(){
 float row=float(gl_InstanceID)+float(gl_VertexID&1),dn=row<240.?row*.25:60.+(row-240.)*.5,col=float(gl_VertexID>>1);
 float y=floor(uCam.y*2.)*.5+uUp*(16.-dn),a=col/uCols*TAU,R=wallR(a,y);
 vA=a;vP=vec3(cos(a)*R,y,sin(a)*R);
 vec4 q=uVP*vec4(vP,1);q.xy+=uOff*q.w;gl_Position=R>88.?vec4(0,0,-9,1):q;}
`;
export const WALL_F = `
precision highp float;precision highp int;
${WALL}
in vec3 vP;in float vA;out vec4 o;
uniform vec4 uHead,uHot;uniform vec3 uHotC,uZ;uniform vec2 uSide;uniform float uFog;
void main(){
 vec3 D=uCam-vP;float dist=length(D),R=length(vP.xz);if(R>86.)discard;vec3 V=D/dist;
 float e=max(.035,dist*.0016),r0=wallR(vA,vP.y),dy=(wallR(vA,vP.y+e)-r0)/e,da=(wallR(vA+e/R,vP.y)-r0)/e;
 vec2 cs=vec2(cos(vA),sin(vA));vec3 n=normalize(vec3(-cs.x,dy,-cs.y)+da*vec3(-cs.y,0,cs.x));
 // grain, drawn at the size of the pixel it lands on, so it is always fine
 vec2 t=vec2(vA*R,vP.y);float lod=log2(max(dist*.05,.25)),l0=floor(lod),lf=lod-l0,s0=11./exp2(l0),s1=s0*.5;
 float g=mix(vn(t*s0)+vn(t*s0*2.3+9.),vn(t*s1)+vn(t*s1*2.3+9.),lf)*.5;
 n=normalize(n+(g-.5)*.35*vec3(cs.y,.8,-cs.x));
 vec3 l=uHead.xyz-vP;float d=length(l);l/=d;
 float side=mix(.10,1.,smoothstep(-.55,.75,dot(cs,uSide)));
 float k=max(dot(n,l),0.)*1.5+pow(max(dot(n,normalize(l+V)),0.),30.)*.35;
 if(uStyle==2){float C=cos(vA),S=sin(vA);bool cx=abs(C)>abs(S);float q=cx?S/abs(C):C/abs(S),fc=cx?(C>0.?0.:1.):(S>0.?2.:3.);k*=mix(.30,1.5,inkAt(vec2(q*14.5,vP.y+fc*21.))*step(abs(q),.94));}
 k=k*k/(k+.28);
 vec3 c=vec3(.86,.93,1.)*uHead.w*k*side*(.55+.75*g)/(1.+d*d*.0032);
 {vec3 h=uHot.xyz-vP;float q=length(h);c+=uHotC*uHot.w*max(dot(n,h/q),0.)*(.5+.8*g)/(1.+q*q*.012);}
 // what is closest stays dark: you feel it go past
 c*=smoothstep(2.,24.,dist)*exp(-dist*uFog);
 c+=vec3(.010,.012,.014)*uHead.w*(1.-exp(-dist*.02))*exp(-dist*.02);
 float f=smoothstep(24.,34.,near_(vP.y));o=vec4(c*f,dot(vP-uCam,uZ));}
`;
