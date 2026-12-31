// Loads model/body.*.bin into three.js meshes with a muscle-fibre material. World units: 1 = 100 mm, y up, front = +z.
import * as T from 'three';
const vary = `varying vec3 vF; varying float vT; varying float vA; varying vec3 vP;`;
const noise = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fib(vec3 q){vec3 w=vec3(q.x*.0045,q.yz+2.2*(n3(q*vec3(.012,.05,.05))-.5));float a=n3(w*vec3(1.,.20,.20)),b=n3(w*vec3(1.5,.52,.52)+7.),c=n3(w*vec3(2.5,1.25,1.25)+19.);return a*.45+b*.36+c*.19;}`;

export function material(kind, U) {
  const muscle = kind === 'muscle';
  const m = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: muscle ? .46 : kind === 'bone' ? .62 : .55, metalness: 0, clearcoat: muscle ? .22 : 0, clearcoatRoughness: .38, side: T.DoubleSide, envMapIntensity: .75 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 fb; attribute float ao; uniform float f0, ext; ${vary}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvF=fb; vT=(fb.x-f0)/ext; vA=ao; vP=position;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${vary}\nuniform float cut, lift; uniform vec3 cA,cB,cT; uniform float hot, dim, tend; uniform vec3 cH, cD; ${noise}\nfloat gF;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { float X=abs(vP.x),Y=vP.y,Z=vP.z;
          if(cut==1.&&Z<1452.+.42*(Y+90.)) discard;
          if(cut==2.&&Z-.35*(X-240.)>806.) discard;
          if(cut==3.&&Z>22.) discard; }
        ${muscle ? `gF=fib(vF); float f=smoothstep(.18,.74,gF);
        vec3 c=mix(cA,cB,f); float e=min(vT,1.-vT); float td=1.-smoothstep(tend*.35,tend,e+(gF-.5)*.10); c=mix(c,cT*(.72+.4*f),td*.85);
        c=mix(c,mix(cH*.55,cH*1.12,f),hot*(1.-td*.6));` : `gF=n3(vP*.9)*.5+n3(vP*2.6)*.5; vec3 c=mix(cA,cB,gF);`}
        c=mix(c,cD*(.75+.5*gF),dim);
        float a=mix(mix(.20,1.,smoothstep(.05,.85,vA)),1.,lift); diffuseColor.rgb=c*mix(vec3(a*a,a*a,a*a)*vec3(1.,.93,.92)+vec3(.05,0.,0.)*(1.-a),vec3(1.),step(.999,a));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float H=gF*smoothstep(.12,.6,abs(dot(normal,normalize(vViewPosition))))*${muscle ? '.034' : '.004'}; vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition); vec3 r1=cross(dy,normal),r2=cross(normal,dx); float det=dot(dx,r1);
          vec3 g=sign(det)*(dFdx(H)*r1+dFdy(H)*r2); normal=normalize(abs(det)*normal-g); }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\nreflectedLight.indirectSpecular*=vA; reflectedLight.directSpecular*=smoothstep(.1,.6,vA);`);
  };
  m.customProgramCacheKey = () => kind; return m;
}

export function loadBody(pal, B, bin) {
  const root = new T.Group(), parts = [];
  root.rotation.x = -Math.PI / 2; root.scale.setScalar(.01);
  for (const p of B.parts) {
    const g = new T.BufferGeometry(), v = new Float32Array(p.nv * 3), q = new Int16Array(bin, p.p, p.nv * 3), fb = new Float32Array(p.nv * 3), qf = new Int16Array(bin, p.fb, p.nv * 3);
    for (let i = 0; i < v.length; i++) { v[i] = q[i] / 16; fb[i] = qf[i] / 20; }
    g.setAttribute('position', new T.BufferAttribute(v, 3)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(bin, p.nr, p.nv * 4), 4, true));
    g.setAttribute('ao', new T.BufferAttribute(new Uint8Array(bin, p.a, p.nv), 1, true)); g.setAttribute('fb', new T.BufferAttribute(fb, 3));
    g.setIndex(new T.BufferAttribute(new Uint32Array(bin, p.i, p.ni), 1));
    const kind = p.g === 'bone' ? 'bone' : ['head', 'hand', 'foot', 'brief'].includes(p.g) ? 'skin' : 'muscle', c = pal[p.g] || pal[kind];
    const U = { cut: { value: { head: 1, hand: 2, foot: 3, brief: 4 }[p.g] || 0 }, f0: { value: p.f0 }, ext: { value: p.ext }, cA: { value: new T.Color(c[0]) }, cB: { value: new T.Color(c[1]) }, cT: { value: new T.Color(pal.tendon) }, cH: { value: new T.Color(pal.hot) }, cD: { value: new T.Color(pal.dim) }, hot: { value: 0 }, lift: { value: 0 }, dim: { value: 0 }, tend: { value: ['obliques', 'serratus', 'chest', 'delts'].includes(p.g) ? .05 : ['lats', 'traps', 'glutes', 'abs'].includes(p.g) ? .03 : .15 } };
    const mesh = new T.Mesh(g, material(kind, U)); mesh.castShadow = mesh.receiveShadow = true; mesh.userData = { ...p, U, kind }; root.add(mesh); parts.push(mesh);
  }
  return { root, parts };
}
