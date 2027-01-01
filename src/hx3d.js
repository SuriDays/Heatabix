// ================= 🧊 HEATABIX 3D (v96, Ricky 01-01) =================
// Eigen WebGL-engine (geen bibliotheek, werkt offline): toon-shading + omlijning in anime-stijl.
// De spelregels, botsingen en besturing blijven hetzelfde; alleen het beeld is 3D.
const H3 = { ok: false, on: (() => { try { return localStorage.getItem('hx-3d') !== '0'; } catch (e) { return true; } })() };
const M4 = {
  id() { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
  mul(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
  persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2), nf = 1 / (n - f); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * nf, -1, 0, 0, 2 * f * n * nf, 0]; },
  look(e, c, u) { let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2], l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l; let xx = u[1] * zz - u[2] * zy, xy = u[2] * zx - u[0] * zz, xz = u[0] * zy - u[1] * zx; l = Math.hypot(xx, xy, xz); xx /= l; xy /= l; xz /= l; const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx; return [xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1]; },
  trs(x, y, z, ry, sx, sy, sz, rx, rz) { // translate · rotY · rotX · rotZ · scale
    const cy = Math.cos(ry || 0), sy_ = Math.sin(ry || 0), cx = Math.cos(rx || 0), sx_ = Math.sin(rx || 0), cz = Math.cos(rz || 0), sz_ = Math.sin(rz || 0);
    const R = M4.mul(M4.mul([cy, 0, -sy_, 0, 0, 1, 0, 0, sy_, 0, cy, 0, 0, 0, 0, 1], [1, 0, 0, 0, 0, cx, sx_, 0, 0, -sx_, cx, 0, 0, 0, 0, 1]), [cz, sz_, 0, 0, -sz_, cz, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    const S = [sx == null ? 1 : sx, 0, 0, 0, 0, sy == null ? (sx == null ? 1 : sx) : sy, 0, 0, 0, 0, sz == null ? (sx == null ? 1 : sx) : sz, 0, 0, 0, 0, 1];
    const o = M4.mul(R, S); o[12] = x; o[13] = y; o[14] = z; return o;
  },
  xf(m, p) { const x = p[0], y = p[1], z = p[2]; const w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, (m[2] * x + m[6] * y + m[10] * z + m[14]) / w]; },
  inv(m) { const a = m, o = new Array(16), b00 = a[0] * a[5] - a[1] * a[4], b01 = a[0] * a[6] - a[2] * a[4], b02 = a[0] * a[7] - a[3] * a[4], b03 = a[1] * a[6] - a[2] * a[5], b04 = a[1] * a[7] - a[3] * a[5], b05 = a[2] * a[7] - a[3] * a[6], b06 = a[8] * a[13] - a[9] * a[12], b07 = a[8] * a[14] - a[10] * a[12], b08 = a[8] * a[15] - a[11] * a[12], b09 = a[9] * a[14] - a[10] * a[13], b10 = a[9] * a[15] - a[11] * a[13], b11 = a[10] * a[15] - a[11] * a[14];
    let d = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06; if (!d) return M4.id(); d = 1 / d;
    o[0] = (a[5] * b11 - a[6] * b10 + a[7] * b09) * d; o[1] = (a[2] * b10 - a[1] * b11 - a[3] * b09) * d; o[2] = (a[13] * b05 - a[14] * b04 + a[15] * b03) * d; o[3] = (a[10] * b04 - a[9] * b05 - a[11] * b03) * d; o[4] = (a[6] * b08 - a[4] * b11 - a[7] * b07) * d; o[5] = (a[0] * b11 - a[2] * b08 + a[3] * b07) * d; o[6] = (a[14] * b02 - a[12] * b05 - a[15] * b01) * d; o[7] = (a[8] * b05 - a[10] * b02 + a[11] * b01) * d; o[8] = (a[4] * b10 - a[5] * b08 + a[7] * b06) * d; o[9] = (a[1] * b08 - a[0] * b10 - a[3] * b06) * d; o[10] = (a[12] * b04 - a[13] * b02 + a[15] * b00) * d; o[11] = (a[9] * b02 - a[8] * b04 - a[11] * b00) * d; o[12] = (a[5] * b07 - a[4] * b09 - a[6] * b06) * d; o[13] = (a[0] * b09 - a[1] * b07 + a[2] * b06) * d; o[14] = (a[13] * b01 - a[12] * b03 - a[14] * b00) * d; o[15] = (a[8] * b03 - a[9] * b01 + a[10] * b00) * d; return o; }
};
const H3VS = `attribute vec3 aP;attribute vec3 aN;attribute vec2 aU;uniform mat4 uVP;uniform mat4 uM;uniform float uOut;varying vec3 vN;varying vec2 vU;varying float vD;varying vec3 vW;
void main(){vec4 w=uM*vec4(aP,1.0);vec3 n=normalize(mat3(uM)*aN);w.xyz+=n*uOut;vN=n;vU=aU;vW=w.xyz;gl_Position=uVP*w;vD=gl_Position.w;}`;
const H3FS = `precision mediump float;varying vec3 vN;varying vec2 vU;varying float vD;varying vec3 vW;uniform vec4 uC;uniform sampler2D uT;uniform float uTex;uniform vec3 uL;uniform float uE;uniform float uFlat;uniform vec3 uFog;uniform float uFogD;uniform vec3 uAmb;uniform vec3 uPL;uniform vec3 uPLC;
void main(){vec4 c=uC;if(uTex>0.5){vec4 t=texture2D(uT,vU);c=vec4(mix(c.rgb,t.rgb*c.rgb,1.0),t.a*c.a);if(c.a<0.04)discard;}
vec3 n=normalize(vN);float d=dot(n,normalize(uL));float b=d>0.45?1.0:(d>0.05?0.8:0.62);if(uFlat>0.5)b=1.0;
float rim=pow(1.0-max(dot(n,vec3(0.0,0.55,0.83)),0.0),3.0)*0.18*(1.0-uFlat);
vec3 pl=vec3(0.0);if(uPLC.r+uPLC.g+uPLC.b>0.0){float pd=length(uPL-vW);pl=uPLC*max(0.0,1.0-pd/260.0)*0.55;}
vec3 col=c.rgb*(b*uAmb+pl)+rim+c.rgb*uE;float f=clamp((vD-uFogD)/900.0,0.0,0.6);col=mix(col,uFog,f);gl_FragColor=vec4(col,c.a);}`;
function h3Init(cv) {
  const gl = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: false }) || cv.getContext('experimental-webgl'); if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, H3VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, H3FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link');
  gl.useProgram(p); const R = { gl, p, cv, mesh: {}, tex: new Map(), a: {}, u: {} };
  ['aP', 'aN', 'aU'].forEach(n => R.a[n] = gl.getAttribLocation(p, n));
  ['uVP', 'uM', 'uOut', 'uC', 'uT', 'uTex', 'uL', 'uE', 'uFlat', 'uFog', 'uFogD', 'uAmb', 'uPL', 'uPLC'].forEach(n => R.u[n] = gl.getUniformLocation(p, n));
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.CULL_FACE);
  R.white = h3TexFromCanvas(R, (() => { const c = document.createElement('canvas'); c.width = c.height = 2; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 2, 2); return c; })());
  h3Meshes(R); return R;
}
function h3Buf(R, pos, nrm, uv, idx) { const gl = R.gl, m = { n: idx.length }; const mk = (d, t) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
  m.p = mk(new Float32Array(pos), gl.ARRAY_BUFFER); m.nb = mk(new Float32Array(nrm), gl.ARRAY_BUFFER); m.u = mk(new Float32Array(uv), gl.ARRAY_BUFFER); m.i = mk(new Uint16Array(idx), gl.ELEMENT_ARRAY_BUFFER); return m; }
function h3Meshes(R) {
  // eenheids-vormen: alles wordt met de matrix geschaald
  const box = () => { const P = [], N = [], U = [], I = []; const f = (n, u, v) => { const b = P.length / 3; for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(n[0] * 0.5 + (u[0] * a + v[0] * c) * 0.5, n[1] * 0.5 + (u[1] * a + v[1] * c) * 0.5, n[2] * 0.5 + (u[2] * a + v[2] * c) * 0.5); N.push(...n); U.push((a + 1) / 2, 1 - (c + 1) / 2); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    f([0, 0, 1], [1, 0, 0], [0, 1, 0]); f([0, 0, -1], [-1, 0, 0], [0, 1, 0]); f([1, 0, 0], [0, 0, -1], [0, 1, 0]); f([-1, 0, 0], [0, 0, 1], [0, 1, 0]); f([0, 1, 0], [1, 0, 0], [0, 0, -1]); f([0, -1, 0], [1, 0, 0], [0, 0, 1]); return h3Buf(R, P, N, U, I); };
  const cyl = (seg, rt) => { const P = [], N = [], U = [], I = []; for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); P.push(c * rt, 0.5, s * rt, c, -0.5, s); N.push(c, 0.2, s, c, 0.2, s); U.push(i / seg, 0, i / seg, 1); } for (let i = 0; i < seg; i++) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const top = P.length / 3; P.push(0, 0.5, 0); N.push(0, 1, 0); U.push(0.5, 0.5); for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2; P.push(Math.cos(a) * rt, 0.5, Math.sin(a) * rt); N.push(0, 1, 0); U.push(0.5 + Math.cos(a) * 0.5, 0.5 + Math.sin(a) * 0.5); } for (let i = 0; i < seg; i++) I.push(top, top + 2 + i, top + 1 + i);
    const bot = P.length / 3; P.push(0, -0.5, 0); N.push(0, -1, 0); U.push(0.5, 0.5); for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2; P.push(Math.cos(a), -0.5, Math.sin(a)); N.push(0, -1, 0); U.push(0.5, 0.5); } for (let i = 0; i < seg; i++) I.push(bot, bot + 1 + i, bot + 2 + i); return h3Buf(R, P, N, U, I); };
  const sph = (seg) => { const P = [], N = [], U = [], I = []; for (let y = 0; y <= seg; y++) for (let x = 0; x <= seg * 2; x++) { const v = y / seg, u = x / (seg * 2), th = v * Math.PI, ph = u * Math.PI * 2, nx = Math.sin(th) * Math.cos(ph), ny = Math.cos(th), nz = Math.sin(th) * Math.sin(ph); P.push(nx, ny, nz); N.push(nx, ny, nz); U.push(u, v); }
    const w = seg * 2 + 1; for (let y = 0; y < seg; y++) for (let x = 0; x < seg * 2; x++) { const a = y * w + x; I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); } return h3Buf(R, P, N, U, I); };
  const quad = () => h3Buf(R, [-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], [0, 1, 1, 1, 1, 0, 0, 0], [0, 1, 2, 0, 2, 3]);
  const ground = () => h3Buf(R, [0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1], [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], [0, 0, 1, 0, 1, 1, 0, 1], [0, 2, 1, 0, 3, 2]);
  R.mesh = { box: box(), cyl: cyl(40, 1), cone: cyl(24, 0.62), sph: sph(10), quad: quad(), ground: ground() };
}
function h3TexFromCanvas(R, c, old) { const gl = R.gl, t = old || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
function h3Tex(R, key, w, h, paint) { let t = R.tex.get(key); if (t) return t; const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); t = h3TexFromCanvas(R, c); R.tex.set(key, t); if (R.tex.size > 260) { const k0 = R.tex.keys().next().value; R.gl.deleteTexture(R.tex.get(k0)); R.tex.delete(k0); } return t; }
function h3Col(hex, a) { const h = String(hex || '#888').replace('#', ''), f = h.length === 3 ? h.split('').map(x => x + x).join('') : h.slice(0, 6); const n = parseInt(f, 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255, a == null ? 1 : a]; }
function h3Frame(R, W, H, eye, tgt, fov, env) {
  const gl = R.gl, dpr = Math.min(H3.lite ? 1 : 2, devicePixelRatio || 1); if (R.cv.width !== Math.round(W * dpr) || R.cv.height !== Math.round(H * dpr)) { R.cv.width = Math.round(W * dpr); R.cv.height = Math.round(H * dpr); }
  gl.viewport(0, 0, R.cv.width, R.cv.height); const bg = env.bg || [0, 0, 0, 0]; gl.clearColor(bg[0], bg[1], bg[2], bg[3]); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  R.P = M4.persp(fov, W / H, 10, 4000); R.V = M4.look(eye, tgt, [0, 1, 0]); R.VP = M4.mul(R.P, R.V); R.W = W; R.H = H; R.eye = eye;
  gl.uniformMatrix4fv(R.u.uVP, false, new Float32Array(R.VP)); gl.uniform3fv(R.u.uL, env.light || [0.35, 0.9, 0.55]); gl.uniform3fv(R.u.uFog, env.fog || [0.08, 0.05, 0.1]); gl.uniform1f(R.u.uFogD, env.fogD || 700); gl.uniform3fv(R.u.uAmb, env.amb || [1, 1, 1]);
  gl.uniform3fv(R.u.uPL, env.pl || [0, 0, 0]); gl.uniform3fv(R.u.uPLC, env.plc || [0, 0, 0]);
}
function h3Draw(R, mk, M, col, o) {
  o = o || {}; const gl = R.gl, m = R.mesh[mk]; if (!m) return;
  gl.bindBuffer(gl.ARRAY_BUFFER, m.p); gl.enableVertexAttribArray(R.a.aP); gl.vertexAttribPointer(R.a.aP, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, m.nb); gl.enableVertexAttribArray(R.a.aN); gl.vertexAttribPointer(R.a.aN, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, m.u); gl.enableVertexAttribArray(R.a.aU); gl.vertexAttribPointer(R.a.aU, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); gl.uniformMatrix4fv(R.u.uM, false, new Float32Array(M));
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.tex || R.white); gl.uniform1i(R.u.uT, 0); gl.uniform1f(R.u.uTex, o.tex ? 1 : 0);
  gl.uniform1f(R.u.uE, o.emis || 0); gl.uniform1f(R.u.uFlat, o.flat ? 1 : 0);
  if (o.noDepth) gl.depthMask(false); if (o.add) gl.blendFunc(gl.SRC_ALPHA, gl.ONE); if (o.twoSide) gl.disable(gl.CULL_FACE);
  gl.uniform1f(R.u.uOut, 0); gl.uniform4fv(R.u.uC, col); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
  if (o.outline && !H3.lite) { gl.cullFace(gl.FRONT); gl.uniform1f(R.u.uOut, o.outline); gl.uniform1f(R.u.uTex, 0); gl.uniform1f(R.u.uFlat, 1); gl.uniform1f(R.u.uE, 0); gl.uniform4fv(R.u.uC, [0.11, 0.055, 0.05, 1]); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); gl.cullFace(gl.BACK); }
  if (o.noDepth) gl.depthMask(true); if (o.add) gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); if (o.twoSide) gl.enable(gl.CULL_FACE);
}
function h3Proj(R, x, y, z) { const p = M4.xf(R.VP, [x, y, z]); return [(p[0] + 1) / 2 * R.W, (1 - p[1]) / 2 * R.H, p[2]]; }
function h3Ray(R, sx, sy, planeY) { const inv = M4.inv(R.VP), nx = sx / R.W * 2 - 1, ny = 1 - sy / R.H * 2, a = M4.xf(inv, [nx, ny, -1]), b = M4.xf(inv, [nx, ny, 1]), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const t = (planeY - a[1]) / (d[1] || 1e-6); return [a[0] + d[0] * t, planeY, a[2] + d[2] * t]; }
// billboard: vlak dat altijd naar de camera kijkt
function h3Bill(R, x, y, z, w, h, col, o) { const e = R.eye, ry = Math.atan2(e[0] - x, e[2] - z), rx = -Math.atan2(e[1] - y, Math.hypot(e[0] - x, e[2] - z)) * 0.6; h3Draw(R, 'quad', M4.trs(x, y, z, ry, w, h, 1, rx), col, Object.assign({ flat: true }, o)); }
function h3Glow(R) { return h3Tex(R, 'glow', 64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }); }
function h3Shadow(R, x, z, r, a) { h3Draw(R, 'quad', M4.trs(x, 0.6, z, 0, r * 2, r * 1.3, 1, -Math.PI / 2), [0, 0, 0, a == null ? 0.38 : a], { tex: h3Glow(R), flat: true, noDepth: true }); }

// ---------- 🧍 3D-poppetje in anime-stijl ----------
function h3Face(R, e, blink, happy) {
  const a = e.av || {}, key = 'face|' + a.skin + '|' + a.hairC + '|' + (a.topC || 0) + '|' + (blink ? 1 : 0) + (happy ? 1 : 0);
  return h3Tex(R, key, 128, 128, (c) => { const sk = AV_SKIN[a.skin] || AV_SKIN[2], eyeC = AV_EYE[((a.skin || 0) + (a.hairC || 0) + (a.topC || 0)) % AV_EYE.length];
    c.translate(64, 60); c.scale(4.4, 4.4); face(c, false, 0, eyeC, sk, blink ? 0.05 : 2.0, 0, happy ? { act: { t0: 1.5 } } : { act: null }); });
}
function h3Char(R, e, t, scale) {
  let a = e.av || AVD, S = scale || 1, sk = h3Col(AV_SKIN[a.skin] || AV_SKIN[2]), hc = h3Col(AV_HAIRC[a.hairC] || AV_HAIRC[0]), tc = h3Col(AV_COL[a.topC] || AV_COL[0]), pc = h3Col(AV_PANTS[a.pants] || AV_PANTS[0]), shc = h3Col(AV_SHOES[a.shoes] || AV_SHOES[0]);
  let au = h3Col((typeof auraCol === 'function' ? auraCol(e) : '#ffd166') || '#ffd166'), OL = 0.9 * S;
  if (e.tint) { const g = h3Col(e.tint); sk = hc = tc = pc = shc = au = g; } // standbeeld
  const em = e.em && (e.em.perm || t - e.em.t0 < 2.6) ? e.em.k : null, ek = em && !e.em.perm ? t - e.em.t0 : 0; // emotes (v101)
  const want = { down: 0, up: Math.PI, left: -Math.PI / 2, right: Math.PI / 2 }[e.dir || 'down'] || 0;
  if (e._ry == null) e._ry = want; let d = want - e._ry; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; e._ry += d * Math.min(1, 0.25);
  const ry = e._ry + (em === 'dance' ? Math.sin(t * 9) * 0.7 : em === 'sig' ? ek * 6 * Math.max(0, 1 - ek) : 0), emy = em === 'cheer' ? Math.abs(Math.sin(t * 9)) * 9 : em === 'dance' ? Math.abs(Math.sin(t * 9)) * 3 : em === 'sig' ? Math.max(0, Math.sin(Math.min(1, ek / 0.9) * Math.PI)) * 24 : 0, mv = e.moving ? (e.run ? 1.35 : 1) : 0, ph = e.phase || 0, sit = e.sitK || 0, sw = Math.sin(ph) * (e.run ? 0.9 : 0.6) * mv * (1 - sit), bob = e.moving ? Math.abs(Math.sin(ph)) * 2.2 : Math.sin(t * 2.1 + (e.seed || 0)) * 0.5;
  const X = e.x, Z = e.y, base = M4.trs(X, (bob - sit * 6 + emy) * S + (e.h3y || 0), Z, ry, S), P = (x, y, z, rx, sx, sy, sz, rz) => M4.mul(base, M4.trs(x, y, z, 0, sx, sy, sz, rx, rz));
  if (!e.h3y) h3Shadow(R, X, Z, 14 * S);
  const hip = 17, sh = 31;
  // benen (scharnier op de heup)
  [-4, 4].forEach((lx, i) => { const an = sit ? -1.45 : sw * (i ? 1 : -1); const L = M4.mul(P(lx, hip, 0, an, 1, 1, 1), M4.trs(0, -8, 0, 0, 5.2, 16, 5.6)); h3Draw(R, 'cyl', L, pc, { outline: OL * 0.35 }); const F = M4.mul(P(lx, hip, 0, an, 1, 1, 1), M4.trs(0, -16, 2.2, 0, 6, 4, 9)); h3Draw(R, 'box', F, shc, { outline: OL * 0.3 }); });
  // romp: tuniek (kegel) + sjerp
  h3Draw(R, 'cone', P(0, (hip + sh) / 2 + 1, 0, 0, 10.5, sh - hip + 4, 7.5), tc, { outline: OL * 0.32 });
  h3Draw(R, 'cyl', P(0, hip + 1.5, 0, 0, 10.2, 3, 7.4), au, { outline: OL * 0.25 });
  h3Draw(R, 'box', P(-4, hip - 4, -6.5, 0.15 + Math.sin(t * 5) * 0.12, 3.2, 10, 1.2), au, {});
  // armen
  const act = e.act && t - e.act.t0 < 0.7 ? (t - e.act.t0) / 0.7 : 0;
  [-1, 1].forEach(s => { const wave = act && s === 1; let an = wave ? -2.6 + Math.sin(act * Math.PI * 4) * 0.35 : -sw * s * 0.8 + (sit ? -0.5 : 0);
    if (em === 'cheer' || em === 'heat') an = -2.7 + Math.sin(t * 14 + s) * 0.2; else if (em === 'dance') an = -1.6 + Math.sin(t * 9 + (s > 0 ? 0 : Math.PI)) * 1.1; else if (em === 'wave' && s === 1) an = -2.6 + Math.sin(t * 12) * 0.4; else if ((em === 'sig' || em === 'pose') && s === 1) an = -3.0; else if (em === 'pose') an = -0.35; const A = P(s * 10.5, sh - 1, 0, an, 1, 1, 1, s * 0.18); h3Draw(R, 'cyl', M4.mul(A, M4.trs(0, -6.5, 0, 0, 3.4, 13, 3.6)), tc, { outline: OL * 0.3 }); h3Draw(R, 'sph', M4.mul(A, M4.trs(0, -13.5, 0, 0, 2.8)), sk, { outline: OL * 0.25 }); });
  // hoofd + gezicht
  const hy = 44; h3Draw(R, 'cyl', P(0, sh + 3, 0, 0, 2.6, 5, 2.6), sk, {});
  h3Draw(R, 'sph', P(0, hy, 0, 0, 11, 11.6, 10.6), sk, { outline: OL * 0.4 });
  const blink = ((t + (e.seed || 0)) % 4.2) < 0.13, happy = !!(e.act && t - e.act.t0 < 1.2);
  if (!e.tint) h3Draw(R, 'quad', P(0, hy - 1.5, 10.75, 0, 20, 20, 1), [1, 1, 1, 1], { tex: h3Face(R, e, blink, happy), flat: true });
  // haar
  const hs = a.hair || 'kort';
  if (hs !== 'kaal') {
    if (hs === 'afro') h3Draw(R, 'sph', P(0, hy + 5, -4.5, 0, 15, 14, 12.5), hc, { outline: OL * 0.4 });
    else if (hs === 'krullen') { for (let k = 0; k < 9; k++) { const an = k / 9 * Math.PI * 2; if (Math.sin(an) > 0.55) continue; h3Draw(R, 'sph', P(Math.cos(an) * 8.5, hy + 5 + Math.sin(k * 1.7) * 1.5, Math.sin(an) * 8 - 2.5, 0, 5.2), hc, { outline: OL * 0.3 }); } h3Draw(R, 'sph', P(0, hy + 8, -2.5, 0, 9.5), hc, {}); }
    else { h3Draw(R, 'sph', P(0, hy + 4.2, -3, 0, 12, 10.6, 10.8), hc, { outline: OL * 0.4 }); for (let k = -2; k <= 2; k++) h3Draw(R, 'cone', P(k * 3.5, hy + 6.4, 8.6 - Math.abs(k) * 0.9, 1.75, 2.6, 6.5, 2.2, k * 0.14), hc, {}); }
    if (hs === 'lang') h3Draw(R, 'box', P(0, hy - 6, -7, 0.08, 20, 24, 5), hc, { outline: OL * 0.3 });
    if (hs === 'dreads') for (let k = 0; k < 7; k++) { const an = Math.PI * (0.15 + k / 6 * 0.7); h3Draw(R, 'cyl', P(Math.cos(an) * 10, hy - 6, -Math.sin(an) * 8, Math.sin(t * 2 + k) * 0.1, 1.6, 16, 1.6), hc, { outline: OL * 0.2 }); }
    if (hs === 'vlechten') [-1, 1].forEach(s => { for (let k = 0; k < 4; k++) h3Draw(R, 'sph', P(s * 9.5, hy - 4 - k * 4, -3, 0, 2.4), hc, { outline: OL * 0.2 }); });
  }
  // accessoires
  const acc = a.acc; if (acc === 'pet') { h3Draw(R, 'sph', P(0, hy + 6, -0.5, 0, 12, 6, 12), h3Col('#c4161c'), { outline: OL * 0.3 }); h3Draw(R, 'box', P(0, hy + 5, 11, 0, 14, 1.4, 9), h3Col('#c4161c'), { outline: OL * 0.2 }); }
  if (acc === 'hoed') { h3Draw(R, 'cyl', P(0, hy + 10, 0, 0, 16, 1.6, 16), h3Col('#151515'), { outline: OL * 0.3 }); h3Draw(R, 'cyl', P(0, hy + 17, 0, 0, 9, 13, 9), h3Col('#1d1d1d'), { outline: OL * 0.3 }); h3Draw(R, 'cyl', P(0, hy + 12.5, 0, 0, 9.3, 2.4, 9.3), h3Col('#ffd166'), {}); }
  if (acc === 'kroon') { for (let k = 0; k < 5; k++) { const an = k / 5 * Math.PI * 2; h3Draw(R, 'cone', P(Math.cos(an) * 7, hy + 14, Math.sin(an) * 7, 0, 2.2, 7, 2.2), h3Col('#ffd166'), { emis: 0.25 }); } h3Draw(R, 'cyl', P(0, hy + 11.5, 0, 0, 8.5, 3, 8.5), h3Col('#ffd166'), { emis: 0.2, outline: OL * 0.2 }); }
  if (acc === 'koptelefoon') { [-1, 1].forEach(s => h3Draw(R, 'sph', P(s * 11, hy, 0, 0, 3.4, 4.5, 4.5), h3Col('#222'), { outline: OL * 0.2 })); h3Draw(R, 'box', P(0, hy + 12, 0, 0, 22, 2, 3), h3Col('#222'), {}); }
  if (acc === 'bril') h3Draw(R, 'box', P(0, hy + 1.5, 10.6, 0, 17, 4.5, 1.4), h3Col('#111'), { emis: 0.1 });
  return [X, (hy + 18) * S, Z];
}

// ---------- 🌆 3D-wereld ----------
const W3 = { R: null, facT: 0 };
function w3Ready() {
  if (!H3.on) return false; if (W3.R) return true; if (W3.failed) return false;
  try { let cv = $('w3d'); if (!cv) { cv = document.createElement('canvas'); cv.id = 'w3d'; const w2 = $('wCv'); w2.parentNode.insertBefore(cv, w2); } W3.R = h3Init(cv); if (!W3.R) throw new Error('no webgl'); H3.ok = true; $('world').classList.add('w3on'); return true; }
  catch (e) { W3.failed = true; H3.ok = false; try { console.warn('3D uit:', e.message); } catch (x) {} return false; }
}
function w3Cam() { const cam = WD.cam, dist = 980 / Math.max(0.9, Math.min(1.6, cam.z)) * WX.zoom, pitch = 0.86, back = Math.cos(pitch) * dist + 20, tz = cam.y - 30; /* Ricky 01-01: verder uitgezoomd · v101: draaien (WX.yaw) en zoomen */ return { eye: [cam.x + Math.sin(WX.yaw) * back, Math.sin(pitch) * dist, tz + Math.cos(WX.yaw) * back], tgt: [cam.x, 20, tz] }; }
function w3Facade(R, d, top) { // gevel-textuur = de bestaande 2D-gevel, elke 4 sec ververst (ramen leven)
  const key = 'fac3|' + d.id, slot = Math.floor(WD.t / 4); let rec = W3['f_' + d.id];
  if (!rec || rec.slot !== slot) { const c = (rec && rec.c) || document.createElement('canvas'), h = top ? 270 : 200; c.width = 440; c.height = h * 2; const x = c.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, 220, h); x.translate(-(d.x - 110), -(top ? 0 : 820)); try { drawFacade(x, d, top, WD.t); } catch (e) {} rec = { c, slot, t: h3TexFromCanvas(R, c, rec && rec.t) }; W3['f_' + d.id] = rec; }
  return rec.t;
}
function w3Sign(R, label) { return h3Tex(R, 'sign|' + label, 256, 64, (c) => { c.fillStyle = 'rgba(12,6,10,.88)'; rr(c, 4, 6, 248, 52, 18); c.fill(); c.strokeStyle = '#ff7a2a'; c.lineWidth = 3; c.stroke(); c.font = '900 28px Barlow, system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#ff7a2a'; c.shadowBlur = 10; c.fillStyle = '#ffe3a0'; c.fillText(label, 128, 33); }); }
function w3Render(W, H) {
  const R = W3.R, S = WD.scene, t = WD.t, cam = w3Cam(), street = S.id === 'street', cas = S.id === 'casino';
  h3Frame(R, W, H, cam.eye, cam.tgt, 0.78, wxEnv({ bg: street ? h3Col('#140f1c') : cas ? h3Col('#1a070a') : h3Col('#0b1a13'), fog: street ? [0.08, 0.06, 0.13] : cas ? [0.12, 0.03, 0.05] : [0.04, 0.1, 0.07], fogD: 650, amb: street ? [0.92, 0.88, 1.0] : [1, 0.95, 0.92], pl: [WD.P.x, 60, WD.P.y], plc: h3Col((typeof auraCol === 'function' ? auraCol(WD.P) : '#ffd166')).slice(0, 3) }, S));
  // vloer = de bestaande 2D-kunstlaag als textuur
  let key = street ? 'street' : 'room' + S.id; if (!ART.cache[key]) { try { const tmp = document.createElement('canvas').getContext('2d'); street ? drawStreet(tmp, S, 0) : drawRoom(tmp, S, 0); } catch (e) {} }
  const L = ART.cache[key]; if (L) { let tx = W3['g_' + key]; if (!tx) tx = W3['g_' + key] = h3TexFromCanvas(R, L); h3Draw(R, 'ground', M4.trs(0, 0, 0, 0, S.w, 1, S.h), [1, 1, 1, 1], { tex: tx, flat: true }); }
  const glow = h3Glow(R);
  if (street) {
    // gebouwen: boven hoog met gevel, onder laag met dak (de camera kijkt eroverheen)
    DOORS_STREET.forEach(d => { const x = d.x - 110; h3Draw(R, 'box', M4.trs(d.x, 125, 115, 0, 220, 250, 230), h3Col(shade(d.col, -25)), { outline: 0.8 });
      h3Draw(R, 'quad', M4.trs(d.x, 135, 230.6, 0, 220, 270), [1, 1, 1, 1], { tex: w3Facade(R, d, true), flat: true });
      h3Draw(R, 'box', M4.trs(d.x, 254, 115, 0, 228, 8, 238), h3Col(shade(d.col, -45)), { outline: 0.6 }); });
    DOORS_STREET2.forEach(d => { h3Draw(R, 'box', M4.trs(d.x, 30, 910, 0, 220, 60, 180), h3Col(shade(d.col, -10)), { outline: 0.8 }); h3Draw(R, 'box', M4.trs(d.x, 62, 910, 0, 226, 6, 186), h3Col(shade(d.col, -45)), {});
      h3Draw(R, 'quad', M4.trs(d.x, 30, 819.4, Math.PI, 220, 60), [1, 1, 1, 1], { tex: w3Facade(R, d, false), flat: true, twoSide: true });
      h3Bill(R, d.x, 96 + Math.sin(t * 1.5 + d.x) * 3, 905, 150, 38, [1, 1, 1, 1], { tex: w3Sign(R, d.label) }); });
    // bomen
    [[600, 430], [900, 430], [600, 640], [900, 640]].forEach(([x, z], i) => { const s = Math.sin(t * 1.3 + i) * 0.05; h3Shadow(R, x, z, 30); h3Draw(R, 'box', M4.trs(x, 7, z, 0, 40, 14, 18), h3Col('#5b3a24'), { outline: 0.6 }); h3Draw(R, 'cyl', M4.trs(x, 30, z, 0, 3.5, 36, 3.5), h3Col('#4a2f1d'), { outline: 0.5 });
      [[0, 58, 0, 20], [-11, 50, 4, 14], [11, 52, -3, 14], [2, 70, 1, 13]].forEach(([dx, y, dz, r], k) => h3Draw(R, 'sph', M4.trs(x + dx, y, z + dz, s * k, r, r * 0.92, r), h3Col(['#2f9a5e', '#38b06a', '#2a8a52', '#46c27a'][k]), { outline: 0.7, rz: s })); });
    // fontein
    const fx = 750, fz = 505; h3Draw(R, 'cyl', M4.trs(fx, 7, fz, 0, 72, 14, 38), h3Col('#8a8496'), { outline: 0.8 }); h3Draw(R, 'cyl', M4.trs(fx, 13, fz, 0, 62, 3.6, 30), h3Col('#2f8fd6'), { emis: 0.25 + Math.sin(t * 2) * 0.05 });
    h3Draw(R, 'cyl', M4.trs(fx, 28, fz, 0, 7, 34, 7), h3Col('#b6b0c2'), { outline: 0.6 }); h3Draw(R, 'cyl', M4.trs(fx, 46, fz, 0, 16, 4, 16), h3Col('#9a94a6'), { outline: 0.5 });
    for (let i = 0; i < 18; i++) { const k = (t * 0.8 + i / 18) % 1, an = i / 18 * Math.PI * 2; h3Bill(R, fx + Math.cos(an) * k * 44, 48 + Math.sin(k * Math.PI) * 38, fz + Math.sin(an) * k * 22, 5, 5, [0.78, 0.92, 1, 1 - k], { tex: glow, add: true, noDepth: true }); }
    // lantaarns
    [120, 400, 680, 960, 1240].forEach((x0, i) => [330, 728].forEach(z => { const x = x0 + 40, fl = (0.85 + Math.sin(t * 3 + i + z) * 0.08) * WX.lampK; h3Draw(R, 'cyl', M4.trs(x, 26, z, 0, 2.2, 52, 2.2), h3Col('#16141c'), { outline: 0.4 }); h3Draw(R, 'sph', M4.trs(x, 56, z, 0, 5), h3Col('#ffe6b0'), { emis: 1.2 * fl, flat: true });
      h3Bill(R, x, 56, z, 46, 46, [1, 0.6, 0.25, 0.35 * fl], { tex: glow, add: true, noDepth: true }); h3Draw(R, 'quad', M4.trs(x, 1, z, 0, 180, 110, 1, -Math.PI / 2), [1, 0.62, 0.3, 0.22 * fl], { tex: glow, add: true, noDepth: true, flat: true }); }));
  } else if (!wxScene3(R, S, t, glow)) {
    // muren + decor binnen
    h3Draw(R, 'box', M4.trs(S.w / 2, 70, 56, 0, S.w, 140, 112), h3Col(cas ? '#4a0f16' : '#123a2a'), { outline: 0.8 });
    h3Bill(R, S.w / 2, 150, 60, 380, 60, [1, 1, 1, 1], { tex: w3Sign(R, cas ? '🎰 HEATACINO' : '🏟 HEATABIX STADIUM') });
    if (cas) [[65, 200], [65, 310], [65, 420], [835, 200], [835, 310], [835, 420]].forEach(([x, z], i) => { h3Draw(R, 'box', M4.trs(x, 45, z, 0, 60, 90, 44), h3Col('#3a3a48'), { outline: 0.7 }); h3Draw(R, 'box', M4.trs(x, 62, z + 22.4, 0, 44, 26, 1), h3Col(['#ff4fa0', '#ffd166', '#4fc3ff'][i % 3]), { emis: 0.6 + Math.sin(t * 4 + i) * 0.3, flat: true }); h3Bill(R, x, 98, z, 40, 40, [1, 0.3, 0.6, 0.5], { tex: glow, add: true, noDepth: true }); });
    else for (let r = 0; r < 4; r++) h3Draw(R, 'box', M4.trs(S.w / 2, 8 + r * 14, 130 - r * 20, 0, S.w, 16 + r * 28, 22), h3Col(r % 2 ? '#174232' : '#0d2219'), { outline: 0.5 });
  }
  // tafels + stoelen
  S.tables.forEach(T => { const cx = T.x + T.w / 2, cz = T.y + T.h / 2; h3Shadow(R, cx, cz + 8, T.w * 0.55, 0.45); h3Draw(R, 'cyl', M4.trs(cx, 14, cz, 0, T.w / 2, 28, T.h / 2), h3Col(T.kind === 'casino' ? '#6a3a18' : '#5a3418'), { outline: 1 }); h3Draw(R, 'cyl', M4.trs(cx, 28.6, cz, 0, T.w / 2 - 12, 1.4, T.h / 2 - 10), h3Col(T.kind === 'casino' ? '#157a44' : '#1d6a40'), {});
    for (let k = 0; k < 4; k++) h3Draw(R, 'box', M4.trs(cx - 26 + k * 9, 30 + k * 0.2, cz, -0.3 + k * 0.18, 16, 0.6, 22), h3Col('#fffdf6'), { outline: 0.25 });
    T.chairs.forEach(ch => { const me = WD.P && WD.P.chair === ch, col = h3Col(me ? '#ffd166' : ch.occ ? '#5a1c22' : '#8a2a30'), ry = { up: 0, down: Math.PI, left: Math.PI / 2, right: -Math.PI / 2 }[ch.face] || 0; h3Draw(R, 'box', M4.trs(ch.x, 9, ch.y, ry, 24, 6, 20), col, { outline: 0.5 }); h3Draw(R, 'box', M4.trs(ch.x, 9, ch.y, ry, 1, 1, 1), col, {});
      const bx = ch.x + Math.sin(ry) * 0, bz = ch.y; h3Draw(R, 'box', M4.mul(M4.trs(ch.x, 0, ch.y, ry), M4.trs(0, 20, 10, 0, 24, 24, 4)), col, { outline: 0.5 });
      if (!ch.occ && !WD.inGame && !(WD.P && WD.P.chair)) h3Draw(R, 'quad', M4.trs(ch.x, 1.2, ch.y, 0, 44, 30, 1, -Math.PI / 2), [1, 0.82, 0.4, 0.35 + Math.sin(t * 4) * 0.2], { tex: glow, add: true, noDepth: true, flat: true }); }); });
  // mana-orbs
  WD.orbs.forEach(o => { if (o.off > 0) return; const b = Math.sin(t * 2.5 + o.ph) * 4; h3Draw(R, 'sph', M4.trs(o.x, 18 + b, o.y, 0, 5), h3Col('#7ee0ff'), { emis: 1, flat: true }); h3Bill(R, o.x, 18 + b, o.y, 34, 34, [0.5, 0.88, 1, 0.7], { tex: glow, add: true, noDepth: true }); });
  // poppetjes
  const ents = WD.npcs.concat(Object.values(WD.rem || {}), [WD.P]).filter(e => !e.hid); ents.forEach(e => { try { h3Char(R, e, t); } catch (x) {} });
  // deeltjes (magie + elementen) als gloeiende puntjes
  (WD.parts || []).forEach(q => { const k = q.t / q.life; if (q.ring) { h3Draw(R, 'quad', M4.trs(q.x, 1.5, q.y, 0, (q.max || 60) * 2 * k, (q.max || 60) * 1.2 * k, 1, -Math.PI / 2), h3Col(q.col, (1 - k) * 0.7), { tex: glow, add: true, noDepth: true, flat: true }); return; }
    const gy = q.gy != null ? q.gy : q.y + 36, h = Math.max(2, gy - q.y); h3Bill(R, q.x, h, gy, (q.r || 2) * 3.4, (q.r || 2) * 3.4, h3Col(q.col || '#ffd166', 1 - k), { tex: glow, add: true, noDepth: true }); });
  try { wxExtra(R, S, t, glow); } catch (e) { console.warn('wx', e); }
}
function w3Proj(x, y, h) { const p = h3Proj(W3.R, x, h || 0, y); return [p[0], p[1]]; }
function w3Pick(sx, sy) { const p = h3Ray(W3.R, sx, sy, 0); return [p[0], p[2]]; }

// ---------- 🃏 3D-speeltafel ----------
const T3 = { R: null, t0: performance.now(), pile: [] };
function t3Ready() {
  if (!H3.on) return false; if (T3.R) return true; if (T3.failed) return false;
  try { const cv = document.createElement('canvas'); cv.id = 't3d'; document.body.appendChild(cv); T3.R = h3Init(cv); if (!T3.R) throw new Error('no webgl'); document.body.classList.add('t3on'); requestAnimationFrame(t3Loop); return true; }
  catch (e) { T3.failed = true; return false; }
}
function t3Card(R, c) {
  const key = 'card2|' + (c.r || '') + '|' + (c.s || '') + '|' + (c.k || '') + '|' + (c.k && MYLOGO[c.k] ? JSON.stringify(MYLOGO[c.k]).length : 0);
  return h3Tex(R, key, 160, 224, (x, w, h) => { const sp = c.r === 'SP', red = c.s === '♥' || c.s === '♦';
    if (sp) { const S = HX.SPEC[c.k] || {}, kind = c.k === 'op' ? 'op' : (c.k === 'god' || c.k === 'devil' || S.multi) ? 'mul' : S.ab ? 'ab' : S.trap ? 'trap' : 'sp';
      const cols = { sp: ['#2b0a3d', '#6b1d8f'], ab: ['#08324a', '#137a8f'], trap: ['#1a1a1a', '#4a0d4d'], op: ['#4a3400', '#e0a91b'], mul: ['#3a0000', '#a3121b'] }[kind];
      const g = x.createLinearGradient(0, 0, w * 0.6, h); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]); x.fillStyle = g; rr(x, 3, 3, w - 6, h - 6, 16); x.fill(); x.lineWidth = 5; x.strokeStyle = '#e0a91b'; x.stroke();
      const rg = x.createRadialGradient(w / 2, h * 0.46, 4, w / 2, h * 0.46, w * 0.5); rg.addColorStop(0, 'rgba(255,255,255,.28)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = rg; x.fillRect(0, 0, w, h);
      const tc = kind === 'op' ? '#1a0d00' : '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
      const mine = MYLOGO[c.k], emo = (mine && mine.e) || LOGO[c.k] || (typeof AB_ICON !== 'undefined' && AB_ICON[c.k]) || '✦';
      if (mine && mine.img) { const im = new Image(); im.src = mine.img; try { x.save(); x.beginPath(); x.arc(w / 2, h * 0.46, 46, 0, 7); x.clip(); x.drawImage(im, w / 2 - 46, h * 0.46 - 46, 92, 92); x.restore(); } catch (e) {} }
      else { x.font = '76px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",system-ui'; x.fillStyle = tc; x.fillText(String(emo).replace(/<[^>]*>/g, ''), w / 2, h * 0.47); }
      let nm = S.n || ''; x.fillStyle = tc; x.font = '900 ' + (nm.length > 12 ? 17 : 21) + 'px Barlow, system-ui'; x.fillText(nm.toUpperCase(), w / 2, 26);
      if (S.tag) { x.font = '800 13px Barlow, system-ui'; x.globalAlpha = 0.85; x.fillText(String(S.tag).slice(0, 18), w / 2, h - 22); x.globalAlpha = 1; } }
    else { x.fillStyle = '#fffdf6'; rr(x, 3, 3, w - 6, h - 6, 16); x.fill(); x.lineWidth = 4; x.strokeStyle = '#d9cfb8'; x.stroke(); x.textAlign = 'center'; x.textBaseline = 'middle';
      const jk = c.r === 'JK', col = jk ? '#7a1d8a' : red ? '#c4161c' : '#111'; x.fillStyle = col;
      x.font = '900 ' + (jk ? 22 : 36) + 'px Barlow, system-ui'; x.fillText(jk ? 'JOKER' : c.r, jk ? w / 2 : 28, 32); if (!jk && c.r !== 'J') { x.font = '700 28px system-ui'; x.fillText(c.s || '', 28, 66); }
      x.font = (jk ? '88px "Apple Color Emoji","Noto Color Emoji",system-ui' : '900 84px system-ui'); x.fillText(jk ? '🃏' : c.r === 'J' ? '🤴' : (c.s || ''), w / 2, h / 2 + 12);
      if (!jk) { x.save(); x.translate(w - 28, h - 32); x.rotate(Math.PI); x.font = '900 36px Barlow, system-ui'; x.fillText(c.r, 0, 0); x.restore(); } }
  });
}
function t3Felt(R) { return h3Tex(R, 'felt', 256, 256, (x, w, h) => { const g = x.createRadialGradient(w * 0.42, h * 0.38, 10, w / 2, h / 2, w * 0.62); g.addColorStop(0, '#5fd08a'); g.addColorStop(0.6, '#2f9a5e'); g.addColorStop(1, '#1b6b40'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { x.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,.03)' : 'rgba(0,0,0,.05)'; x.fillRect(Math.random() * w, Math.random() * h, 1, 1); } x.strokeStyle = 'rgba(255,209,102,.5)'; x.lineWidth = 2; x.setLineDash([8, 6]); x.beginPath(); x.arc(w / 2, h / 2, w * 0.36, 0, 7); x.stroke(); x.setLineDash([]); x.font = '900 18px Barlow, system-ui'; x.fillStyle = 'rgba(255,209,102,.35)'; x.textAlign = 'center'; x.fillText('HEATABIX', w / 2, h * 0.78); }); }
function t3Back(R) { return h3Tex(R, 'cardback', 64, 90, (x, w, h) => { x.fillStyle = '#7a1d22'; rr(x, 1, 1, w - 2, h - 2, 7); x.fill(); x.strokeStyle = '#ffd166'; x.lineWidth = 2; x.stroke(); for (let i = -h; i < w; i += 8) { x.strokeStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.moveTo(i, 0); x.lineTo(i + h, h); x.stroke(); } x.fillStyle = '#ffd166'; x.font = '900 22px Barlow, system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('H', w / 2, h / 2); }); }
function t3Loop() {
  requestAnimationFrame(t3Loop);
  const R = T3.R, ring = $('ring'), G = HX.state && HX.state(); if (!R) return;
  const wEl = document.getElementById('world'), vis = H3.on && ring && G && ring.offsetParent !== null && !(wEl && wEl.offsetParent !== null && getComputedStyle(wEl).visibility !== 'hidden' && !WD.inGame);
  R.cv.style.display = vis ? 'block' : 'none'; document.body.classList.toggle('t3on', !!vis); if (!vis) return;
  const rc = ring.getBoundingClientRect(); if (rc.width < 50) return; const nP = (G.players || []).length, pad = rc.width * 0.3;
  Object.assign(R.cv.style, { left: (rc.left - pad) + 'px', top: (rc.top - pad) + 'px', width: (rc.width + pad * 2) + 'px', height: (rc.height + pad * 2) + 'px', clipPath: 'inset(0 0 ' + Math.round(pad * 0.9) + 'px 0)' }); // onderkant afknippen: niet over het spelverloop heen
  const W = rc.width + pad * 2, H = rc.height + pad * 2, t = (performance.now() - T3.t0) / 1000;
  // camera: schuin van voren, zodat de tafel precies in het vierkant van de ring valt
  const heat = G.phase === 'heat' || G.heat > 0, free = !G.sc && !G.heat && G.phase === 'normal' && G.pile && G.pile.length && G.freeState;
  h3Frame(R, W, H, [0, 640 * 1.4, 430 * 1.4], [0, 0, 18], 0.74 / 1.4, { bg: [0, 0, 0, 0], fogD: 2000, amb: [1, 0.97, 0.95] });
  const glow = h3Glow(R), st = heat ? h3Col('#ff5a1f') : free ? h3Col('#b06bff') : h3Col('#4caf50');
  // tafel: hout + vilt + gloeiende rand in de kleur van de toestand
  h3Shadow(R, 0, 14, 300, 0.5);
  h3Draw(R, 'cyl', M4.trs(0, -18, 0, 0, 262, 34, 262), h3Col('#5a3418'), { outline: 1.6 });
  h3Draw(R, 'cyl', M4.trs(0, 0.5, 0, 0, 244, 2, 244), h3Col('#1f7a48'), { tex: t3Felt(R) });
  h3Draw(R, 'quad', M4.trs(0, 2, 0, 0, 470, 470, 1, -Math.PI / 2), [st[0], st[1], st[2], 0.1 + Math.sin(t * (heat ? 6 : 2)) * 0.04], { tex: glow, add: true, noDepth: true, flat: true });
  h3Draw(R, 'cyl', M4.trs(0, 1.6, 0, 0, 252, 0.8, 252), [st[0], st[1], st[2], 0.55], { emis: 0.7, flat: true });
  // stapel: de bovenste kaarten liggen echt op elkaar, met een beetje draai
  const pile = (G.pile || []).slice(-6);
  pile.forEach((c, i) => { const seed = (c.id || i) * 9301 % 997 / 997, top = i === pile.length - 1, lift = top ? 6 + Math.sin(t * 2) * 1.2 : 3 + i * 0.6;
    h3Draw(R, 'box', M4.trs((seed - 0.5) * 14, lift - 0.6, (seed * 0.7 - 0.35) * 14, (seed - 0.5) * 0.9, 64, 1.2, 90), [0.95, 0.93, 0.88, 1], { outline: 0.5 });
    h3Draw(R, 'quad', M4.trs((seed - 0.5) * 14, lift + 0.05, (seed * 0.7 - 0.35) * 14, (seed - 0.5) * 0.9, 64, 90, 1, -Math.PI / 2), [1, 1, 1, 1], { tex: t3Card(R, c), flat: top }); });
  if (heat) for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2 + t, r = 56 + Math.sin(t * 3 + k) * 6; h3Bill(R, Math.cos(a) * r, 12 + ((t * 40 + k * 13) % 60), Math.sin(a) * r, 14, 14, [1, 0.45, 0.15, 0.8], { tex: glow, add: true, noDepth: true }); }
  // maindecks: 3D-stapels precies onder de (doorzichtige) knoppen
  const toTable = (el) => { const r = el.getBoundingClientRect(), sx = r.left + r.width / 2 - (rc.left - pad), sy = r.top + r.height / 2 - (rc.top - pad); return h3Ray(R, sx, sy, 8); };
  ring.querySelectorAll('.deck').forEach(el => { const p = toTable(el), n = Math.min(14, Math.max(2, Math.round((+el.dataset.n || 20) / 4))), hot = el.classList.contains('lh');
    for (let k = 0; k < n; k++) h3Draw(R, 'box', M4.trs(p[0], 2 + k * 1.3, p[2], 0.02 * Math.sin(k), 34, 1.2, 48), k === n - 1 ? [1, 1, 1, 1] : h3Col('#6c1016'), k === n - 1 ? { tex: t3Back(R), outline: 0.4 } : {});
    if (hot) h3Draw(R, 'quad', M4.trs(p[0], 3, p[2], 0, 90, 110, 1, -Math.PI / 2), [1, 0.3, 0.1, 0.5 + Math.sin(t * 6) * 0.2], { tex: glow, add: true, noDepth: true, flat: true }); });
  // spelers: 3D-poppetjes achter hun stoel-plaatje, naar de tafel gekeerd
  ring.querySelectorAll('.seat').forEach((el, i) => { const p = toTable(el), ang = Math.atan2(p[0], p[2]), far = 1 + 30 / Math.max(60, Math.hypot(p[0], p[2])), x = p[0] * far, z = p[2] * far;
    if (z > 150) return; // spelers vooraan (jij) staan al onderaan in beeld
    const nm = (el.querySelector('.nm,.name,b') || {}).textContent || ''; const pl = (G.players || []).find(q => nm && nm.indexOf(q.name.replace('🎩 ', '')) >= 0) || {};
    const av = (typeof avOf === 'function') ? avOf(String(pl.name || nm).replace('🎩 ', '')) : AVD; const e = T3['e' + i] || (T3['e' + i] = { x: 0, y: 0, seed: i });
    e.x = x; e.y = z; e.av = pl.dealer ? Object.assign({}, av, { acc: 'hoed', top: 'pak', topC: 5 }) : av; e.name = pl.name || nm; e.dealer = !!pl.dealer; e.sitK = 1; e.moving = false;
    const facing = Math.abs(x) > Math.abs(z) ? (x > 0 ? 'left' : 'right') : (z > 0 ? 'up' : 'down'); e.dir = facing; e.act = el.classList.contains('now') ? (e.act && t - e.act.t0 < 2 ? e.act : { t0: t }) : null;
    try { h3Char(R, e, t, nP > 12 ? 0.95 : nP > 8 ? 1.15 : 1.4); } catch (x2) {}
    if (el.classList.contains('now')) h3Draw(R, 'quad', M4.trs(x, 1, z, 0, 70, 50, 1, -Math.PI / 2), [1, 1, 1, 0.5 + Math.sin(t * 5) * 0.2], { tex: glow, add: true, noDepth: true, flat: true }); });
}
function h3Toggle(on) { H3.on = on; try { localStorage.setItem('hx-3d', on ? '1' : '0'); } catch (e) {} if (!on) { document.body.classList.remove('t3on'); const w = $('world'); if (w) w.classList.remove('w3on'); } }
