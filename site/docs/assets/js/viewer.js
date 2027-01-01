/* Small 3D viewer: draws a model from assets/models/*.js with WebGL.
   No library, no network. Drag or use the arrow keys to turn, buttons to zoom. */
(function () {
  'use strict';
  var box = document.getElementById('viewer');
  if (!box) return;
  var base = document.currentScript.src.replace(/js\/viewer\.js.*$/, 'models/');
  var T = {
    en: ['This browser cannot show 3D here. Use the pictures below.', 'Loading the model …', 'The model could not be loaded.'],
    de: ['Dieser Browser kann hier kein 3D zeigen. Sehen Sie sich die Bilder weiter unten an.', 'Das Modell wird geladen …', 'Das Modell konnte nicht geladen werden.'],
    ar: ['لا يستطيع هذا المتصفح عرض النموذج هنا. استعمل الصور في الأسفل.', 'جارٍ تحميل النموذج …', 'تعذّر تحميل النموذج.']
  }[document.documentElement.lang];
  var canvas = box.querySelector('canvas'), msg = box.querySelector('.msg');
  var gl = canvas.getContext('webgl', { antialias: true });
  if (!gl || !gl.getExtension('OES_standard_derivatives') || !gl.getExtension('OES_element_index_uint')) {
    msg.textContent = T[0];
    return;
  }
  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  var pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec3 p;uniform mat4 r;uniform float s,a;varying vec3 v;void main(){vec4 q=r*vec4(p*s,1.);v=q.xyz;gl_Position=vec4(q.x/max(a,1.),q.y*min(a,1.),-q.z*.25,1.);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, '#extension GL_OES_standard_derivatives:enable\nprecision highp float;varying vec3 v;uniform vec4 c;void main(){vec3 n=normalize(cross(dFdx(v),dFdy(v)));if(n.z<0.)n=-n;float l=.42+.5*max(dot(n,normalize(vec3(-.35,.7,.75))),0.)+.12*n.z;gl_FragColor=vec4(pow(c.rgb,vec3(.4545))*l,c.a);}'));
  gl.linkProgram(pr); gl.useProgram(pr);
  var U = {}; ['r', 's', 'a', 'c'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
  var loc = gl.getAttribLocation(pr, 'p'), vb = gl.createBuffer(), ib = gl.createBuffer();
  gl.enableVertexAttribArray(loc); gl.enable(gl.DEPTH_TEST);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  var model = null, yaw = -0.7, pitch = 0.5, zoom = 1;
  function bytes(b64) { var s = atob(b64), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; }
  function draw() {
    if (!model) return;
    var d = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    var cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch);
    gl.uniformMatrix4fv(U.r, false, [cy, sx * sy, -cx * sy, 0, 0, cx, sx, 0, sy, -sx * cy, cx * cy, 0, 0, 0, 0, 1]);
    gl.uniform1f(U.s, 1.75 * zoom / model.size); gl.uniform1f(U.a, w / h);
    model.mats.forEach(function (m) {
      var glass = m[0][3] < 0.99;
      if (glass) gl.enable(gl.BLEND); else gl.disable(gl.BLEND);
      gl.depthMask(!glass);
      gl.uniform4fv(U.c, m[0]);
      gl.drawElements(gl.TRIANGLES, m[2], gl.UNSIGNED_INT, m[1] * 4);
    });
    gl.depthMask(true);
  }
  function show(name) {
    model = window.TB_MODELS[name];
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Int16Array(bytes(model.pos)), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(bytes(model.idx)), gl.STATIC_DRAW);
    gl.vertexAttribPointer(loc, 3, gl.SHORT, false, 0, 0);
    msg.textContent = ''; zoom = 1; draw();
  }
  function load(name) {
    if (window.TB_MODELS && window.TB_MODELS[name]) return show(name);
    msg.textContent = T[1];
    var s = document.createElement('script');
    s.src = base + name + '.js';
    s.onload = function () { show(name); };
    s.onerror = function () { msg.textContent = T[2]; };
    document.head.appendChild(s);
  }
  document.querySelectorAll('[data-model]').forEach(function (b) { b.addEventListener('click', function () {
    document.querySelectorAll('[data-model]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    load(b.getAttribute('data-model')); }); });
  document.querySelectorAll('[data-zoom]').forEach(function (b) { b.addEventListener('click', function () { zoom = Math.max(0.6, Math.min(4, zoom * Number(b.getAttribute('data-zoom')))); draw(); }); });
  var last = null;
  canvas.addEventListener('pointerdown', function (e) { last = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', function (e) {
    if (!last) return;
    yaw += (e.clientX - last[0]) * 0.01; pitch = Math.max(-1.5, Math.min(1.5, pitch + (e.clientY - last[1]) * 0.01));
    last = [e.clientX, e.clientY]; draw();
  });
  ['pointerup', 'pointercancel'].forEach(function (n) { canvas.addEventListener(n, function () { last = null; }); });
  canvas.addEventListener('keydown', function (e) {
    var k = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] }[e.key];
    if (!k) return;
    e.preventDefault(); yaw += k[0]; pitch = Math.max(-1.5, Math.min(1.5, pitch + k[1])); draw();
  });
  window.addEventListener('resize', draw);
})();
