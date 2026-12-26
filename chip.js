// Chipul lui Lea, același desen ca în program. Se uită după mouse și merge numai cât se vede.
{
  const VARF = 'attribute vec2 a; varying vec2 p; void main() { p = a; gl_Position = vec4(a, 0., 1.); }';
  // t timp, g cat gandeste, b saritura, ochi incotro se uita, clip ochii deschisi, vesel zambetul, turt cat e apasat, cap cat inclina capul.
  const DESEN = `
    precision highp float;
    varying vec2 p;
    uniform float t,g,b,turt,cap,rosu;
    uniform vec2 ochi;
    uniform float clip,vesel;
    float sm(float a,float b,float k){
    float h=clamp(.5+.5*(b-a)/k,0.,1.);
    return mix(b,a,h)-k*h*(1.-h);
    }
    vec3 cer(vec3 d){
    float s=sin(d.x*2.6+d.y*3.4+sin(d.y*2.2+d.z*1.7)*1.3);
    vec3 c=mix(vec3(.03,.27,.31),vec3(.30,.66,.64),smoothstep(-1.,.35,s));
    c=mix(c,vec3(.98,.96,.90),smoothstep(.55,1.,s));
    c+=smoothstep(.72,.98,dot(d,normalize(vec3(-.45,.75,.5))))*.9;
    return c;
    }
    float corp(vec3 q){
    q.y+=.05;
    float w=.018*sin(q.x*5.+t*1.4)*sin(q.y*4.-t*1.1)+.012*g*sin(q.y*9.+t*5.);
    q.y*=1.+.10*smoothstep(0.,.8,-q.y);
    return length(q*vec3(.98,1.04,1.))-.66-w;
    }
    void main(){
    vec2 uv=p*.88;
    uv.y-=.02*sin(t*1.3)+.16*b;
    uv.y+=.16*turt;
    uv*=vec2(1.-.16*turt,1.+.26*turt);
    float inc=.10*sin(t*1.7)*g+cap;
    uv=mat2(cos(inc),-sin(inc),sin(inc),cos(inc))*uv;
    vec3 ro=vec3(uv,2.),rd=vec3(0,0,-1);
    float z=0.,d=0.,m=9.;
    for(int i=0; i<40; i++){
    d=corp(ro+rd*z);
    m=min(m,d);
    if(d<.002)break;
    z+=d*.85;
    }
    float um=smoothstep(.34,0.,length((p-vec2(0.,-.86))*vec2(.62,3.2)))*(.20-.10*b);
    if(m>.012){
    // Cat gandeste, o lumina moale ii da ocol.
    float un=atan(uv.y,uv.x);
    float inel=exp(-m*m*260.)*.7+exp(-m*8.)*.42;
    float val=pow(.5+.5*sin(un*2.-t*2.6),2.)*.8+.2;
    float au=clamp(g,0.,1.)*inel*val*smoothstep(1.,.86,length(p));
    vec3 cul=mix(vec3(.25,.80,.74),vec3(.98,.60,.46),.5+.5*sin(un-t*1.3));
    gl_FragColor=vec4(vec3(.02,.22,.25)*um+cul*au,clamp(um+au,0.,1.));
    return;
    }
    vec3 q=ro+rd*z;
    vec2 e=vec2(.004,0);
    vec3 n=normalize(vec3(corp(q+e.xyy)-corp(q-e.xyy),corp(q+e.yxy)-corp(q-e.yxy),corp(q+e.yyx)-corp(q-e.yyx)));
    float f=pow(1.-max(n.z,0.),2.4);
    float lum=.5+.5*dot(n,normalize(vec3(-.4,.8,.6)));
    vec3 c=mix(vec3(.16,.55,.56),vec3(.86,.97,.94),smoothstep(.15,.95,lum));
    c=mix(c,vec3(.99,.99,.97),smoothstep(.86,1.,lum)*.7);
    c=mix(c,cer(reflect(rd,n)),.10+.45*f);
    c+=vec3(.95,.45,.30)*.20*smoothstep(-.1,-.75,n.y)*(.6+.4*f);
    vec2 o=uv-vec2(0.,.03)-ochi*.15;
    float s=sign(o.x);
    vec2 oc=vec2(abs(o.x)-.185,o.y);
    c=mix(c,vec3(.98,.55,.42),.42*smoothstep(.13,.0,length((vec2(abs(uv.x-ochi.x*.1)-.36,uv.y+.13-ochi.y*.08))*vec2(1.,1.5)))*max(rosu,.45+.55*vesel));
    float mr=1.+.10*g*s*sin(t*.9);
    vec2 k=vec2(oc.x,max(abs(oc.y)-.075*clip*mr,0.));
    float cap=length(k*vec2(1.,1.))-.062*mix(.55,1.,clip);
    vec2 a=oc+vec2(0.,.03);
    float arc=max(abs(length(a)-.085)-.024,-a.y);
    arc=min(arc,length(vec2(abs(a.x)-.085,a.y))-.024);
    float oe=mix(cap,arc,smoothstep(.35,.65,vesel));
    float px=.010;
    c=mix(c,vec3(.03,.17,.20),smoothstep(px,-px,oe));
    float lc=length(oc-vec2(-.018*s*s,.055*clip))-.021;
    c=mix(c,vec3(1.),smoothstep(px,-px,lc)*(1.-smoothstep(.3,.5,vesel))*smoothstep(.5,.9,clip));
    float al=smoothstep(.012,.0,m);
    gl_FragColor=vec4(c*al,al);
    }`;
  
  const linistit = matchMedia('(prefers-reduced-motion: reduce)');
  let mouse = null;
  addEventListener('pointermove', e => { mouse = [e.clientX, e.clientY]; }, { passive: true });

  function chip(panza) {
    const x = panza.getContext('webgl', { alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    // Fără placă video, rămâne o poză cu ea.
    const poza = () => { panza.classList.remove('viu'); panza.classList.add('poza'); };
    if (!x) return poza();
    const program = x.createProgram();
    for (const [fel, text] of [[x.VERTEX_SHADER, VARF], [x.FRAGMENT_SHADER, DESEN]]) {
      const s = x.createShader(fel);
      x.shaderSource(s, text);
      x.compileShader(s);
      x.attachShader(program, s);
    }
    x.linkProgram(program);
    if (!x.getProgramParameter(program, x.LINK_STATUS)) return poza();
    x.useProgram(program);
    x.bindBuffer(x.ARRAY_BUFFER, x.createBuffer());
    x.bufferData(x.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), x.STATIC_DRAW);
    const a = x.getAttribLocation(program, 'a');
    x.enableVertexAttribArray(a);
    x.vertexAttribPointer(a, 2, x.FLOAT, false, 0, 0);
    x.viewport(0, 0, panza.width, panza.height);
    const loc = n => x.getUniformLocation(program, n);
    const unde = Object.fromEntries(['t', 'g', 'b', 'turt', 'cap', 'rosu', 'clip', 'vesel', 'ochi'].map(n => [n, loc(n)]));
    const s = { g: 0, b: 0, vesel: 0, cap: 0, ox: 0, oy: 0 };
    let oprit = false;
    panza.addEventListener('webglcontextlost', () => { oprit = true; cancelAnimationFrame(cerut); poza(); });
    let seVede = true, cerut = 0, timp = 0, ultim = 0;

    function cadru(acum) {
      cerut = 0;
      const dt = Math.min(0.033, (acum - ultim) / 1000);
      ultim = acum;
      const stare = panza.dataset.stare || 'asculta';
      const gandeste = stare === 'gandeste', rade = stare === 'rade';
      let ox = 0, oy = 0;
      if (gandeste) [ox, oy] = [[-0.7, 0.75], [0.65, 0.8], [-0.35, 0.6], [0.2, 0.85]][Math.floor(acum / 900) % 4];
      else if (mouse) {
        const r = panza.getBoundingClientRect();
        const dx = mouse[0] - r.left - r.width / 2, dy = mouse[1] - r.top - r.height / 2;
        const l = Math.hypot(dx, dy) || 1, k = Math.min(1, l / 260);
        [ox, oy] = [dx / l * k, -dy / l * k];
      }
      const spre = { g: gandeste ? 1 : 0, vesel: rade ? 1 : 0, b: rade ? 0.18 + 0.18 * Math.sin(acum / 90) : 0, cap: rade ? 0.12 * Math.sin(acum / 260) : 0, ox, oy };
      const pas = linistit.matches ? 1 : 1 - Math.exp(-9 * dt);
      for (const n in spre) s[n] += (spre[n] - s[n]) * pas;
      if (linistit.matches) s.b = s.cap = 0; else timp += dt * (1 + s.g);
      x.uniform1f(unde.t, timp);
      x.uniform1f(unde.g, s.g);
      x.uniform1f(unde.b, s.b);
      x.uniform1f(unde.vesel, s.vesel);
      x.uniform1f(unde.cap, s.cap);
      x.uniform1f(unde.turt, 0);
      x.uniform1f(unde.rosu, 0);
      x.uniform1f(unde.clip, linistit.matches ? 1 : Math.max(0.02, Math.min(1, Math.abs(acum / 1000 % 3.7 - 0.09) / 0.09)));
      x.uniform2f(unde.ochi, s.ox, s.oy);
      x.clear(x.COLOR_BUFFER_BIT);
      x.drawArrays(x.TRIANGLE_STRIP, 0, 4);
      panza.classList.add('viu');
      if (!linistit.matches) porneste();
    }
    function porneste() { if (seVede && !oprit) cerut ||= requestAnimationFrame(cadru); }
    const ochi = new IntersectionObserver(e => { seVede = e.at(-1).isIntersecting; porneste(); });
    ochi.observe(panza);
    const schimbat = new MutationObserver(porneste);
    schimbat.observe(panza, { attributes: true, attributeFilter: ['data-stare'] });
    porneste();
  }
  document.querySelectorAll('canvas.chip').forEach(chip);
}
