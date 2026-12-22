//@slm pModel
vec2 flow(vec2 p,float o){
  float a=(nz(p*.10+.13,1.).r-.5)*16.+(nz(p*.31+.5,0.).b-.5)*7.;
  float tgt=.34*sin(p.x*1.7+.4)+.22*sin(p.y*2.1-p.x+1.);
  a=mix(a,tgt,o);return vec2(cos(a),sin(a));}
float gSweep,gWob;
float ord(vec2 p){return smoothstep(-.42,.42,gSweep-p.x*.9-p.y*.25+gWob);}
vec3 pModel(vec2 q){ // noise, combed into order
  float cyc=mod(uPT,18.)/18.;gSweep=mix(-1.9,2.3,smoothstep(.02,.62,cyc))-4.2*smoothstep(.90,1.,cyc);
  gWob=(nz(q*.22,0.).r-.5)*1.1;
  float o0=ord(q),s=0.,ws=0.;
  for(int d=-1;d<2;d+=2){vec2 p=q;for(int i=0;i<13;i++){float o=ord(p);vec2 st=flow(p,o)*float(d)*.0068*mix(.30,1.,o);float w=1.-float(i)/14.;
    p+=st;s+=w*nz(p*.52,.8).g;p+=st;s+=w*nz(p*.52,.8).g;ws+=2.*w;}}
  s/=ws;float h=(s-.5)*mix(3.4,5.2,o0)+.42;
  vec2 f=flow(q,o0);
  float li=pow(sat(abs(dot(f,normalize(vec2(.97,.22))))),3.);
  float sheen=mix(.42,.20+1.25*pow(sat(.5+.5*sin(q.y*2.6+f.y*3.4+.6)),2.6),o0);
  float v=sat(h)*sheen*mix(.8,li,o0);
  float edge=exp(-pow(abs((gSweep-q.x*.9-q.y*.25+gWob)*3.2),2.));
  return STEEL*(v*v*1.05+edge*sat(h)*.22);
}
//@course pCourse
float fold(vec2 p,vec2 d,float f,float o){return abs(fract(dot(p,d)*f+o)-.5);}
float crumple(vec2 p){
  p+=.35*vec2(fold(p,vec2(.8,.6),.55,.1),fold(p,vec2(-.5,.86),.6,.4));
  float h=1.15*fold(p,vec2(.92,.39),.62,.2)+.95*fold(p,vec2(-.31,.95),.74,.55);
  h+=.62*fold(p+h*.4,vec2(.64,-.77),1.15,.13)+.40*fold(p-h*.3,vec2(.98,.17),1.75,.7)+.2*fold(p+h*.5,vec2(.1,1.),2.9,.35);
  return h-.85;}
float gFold;
float paper(vec2 p){ // x across, y away
  float s=p.y*1.25;float k=floor(s),fr=s-k;float st=(k+smoothstep(0.,.13,fr))*.42;
  float o=smoothstep(0.,1.,gFold-p.y*.34+.12*sin(p.x*1.3));
  o=o*o*(3.-2.*o);
  return mix(crumple(p*.85)*.95+p.y*.30+.2,st,o);}
vec3 pCourse(vec2 q){ // a crumpled sheet pressing itself into steps
  float cyc=mod(uPT,20.)/20.;gFold=mix(-.6,3.6,smoothstep(.05,.62,cyc))-4.2*smoothstep(.88,1.,cyc);
  vec3 ro=vec3(.38*sin(uPT*.07)-1.15,3.0,-3.3),ta=vec3(.05,1.05,1.7),f=normalize(ta-ro),r=normalize(cross(vec3(0,1,0),f)),u=cross(f,r);
  vec3 rd=normalize(f*2.05+r*q.x+u*q.y);float t=2.2;float hit=0.;
  float tp=t;for(int i=0;i<84;i++){vec3 p=ro+rd*t;float d=p.y-paper(p.xz);if(d<.001*t){hit=1.;break;}tp=t;t+=max(d*.34,.004);if(t>10.)break;}
  if(hit<.5)return vec3(.004);
  for(int i=0;i<6;i++){float m=.5*(tp+t);vec3 p=ro+rd*m;if(p.y<paper(p.xz))t=m;else tp=m;}
  vec3 p=ro+rd*t;float e=.012;float h=paper(p.xz);vec3 n=normalize(vec3(h-paper(p.xz+vec2(e,0)),e,h-paper(p.xz+vec2(0,e))));
  vec3 l=normalize(vec3(-.75,.62,-.38));float dif=max(dot(n,l),0.);
  float sh=1.;for(int i=1;i<7;i++){vec3 s=p+l*(float(i)*.13);sh=min(sh,.5+(s.y-paper(s.xz))*4.);}sh=sat(sh);
  float side=smoothstep(2.35,2.25,abs(p.x-.1));
  float g=.92+.16*nz(p.xz*.6,1.).g;
  vec3 c=vec3(.93,.965,1.)*(dif*sh*.50+.012+.03*max(n.y,0.))*g;
  return c*exp(-max(t-3.4,0.)*.42)*side;
}
//@res pReservoir
vec3 pReservoir(vec2 q){ // one lit cell, and the thread that leads to it
  float a=.12*sin(uPT*.05)+.52;vec3 ro=vec3(-4.2*sin(a),4.6,-4.2*cos(a)),ta=vec3(0,.55,0),f=normalize(ta-ro),r=normalize(cross(vec3(0,1,0),f)),u=cross(f,r);
  vec3 rd=normalize(f*2.2+r*q.x+u*q.y);
  float seg=floor(uPT/9.),k=fract(uPT/9.);vec2 id0=floor(vec2(fract(sin(seg*12.9)*437.5),fract(sin(seg*78.2+1.)*917.3))*3.)-1.;
  vec2 CS=vec2(1.05,.62);vec2 c0=(id0+.5)*CS;
  float drop=smoothstep(.02,.24,k),on=smoothstep(.22,.30,k)*(1.-smoothstep(.93,.99,k)),up=1.-smoothstep(.90,.99,k);
  vec3 col=vec3(0);float t=-ro.y/rd.y;
  if(t>0.){vec3 p=ro+rd*t;vec2 g=p.xz/CS,id=floor(g),w=(fract(g)-.5)*CS;vec2 e=CS*.5-abs(w)-.022;float d=min(e.x,e.y);
    float px=t*.0045;float in_=smoothstep(-px,px,d-.012);float bev=smoothstep(.07,.0,d)*in_;
    vec2 bn=e.x<e.y?vec2(sign(w.x),0):vec2(0,sign(w.y));vec3 n=normalize(vec3(bn.x*bev*.9,1.,bn.y*bev*.9));
    vec3 L=vec3(c0.x,.42,c0.y)-p;float l2=dot(L,L);float me=(id==id0)?1.:0.;
    float h=fract(sin(dot(id,vec2(12.98,78.2)))*43758.5);
    float key=max(dot(reflect(rd,n),normalize(vec3(-.35,.75,.75))),0.);
    float base=in_*(.018+.016*h+.36*pow(key,14.)+.05*key);
    float fromCell=on*in_*(1.-me)*(max(dot(n,L)/sqrt(l2),0.)*.42/(l2+.12)+.02);
    col+=STEEL*(base+fromCell)*exp(-max(t-5.,0.)*.32);
    col+=STEEL*me*in_*on*1.25;
    col+=STEEL*.13*on*exp(-length(p.xz-c0)*2.6);}
  {vec3 o=ro-vec3(c0.x,0,c0.y);vec2 d=rd.xz,oo=o.xz;float tt=-dot(oo,d)/dot(d,d);float y=ro.y+rd.y*tt;float dd=length(oo+d*tt);
   float bot=mix(7.,0.,drop);float vis=smoothstep(bot-.02,bot+.02,y)*step(0.,y)*up;float pw=tt*.0032;
   col+=STEEL*vis*(smoothstep(pw*1.8,pw*.4,dd)*.95+.0035/(dd+.02));
   float by=mod(-uPT*.55,2.6);float bd=length(vec2(dd,(y-by)*.8));col+=STEEL*vis*on*.003/(bd*bd*8.+.01);}
  return col;
}
//@voice pVoice
vec3 pVoice(vec2 q){ // a string: a question, a silence, an answer
  float c=mod(uPT,11.);float ask=smoothstep(0.,.25,c)*(1.-smoothstep(3.5,3.75,c)),ans=smoothstep(5.15,5.3,c)*(1.-smoothstep(9.6,10.6,c));
  vec3 col=vec3(0);
  for(int i=0;i<2;i++){ // the string, then its reflection in black glass
    float y=i==0?q.y-.10:-.62-q.y;if(i==1&&q.y>-.26)break;
    float x=q.x*1.15;
    float syA=.35+.65*abs(sin(c*5.1)*sin(c*2.3+.6)),syB=.40+.60*abs(sin(c*3.7+1.)*sin(c*1.9));
    float env=pow(sat(1.-x*x*.86),.8);
    float A=env*(ask*syA*(.20*abs(sin(x*7.5+c*1.7))+.13*abs(sin(x*17.-c*2.3)))+ans*syB*(.40*abs(sin(x*4.3-c*.9))+.17*abs(sin(x*11.+c*1.3))));
    float w=.0065;float a=A+w;float in_=a*a-y*y;
    float s=0.;if(in_>0.)s=w*1.9/sqrt(in_+w*w*.5);s=min(s,1.)*smoothstep(a,a-w*.9,abs(y));
    float bodyFog=A>.002?smoothstep(A,0.,abs(y))*A*.34:0.;
    float quiet=1.-max(ask,ans);
    float core=smoothstep(w*1.2,w*.3,abs(y))*mix(.30,1.,quiet)*env;
    float halo=.010/(max(abs(y)-A,0.)+.035)*env*(.5+.5*quiet);
    col+=STEEL*(s*env*1.05+bodyFog+core+halo)*(i==0?1.:.20*smoothstep(-1.05,-.30,q.y));
  }
  return col;
}

//@altium pAltium
vec3 pAltium(vec2 q){ // one present, many futures
  float c=mod(uPT,16.)/16.;float head=mix(-.8,1.25,smoothstep(.02,.5,c)),fade=1.-smoothstep(.9,1.,c);
  float x0=-.72,s=max(q.x-x0,0.);float sum=0.,near=0.;float seg=floor(uPT/16.);
  for(int i=0;i<34;i++){float k=float(i);vec4 r=fract(sin(vec4(k,k+37.,k+71.,k+113.)*12.9898+seg*4.1)*43758.5453)-.5;
    float g=r.x+r.y+r.z;float y=-.05+sqrt(s)*g*.62+s*(.10*sin(s*(5.+6.*r.w)+k)+.05*sin(s*(13.+9.*r.x)+k*2.));
    float d=abs(q.y-y);float w=.0035+.010*s;sum+=.55*w/(d+w)*exp(-d*22.)*(.25+.75*smoothstep(.9,.0,abs(g)));}
  float on=smoothstep(head+.03,head-.12,q.x);
  float past=smoothstep(.006,.001,abs(q.y+.05-.05*sin(q.x*9.)*sin(q.x*23.)*smoothstep(-.72,-.9,q.x)))*step(q.x,x0);
  float tip=exp(-pow(abs((q.x-head)*9.),2.))*sum*.5;
  return STEEL*((sum*.40*on+tip)*step(x0,q.x)*fade+past*.9+.0016/(dot(q-vec2(x0,-.05),q-vec2(x0,-.05))+.002));
}
//@quant pQuant
vec3 pQuant(vec2 q){ // calm, unsettled, storm
  float sc=uPT*.22;float base=floor(sc),fr=sc-base;vec3 c=vec3(0);
  for(int i=0;i<18;i++){float z=float(i)+1.-fr;float id=base+float(i);float per=1./(1.+z*.16);
    float y0=-1.02+1.28*(1.-per)*1.55;float m=nz(vec2(id*.0173,.37),0.).r;float reg=smoothstep(.44,.52,m)+smoothstep(.55,.63,m);
    float X=q.x/per;float amp=mix(.02,.13,step(.5,reg)*.5+step(1.5,reg)*.5);amp=mix(amp,.05+.16*sat(reg*.5),.6);
    float h=(nz(vec2(X*.16+id*.31,id*.13),0.).r-.42)*amp*4.+(nz(vec2(X*.7+id*.77,id*.41),1.).b-.5)*amp*1.5*reg*.6;
    h*=exp(-X*X*.35);float y=y0+h*per;
    if(q.y<y){float d=(y-q.y)/per;float lit_=exp(-d*26.)*.85+exp(-d*5.)*.10;c=STEEL*lit_*exp(-z*.10)*(.35+.65*sat(.5+h*4.))*smoothstep(0.,.8,z);break;}}
  return c;
}
//@scholar pScholar
vec3 pScholar(vec2 q){ // a hundred thousand papers, ten that matter
  vec3 c=vec3(0);float seg=floor(uPT/10.),k=fract(uPT/10.);
  for(int l=0;l<5;l++){float L=float(l);float s=5.+L*4.5;vec2 p=q*s*(1.+.02*sin(uPT*.1+L))+vec2(uPT*(.05+.02*L),L*7.3);vec2 id=floor(p),f=fract(p)-.5;
    vec3 r=fract(sin(vec3(dot(id,vec2(127.1,311.7)),dot(id,vec2(269.5,183.3)),dot(id,vec2(419.2,371.9)))+L*3.)*43758.5453);
    vec2 o=(r.xy-.5)*.4;float d=length(f-o)/s;float pick=step(.965,fract(r.z*7.+seg*.37))*step(L,2.5);
    float on=pick*smoothstep(.15,.4,k)*(1.-smoothstep(.88,1.,k));float dim=mix(1.,.45,smoothstep(.15,.4,k)*(1.-smoothstep(.88,1.,k)));
    float R=mix(.0042,.0125,on);c+=STEEL*(smoothstep(R,R*.35,d)*mix(.10+.30*r.z*r.z,1.3,on)*mix(dim,1.,on)/(1.+L*.35)+on*.00028/(d*d+.0006)*pow(sat(1.-length(f-o)*3.4),2.));}
  return c;
}
//@cairn pCairn
float stones(vec3 p){float d=1e3;
  for(int i=0;i<5;i++){float k=float(i);vec3 r=mix(vec3(1.02,.34,.86),vec3(.30,.17,.27),pow(k/4.,.85));
    float y=k<.5?.33:k<1.5?.93:k<2.5?1.42:k<3.5?1.81:2.10;vec3 q=p-vec3(.10*sin(k*2.4+.6),y,.08*cos(k*3.1));float a=k*1.3;q.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xz;
    float n=.040*sin(q.x*3.4+k*3.)*sin(q.z*3.1+k)+.018*sin(q.y*6.+q.x*3.+k);float l=length(q/r);d=min(d,(l-1.)*min(r.x,min(r.y,r.z))*.9+n*r.x);}
  return min(d,p.y);}
vec3 pCairn(vec2 q){ // each stone rests on the one that holds it
  float a=uPT*.06;vec3 ro=vec3(4.6*sin(a),1.75,-4.6*cos(a)),f=normalize(vec3(0,1.12,0)-ro),r=normalize(cross(vec3(0,1,0),f)),u=cross(f,r);
  vec3 rd=normalize(f*2.75+r*q.x+u*q.y);float t=2.6;bool hit=false;for(int i=0;i<90;i++){float d=stones(ro+rd*t);if(d<.0025){hit=true;break;}t+=d*.72;if(t>10.)break;}
  if(!hit)return vec3(.004);vec3 p=ro+rd*t;vec2 e=vec2(.008,0);float d0=stones(p);vec3 n=normalize(vec3(stones(p+e.xyy)-d0,stones(p+e.yxy)-d0,stones(p+e.yyx)-d0));
  float g=nz(p.xy*.35+p.z*.21,0.).r*.6+nz(p.zy*.9+p.x*.3,0.).g*.35;
  vec3 l=normalize(r*-.85+vec3(0,.75,0)-f*.18);float sh=1.;for(int i=1;i<9;i++){float h=float(i)*.13;sh=min(sh,.5+stones(p+n*.02+l*h)*5./h*.35);}sh=sat(sh);
  float ao=sat(.35+stones(p+n*.16)*4.);float back=pow(sat(1.+dot(n,rd)),3.);
  float fl=step(p.y,.012);vec3 c=STEEL*(max(dot(n,l),0.)*sh*(.34+.5*g)+.03*ao+back*.10*ao)*mix(1.,.35,fl);
  return c*mix(1.,exp(-max(length(p.xz)-1.,0.)*.9),fl);
}
//@voiceops pVoiceops
vec3 pVoiceops(vec2 q){ // two voices, one surface that remembers
  vec2 g=vec2(0);float t=uPT;for(int i=0;i<2;i++){vec2 o=i==0?vec2(-.52,-.12):vec2(.50,.22);vec2 d=q-o;float r=length(d)+1e-3;float say=.35+.65*pow(sat(sin(t*.55-r*1.1+float(i)*PI)),2.);float ph=r*30.-t*4.2;g+=d/r*cos(ph)*exp(-r*1.55)*say;}
  g+=.12*vec2(nz(q*.12+t*.004,1.).r-.5,nz(q*.12+.4-t*.004,1.).b-.5)*4.;
  vec3 n=normalize(vec3(g*.46,1.));vec3 v=normalize(vec3(q*.35,-1.));vec3 r=reflect(v,n);
  float s1=smoothstep(.10,.02,abs(r.y-.28))*smoothstep(.75,.35,abs(r.x)),s2=smoothstep(.45,.0,length(r.xy-vec2(-.55,.62)));
  return STEEL*(s1*.75+s2*.65+.012+.05*pow(sat(1.-n.z),1.)*2.);
}
//@invoice pInvoice
vec3 pInvoice(vec2 q){ // loose sheets finding their five piles
  float c=mod(uPT,15.)/15.;vec3 col=vec3(.012)+STEEL*.02*nz(q*.2,1.).r;
  for(int i=0;i<25;i++){float k=float(i);float col_=mod(k,5.),row=floor(k/5.);vec4 r=fract(sin(vec4(k+1.,k+29.,k+57.,k+91.)*78.233)*43758.5453);
    float m=smoothstep(.12+.30*r.w,.26+.34*r.w,c)*(1.-smoothstep(.88,.98,c));
    vec2 A=(r.xy-.5)*1.75,B=vec2((col_-2.)*.345,-.06+(row-2.)*.045);vec2 o=mix(A,B,m);float a=mix((r.z-.5)*3.4,(r.x-.5)*.05,m);
    vec2 p=q-o;p=mat2(cos(a),-sin(a),sin(a),cos(a))*p;vec2 h=vec2(.135,.185);vec2 d=abs(p)-h;float sd=max(d.x,d.y);
    float lift=mix(1.,.3,m);vec2 ps=q-o-vec2(.03,-.04)*lift;ps=mat2(cos(a),-sin(a),sin(a),cos(a))*ps;vec2 ds=abs(ps)-h;col*=mix(.42,1.,smoothstep(-.01,.05*lift+.01,length(max(ds,0.))+min(max(ds.x,ds.y),0.)));
    if(sd<.004){vec2 z=p/h;float ink=0.;float L=(z.y+1.)*5.5;float ln=smoothstep(.36,.28,abs(fract(L)-.5));float id=floor(L);
      float x1=col_<.5?-.8:col_<1.5?.05:col_<2.5?-.8:col_<3.5?-.3:-.8,x2=col_<.5?.1:col_<1.5?.8:col_<2.5?.8:col_<3.5?.8:-.1;
      if(id>7.5&&id<9.5)ink=ln*step(x1,z.x)*step(z.x,x2);if(id>1.5&&id<6.5)ink=ln*.55*step(abs(z.x),.8)*(col_>1.5&&col_<2.5?step(.12,abs(fract(z.x*1.5)-.5)):1.);
      float light=.62-.25*dot(o+p,vec2(.55,-.5));vec3 pc=vec3(.86,.90,.93)*light*(1.-.62*ink)*(.55+.45*row/4.+.0);col=mix(col,pc,smoothstep(.004,-.002,sd));}}
  return col;
}
//@truck pTruck
vec3 pTruck(vec2 q){ // the gate, left open to the camera all night
  vec3 c=vec3(0);float H=.16;float hz=H-q.y;
  if(hz>0.){float z=.30/hz;float X=q.x*z*1.9;
    for(int i=0;i<4;i++){float k=float(i);float lane=-1.5+k*.95;float per=9.+k*2.3;float u=fract(uPT/per+k*.31);float dir=k<1.5?1.:-1.;
      float hd=dir>0.?mix(14.,-1.,u):mix(.2,15.,u);
      for(int j=0;j<2;j++){float xx=lane+(float(j)-.5)*.42;float d=abs(X-xx);float w=.018+.012*z*.3;
        float tail=dir>0.?smoothstep(-.1,.4,z-hd)*exp(-max(z-hd,0.)*.16):smoothstep(-.1,.4,hd-z)*exp(-max(hd-z,0.)*.16);
        float gate=z<4.2?1.:.32;c+=STEEL*(w*w/(d*d+w*w))*tail*gate*.85*exp(-z*.035);}}
    c+=STEEL*.030*nz(vec2(X*.2,z*.08),1.).r*exp(-z*.10);
    c+=STEEL*.55*smoothstep(.10,.02,abs(z-4.2)/(1.+z*.1))*step(abs(X),2.2)*.35;}
  float zg=4.2,yg=H-.30/zg,xg=2.2/(zg*1.9);float post=smoothstep(.010,.004,abs(abs(q.x)-xg))*step(yg,q.y)*step(q.y,.52);float bar=smoothstep(.010,.004,abs(q.y-.52))*step(abs(q.x),xg+.004);
  c+=STEEL*(max(post,bar)*.40);
  {vec2 g=vec2(max(abs(q.x)-xg,0.),q.y-.52);c+=STEEL*.0010/(dot(g,g)+.006);}
  return c;
}
//@forensics pForensics
vec3 pForensics(vec2 q){ // the same page, until light comes from the side
  float a=uPT*.30;vec2 l=vec2(cos(a),sin(a));vec2 c0=vec2(.20,-.10);vec2 p=q-c0;float an=.06;p=mat2(cos(an),-sin(an),sin(an),cos(an))*p;vec2 d=abs(p)-vec2(.36,.115);float sd=max(d.x,d.y);
  float in_=smoothstep(.004,-.004,sd);
#define HP(o) (nz((q+o)*vec2(.55,.16),0.).g*.55+nz((q+o)*.42,0.).r*1.1)
#define HQ(o) (nz((p+o).yx*vec2(.5,.14)+.31,0.).g*.55+nz((p+o)*.40+.7,0.).r*1.1)
  float e=.006;vec2 g1=vec2(HP(vec2(e,0))-HP(vec2(-e,0)),HP(vec2(0,e))-HP(vec2(0,-e))),g2=vec2(HQ(vec2(e,0))-HQ(vec2(-e,0)),HQ(vec2(0,e))-HQ(vec2(0,-e)));
  vec2 g=mix(g1,g2,in_);float rake=.5+.5*sin(uPT*.42);vec2 en=(abs(d.x)<abs(d.y)&&d.y<0.?vec2(sign(p.x),0):vec2(0,sign(p.y)));
  float lip=exp(-abs(sd)*160.);float dif=.42+dot(g,l)*mix(.25,2.4,rake)+lip*dot(en,l)*.55*rake;
  float spot=exp(-dot(q-l*.75,q-l*.75)*mix(.35,1.15,rake));
  float rows=0.;{float L=(q.y+1.)*7.;rows=smoothstep(.17,.12,abs(fract(L)-.5))*step(abs(q.x+.05*sin(floor(L)*7.)),.62-.12*fract(floor(L)*.37))*smoothstep(.9,.8,abs(q.y));}
  return vec3(.92,.955,.985)*sat(dif)*spot*(1.-.68*rows)*.95;
}
//@island pIsland
vec3 pIsland(vec2 q){ // black glass that wakes when you speak
  float c=mod(uPT,9.);float say=smoothstep(.5,1.2,c)*(1.-smoothstep(4.,4.6,c)),rep=smoothstep(5.2,5.7,c)*(1.-smoothstep(8.,8.6,c));float o=max(say,rep);
  vec2 h=mix(vec2(.40,.125),vec2(.70,.21),o);h.y+=.012*sin(uPT*2.)*o;vec2 d=abs(q)-h+h.y;float sd=length(max(d,0.))+min(max(d.x,d.y),0.)-h.y;
  vec3 col=vec3(.006)+STEEL*.05*exp(-max(sd,0.)*5.)*(.3+.7*o);
  float x=q.x/h.x;float vol=(.35+.65*abs(sin(c*6.1)*sin(c*2.7)));float A=h.y*.62*pow(sat(1.-x*x),1.5)*vol*(say*abs(sin(q.x*31.+c*3.))+rep*abs(sin(q.x*17.-c*4.))*.9);
  if(sd<0.){float b=sat(-sd/.085);float z=sqrt(1.-pow(1.-b,2.));vec2 n2=(vec2(sign(q.x),sign(q.y))*max(d,0.)+1e-4)/max(length(max(d,0.)+1e-4),1e-3);vec3 n=normalize(vec3(n2*(1.-b)*1.2,z+.05));
    float top=smoothstep(.15,.9,n.y)*.55+pow(sat(dot(n,normalize(vec3(-.5,.75,.42)))),24.)*.8;float low=smoothstep(.2,.95,-n.y)*.13;col=STEEL*(.010+top+low);
    float w=.007;float a=A+w;float s=smoothstep(a,a-.01,abs(q.y));col+=STEEL*s*(.25+.75*w/sqrt(max(a*a-q.y*q.y,w*w)))*smoothstep(.96,.75,abs(x));}
  else col+=STEEL*.10*smoothstep(-.9,.0,-abs(q.x)/h.x)*exp(-pow(abs((q.y+h.y+.16)*7.),2.))*(.3+.7*o);
  return col;
}
