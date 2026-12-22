#version 300 es
precision highp float;
precision highp int;
out vec4 O;
#define NM 9
uniform vec2 uRes, uShift, uGaze, uLampUV;
uniform vec3 uRo, uF, uR, uU, uLamp, uRoLag, uLampLag, uLampAhead, uRed, uSpillP, uSpillN, uSpillC;
uniform float uFoc, uT, uLampI, uLit, uZE, uPup, uLid, uZoom, uReveal, uSide, uSideAmt, uAheadI, uPT, uGlass, uDeep, uEmber;
uniform int uB, uEye, uN;
uniform vec4 uM[NM];   // centre, radius
uniform vec4 uMn[NM];  // normal, kind
uniform sampler2D uTex;
const float W=4., H0=2.6, FW=.085, DP=.16, PI=3.14159265;
const vec3 STEEL=vec3(.90,.96,1.);
float sst(float a,float b,float x){x=clamp((x-a)/(b-a),0.,1.);return x*x*(3.-2.*x);}
#define smoothstep sst
vec4 nz(vec2 p,float l){return textureLod(uTex,p,l);}
float sat(float x){return clamp(x,0.,1.);}

// light scattered in the air along a ray, closed form
float scat(vec3 ro,vec3 rd,float t,vec3 L){vec3 q=ro-L;float b=dot(rd,q),s=inversesqrt(max(dot(q,q)-b*b,2e-4));return s*(atan((t+b)*s)-atan(b*s));}

// how much of the lamp reaches p past the mirrors, and what the mirrors throw back
float lampLight(vec3 p,vec3 n,vec3 L,bool full){
  vec3 d=L-p;float d2=dot(d,d),dl=sqrt(d2);float dir=max(dot(n,d)/dl,0.)/(d2+.25);float sh=1.,ca=0.;
  if(full)for(int i=0;i<uN;i++){
    vec3 c=uM[i].xyz,mn=uMn[i].xyz;float R=uM[i].w,k=uMn[i].w;
    float a=dot(L-c,mn),b=dot(p-c,mn);
    if(a*b<0.){vec3 q=mix(p,L,b/(b-a));float e=length(q-c)-R-FW,pen=.02+.10*abs(b)/(abs(a)+.1);sh*=smoothstep(-pen,pen,e);}
    if(a>0.&&b>.02&&k<1.5){vec3 V=L-2.*a*mn;vec3 q=mix(p,V,b/(b+a));float e=length(q-c)-R;if(e<.1){vec3 w=V-p;float w2=dot(w,w);ca+=smoothstep(.03,-.05,e)*max(dot(n,w)/sqrt(w2),0.)/(w2+.25);}}
  }
  return dir*sh+ca*.8;
}

// Where the eye was there is an opening, and it is morning.
const vec3 SUN=vec3(.594,.767,-.243);const float WINR=2.95;
bool window(){return uLit>.5;}
vec3 winC(){return vec3(0.,3.15,uZE);}
float skylight(vec3 p){vec2 q=p.xz+SUN.xz*(5.9-p.y)/SUN.y;q.y-=7.*(floor((q.y-7.)/7.+.5))+7.;return smoothstep(1.25,.95,length(q-vec2(1.9,0.)));}
vec3 morning(vec3 rd){float y=rd.y;float sky=exp(-max(y,0.)*2.6);vec2 q=vec2(rd.x+.10,y-.085);float d=length(q);
  vec3 c=vec3(.91,.955,1.)*(.16+.42*sky)+vec3(1.,.985,.95)*(5.*smoothstep(.046,.040,d)+.009/(d*d+.016));
  if(y<0.)c=vec3(.80,.87,.94)*(.16+.34*exp(y*9.))*(1.+3.2*exp(-abs(rd.x+.10)*(16.+30.*abs(y))));return c;}

vec3 surface(vec3 p,vec3 n,vec2 uv,float dist,vec3 L,float LI,float lit,float redI,int b){
  float lod=clamp(log2(dist*.8),0.,6.);
  float big=nz(uv*.031,0.).r, mid=nz(uv*.17+.3,lod*.6).r, fine=nz(uv*.9,lod).g;
  // cast slabs, with a shallow rib every seven metres
  float z=uv.x, r7=abs(fract(z/7.)-.5)*7., rib=smoothstep(.34,.30,3.5-r7), ribE=smoothstep(.10,.0,abs(3.5-r7-.33));
  float sm=abs(fract(z/3.5+.25)-.5)*3.5, seam=smoothstep(.018,.0,1.75-sm)*(1.-smoothstep(4.,16.,dist));
  float hs=smoothstep(.016,.0,abs(uv.y-2.6))*(1.-smoothstep(4.,16.,dist));
  float alb=(.10+.20*big*big+.16*mid)*(.86+.28*fine);
  alb*=mix(1.,1.25,rib)*(1.-.75*max(seam,hs));
  float stain=smoothstep(.42,.75,nz(vec2(uv.x*.11,uv.y*.018),0.).b);alb*=1.-.45*stain*smoothstep(5.,0.,uv.y);
  vec3 N=n;
  if(b<2){float e=.035;float hx=nz((uv+vec2(e,0))*.17+.3,lod*.6).r-mid,hy=nz((uv+vec2(0,e))*.17+.3,lod*.6).r-mid;
    vec3 tx=abs(n.z)>.5?vec3(1,0,0):vec3(0,0,1),ty=cross(n,tx);if(ty.y<0.)ty=-ty;N=normalize(n-(tx*hx+ty*hy)*3.2*exp(-dist*.05)+tx*ribE*sign(fract(z/7.)-.5)*.5);}
  vec3 c=vec3(0);
  if(LI>.001)c+=STEEL*alb*LI*lampLight(p,N,L,b<2);
  if(redI>.001){vec3 d=uRed-p;float d2=dot(d,d);c+=vec3(1.,.035,.02)*alb*redI*max(dot(N,d)/sqrt(d2),0.)/(d2+.4)*5.;}
  {vec3 d=uSpillP-p;float d2=dot(d,d),i=inversesqrt(d2);c+=uSpillC*alb*max(dot(N,d)*i,0.)*max(-dot(uSpillN,d)*i,0.)/(d2+.8)*(1.-lit);}
  c+=alb*vec3(.010,.013,.016)*(1.-lit);
  if(lit>.001){float up=smoothstep(-.5,6.4,p.y);float a=.66+.13*big+.09*mid+.04*fine;a*=1.-.30*max(seam,hs);a*=1.+.08*rib;
    float ao=.42+.58*smoothstep(0.,2.4,p.y);for(int i=0;i<uN;i++){vec3 q=p-uM[i].xyz-vec3(0,-.30,0);float s=length(q)-uM[i].w;ao*=1.-.66*exp(-max(s+.05,0.)*3.);}
    float sun=skylight(p)*max(dot(n,SUN),0.)*step(p.y,5.);
    if(sun>.001)for(int i=0;i<uN;i++){vec3 q=p-uM[i].xyz;float h=-dot(q,uMn[i].xyz)/dot(SUN,uMn[i].xyz);if(h>0.)sun*=smoothstep(-.02,.05,length(q+SUN*h)-uM[i].w-FW);}
    vec3 amb=vec3(.93,.965,1.)*mix(.44,.86,up*up);
    if(window()){vec3 d=winC()-p;float d2=dot(d,d),i=inversesqrt(d2);amb*=.085;amb+=vec3(1.,.985,.955)*8.5*sat(dot(N,d)*i+.10)*pow(sat(d.z*i),.6)/(d2+WINR*WINR);}
    c+=lit*a*ao*(.92+.08*N.x)*amb;c+=lit*a*sun*(window()?.62:1.05)*vec3(1.,.985,.95);
    if(window()&&abs(n.z)>.5){float r=length(p.xy-winC().xy)-WINR;c=c*.5+.03*exp(-max(r,0.)*2.);c+=.75*smoothstep(.17,.02,r)*step(0.,r)*vec3(1.,.985,.955);}}
  return c;
}

//@reflections
/* ---- the eye ---- */
vec3 iris(vec2 q,float pup,vec2 lq){ // q within the unit disc
  float r=length(q),a=atan(q.y,q.x)/(2.*PI);if(r>1.02)return vec3(0);
  float x=sat((r-pup)/(1.-pup));
  float wv=nz(vec2(a*2.,x*.16),0.).r-.5,wv2=nz(vec2(a*5.,x*.30+.4),0.).b-.5;
  // three layers of fibre, the front ones thicker
  float f1=nz(vec2(a*2.+wv*.06+wv2*.02,x*.012+.2),1.6).g,f2=nz(vec2(a*2.+wv*.09+.31,x*.02+.6),2.6).g,f3=nz(vec2(a*1.+wv*.05+wv2*.02+.7,x*.02),2.).g;
  float fine=smoothstep(.34,.72,f1),mid=smoothstep(.40,.66,f2),thick=smoothstep(.44,.62,f3);
  float lac=smoothstep(.50,.64,nz(vec2(a*4.+wv*.1,x*.34+.1),0.).b)*smoothstep(.06,.25,x)*smoothstep(.85,.5,x);
  float ruff=exp(-pow(abs((x-.24-wv*.16)*9.),2.));
  float v=.10+.34*fine+.42*mid+.36*thick;v*=(1.-.72*lac);v*=mix(.62,1.,smoothstep(.0,.5,abs(x-.24-wv*.16)*4.));v+=ruff*.20*(.4+mid);
  v*=smoothstep(0.,.16,x)*(1.-smoothstep(.52,1.,x)*.97);
  vec2 dir=normalize(q+1e-4),ld=normalize(-lq+vec2(0,-.35));
  float glowS=.16+1.05*pow(sat(.5+.55*dot(dir,ld)),1.7);
  vec3 c=mix(vec3(.10,.002,.004),vec3(.42,.012,.010),sat(v*1.2));c=mix(c,vec3(.62,.075,.045),pow(sat(v-.45),2.)*1.3);
  return c*v*glowS*1.15*smoothstep(pup-.012,pup+.035,r);
}
vec3 eye(vec2 uv){
  float asp=uRes.x/uRes.y;float k=asp<1.?mix(.62,1.,asp):1.;
  vec2 p=uv/uZoom/k;p-=uGaze*.35*(1.-1./max(uZoom,1.));
  vec2 g=uGaze;float x=p.x/1.95,e=sat(1.-x*x);
  float shut=uLid;float yu=mix(.90*pow(e,.72)+.05*p.x*e,-.50*e,shut),yl=mix(-.80*pow(e,.86),-.50*e-.004,shut);
  float in_=smoothstep(0.,.012,yu-p.y)*smoothstep(0.,.012,p.y-yl)*step(.0001,e);
  vec2 q=(p-g)/.80;float r=length(q);vec2 lq=(uLampUV/k-g);
  float sph=sat(1.-dot(p,p)*.26);
  float ve=abs(nz(p*vec2(.16,.24)+.2,0.).r-.5)*2.;float vein=pow(1.-sat(ve*3.),20.)*smoothstep(1.15,1.9,r);
  float glowL=.30+.95*pow(sat(.62-.42*dot(normalize(p+1e-4),normalize(uLampUV+1e-3))*-1.),1.6)*exp(-length(p-uLampUV/k)*.55);
  vec3 col=vec3(.120,.128,.136)*sph*sph*(.7+.5*nz(p*.2,1.).r)*glowL;
  col=mix(col,vec3(.10,.010,.009)*sph*glowL,vein*.35);
  col*=.35+.65*smoothstep(1.0,1.30,r);
  float pup=.50+.012*sin(uT*.9)+.008*sin(uT*2.3);
  vec3 ir=iris(q,pup,lq);col=mix(ir,col,smoothstep(.975,1.03,r));
  float su=yu-p.y,sl=p.y-yl;float lash=nz(vec2(p.x*.55+p.y*.12,.3),0.).g;
  col*=smoothstep(-.02,.42+.16*lash,su)*mix(.55,1.,smoothstep(0.,.2,sl));
  // wet light: your lamp, on the cornea
  {vec2 h=lq/.80*.52;float hl=length(h);h=h/max(hl,1e-3)*clamp(hl,.62,.80);vec2 d=q-h;float dd=length(d*vec2(1.,1.15));
   col+=STEEL*(smoothstep(.044,.030,dd)*.95+.00030/(dd*dd+.005));
  }
  col+=STEEL*.10*smoothstep(.014,.002,abs(sl-.010))*smoothstep(.35,.75,nz(vec2(p.x*.33,.7),0.).r)*e;
  col*=in_;
  // skin, almost lost in the dark
  float up=step(yu,p.y);float dd=mix(yl-p.y,p.y-yu,up);
  float crease=exp(-pow(abs((dd-.20-.05*sin(p.x*1.3+.4)-.03*x*x)*(up>.5?11.:15.)),2.));
  float tex=nz(p*vec2(.35,.75),0.).r*.7+nz(p*vec2(1.1,1.9),1.).g*.35;
  float near=exp(-length(p-uLampUV/k)*1.15);
  vec3 skin=vec3(.050,.053,.057)*(.25+tex*tex*1.4)*exp(-max(dd,0.)*1.5)*(1.-.85*crease)*(.12+1.3*near);
  skin+=STEEL*.10*exp(-pow(abs((dd-.016)*80.),2.))*tex*(.10+near)*sat(1.2-abs(x));
  col+=skin*(1.-in_)*(1.-smoothstep(.9,1.5,abs(x)));
  return col;
}

/* ---- the hall ---- */
vec3 trace(vec3 ro,vec3 rd){
  vec3 col=vec3(0),thr=vec3(1);vec3 L=uLamp;float LI=uLampI,lit=uLit,redI=0.,ze=uZE;int last=-1;float dist=0.;bool prim=true;vec3 orb=vec3(0);
  for(int b=0;b<uB;b++){
    float t=1e5;vec3 n=vec3(0,1,0);vec2 uv=vec2(0);int kind=0;// 0 wall 1 floor 2 frame 3 glass 4 back 5 rim
    {float tx=(sign(rd.x)*W-ro.x)/(abs(rd.x)<1e-5?1e-5:rd.x);float y=ro.y+rd.y*tx;
     if(y<H0&&tx>0.){t=tx;n=vec3(-sign(rd.x),0,0);uv=vec2(ro.z+rd.z*t,y);}
     else{vec2 o=vec2(ro.x,ro.y-H0),d=rd.xy;float A=max(dot(d,d),1e-7),B=dot(o,d),C=dot(o,o)-W*W;t=(-B+sqrt(max(B*B-A*C,0.)))/A;vec2 h=o+d*t;n=vec3(-h/W,0);uv=vec2(ro.z+rd.z*t,H0+W*atan(max(h.y,0.),abs(h.x)));}
     if(rd.y<0.){float tf=-ro.y/rd.y;if(tf<t){t=tf;n=vec3(0,1,0);kind=1;}}
     float zz=rd.z>0.?ze:-14.;float tz=(zz-ro.z)/(abs(rd.z)<1e-5?1e-5:rd.z);if(tz>0.&&tz<t){t=tz;n=vec3(0,0,-sign(rd.z));kind=0;uv=ro.xy+rd.xy*t;uv.x+=1.75;}}
    int mi=-1;float mr=0.;vec3 mp=vec3(0);
    for(int i=0;i<uN;i++){
      vec3 c=uM[i].xyz,mn=uMn[i].xyz;float R=uM[i].w,RO=R+FW;vec3 oc=ro-c;float bb=dot(oc,rd),cc=dot(oc,oc)-RO*RO-.03;if(bb*bb<cc||(bb>0.&&cc>0.))continue;
      float dn=dot(rd,mn),on=dot(oc,mn);
      if(i!=last){float tt=-on/dn;if(tt>1e-3&&tt<t){vec3 p=oc+rd*tt;float r=length(p);if(r<RO){t=tt;mi=i;mr=r;mp=p;n=dn<0.?mn:-mn;kind=dn>0.?4:(r>R?2:3);}}}
      vec3 dp=rd-dn*mn,op=oc-on*mn;float A=dot(dp,dp),B=dot(op,dp),C=dot(op,op)-RO*RO,D=B*B-A*C;
      if(D>0.&&A>1e-6){float tt=(-B-sqrt(D))/A;float h=on+dn*tt;if(tt>1e-3&&tt<t&&h<0.&&h>-DP){t=tt;mi=i;mp=op+dp*tt;n=normalize(mp);mr=RO;kind=5;}}
    }
    // air
    if(LI>.001){col+=thr*STEEL*LI*.0021*scat(ro,rd,t,L);
      vec3 q=L-ro;float s=dot(q,rd);if(s>0.&&s<t+.02){float d=length(q-rd*s);vec3 o=thr*STEEL*(LI*.10+.25*step(.05,LI)*uEmber)*(smoothstep(.034,.022,d)+.0006/(d*d+.0012));if(prim)orb=o;col+=o;}}
    if(redI>.001){col+=thr*vec3(1.,.020,.012)*redI*.026*scat(ro,rd,t,uRed);vec3 q=uRed-ro;float s=dot(q,rd);if(s>0.&&s<t){float d=length(q-rd*s);col+=thr*vec3(1.,.03,.02)*redI*1.1*smoothstep(.15,.05,d);}}
    dist+=t;
    if(lit>.001){
      if(prim&&window()){ // the light has to cross the room to reach you
        float te=min(t,26.),dt=te/14.,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=0.;
        for(int i=0;i<14;i++){vec3 q=ro+rd*((float(i)+j)*dt);s+=skylight(q);}
        bool out_=kind==0&&abs(n.z)>.5&&length((ro+rd*t).xy-winC().xy)<WINR;s*=out_?.3:1.;
        col+=thr*vec3(1.,.985,.955)*s*dt*.0125;col+=thr*vec3(1.,.985,.955)*.045*min(scat(ro,rd,t,winC()+vec3(0,0,.6)),1.1)*(out_?.2:1.);}
      float f=1.-exp(-t*.011);col+=thr*lit*f*(window()?vec3(.052,.057,.062):vec3(.80,.835,.86));thr*=1.-f*lit;}
    if(lit<.999){float f=1.-exp(-t*.055);col+=thr*(1.-lit)*f*vec3(.0022,.0028,.0034);thr*=1.-f*(1.-lit);}
    vec3 p=ro+rd*t;
    if(kind==0&&window()&&abs(n.z)>.5&&rd.z>0.&&length(p.xy-winC().xy)<WINR){col+=thr*morning(rd);break;}
    if(kind==0){col+=thr*surface(p,n,uv,dist,L,LI,lit,redI,b);break;}
    if(kind==1){ // black water
      float fd=exp(-dist*.10);vec2 w=p.xz;vec2 g=vec2(nz(w*.045+vec2(uT*.0045,uT*.003),1.).r-.5,nz(w*.045+.5-vec2(uT*.0035,-uT*.004),1.).b-.5);
      g+=.35*vec2(nz(w*.17+vec2(-uT*.009,uT*.006),1.).r-.5,nz(w*.17+.4+vec2(uT*.007,uT*.008),1.).b-.5);
      vec3 N=normalize(vec3(g.x*.085*fd,1.,g.y*.085*fd));
      float fr=.17+.83*pow(1.-max(-dot(rd,N),0.),4.);
      vec3 base=lit*(window()?vec3(.006,.007,.008):vec3(.085,.098,.108))+lit*(window()?.16:.50)*skylight(p);if(LI>.001)base+=STEEL*.010*LI*lampLight(p,vec3(0,1,0),L,false);
      col+=thr*base*(1.-fr);thr*=fr;ro=p+vec3(0,2e-3,0);rd=reflect(rd,N);rd.y=abs(rd.y);last=-1;prim=false;
      if(max(thr.r,thr.g)<.012)break;continue;}
    if(kind==2||kind>=4){ // steel
      vec3 mn=uMn[mi].xyz,rad=normalize(mp);vec3 N=n;float R=uM[mi].w;
      if(kind==2){float x=(mr-R)/FW*2.-1.;N=normalize(mn+rad*x*1.5);}
      float br=.75+.5*nz(vec2(atan(dot(rad,vec3(0,1,0)),dot(rad,cross(mn,vec3(0,1,0))))*1.27,mr*.9),1.).g;
      vec3 c=vec3(0);
      if(LI>.001){vec3 l=L-p;float d2=dot(l,l);l*=inversesqrt(d2);vec3 h=normalize(l-rd);float s=max(dot(N,h),0.);float vis=kind==4?.12:1.;c+=STEEL*LI*vis*br*(.05*max(dot(N,l),0.)+(prim?.55:.08)*pow(s,90.)*(kind==5?.15:1.)+.10*pow(s,9.))*(.45+.9*br*br)/(d2*.45+.35);}
      if(redI>.001){vec3 l=uRed-p;float d2=dot(l,l);l*=inversesqrt(d2);float s=max(dot(N,normalize(l-rd)),0.);c+=vec3(1.,.03,.02)*redI*(.5*pow(s,30.)+.05*max(dot(N,l),0.))*8./(d2+.5);}
      if(kind==2&&uMn[mi].w>1.5&&lit<.5){float in_=pow(sat(1.-(mr-R)/FW),2.);c+=uSpillC*.05*in_*step(length(uM[mi].xyz-uSpillP),.6);}
      if(uMn[mi].w>1.5&&uMn[mi].w<2.5&&lit<.5&&kind==2)c+=STEEL*(prim?.03:.10)*uDeep+STEEL*(prim?.28:.75)*exp(-pow(abs((mr-R-.018)*(prim?85.:45.)),2.))*uDeep;
      c+=(1.-lit)*vec3(.0035,.0042,.005)*(1.+N.y);
      if(lit>.001){vec3 rf=reflect(rd,N);c+=(window()?.32+1.3*sat(N.z)+.5*sat(-rf.x*sign(p.x)):1.)*lit*br*mix(.004,.24,pow(smoothstep(-.7,1.,rf.y),2.2))*vec3(.93,.97,1.)*(kind==4?.3:.7);}
      col+=thr*c;break;}
    // glass
    float K=uMn[mi].w;vec3 mn=uMn[mi].xyz;float R=uM[mi].w;float edge=smoothstep(R,R-.035,mr);
    if(K>9.5||(K>5.5&&K<6.5)){
      vec3 f=-mn,e1=normalize(cross(vec3(0,1,0),f)),e2=cross(f,e1);vec2 q=vec2(dot(mp,e1),dot(mp,e2))/R;
      vec3 c=vec3(0);
      if(K<9.5){if(prim)col=mix(col,(col-orb)*.10+orb,edge);if(uPup<.995)c=iris(q,uPup,uLampUV*.8)*(1.-smoothstep(.95,1.,uPup));}
      else{
        c=reflection(K,q)*uGlass;
        float r=length(q);c*=mix(.10,1.,smoothstep(1.,.80,r+.10*q.y));
        // a little of the room on the glass
        vec3 rr=reflect(rd,mn);vec3 q2=L-p;float s=dot(q2,rr);if(s>0.){float d=length(q2-rr*s);c+=STEEL*LI*(.010*smoothstep(.045,.03,d)+.00035/(d*d+.01));}
        c*=exp(-max(dist-5.,0.)*(prim?.075:.13));}
      col+=thr*c*edge;break;}
    if(K>1.5&&K<2.5&&b>=uB-1&&uB>8)col+=thr*vec3(1.,.02,.012)*1.6*uDeep;
    thr*=(K>1.5&&K<2.5?vec3(.93,.95,.96):mix(vec3(.90,.925,.935),vec3(.74,.77,.79),window()?0.:lit))*mix(.35,1.,edge);
    if(prim){
      if(K>.5&&K<1.5){rd=normalize(p-uRoLag);L=uLampLag;}
      else if(K>2.5&&K<3.5){lit=1.;LI=0.;ze=400.;}
      else if(K>3.5&&K<4.5)redI=1.;
      else if(K>4.5&&K<5.5){L=uLampAhead;LI=uAheadI;}
    }
    ro=p;rd=reflect(rd,mn);last=mi;prim=false;
  }
  return col;
}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*uRes)/(.5*uRes.y);vec3 c;
  if(uReveal<=.001||(uReveal<9.&&length(uv)>uReveal+.02))c=vec3(0);
  else if(uEye==1)c=eye(uv);
  else{vec2 s=uv-uShift;c=trace(uRo,normalize(uF*uFoc+uR*s.x+uU*s.y));
    float asp=uRes.x/uRes.y;
    // keep the side with the words quiet
    float a=asp>1.?smoothstep(.30,-.75,uv.x*uSide/asp):smoothstep(.0,-.42,uv.y);
    c*=1.-uSideAmt*a*mix(.86,.70,uLit);
    c*=1.-uLit*.55*smoothstep(.45,1.,uv.y);
    if(uLid>.001){float x=uv.x/asp;float e=1.-x*x*.55;float yy=mix(1.35,-.02,uLid)*e;c*=smoothstep(0.,.05,yy-abs(uv.y+.10*uLid));}
    if(uReveal<9.)c*=smoothstep(uReveal+.015,uReveal-.015,length(uv));}
  c=aces(c*1.12);c=pow(c,vec3(1./2.2));
  float d=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  O=vec4(c+(d-.5)/255.,1);
}
