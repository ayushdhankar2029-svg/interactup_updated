import{r as p,j as g}from"./react-vendor-BPYM-mxM.js";import{c as C}from"./index-DYUU2_Tr.js";import"./gsap-vendor-DmIYrVmc.js";import"./motion-vendor-BpofJD6D.js";import"./three-vendor-Bx354W3y.js";const M=`
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`,U=`
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_resolution;
uniform float u_time;
uniform vec3 u_color;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0; float a = 0.6;
  for (int i = 0; i < 3; i++) { v += a * noise(p); p *= 2.0; a *= 0.5; }
  return v;
}
void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  float t = u_time * 0.22;
  vec2 drift = vec2(sin(t) + 0.6 * sin(t * 1.7 + 1.3),
                    cos(t * 0.8) + 0.6 * cos(t * 1.3 + 2.1));
  vec2 p = vec2(uv.x * 1.8, uv.y) + drift * 0.7;
  vec2 q = vec2(fbm(p + drift), fbm(p + vec2(3.2, 1.5) - drift));
  float f = fbm(p + 1.2 * q);
  float g = clamp(1.0 - uv.y, 0.0, 1.0);
  float anchor = smoothstep(0.0, 0.3, uv.y);
  float shade = clamp(g + (f - 0.5) * 0.8 * anchor, 0.0, 1.0);
  vec3 white = vec3(0.99, 1.0, 1.0);
  vec3 light = mix(white, u_color, 0.5);
  vec3 col = white;
  col = mix(col, light, smoothstep(0.28, 0.52, shade));
  col = mix(col, u_color, smoothstep(0.58, 0.88, shade));
  float edge = smoothstep(0.5, 0.49, distance(uv, vec2(0.5)));
  gl_FragColor = vec4(col * edge, edge);
}
`;function B(r){let t=r.replace("#","").trim();t.length===3&&(t=t[0]+t[0]+t[1]+t[1]+t[2]+t[2]);const n=parseInt(t,16);return t.length!==6||Number.isNaN(n)?[.15,.72,.65]:[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}function F(r,t,n){const i=r.createShader(t);return i?(r.shaderSource(i,n),r.compileShader(i),r.getShaderParameter(i,r.COMPILE_STATUS)?i:(console.error(r.getShaderInfoLog(i)),r.deleteShader(i),null)):null}function k({size:r=240,color:t="#25B7A5",autoPlay:n=!0,className:i,style:L,...T}){const x=p.useRef(null),[I,u]=p.useState(!1);return p.useEffect(()=>{const a=x.current;if(!a)return;let e=null;try{e=a.getContext("webgl",{antialias:!0,alpha:!0})||a.getContext("experimental-webgl",{antialias:!0,alpha:!0})}catch{e=null}if(!e){u(!0);return}const o=e.createProgram(),f=F(e,e.VERTEX_SHADER,M),d=F(e,e.FRAGMENT_SHADER,U);if(!o||!f||!d){u(!0);return}if(e.attachShader(o,f),e.attachShader(o,d),e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS)){console.error(e.getProgramInfoLog(o)),u(!0);return}e.useProgram(o);const b=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,b),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),e.STATIC_DRAW);const A=e.getAttribLocation(o,"a_pos");e.enableVertexAttribArray(A),e.vertexAttribPointer(A,2,e.FLOAT,!1,0,0);const P=e.getUniformLocation(o,"u_resolution"),y=e.getUniformLocation(o,"u_time");e.uniform3f(e.getUniformLocation(o,"u_color"),...B(t));const N=Math.min(window.devicePixelRatio||1,2),c=Math.round(r*N);a.width=c,a.height=c,e.viewport(0,0,c,c),e.uniform2f(P,c,c);const m=window.matchMedia("(prefers-reduced-motion: reduce)").matches,_=performance.now();let s=0,h=!0;const v=l=>{s=0,!(!h||document.hidden)&&(e.uniform1f(y,m?0:(l-_)/1e3),e.drawArrays(e.TRIANGLES,0,6),n&&!m&&(s=requestAnimationFrame(v)))},w=()=>{!s&&n&&!m&&h&&!document.hidden&&(s=requestAnimationFrame(v))},R=new IntersectionObserver(([l])=>{h=l.isIntersecting,w()},{rootMargin:"80px"});R.observe(a);const S=()=>w();document.addEventListener("visibilitychange",S);const E=l=>{l.preventDefault(),cancelAnimationFrame(s),u(!0)};return a.addEventListener("webglcontextlost",E),v(_),()=>{R.disconnect(),document.removeEventListener("visibilitychange",S),a.removeEventListener("webglcontextlost",E),cancelAnimationFrame(s),e.deleteProgram(o),e.deleteShader(f),e.deleteShader(d),e.deleteBuffer(b)}},[r,t,n]),g.jsx("div",{"data-slot":"fluid-orb","aria-hidden":!0,className:C("relative overflow-hidden rounded-full",i),style:{width:r,height:r,...L},...T,children:I?g.jsx("div",{className:"orb-fallback h-full w-full"}):g.jsx("canvas",{ref:x,className:"h-full w-full"})})}export{k as FluidOrb,k as default};
