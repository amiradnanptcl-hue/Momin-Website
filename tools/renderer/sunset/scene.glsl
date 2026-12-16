#version 330
uniform vec3 eye;
uniform vec3 hero;
uniform sampler2D noiseMap;
uniform float clock;
in vec3 pos, normal, color;
flat in int mat;
out vec4 out_color;
const vec3 sun=vec3(.234,.103,-.9667);
float tex(vec2 p){return textureLod(noiseMap,p/512.,0.).r;}
float cloud(vec2 p){
  return tex(p)*.54+tex(p*2.7)*.28+tex(p*5.6)*.14+tex(p*14.)*.06;
}
vec3 sky(vec3 d){
  float h=max(0.,d.y);
  float u=distance(d,sun);
  vec3 a=mix(vec3(1.,.29,.173), vec3(1.,.111,.4),smoothstep(.03,.29,h));
  a=mix(a,vec3(.311,.063,.411),smoothstep(.235,.51,h));
  a=mix(a,vec3(.038,.021,.148),smoothstep(.4,.88,h));
  a+=vec3(.48,.45,.06)*exp(-u*4.);
  float m=cloud(vec2(8.*d.x+h*8.,50.*h+21.7));
  a=mix(a,a*vec3(.54,.32,.79)+vec3(.14,.01,.075),smoothstep(.545,.85,m)*smoothstep(.045,.22,h));
  a+=vec3(.6,.156,.125)*smoothstep(.49,.53,m)*(1.-smoothstep(.52,.61,m))*smoothstep(.10,.27,h);
  a+=vec3(.91,.55,.09)*(1.-smoothstep(.071,.073,u));
  return a;
}
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float line(float x,float w,float delta){return 1.-smoothstep(w-delta,w+delta,abs(x));}
void main() {
  vec3 d=normalize(pos-eye);
  float depth=distance(pos,eye);
  if(mat==99){ out_color=vec4(sky(d),1.); return;}
  vec3 n=normalize(normal);
  if(dot(n,d)>0.)n=-n;
  float nd=max(0.,dot(sun,n));
  float spec=pow(max(0.,dot(sun,reflect(d,n))),39.);
  float fres=pow(max(0.,1.-abs(dot(n,d))),3.);
  vec3 r=reflect(d,n);
  float u=length(sun-d);
  vec3 c=color;
  vec3 shadow=vec3(.03,.019,.088),day=vec3(1.,.6,.31);
  float glow=exp(-u*3.3);
  if(mat==7){
    float x=pos.x-5.4*sin(-pos.z*.029-.35);
    vec2 uv=pos.xz;
    float grit=texture(noiseMap,uv*vec2(1.29,.74)).r;
    float rough=tex(uv*vec2(5.,.9));
    float reflection=exp(-abs(d.x-sun.x)*7.);
    float roadlight=reflection*(.4+.38*grit+.34*rough);
    float delta=clamp(fwidth(x)*.6,.002,.16);
    float stripe=line(abs(x)-6.4,.095,delta)+line(abs(x)-2.066,.083,delta)*(1.-smoothstep(3.52,3.7,mod(-pos.z,9.)));
    float sunlit=1.-.6*line(mod(pos.z+.32*x,16.)-9.,.09,delta);
    c=mix(vec3(.105,.062,.175),vec3(.37,.144,.27),.51*grit+.36*rough);
    c+=vec3(.43,.093,.022)*roadlight;
    c+=stripe*(vec3(.44,.298,.307)+day*roadlight*.64);
    c+=vec3(1.,.68,.25)*line(abs(x)-6.14,.025,delta);
    c*=sunlit*(.8+.2*rough);
    vec3 rel=pos-hero;
    float ao=exp(-pow(abs(rel.x)*.74,2.)-pow(abs(rel.z)*.4,4.));
    c*=mix(1.,.095,ao);
    float tail=exp(-abs(abs(rel.x-.10*(rel.z-2.))-.64)*5.6)*exp(-abs(rel.z-2.)*.71);
    c+=vec3(.88,.014,.082)*tail*(.21+rough*.78);
    c+=vec3(.77,.18,.1)*exp(-abs(abs(x)-5.33)*1.42)*pow(max(0.,cos((pos.z+6.*sign(x))*.2327)),6.)*.41;
    c+=vec3(1.,.285,.065)*pow(max(dot(r,sun),0.),165.)*(.4+grit*.74);
  }else if(mat==8){
    float waves=tex(pos.xz*vec2(.28,1.37))*.71+tex(pos.xz*.08)*.3;
    c=vec3(.16,.057,.28)+vec3(.83,.114,.097)*waves;
    c+=vec3(1.5,.78,.13)*exp(-abs(d.x-sun.x)*6.)*smoothstep(.29,.75,waves);
  }else if(mat==9){
    vec2 a=vec2(abs(n.z)>.6?pos.x:pos.z,pos.y);
    vec2 window=a/vec2(2.,3.1);
    vec2 w=fract(window);
    float shine=hash(floor(window)+floor(pos.zx*.001));
    c=c*(.47+nd*.64+max(0.,n.x)*.6);
    c+=vec3(.11,.043,.09)*step(.76,w.y);
    float b=step(.19,w.x)*step(.25,w.y)*step(w.y,.73);
    c+=b*(step(.69,shine)*vec3(1.16,.55,.185)*(.58+shine*.46)+step(shine,.09)*vec3(.06,.41,.73));
  }else if(mat==10){
    c=c*(.53+nd*.59)+vec3(.19,.038,.033)*glow;
  }else if(mat==5||mat==6){
    if(mat==6)c*=.96+.35*smoothstep(2.2,2.4,clock)*(1.-smoothstep(2.65,2.9,clock));
  }else{
    // Environment reflected in the clear coat, including passing lamp posts.
    float road=1.-smoothstep(-.1,.2,r.y);
    vec3 env=mix(sky(r),vec3(.125,.054,.151),road);
    float panel=pos.z+7.*r.z/(abs(r.x)+.25);
    float streak=pow(max(0.,cos(panel*.2327)),90.)*smoothstep(0.,.22,r.y);
    env=mix(env,vec3(.11,.06,.145),step(.61,tex(vec2(r.x*9.+panel*.13,2.)))*(1.-smoothstep(.16,.39,r.y)));
    env+=vec3(1.,.67,.42)*streak;
    if(mat==1){
      float top=smoothstep(.07,.98,n.y);
      c=color*(vec3(.29,.17,.54)+nd*day+.16*top)+vec3(.025,.015,.063);
      c+=env*(.139+.72*fres+.2*top)+day*spec*1.34;
      c+=vec3(.26,.026,.026)*line(pos.y-hero.y-.4,.012,.025);
      c+=vec3(1.,.52,.14)*pow(max(dot(r,sun),0.),250.);
    }else if(mat==2){
      c=vec3(.013,.025,.085)+env*(.26+.44*fres);
    }else if(mat==3){
      c=color*(.19+.69*nd)+env*(.08+color.r*.92);
    }else{
      c=color*(.58+.63*nd)+env*(.025+fres*.22);
    }
  }
  float haze=1.-exp(-max(0.,depth-9.)*.00255);
  vec3 distant=mix(vec3(.682,.214,.456),vec3(1.16,.492,.156),glow);
  c=mix(c,distant,haze);
  c+=vec3(.6,.191,.077)*pow(glow,3.)*smoothstep(7.,68.,depth);
  out_color=vec4(c,1.);
}
