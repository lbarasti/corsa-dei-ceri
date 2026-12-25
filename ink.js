/* The look: ink and coloured pencil on paper.
   Inspired by Little City (github.com/yaoderek/littlecity.io, MIT, Derek Yao): its palette, stepped tones,
   and pen lines drawn where the "ink group" changes. This is a small independent implementation.
   Every vertex carries colour, pattern, ink group and tint; pass 1 writes colour + (normal, group, depth), pass 2 inks it. */
(function () {
  const T = THREE;
  const PAL = { ink: '#3a2f2a', paper: '#f2ede3', grass: '#b9dc94', grassHigh: '#d6eeae', dirt: '#dcc39c', path: '#f3e8d0', plaza: '#ece3d1', stone: '#f4eee3', stoneShade: '#dfd5c5', wood: '#c99764', white: '#fdfaf3', glass: '#7b96cf', leaf: '#9bcd76', leafDark: '#6fab62', cypress: '#5f9560', trunk: '#9a6b4a', brick: '#d98a6c', red: '#d8432f', gold: '#e9b949', metal: '#4b4a55', dark: '#4a3a34', skin: '#f3c6a0' };
  const PAT = { crowdroad: 17, shutter: 11, archwin: 12, arch: 13, archdoor: 14, rose: 15, bifora: 16, brick: 18, thatch: 19, bank: 20, none: 0, plaster: 1, stone: 2, tiles: 3, paving: 4, grass: 5, leaves: 6, wood: 7, cero: 8, dirt: 9, glass: 10 };

  /* Mesh builder: everything static is baked into one mesh */
  class Builder {
    constructor() { this.p = []; this.n = []; this.c = []; this.d = []; this.u = []; this.i = []; this.m = new T.Matrix4(); this.k = 1; this.dw = this.dh = 0; this.set('#ffffff', 0); }
    at(x, y, z, ry = 0, sx = 1, sy = sx, sz = sx) { this.m.compose(new T.Vector3(x, y, z), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), ry), new T.Vector3(sx, sy, sz)); return this; }
    set(col, pat = 0, tint = 0) { this.col = Builder.color(col); this.pat = pat; this.tint = tint; this.k = (this.k * 7 + 13) % 1999; return this; }
    vert(x, y, z, nx, ny, nz, u = 0, v = 0) {
      const e = this.m.elements; let a = e[0] * nx + e[4] * ny + e[8] * nz, b = e[1] * nx + e[5] * ny + e[9] * nz, c = e[2] * nx + e[6] * ny + e[10] * nz; const l = Math.hypot(a, b, c) || 1;
      this.p.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]); this.n.push(a / l, b / l, c / l);
      this.c.push(this.col.r, this.col.g, this.col.b); this.d.push(this.pat, this.k, this.tint); this.u.push(u, v, this.dw, this.dh); return this.p.length / 3 - 1;
    }
    /* a drawn-on opening (window, arch, door) on a wall facing +z; style picks the variant */
    decal(pat, x, y, z, w, h, col, style = 0) { this.set(col, pat, style); this.dw = w; this.dh = h; const a = x - w / 2, b = x + w / 2; this.face([a, y, z, -w / 2, 0], [b, y, z, w / 2, 0], [b, y + h, z, w / 2, h], [a, y + h, z, -w / 2, h]); this.dw = this.dh = 0; return this; }
    face(...q) { // flat polygon, counter-clockwise from outside
      const [a, b, c] = q, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1;
      const i = q.map(p => this.vert(p[0], p[1], p[2], nx / l, ny / l, nz / l, p[3], p[4])); for (let k = 1; k < i.length - 1; k++) this.i.push(i[0], i[k], i[k + 1]); return this;
    }
    box(x, y, z, w, h, d) { // y is the bottom
      const a = x - w / 2, b = x + w / 2, e = y + h, f = z - d / 2, g = z + d / 2;
      return this.face([a, y, g], [b, y, g], [b, e, g], [a, e, g]).face([b, y, f], [a, y, f], [a, e, f], [b, e, f]).face([b, y, g], [b, y, f], [b, e, f], [b, e, g]).face([a, y, f], [a, y, g], [a, e, g], [a, e, f]).face([a, e, g], [b, e, g], [b, e, f], [a, e, f]).face([a, y, f], [b, y, f], [b, y, g], [a, y, g]);
    }
    gable(x, y, z, w, h, d, o = 0.45) { // ridge along x, with a little thickness
      const a = x - w / 2 - o * 0.6, b = x + w / 2 + o * 0.6, g = z + d / 2 + o, f = z - d / 2 - o, dy = -o * h / (d / 2), t = 0.22, r = y + h;
      return this.face([a, y + dy + t, g], [b, y + dy + t, g], [b, r + t, z], [a, r + t, z]).face([b, y + dy + t, f], [a, y + dy + t, f], [a, r + t, z], [b, r + t, z])
        .face([a, y + dy, g], [b, y + dy, g], [b, y + dy + t, g], [a, y + dy + t, g]).face([b, y + dy, f], [a, y + dy, f], [a, y + dy + t, f], [b, y + dy + t, f])
        .face([b, y + dy, g], [b, y + dy, f], [b, y + dy + t, f], [b, r + t, z], [b, y + dy + t, g]).face([a, y + dy, f], [a, y + dy, g], [a, y + dy + t, g], [a, r + t, z], [a, y + dy + t, f]);
    }
    lathe(prof, seg = 8, smooth = true, x = 0, y = 0, z = 0) { // prof: [radius, height] from bottom to top
      const P = (j, r, h) => { const a = (j + 0.5) / seg * Math.PI * 2; return [x + r * Math.sin(a), y + h, z + r * Math.cos(a)]; };
      let H = 0; const vs = prof.map((p, i) => i ? H += Math.hypot(p[0] - prof[i - 1][0], p[1] - prof[i - 1][1]) : 0);
      for (let i = 0; i < prof.length - 1; i++) {
        const [r0, h0] = prof[i], [r1, h1] = prof[i + 1];
        for (let j = 0; j < seg; j++) {
          const q = [P(j, r0, h0), P(j + 1, r0, h0), P(j + 1, r1, h1), P(j, r1, h1)], uv = [[0, vs[i] / H], [1, vs[i] / H], [1, vs[i + 1] / H], [0, vs[i + 1] / H]];
          if (!smooth) { q.forEach((p, n) => p.push(...uv[n])); if (r0 < 1e-3) q.splice(0, 1); else if (r1 < 1e-3) q.splice(3, 1); this.face(...q); continue; }
          const nr = i2 => { const a = prof[Math.max(0, i2 - 1)], b = prof[Math.min(prof.length - 1, i2 + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
          const N0 = nr(i), N1 = nr(i + 1), id = q.map((p, n) => { const a = (j + (n === 1 || n === 2 ? 1.5 : 0.5)) / seg * Math.PI * 2, N = n < 2 ? N0 : N1; return this.vert(p[0], p[1], p[2], N[0] * Math.sin(a), N[1], N[0] * Math.cos(a)); });
          this.i.push(id[0], id[1], id[2], id[0], id[2], id[3]);
        }
      } return this;
    }
    ball(x, y, z, r, ry = r, seg = 10) { const a = []; for (let i = 0; i <= 6; i++) { const t = -Math.PI / 2 + Math.PI * i / 6; a.push([Math.max(0, r * Math.cos(t)), ry * Math.sin(t)]); } return this.lathe(a, seg, true, x, y, z); }
    geo() {
      const g = new T.BufferGeometry(), A = (n, a, s) => g.setAttribute(n, new T.Float32BufferAttribute(a, s));
      A('position', this.p, 3); A('normal', this.n, 3); A('aCol', this.c, 3); A('aDat', this.d, 3); A('uvd', this.u, 4); g.setIndex(this.i); return g;
    }
  }

  const CC = {}; Builder.color = c => CC[c] || (CC[c] = new T.Color().setStyle(c, T.LinearSRGBColorSpace));

  const uni = { crowd: { value: 0 }, sun: { value: new T.Vector3(0.36, 0.68, 0.62).normalize() }, shadowMap: { value: null }, shadowM: { value: new T.Matrix4() }, time: { value: 0 } };
  const NOISE = `float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}`;
  const vs = `in vec3 aCol,aDat; in vec4 uvd;
  #ifdef INST
  in float iInk; in vec3 iTint;
  #endif
  out vec3 vC,vN,vW,vVN; out vec4 vU; flat out float vP,vK,vS; out float vD;
  void main(){ mat4 M=modelMatrix; vC=aCol; vK=aDat.y; vP=aDat.x; vU=uvd; vS=aDat.z;
  #ifdef INST
    M=M*instanceMatrix; float hq=fract(iInk*.6180); vC=aDat.z>1.5?(hq<.34?aCol:hq<.6?vec3(.25,.19,.17):hq<.74?vec3(.62,.44,.27):hq<.84?vec3(.72,.69,.66):hq<.93?vec3(.8,.62,.36):aCol*1.25):mix(aCol,aCol*iTint,aDat.z); vK=mod(aDat.y+iInk,1999.);
  #endif
    vec4 w=M*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(M)*normal); vVN=mat3(viewMatrix)*vN; vec4 v=viewMatrix*w; vD=-v.z; gl_Position=projectionMatrix*v; }`;
  const fs = `precision highp float; precision highp int;
  layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
  in vec3 vC,vN,vW,vVN; in vec4 vU; flat in float vP,vK,vS; in float vD;
  uniform vec3 sun; uniform float crowd; uniform sampler2D shadowMap; uniform mat4 shadowM;
  ${NOISE}
  float line(float x,float w){float f=abs(fract(x)-.5)*2.;float a=fwidth(x)*2.;return 1.-smoothstep(w,w+a+.001,1.-f);}
  float shade(vec3 n){ vec4 q=shadowM*vec4(vW+n*.09,1.); vec3 c=q.xyz*.5+.5; if(any(lessThan(c.xy,vec2(.01)))||any(greaterThan(c.xy,vec2(.99)))) return 1.;
    float s=0.; vec2 t=1./vec2(textureSize(shadowMap,0)); for(int i=0;i<4;i++){vec2 o=vec2(i&1,i>>1)*1.4-.7; s+=step(c.z-.0012,texture(shadowMap,c.xy+o*t).r);} return s*.25; }
  void main(){
    vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; int p=int(vP+.5); vec3 c=vC; float mk=0.; // mk: pencil marks
    float near=1.-smoothstep(45.,120.,vD);
    vec2 wall=vec2(dot(vW.xz,normalize(vec2(-n.z,n.x)+1e-5)),vW.y);
    if(p==1){ mk=smoothstep(.8,.86,vn(wall*vec2(2.2,5.)))*.1; }
    else if(p==2){ float r=floor(wall.y/.5); float a=line(wall.y/.5,.05),b=line(wall.x/1.1+hash(vec2(r,3.))*.8+.5*r,.03); mk=max(a,b)*.24*smoothstep(.25,.6,vn(wall*.7)); c*=1.-.06*hash(vec2(floor(wall.x/1.1+hash(vec2(r,3.))*.8+.5*r+.5),r)); }
    else if(p==3){ float s=vW.y/.24; float r=floor(s); mk=line(s,.12)*.3; mk=max(mk,line(wall.x/.42+.5*mod(r,2.),.07)*.2); c*=1.-.1*hash(vec2(floor(wall.x/.42+.5*mod(r,2.)+.5),r)); }
    else if(p==4){ vec2 g=vW.xz/1.6; mk=max(line(g.x+vn(g*2.)*.06,.03),line(g.y+vn(g*2.+9.)*.06,.03))*.2; c*=1.-.05*hash(floor(g+.5)); }
    else if(p==5){ float b=vn(vW.xz*.05)*.6+vn(vW.xz*.16)*.4; c=mix(c,c*vec3(.86,.93,.8),smoothstep(.45,.62,b)); vec2 g=vW.xz*1.1; vec2 i=floor(g),f=fract(g)-.5; f.x+=(hash(i)-.5)*.6+f.y*.25*(hash(i+3.)-.5); mk=(1.-smoothstep(.02,.05+fwidth(g.x),abs(f.x)))*step(abs(f.y),.2)*step(.68,hash(i+7.))*.4; }
    else if(p==6){ float b=vn(vec2(vW.x+vW.z,vW.y)*2.6); mk=smoothstep(.06,.0,abs(b-.5))*.16; }
    else if(p==7){ mk=line(wall.x/.3,.08)*.25; }
    else if(p==8){ vec2 u=vec2(abs(vU.x-.5),vU.y); vec3 gold=vec3(.83,.63,.27); float fr=max(step(.41,u.x),step(.455,abs(u.y-.5))); vec2 q=vec2(u.x*3.2,fract(u.y*5.)-.5); float s2=abs(length(q-vec2(.42,.12))-.26), s3=abs(length(q-vec2(.1,-.2))-.16), lf=abs(q.x-.55-.2*sin(q.y*6.283)); float o=step(min(min(s2,s3),lf),.055); if(vS>.5) c=mix(c,vS>1.5?vec3(.62,.2,.14):c*1.25,step(u.x,.36)*step(abs(u.y-.5),.42)); c=mix(c,gold,max(o*.75*step(u.x,.36),fr*.85)); }
    else if(p==9){ mk=smoothstep(.76,.84,vn(vW.xz*3.))*.16; c*=1.-.06*vn(vW.xz*.5); }
    else if(p==10){ c=mix(c,vec3(.85,.92,1.),step(.62,fract((wall.x+wall.y)*.55))*.55); }
    else if(p==17){ vec2 g=vW.xz/1.6; mk=max(line(g.x,.03),line(g.y,.03))*.18*vS; vec2 q=vW.xz/.62; vec2 i=floor(q); float r=hash(i); float on=step(length(fract(q)-.5),.44)*step(r,crowd*1.15)*smoothstep(60.,125.,vD); vec3 a=r*7.3<2.2*crowd?vec3(.95,.76,.2):r*7.3<4.2*crowd?vec3(.3,.45,.75):vec3(.3,.25,.25); if(fract(r*37.)<.45) a=vec3(.45,.3,.22); else if(fract(r*37.)<.62) a=vec3(.96,.93,.88); c=mix(c,a,on); }
    else if(p==18){ float r=floor(wall.y/.16); mk=max(line(wall.y/.16,.1),line(wall.x/.42+.5*mod(r,2.),.06))*.22; c*=1.-.09*hash(vec2(floor(wall.x/.42+.5*mod(r,2.)+.5),r)); }
    else if(p==19){ mk=smoothstep(.55,.8,vn(vec2(wall.x*7.,vW.y*1.1)))*.24+line(vW.y/.7+vn(wall*2.)*.2,.1)*.2; }
    else if(p>=11&&p<=16){ // openings drawn on the wall
      vec2 u=vU.xy, d=vU.zw; float hw=d.x*.5; vec3 dark=vec3(.29,.24,.24), glass=vec3(.44,.54,.75), stone=c; bool ar=p!=11&&p!=15; float ay=ar?d.y-hw:d.y; float e= p==15? hw-length(u-vec2(0.,hw)) : (ar&&u.y>ay? hw-length(u-vec2(0.,ay)) : min(hw-abs(u.x),ar?9.:min(u.y,d.y-u.y))); 
      if(e<0.) discard; int st=int(vS+.5); float gl=step(.6,fract((u.x+u.y)*.6))*.4;
      if(p==11){ float sw=d.x*.25; if(abs(u.x)>hw-sw&&st!=1){ mk=max(line(u.y/.15,.12),0.)*.3; if(e<.05) mk=.35; } else { vec2 q=vec2(u.x,u.y); float f=(st==1?hw:hw-sw); float b=min(f-abs(q.x),min(q.y,d.y-q.y)); if(st==0){ c=b<.1?vec3(.8,.72,.6):dark; if(b>=.1&&q.x>0.) c=vC*.95,mk=line(q.x/.16,.1)*.3; } else { c=b<.11?vec3(.96,.93,.86):mix(glass,vec3(.85,.92,1.),gl); if(b>=.11&&(abs(q.x)<.035||abs(q.y-d.y*.62)<.035)) c=vec3(.96,.93,.86); } } }
      else if(p==12){ if(e<.2){ c=stone; float an=u.y>ay?atan(u.x,u.y-ay)*hw/.34:u.y/.4; mk=line(an,.08)*.3; if(e>.16) mk=.6; } else { c=st==0?dark:mix(glass,vec3(.85,.92,1.),gl); if(st==1&&(abs(u.x)<.04||line(u.y/.8,.09)>.5)) c=vec3(.93,.9,.84); } }
      else if(p==13){ float t=min(.5,hw*.17); if(e<t){ c=stone; float an=u.y>ay?atan(u.x,u.y-ay)*hw/.5:u.y/.55; mk=line(an,.06)*.3; if(e>t-.05) mk=.55; } else c=mix(dark*1.25,dark,smoothstep(0.,d.y,u.y)); }
      else if(p==14){ float t=min(.32,hw*.24); if(e<t){ c=vec3(.93,.89,.81); float an=u.y>ay?atan(u.x,u.y-ay)*hw/.3:u.y/.36; mk=line(an,.07)*.3; } else { mk=line(u.x/.24,.1)*.32; if(abs(u.x)<.03||abs(u.y-ay)<.05) mk=.6; } }
      else if(p==15){ vec2 q=u-vec2(0.,hw); float R=length(q)/hw, A=atan(q.y,q.x); if(R>.84) c=stone; else if(R<.2) c=vec3(.95,.9,.8); else { c=mix(vec3(.3,.42,.72),vec3(.75,.35,.3),step(.5,fract(A*6./6.283))); if(abs(fract(A*12./6.283)-.5)>.4||abs(R-.55)<.03) c=stone; } }
      else { vec2 q=vec2(abs(u.x)-hw*.45,u.y); float r2=hw*.36, b2=u.y>ay-.15*hw? r2-length(q-vec2(0.,ay-.15*hw)) : r2-abs(q.x); if(b2>0.&&u.y>.12) c=st==0?dark:mix(glass,vec3(.85,.92,1.),gl); else { c=stone; if(abs(b2)<.03) mk=.5; } }
      wall=u; }
    float l=dot(n,sun), sh=shade(n); 
    float t= l>.62?1.: l>.32?.93: l>.02?.84: l>-.4?.76:.7; if(p==6) t=mix(1.,t,.75);
    if(l>.02) t=min(t,mix(.82,1.,smoothstep(.3,.7,sh)));
    float dark=1.-t; vec3 ax=abs(n); vec2 hp= ax.y>.7?vW.xz: vec2(wall);
    float hs=(hp.x+hp.y)*2.7+hash(vec2(vK,1.))*3.+vn(hp*1.5)*.35; float hatch=line(hs,.16)*smoothstep(.1,.24,dark)*(ax.y>.7?.06:.11)*near;
    c*=mix(vec3(1.),vec3(.8,.79,.93),dark*2.1)*mix(1.,t,.55);
    c*=1.-mk*near*(1.-.4*dark); c*=1.-hatch;
    c=mix(c,c*vec3(1.04,1.,.92),step(.6,l)*.7);
    vec3 haze=vec3(.94,.925,.875); c=mix(c,haze,smoothstep(300.,1900.,vD)*.7);
    o0=vec4(c,1.); o1=vec4(normalize(vVN).xy,vK+1.,vD); }`;
  function material(inst) {
    return new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: vs, fragmentShader: fs, uniforms: uni, side: T.DoubleSide, defines: inst ? { INST: 1 } : {} });
  }

  const comp = `precision highp float; out vec4 o; in vec2 v; uniform sampler2D a,b; uniform vec2 px; uniform float wt,pitch; uniform vec2 off;
  ${NOISE}
  float edge(vec2 u,float w){ vec4 c=texture(b,u); float e=0.; vec2 d=px*w;
    vec4 l=texture(b,u-vec2(d.x,0)),r=texture(b,u+vec2(d.x,0)),t=texture(b,u+vec2(0,d.y)),s=texture(b,u-vec2(0,d.y));
    float D=max(c.w,.001), far=1.-smoothstep(40.,420.,D);
    vec4 q[4]=vec4[4](l,r,t,s); for(int i=0;i<4;i++){ vec4 m=q[i]; float dm=min(D,m.w<.001?1e4:m.w);
      float f=1.-smoothstep(40.,520.,dm);
      if((c.z<.5)!=(m.z<.5)) e=max(e,.75); else if(abs(m.z-c.z)>.5) e=max(e,.22+.78*f); 
      e=max(e,(1.-smoothstep(.8,.9,dot(vec3(c.xy,sqrt(max(0.,1.-dot(c.xy,c.xy)))),vec3(m.xy,sqrt(max(0.,1.-dot(m.xy,m.xy)))))))*.6*f*step(.5,c.z)*step(.5,m.z)); }
    if(c.z>.5){ float k=max(abs(l.w+r.w-2.*c.w),abs(t.w+s.w-2.*c.w))/D; e=max(e,smoothstep(.05,.1,k)*(.3+.7*far)); }
    return e; }
  void main(){ vec2 wob=(vec2(vn(v/px*.02),vn(v/px*.02+40.))-.5)*px*2.2*wt; vec2 u=v+wob; vec4 g=texture(b,u); vec3 c=texture(a,u).rgb;
    if(g.z<.5){ float y=clamp(v.y+pitch,0.,1.4); vec2 q=vec2(v.x*px.y/px.x,v.y)*2.6+off; float w=vn(q)*.55+vn(q*2.3)*.3+vn(q*5.1)*.15; c=mix(vec3(.985,.93,.82),vec3(.72,.85,.93),smoothstep(.35,1.05,y+w*.28)); c=mix(c,vec3(.99,.97,.92),smoothstep(.52,.62,w)*.65); c*=1.-.05*smoothstep(.04,.0,abs(w-.57)); }
    float e=(edge(u,wt)+edge(u+px*.35*wt,wt))*.5; float pr=.78+.22*vn(v/px*.09); c=mix(c,vec3(.227,.184,.165),e*pr*.92);
    vec2 f=v/px/max(1.,wt*.8); float gr=vn(f*.9)*.6+hash(floor(f))*.4; c*=.955+.07*gr; 
    vec2 z=v-.5; c=mix(c,vec3(.95,.93,.89),smoothstep(.5,.78,length(z))*.35);
    o=vec4(c,1.); }`;

  class Ink {
    constructor(canvas) {
      const r = this.r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
      if (!r.capabilities.isWebGL2) throw new Error('WebGL 2 is needed'); r.outputColorSpace = T.LinearSRGBColorSpace; r.autoClear = true; r.setClearColor(0, 0);
      const s = this.sh = new T.WebGLRenderTarget(2048, 2048, { magFilter: T.NearestFilter, minFilter: T.NearestFilter }); s.depthTexture = new T.DepthTexture(2048, 2048, T.UnsignedIntType);
      uni.shadowMap.value = s.depthTexture; this.sun = new T.OrthographicCamera(-48, 48, 48, -48, 1, 260); this.sun.layers.set(0); this.depthMat = new T.MeshBasicMaterial({ side: T.DoubleSide });
      this.rt = new T.WebGLMultipleRenderTargets(4, 4, 2, { minFilter: T.NearestFilter, magFilter: T.NearestFilter });
      this.rt.texture[0].minFilter = this.rt.texture[0].magFilter = T.LinearFilter; this.rt.texture[1].type = T.HalfFloatType;
      this.cu = { a: { value: this.rt.texture[0] }, b: { value: this.rt.texture[1] }, px: { value: new T.Vector2() }, wt: { value: 1 }, pitch: { value: 0 }, off: { value: new T.Vector2() } };
      this.qs = new T.Scene(); this.qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: this.cu, depthTest: false, vertexShader: 'out vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: comp })); m.frustumCulled = false; this.qs.add(m);
    }
    size(w, h, dpr) { this.r.setPixelRatio(dpr); this.r.setSize(w, h, false); const W = Math.floor(w * dpr), H = Math.floor(h * dpr); this.rt.setSize(W, H); this.cu.px.value.set(1 / W, 1 / H); this.cu.wt.value = Math.max(0.8, dpr * 0.78); }
    render(scene, cam, focus) {
      const S = this.sun; const st = 96 / 2048 * 8, f = focus.clone(); f.x = Math.round(f.x / st) * st; f.y = Math.round(f.y / st) * st; f.z = Math.round(f.z / st) * st;
      S.position.copy(f).addScaledVector(uni.sun.value, 130); S.lookAt(f); S.updateMatrixWorld(); uni.shadowM.value.multiplyMatrices(S.projectionMatrix, S.matrixWorldInverse);
      uni.shadowMap.value = null; scene.overrideMaterial = this.depthMat; this.r.setRenderTarget(this.sh); this.r.clear(); this.r.render(scene, S); scene.overrideMaterial = null; uni.shadowMap.value = this.sh.depthTexture;
      this.r.setRenderTarget(this.rt); this.r.clear(); this.r.render(scene, cam); this.r.setRenderTarget(null);
      const d = cam.getWorldDirection(new T.Vector3()); this.cu.pitch.value = d.y * 1.2; this.cu.off.value.set(Math.atan2(d.x, d.z) * 2, d.y * 3); this.r.render(this.qs, this.qc);
    }
  }
  window.InkKit = { Ink, Builder, material, PAL, PAT, uni };
})();
