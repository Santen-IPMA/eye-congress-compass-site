// Ambient background: slow satin gradient (WebGL).
(() => {
  const c = document.getElementById("bg");
  if (!c) return;
  const gl = c.getContext("webgl", { premultipliedAlpha: false, antialias: false });
  if (!gl) return;
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const S = 0.75;

  const vs = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  const fs = `
precision mediump float;
uniform vec2 r; uniform float t; uniform vec2 m;
vec3 permute(vec3 x){return mod(((x*34.0)+1.0)*x,289.0);}
float snoise(vec2 v){
  const vec4 C=vec4(0.211324865405187,0.366025403784439,-0.577350269189626,0.024390243902439);
  vec2 i=floor(v+dot(v,C.yy)); vec2 x0=v-i+dot(i,C.xx);
  vec2 i1=(x0.x>x0.y)?vec2(1.0,0.0):vec2(0.0,1.0);
  vec4 x12=x0.xyxy+C.xxzz; x12.xy-=i1; i=mod(i,289.0);
  vec3 p=permute(permute(i.y+vec3(0.0,i1.y,1.0))+i.x+vec3(0.0,i1.x,1.0));
  vec3 mm=max(0.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.0); mm=mm*mm; mm=mm*mm;
  vec3 x=2.0*fract(p*C.www)-1.0; vec3 h=abs(x)-0.5; vec3 ox=floor(x+0.5); vec3 a0=x-ox;
  mm*=1.79284291400159-0.85373472095314*(a0*a0+h*h);
  vec3 g; g.x=a0.x*x0.x+h.x*x0.y; g.yz=a0.yz*x12.xz+h.yz*x12.yw;
  return 130.0*dot(mm,g);
}
float field(vec2 w,float tt){return snoise(w*0.7+vec2(tt*0.5,-tt*0.3))*0.5+0.5;}
void main(){
  vec2 uv=gl_FragCoord.xy/r;
  vec2 p=uv*vec2(r.x/r.y,1.0)*0.85;
  float tt=t*0.016;
  vec2 q=vec2(snoise(p+vec2(0.0,tt)),snoise(p+vec2(5.2,-tt*0.8)));
  vec2 w=p+0.9*q+(m-0.5)*0.15;
  float n=field(w,tt);
  float e=0.015;
  float nx=field(w+vec2(e,0.0),tt)-n, ny=field(w+vec2(0.0,e),tt)-n;
  vec3 N=normalize(vec3(-nx/e*0.3,-ny/e*0.3,1.0));
  vec3 L=normalize(vec3(-0.45,0.6,0.75));
  float diff=dot(N,L)*0.5+0.5;
  float spec=pow(max(dot(reflect(-L,N),vec3(0.0,0.0,1.0)),0.0),28.0);
  float n2=snoise(w*1.1-vec2(tt*0.35,tt*0.2))*0.5+0.5;

  vec3 pearl=vec3(0.961,0.965,0.976);
  vec3 ocean=vec3(0.24,0.42,0.86);
  vec3 deep=vec3(0.16,0.20,0.58);
  vec3 aqua=vec3(0.30,0.70,0.80);
  vec3 lilac=vec3(0.58,0.42,0.82);
  vec3 col=mix(pearl,ocean,smoothstep(0.26,0.92,n));
  col=mix(col,deep,smoothstep(0.6,1.0,n)*0.55);
  col=mix(col,aqua,smoothstep(0.5,0.98,n2)*0.7);
  col=mix(col,lilac,smoothstep(0.5,0.92,n*n2*1.7)*0.3);
  col*=0.9+0.2*diff;
  col+=vec3(spec*0.32);


  float vert=smoothstep(0.05,0.95,uv.y);
  float horiz=0.35+0.65*smoothstep(0.15,0.95,uv.x);
  float a=clamp(vert*horiz*1.12,0.0,0.95);
  gl_FragColor=vec4(mix(pearl,col,a),1.0);
}`;

  function sh(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  }
  const v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs);
  if (!v || !f) return;
  const prog = gl.createProgram();
  gl.attachShader(prog, v); gl.attachShader(prog, f); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(prog, "r"), uT = gl.getUniformLocation(prog, "t"), uM = gl.getUniformLocation(prog, "m");

  let raf = 0, last = 0, mx = 0.5, my = 0.5, tx = 0.5, ty = 0.5;
  const t0 = performance.now() - 40000;

  function size() {
    c.width = Math.max(1, Math.round(innerWidth * S));
    c.height = Math.max(1, Math.round(innerHeight * S));
    gl.viewport(0, 0, c.width, c.height);
  }
  function draw(ms) {
    mx += (tx - mx) * 0.03; my += (ty - my) * 0.03;
    gl.uniform2f(uR, c.width, c.height);
    gl.uniform1f(uT, (ms - t0) / 1000);
    gl.uniform2f(uM, mx, my);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  function loop(ms) {
    raf = requestAnimationFrame(loop);
    if (ms - last < 40) return;
    last = ms;
    draw(ms);
  }

  size();
  addEventListener("resize", () => { size(); if (reduce) draw(performance.now()); });
  addEventListener("pointermove", e => { tx = e.clientX / innerWidth; ty = 1 - e.clientY / innerHeight; }, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (reduce) return;
    if (document.hidden) cancelAnimationFrame(raf);
    else raf = requestAnimationFrame(loop);
  });
  c.classList.add("on");
  if (reduce) draw(performance.now());
  else raf = requestAnimationFrame(loop);
})();
