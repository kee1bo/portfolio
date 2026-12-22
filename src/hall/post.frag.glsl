#version 300 es
precision highp float;out vec4 O;uniform sampler2D uS;uniform vec2 uIn,uOut;uniform float uT,uLit;
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){vec2 uv=gl_FragCoord.xy/uOut,p=1./uIn;
 vec3 m=textureLod(uS,uv,0.).rgb;
 float a=lum(textureLod(uS,uv+vec2(-.5,-.5)*p,0.).rgb),b=lum(textureLod(uS,uv+vec2(.5,-.5)*p,0.).rgb),c=lum(textureLod(uS,uv+vec2(-.5,.5)*p,0.).rgb),d=lum(textureLod(uS,uv+vec2(.5,.5)*p,0.).rgb),e=lum(m);
 float lo=min(e,min(min(a,b),min(c,d))),hi=max(e,max(max(a,b),max(c,d)));vec3 col=m;
 if(hi-lo>max(.02,hi*.08)){vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float r=max((a+b+c+d)*.03,.008);g=clamp(g/(min(abs(g.x),abs(g.y))+r),-8.,8.)*p;
  vec3 A=.5*(textureLod(uS,uv+g*(-1./6.),0.).rgb+textureLod(uS,uv+g*(1./6.),0.).rgb),B=A*.5+.25*(textureLod(uS,uv-g*.5,0.).rgb+textureLod(uS,uv+g*.5,0.).rgb);float l=lum(B);col=(l<lo||l>hi)?A:B;}
 vec3 bl=textureLod(uS,uv,3.).rgb*.3+textureLod(uS,uv,4.).rgb*.3+textureLod(uS,uv,5.).rgb*.25+textureLod(uS,uv,6.).rgb*.15;
 col+=bl*bl*.34*(1.-uLit);
 vec2 v=uv-.5;col*=1.-dot(v,v)*.42*(1.-uLit*.7);
 float n=fract(sin(dot(gl_FragCoord.xy+fract(uT)*61.,vec2(12.9898,78.233)))*43758.5453);
 O=vec4(col+(n-.5)*mix(.020,.012,uLit),1);}
