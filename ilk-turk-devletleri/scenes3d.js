/* =====================================================================
   BOZKIRIN EFENDİLERİ • 3B sahne motoru ve model kutusu
   Three.js r160 (lib/three.min.js), internet gerektirmez.
===================================================================== */
window.Motor = (function () {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const C = (h) => new THREE.Color(h);
  const saat = { value: 0 };                    // bütün gölgelendiricilerin ortak saati
  let rnd = 7;
  const R = () => ((rnd = (rnd * 16807) % 2147483647) / 2147483647); // her açılışta aynı manzara

  /* ---------- Gürültü ---------- */
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  function gurultu(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    return (hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u) * (1 - v) + (hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u) * v;
  }
  const katli = (x, y) => gurultu(x, y) * .55 + gurultu(x * 2.1, y * 2.1) * .3 + gurultu(x * 4.3, y * 4.3) * .15;
  const yum = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  /* ---------- Parça birleştirici: tek geometri, köşe renkli ---------- */
  function parca(geo, renk, o = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    const m = new THREE.Matrix4().compose(
      V(...(o.p || [0, 0, 0])),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.r || [0, 0, 0]))),
      V(...(o.s || [1, 1, 1])));
    g.applyMatrix4(m);
    const n = g.attributes.position.count, c = C(renk), col = new Float32Array(n * 3), leg = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; if (o.bacak) { leg[i * 2] = o.bacak[0]; leg[i * 2 + 1] = o.bacak[1]; } }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.setAttribute("aBacak", new THREE.BufferAttribute(leg, 2));
    return g;
  }
  function birlestir(list) {
    const out = new THREE.BufferGeometry();
    for (const [k, s] of [["position", 3], ["normal", 3], ["color", 3], ["aBacak", 2]]) {
      const top = list.reduce((a, g) => a + g.attributes[k].array.length, 0), arr = new Float32Array(top);
      let o = 0; list.forEach((g) => { arr.set(g.attributes[k].array, o); o += g.attributes[k].array.length; });
      out.setAttribute(k, new THREE.BufferAttribute(arr, s));
    }
    return out;
  }
  const kure = (r, a = 10, b = 7) => new THREE.SphereGeometry(r, a, b);
  const sil = (a, b, h, n = 8, ac = false) => new THREE.CylinderGeometry(a, b, h, n, 1, ac);
  const kutu = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  const koni = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n);

  /* ---------- Malzemeler ---------- */
  const mat = (o = {}) => new THREE.MeshLambertMaterial({ vertexColors: true, ...o });
  const duz = (renk, o = {}) => new THREE.MeshLambertMaterial({ color: renk, ...o });
  function yuruyenMat() {
    const m = mat();
    m.onBeforeCompile = (s) => {
      s.uniforms.uT = saat;
      s.vertexShader = "attribute vec2 aBacak; attribute float aHiz; uniform float uT;\n" + s.vertexShader.replace("#include <begin_vertex>", `
        #include <begin_vertex>
        #ifdef USE_INSTANCING
          float faz = instanceMatrix[3].x*1.7 + instanceMatrix[3].z*2.3;
          faz = fract(faz*.137)*6.283;
          if (aBacak.x != 0.) {
            float a = sin(uT*12. + faz + aBacak.x)*.75*aHiz;
            vec2 q = vec2(transformed.y - 1.05, transformed.z - aBacak.y);
            transformed.y = 1.05 + q.x*cos(a) - q.y*sin(a);
            transformed.z = aBacak.y + q.x*sin(a) + q.y*cos(a);
          }
          transformed.y += abs(sin(uT*12. + faz))*.16*aHiz + sin(uT*1.6 + faz)*.012;
        #endif`);
    };
    return m;
  }

  /* ---------- Canlı modelleri ---------- */
  const geo = {};
  function kur(ad, f) { return geo[ad] || (geo[ad] = f()); }
  const atGeo = () => kur("at", () => {
    const t = "#ffffff", k = "#3a2a22";
    return birlestir([
      parca(kure(1), t, { p: [0, 1.28, 0], s: [.31, .36, .72] }),
      parca(kure(1), t, { p: [0, 1.32, .5], s: [.30, .40, .36] }),
      parca(kure(1), t, { p: [0, 1.32, -.52], s: [.34, .40, .40] }),
      parca(sil(.13, .25, .95), t, { p: [0, 1.78, .86], r: [.62, 0, 0] }),
      parca(sil(.085, .15, .56), t, { p: [0, 2.05, 1.33], r: [2.05, 0, 0] }),
      parca(koni(.05, .16, 4), t, { p: [.07, 2.28, 1.12] }), parca(koni(.05, .16, 4), t, { p: [-.07, 2.28, 1.12] }),
      parca(kutu(.07, .9, .2), k, { p: [0, 1.9, .72], r: [.62, 0, 0] }),
      parca(koni(.13, .95, 6), k, { p: [0, 1.05, -.98], r: [-.28, 0, 0] }),
      ...[[.17, .52, .1], [-.17, .52, 3.2], [.17, -.55, 3.4], [-.17, -.55, .3]].flatMap(([x, z, f]) => [
        parca(sil(.1, .055, 1.02, 6), t, { p: [x, .6, z], bacak: [f, z] }),
        parca(sil(.065, .08, .12, 6), k, { p: [x, .06, z], bacak: [f, z] })])
    ]);
  });
  const kaftanGeo = () => kur("kaftan", () => birlestir([
    parca(sil(.17, .3, .72), "#ffffff", { p: [0, 1.98, -.03] }),
    parca(sil(.08, .11, .62, 6), "#ffffff", { p: [.27, 1.98, .16], r: [-.85, 0, .22] }),
    parca(sil(.08, .11, .62, 6), "#ffffff", { p: [-.27, 1.98, .16], r: [-.85, 0, -.22] }),
    parca(sil(.13, .1, .72, 6), "#ffffff", { p: [.33, 1.42, .1], r: [-.25, 0, .16] }),
    parca(sil(.13, .1, .72, 6), "#ffffff", { p: [-.33, 1.42, .1], r: [-.25, 0, -.16] }),
    parca(kutu(.72, .1, .82), "#ffffff", { p: [0, 1.62, -.06] })
  ]));
  const biniciGeo = () => kur("binici", () => birlestir([
    parca(kure(.155), "#e0ab82", { p: [0, 2.52, 0] }),
    parca(sil(.19, .2, .11), "#6b4a2f", { p: [0, 2.6, 0] }), parca(koni(.17, .34), "#a52a22", { p: [0, 2.8, 0] }),
    parca(sil(.24, .24, .09), "#d9a441", { p: [0, 1.75, -.03] }),
    parca(sil(.08, .09, .2, 6), "#2d2019", { p: [.4, 1.02, .2] }), parca(sil(.08, .09, .2, 6), "#2d2019", { p: [-.4, 1.02, .2] }),
    parca(new THREE.TorusGeometry(.42, .025, 4, 10, Math.PI * 1.1), "#5a3517", { p: [-.36, 1.98, .1], r: [.4, Math.PI / 2, .2] }),
    parca(sil(.07, .06, .5, 6), "#7c4a22", { p: [.12, 2.05, -.25], r: [.25, 0, .4] })
  ]));
  const govdeGeo = () => kur("govde", () => birlestir([
    parca(sil(.17, .36, 1.2), "#ffffff", { p: [0, .78, 0] }),
    parca(sil(.07, .1, .6, 6), "#ffffff", { p: [.27, 1.1, .06], r: [-.3, 0, .3] }),
    parca(sil(.07, .1, .6, 6), "#ffffff", { p: [-.27, 1.1, .06], r: [-.3, 0, -.3] })
  ]));
  const yuzGeo = () => kur("yuz", () => birlestir([
    parca(kure(.16), "#e0ab82", { p: [0, 1.55, 0] }),
    parca(sil(.19, .2, .1), "#6b4a2f", { p: [0, 1.64, 0] }), parca(koni(.17, .28), "#b5852f", { p: [0, 1.82, 0] }),
    parca(sil(.265, .265, .08), "#d9a441", { p: [0, .95, 0] }),
    parca(sil(.09, .09, .2, 6), "#2d2019", { p: [.12, .1, .03] }), parca(sil(.09, .09, .2, 6), "#2d2019", { p: [-.12, .1, .03] })
  ]));
  const koyunGeo = () => kur("koyun", () => birlestir([
    parca(kure(.42, 8, 6), "#f3ead8", { p: [0, .62, 0], s: [.85, .85, 1.25] }),
    parca(kure(.17, 7, 5), "#4a3a30", { p: [0, .82, .6], s: [.85, 1, 1.3] }),
    ...[[.18, .3], [-.18, .3], [.18, -.3], [-.18, -.3]].map(([x, z]) => parca(sil(.05, .04, .4, 5), "#4a3a30", { p: [x, .2, z] }))
  ]));
  const deveGeo = () => kur("deve", () => birlestir([
    parca(kure(1), "#c79a62", { p: [0, 1.62, 0], s: [.42, .48, .95] }),
    parca(koni(.3, .62), "#b0824c", { p: [0, 2.24, .34] }), parca(koni(.3, .62), "#b0824c", { p: [0, 2.24, -.4] }),
    parca(sil(.13, .2, 1.1), "#c79a62", { p: [0, 2.02, 1.1], r: [.75, 0, 0] }),
    parca(kure(1, 8, 6), "#c79a62", { p: [0, 2.55, 1.62], s: [.17, .19, .34] }),
    ...[[.22, .6, .1], [-.22, .6, 3.2], [.22, -.62, 3.4], [-.22, -.62, .3]].map(([x, z, f]) => parca(sil(.12, .08, 1.35, 6), "#b88a54", { p: [x, .68, z], bacak: [f, z] })),
    parca(kutu(.55, .62, .85), "#a52a22", { p: [.58, 1.7, 0] }), parca(kutu(.55, .62, .85), "#a52a22", { p: [-.58, 1.7, 0] }),
    parca(kutu(1.0, .12, .5), "#e4b64f", { p: [0, 2.0, -.03] }),
    parca(kutu(.58, .1, .88), "#e4b64f", { p: [.58, 1.7, 0] }), parca(kutu(.58, .1, .88), "#e4b64f", { p: [-.58, 1.7, 0] })
  ]));
  const uzakGeo = () => kur("uzak", () => birlestir([           // 10.000 kişilik ordu için hafif süvari
    parca(kutu(.5, .55, 1.5), "#6d4526", { p: [0, 1.2, 0] }), parca(kutu(.24, .85, .34), "#6d4526", { p: [0, 1.85, .85], r: [.5, 0, 0] }),
    parca(kutu(.4, .75, .1), "#4b2e18", { p: [0, .45, .5] }), parca(kutu(.4, .75, .1), "#4b2e18", { p: [0, .45, -.5] })
  ]));
  const uzakKaftan = () => kur("uzakK", () => birlestir([parca(sil(.2, .4, 1.1, 5), "#ffffff", { p: [0, 1.95, 0] }), parca(koni(.22, .55, 5), "#ffffff", { p: [0, 2.7, 0] })]));

  /* ---------- Kalabalık: örneklenmiş, hedefe yürüyen birimler ---------- */
  const TUR = {
    suvari: { k: [[atGeo, "don"], [kaftanGeo, "giysi"], [biniciGeo, null]], hiz: 13 },
    at: { k: [[atGeo, "don"]], hiz: 9 },
    insan: { k: [[govdeGeo, "giysi"], [yuzGeo, null]], hiz: 3.4 },
    koyun: { k: [[koyunGeo, null]], hiz: 1.6 },
    deve: { k: [[deveGeo, null]], hiz: 4.5 },
    uzak: { k: [[uzakGeo, null], [uzakKaftan, "giysi"]], hiz: 13 }
  };
  const DON = ["#7a4a28", "#5b3520", "#a4713d", "#3f2c22", "#c9b59a", "#8c5a34"];
  class Suru {
    constructor(tur, n, o = {}) {
      const T = TUR[tur];
      this.n = n; this.hiz = o.hiz || T.hiz; this.olcek = o.olcek || 1; this.zemin = o.zemin || (() => 0);
      this.b = Array.from({ length: n }, () => ({ x: 0, z: 0, yon: 0, hx: 0, hz: 0, hYon: null, hiz: 1, olcek: 1, gor: true, v: 0 }));
      this.grup = new THREE.Group();
      this.gait = new THREE.InstancedBufferAttribute(new Float32Array(n), 1);
      this.gait.setUsage(THREE.DynamicDrawUsage);
      this.mesh = T.k.map(([g, renk]) => {
        const src = g(), gg = new THREE.BufferGeometry();
        for (const k in src.attributes) gg.setAttribute(k, src.attributes[k]);
        gg.setAttribute("aHiz", this.gait);
        const m = new THREE.InstancedMesh(gg, yuruyenMat(), n);
        m.frustumCulled = false; m.castShadow = o.golge !== false; m.userData.renk = renk;
        if (renk) for (let i = 0; i < n; i++) m.setColorAt(i, C(renk === "don" ? DON[Math.floor(R() * DON.length)] : (o.renk || "#a52a22")));
        this.grup.add(m); return m;
      });
      this.m4 = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.p = V(); this.s = V();
      this.kirli = true;
    }
    koy(i, x, z, yon = 0) { const u = this.b[i]; u.x = u.hx = x; u.z = u.hz = z; u.yon = yon; u.hYon = yon; this.kirli = true; return this; }
    git(i, x, z, yon = null, hiz = 1) { const u = this.b[i]; u.hx = x; u.hz = z; u.hYon = yon; u.hiz = hiz; this.kirli = true; }
    renk(i, c, tur = "giysi") { this.mesh.forEach((m) => { if (m.userData.renk === tur) { m.setColorAt(i, c.isColor ? c : C(c)); m.instanceColor.needsUpdate = true; } }); }
    goster(i, v) { this.b[i].gor = v; this.kirli = true; }
    vardi() { return this.b.every((u) => Math.hypot(u.hx - u.x, u.hz - u.z) < .3); }
    adim(dt) {
      if (!this.kirli) return;
      let hareket = false;
      for (let i = 0; i < this.n; i++) {
        const u = this.b[i], dx = u.hx - u.x, dz = u.hz - u.z, d = Math.hypot(dx, dz);
        let g = 0;
        if (d > .05) {
          const v = Math.min(this.hiz * u.hiz, d * 3 + .4), a = Math.min(d, v * dt);
          u.x += dx / d * a; u.z += dz / d * a; g = Math.min(1, v / (this.hiz * .7));
          if (d > .5) u.yon = don(u.yon, Math.atan2(dx, dz), dt * 7);
          hareket = true;
        } else if (u.hYon !== null) { const y = don(u.yon, u.hYon, dt * 5); if (Math.abs(y - u.yon) > .001) hareket = true; u.yon = y; }
        u.v += (g - u.v) * Math.min(1, dt * 6); if (u.v > .01) hareket = true; else u.v = 0;
        this.gait.array[i] = u.v;
        const o = u.gor ? this.olcek * u.olcek : 0;
        this.m4.compose(this.p.set(u.x, this.zemin(u.x, u.z) + (u.y || 0), u.z), this.q.setFromEuler(this.e.set(0, u.yon, 0)), this.s.set(o, o, o));
        for (const m of this.mesh) m.setMatrixAt(i, this.m4);
      }
      this.gait.needsUpdate = true;
      for (const m of this.mesh) m.instanceMatrix.needsUpdate = true;
      this.kirli = hareket;
    }
  }
  function don(a, b, k) { let d = ((b - a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return a + d * Math.min(1, k); }

  /* ---------- Yapılar ---------- */
  function desen(cizen, w = 512, h = 64, tekrar = 1) {
    const c = document.createElement("canvas"); c.width = w; c.height = h; cizen(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.x = tekrar; t.anisotropy = 4; return t;
  }
  function kusakDeseni(renk) {
    return desen((x, w, h) => {
      x.fillStyle = renk; x.fillRect(0, 0, w, h); x.fillStyle = "#e4b64f"; x.fillRect(0, 0, w, 5); x.fillRect(0, h - 5, w, 5);
      x.strokeStyle = "#f6e6bd"; x.lineWidth = 5; x.lineJoin = "round";
      for (let i = 0; i < 8; i++) { // koçboynuzu
        const c = i * 64 + 32; x.beginPath(); x.moveTo(c, 52); x.lineTo(c, 26); x.moveTo(c, 28); x.arc(c - 11, 28, 11, 0, Math.PI * 1.35, true); x.moveTo(c, 28); x.arc(c + 11, 28, 11, Math.PI, Math.PI * 1.65); x.stroke();
        x.beginPath(); x.moveTo(c + 26, 32); x.lineTo(c + 32, 22); x.lineTo(c + 38, 32); x.lineTo(c + 32, 42); x.closePath(); x.stroke();
      }
    }, 512, 64, 2);
  }
  const kusaklar = {};
  function otag(o = {}) {
    const g = new THREE.Group(), renk = o.renk || "#a52a22", r = 2.3;
    const govde = birlestir([
      parca(sil(r * .97, r, 1.75, 24, true), "#efe3cb", { p: [0, .87, 0] }),
      parca(new THREE.LatheGeometry([[r * 1.04, 1.68], [r * .98, 1.95], [r * .72, 2.6], [r * .4, 3.08], [r * .2, 3.22]].map((p) => new THREE.Vector2(...p)).reverse(), 24), "#f7eedb"),
      parca(sil(.5, .52, .16, 12), "#7a4a24", { p: [0, 3.25, 0] }), parca(new THREE.TorusGeometry(.4, .05, 5, 12, Math.PI), "#7a4a24", { p: [0, 3.3, 0] }),
      parca(new THREE.TorusGeometry(.4, .05, 5, 12, Math.PI), "#7a4a24", { p: [0, 3.3, 0], r: [0, Math.PI / 2, 0] }),
      parca(kutu(1.15, 1.5, .16), "#6b2c17", { p: [0, .76, r * .985] }), parca(kutu(.42, 1.2, .06), "#c78a3a", { p: [.25, .72, r * 1.03] }), parca(kutu(.42, 1.2, .06), "#c78a3a", { p: [-.25, .72, r * 1.03] }),
      ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2 + .39; return parca(kutu(.07, .07, 2.05), "#c9a266", { p: [Math.cos(a) * r * .68, 2.52, Math.sin(a) * r * .68], r: [0, -a + Math.PI / 2, 0].map((v, k) => k === 1 ? v : 0) }); }).slice(0, 0)
    ]);
    const m = new THREE.Mesh(govde, mat({ side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; g.add(m);
    kusaklar[renk] = kusaklar[renk] || kusakDeseni(renk);
    const k = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.045, r * 1.02, .46, 24, 1, true), new THREE.MeshLambertMaterial({ map: kusaklar[renk] })); k.position.y = 1.46; g.add(k);
    if (o.bayrak !== false) { const b = sancak(renk, o.bayrakBoy || 5); b.position.set(r + .5, 0, .8); g.add(b); }
    g.scale.setScalar(o.olcek || 1); return g;
  }
  const dalgalar = [];
  function sancak(renk, boy = 5) {                               // at kuyruklu tuğ ve dalgalanan sancak
    const g = new THREE.Group();
    const d = new THREE.Mesh(birlestir([parca(sil(.05, .07, boy, 6), "#6b4423", { p: [0, boy / 2, 0] }), parca(kure(.14, 8, 6), "#e4b64f", { p: [0, boy + .1, 0] }), parca(koni(.2, .8, 8), "#f0e6d0", { p: [0, boy - .35, 0] })]), mat());
    d.castShadow = true; g.add(d);
    const f = new THREE.PlaneGeometry(boy * .42, boy * .24, 10, 3); f.translate(boy * .21, boy * .76, 0);
    const m = new THREE.Mesh(f, new THREE.MeshLambertMaterial({ color: renk, side: THREE.DoubleSide }));
    m.material.onBeforeCompile = (s) => { s.uniforms.uT = saat; s.vertexShader = "uniform float uT;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n transformed.z += sin(uT*5. - position.x*3.)*.12*position.x;"); };
    g.add(m); g.kumas = m; return g;
  }
  function cati(w, d, h, renk) {                                  // kıvrık saçaklı çatı
    const g = new THREE.ConeGeometry(1, h, 4, 5); g.rotateY(Math.PI / 4); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const t = Math.max(0, .5 - p.getY(i) / h), k = Math.pow(t, 1.7) / Math.max(t, .001); p.setX(i, p.getX(i) * k * w * .72); p.setZ(i, p.getZ(i) * k * d * .72); p.setY(i, p.getY(i) + (t > .95 ? h * .06 : 0)); }
    g.computeVertexNormals(); return parca(g, renk);
  }
  function kosk(kat = 2, o = {}) {
    const l = [], cr = o.cati || "#7d2a20", dv = o.duvar || "#e8d9bd"; let y = 0;
    l.push(parca(kutu(4.6, .5, 4.6), "#a8977c", { p: [0, .25, 0] })); y = .5;
    for (let i = 0; i < kat; i++) {
      const w = 3.4 - i * .8, h = 1.5 - i * .1;
      l.push(parca(kutu(w, h, w), dv, { p: [0, y + h / 2, 0] }));
      for (const x of [-1, 0, 1]) l.push(parca(kutu(.14, h, .14), "#8f2f22", { p: [x * w * .46, y + h / 2, w / 2 + .1] }));
      l.push(parca(kutu(w * .25, h * .7, .06), "#4b2a1a", { p: [0, y + h * .36, w / 2 + .03] }));
      y += h; const c = cati(w * 1.65, w * 1.65, 1.1, cr); c.translate(0, y + .5, 0); l.push(c); y += .75;
    }
    l.push(parca(sil(.05, .12, .7, 6), "#e4b64f", { p: [0, y + .65, 0] }));
    const m = new THREE.Mesh(birlestir(l), mat()); m.castShadow = m.receiveShadow = true; const g = new THREE.Group(); g.add(m); g.scale.setScalar(o.olcek || 1); return g;
  }
  const mesh = (l, o) => { const m = new THREE.Mesh(birlestir(l), mat(o)); m.castShadow = m.receiveShadow = true; return m; };
  const kubbeP = (r, h) => new THREE.LatheGeometry([[1.04, 0], [1, .1], [.9, .38], [.7, .66], [.42, .88], [.16, .98], [.001, 1]].map(([x, y]) => new THREE.Vector2(x * r, y * h)), 24);
  function kusakHalka(g, r, y, h = .4, renk = "#1f7f78") { kusaklar[renk] = kusaklar[renk] || kusakDeseni(renk); const k = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24, 1, true), new THREE.MeshLambertMaterial({ map: kusaklar[renk] })); k.position.y = y; g.add(k); }
  const tepelik = (y, r = .34) => [parca(sil(r, r * 1.1, .16, 12), "#7a4a24", { p: [0, y, 0] }), parca(new THREE.TorusGeometry(r * .8, .05, 5, 12, Math.PI), "#e4b64f", { p: [0, y + .06, 0] }), parca(new THREE.TorusGeometry(r * .8, .05, 5, 12, Math.PI), "#e4b64f", { p: [0, y + .06, 0], r: [0, Math.PI / 2, 0] })];
  function kubbeliEv(o = {}) {                                    // çadır biçimli, kubbeli ev
    const g = new THREE.Group(), w = "#f7f1e3", l = [parca(sil(1.75, 1.85, 2.1, 24), w, { p: [0, 1.05, 0] }), parca(kubbeP(1.8, 1.65), "#3f9a98", { p: [0, 2.1, 0] }), ...tepelik(3.76),
      parca(kutu(1.1, 1.65, .5), w, { p: [0, .82, 1.72] }), parca(kutu(1.3, .16, .7), "#8a5a30", { p: [0, 1.7, 1.75] }), parca(kutu(.7, 1.3, .1), "#6b2c17", { p: [0, .65, 1.99] })];
    for (const a of [-1, 1]) l.push(parca(kutu(.42, .6, .14), "#4b2e18", { p: [Math.sin(a) * 1.78, 1.05, Math.cos(a) * 1.78], r: [0, a, 0] }));
    g.add(mesh(l)); kusakHalka(g, 1.84, 1.88); g.scale.setScalar(o.olcek || 1); return g;
  }
  function kubbeliYapi() {                                        // büyük kubbe, dört küçük kubbe
    const g = new THREE.Group(), w = "#f3e4c4", l = [parca(kutu(6.6, .4, 5.6), "#bfa67c", { p: [0, .2, 0] }), parca(kutu(5.8, 2.1, 4.8), w, { p: [0, 1.4, 0] }), parca(kutu(6.1, .2, 5.1), "#a93b2a", { p: [0, 2.5, 0] }), parca(sil(1.85, 1.95, 1, 24), w, { p: [0, 3.05, 0] }), parca(kubbeP(1.95, 1.8), "#3f9a98", { p: [0, 3.5, 0] }), ...tepelik(5.32, .4), parca(kutu(1.5, 2.3, .4), "#e8d3a8", { p: [0, 1.4, 2.5] }), parca(kutu(.9, 1.6, .1), "#6b2c17", { p: [0, 1.15, 2.73] })];
    for (const x of [-2.2, 2.2]) { for (const z of [-1.7, 1.7]) l.push(parca(kubbeP(.68, .75), "#3f9a98", { p: [x, 2.58, z] }), parca(kure(.1, 6, 5), "#e4b64f", { p: [x, 3.4, z] })); l.push(parca(kutu(.7, .9, .1), "#2d6f78", { p: [x * .85, 1.5, 2.43] })); }
    g.add(mesh(l)); kusakHalka(g, 1.98, 3.22, .5); return g;
  }
  function uygurEvi(o = {}) {
    if (o.kubbe) return kubbeliEv(o);                                     // iki katlı, beyaz badanalı ev
    const w = "#f7f1e3", a = "#8a5a30", l = [
      parca(kutu(3.2, 1.7, 2.6), w, { p: [0, .85, 0] }), parca(kutu(2.7, 1.45, 2.1), w, { p: [0, 2.5, -.15] }),
      parca(kutu(3.5, .16, 2.9), a, { p: [0, 1.76, 0] }), parca(kutu(3.05, .18, 2.45), a, { p: [0, 3.28, -.15] }), parca(kutu(3.2, .3, .12), "#2d8a8a", { p: [0, 3.45, 1.02] }),
      parca(kutu(.7, 1.15, .1), "#2d6f78", { p: [-.7, .58, 1.31] }), parca(kutu(.55, .6, .1), "#4b2e18", { p: [.75, 1, 1.31] })];
    for (const x of [-.8, 0, .8]) l.push(parca(kutu(.42, .62, .1), "#4b2e18", { p: [x, 2.5, .92] }), parca(kutu(.52, .08, .16), "#2d8a8a", { p: [x, 2.88, .94] }));
    const m = mesh(l); m.scale.setScalar(o.olcek || 1); return m;
  }
  function saray() {
    const l = [parca(kutu(10, .8, 7), "#bfa67c", { p: [0, .4, 0] }), parca(kutu(3, .4, 1.4), "#cdb68e", { p: [0, .2, 4] }), parca(kutu(8, 2.8, 5), "#f3e4c4", { p: [0, 2.2, -.3] })];
    for (let i = 0; i < 7; i++) l.push(parca(sil(.17, .2, 2.7, 8), "#a93b2a", { p: [-3.9 + i * 1.3, 2.15, 2.75] }));
    l.push(parca(kutu(1.5, 2, .1), "#6b2c17", { p: [0, 1.8, 2.25] })); for (const x of [-2.6, 2.6]) l.push(parca(kutu(1, 1.1, .1), "#2d6f78", { p: [x, 2.3, 2.25] }));
    let c = cati(13.5, 9.5, 1.9, "#2d8a8a"); c.translate(0, 4.5, .2); l.push(c); l.push(parca(kutu(3.6, 1.5, 2.6), "#f3e4c4", { p: [0, 5.2, 0] })); c = cati(6.4, 5, 1.6, "#2d8a8a"); c.translate(0, 6.7, 0); l.push(c); l.push(parca(kure(.3, 8, 6), "#e4b64f", { p: [0, 7.7, 0] }));
    return mesh(l);
  }
  function tapinak() {
    const l = [parca(kutu(5.6, .6, 5.6), "#bfa67c", { p: [0, .3, 0] }), parca(kutu(4.4, 2.6, 4.4), "#f3e4c4", { p: [0, 1.9, 0] }), parca(kutu(4.8, .25, 4.8), "#a93b2a", { p: [0, 3.3, 0] }), parca(sil(1.5, 1.7, .8, 12), "#f3e4c4", { p: [0, 3.8, 0] }),
      parca(new THREE.SphereGeometry(1.65, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), "#e4b64f", { p: [0, 4.2, 0] }), parca(koni(.2, 1, 8), "#e4b64f", { p: [0, 6.2, 0] }), parca(kutu(1.2, 1.9, .1), "#7a2d1c", { p: [0, 1.55, 2.22] }), parca(sil(.6, .6, .1, 14), "#7a2d1c", { p: [0, 2.5, 2.2], r: [Math.PI / 2, 0, 0] })];
    for (const [x, z] of [[-2, 2], [2, 2], [-2, -2], [2, -2]]) l.push(parca(sil(.28, .32, 3.8, 8), "#e8d3a8", { p: [x, 2.3, z] }), parca(koni(.4, .8, 8), "#2d8a8a", { p: [x, 4.55, z] }));
    return mesh(l);
  }
  function surlar(w, d, h = 2.4) {
    const l = [], t = "#cdb083"; const kenar = (x1, z1, x2, z2) => {
      const dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz), a = Math.atan2(dx, dz);
      l.push(parca(kutu(.9, h, L), t, { p: [(x1 + x2) / 2, h / 2, (z1 + z2) / 2], r: [0, a, 0] }));
      const n = Math.floor(L / 1.5); for (let i = 0; i <= n; i++) l.push(parca(kutu(.95, .5, .7), t, { p: [x1 + dx * i / n, h + .25, z1 + dz * i / n], r: [0, a, 0] }));
    };
    const W = w / 2, D = d / 2; kenar(-W, -D, W, -D); kenar(-W, -D, -W, D); kenar(W, -D, W, D); kenar(-W, D, -2.2, D); kenar(2.2, D, W, D);
    for (const [x, z] of [[-W, -D], [W, -D], [-W, D], [W, D], [-2.6, D], [2.6, D], [0, -D]]) l.push(parca(kutu(2, h + 1.6, 2), "#c0a274", { p: [x, h / 2 + .8, z] }), parca(koni(1.7, 1.2, 4), "#2d8a8a", { p: [x, h + 2.2, z], r: [0, Math.PI / 4, 0] }));
    l.push(parca(kutu(4, .8, 1.2), "#c0a274", { p: [0, h + .7, D] }));
    return mesh(l);
  }
  function araba(yuk) {
    const l = [parca(kutu(1.7, .18, 2.6), "#7a4a24", { p: [0, .95, 0] })];
    for (const x of [-1, 1]) { l.push(parca(new THREE.TorusGeometry(.72, .09, 5, 16), "#4b2e18", { p: [x, .75, 0], r: [0, Math.PI / 2, 0] })); for (let i = 0; i < 4; i++) l.push(parca(kutu(.06, 1.35, .08), "#6b4423", { p: [x, .75, 0], r: [i * Math.PI / 4, 0, 0] })); }
    l.push(parca(kutu(.1, .1, 2), "#6b4423", { p: [.5, .95, 2.1] }), parca(kutu(.1, .1, 2), "#6b4423", { p: [-.5, .95, 2.1] }));
    if (yuk) l.push(parca(new THREE.IcosahedronGeometry(.75, 0), yuk, { p: [0, 1.55, 0] })); return mesh(l);
  }

  /* ---------- Doğa ---------- */
  function zemin(sahne, o = {}) {
    const B = o.boy || 260, N = o.bolum || 130, r1 = o.dagIc || 48, r2 = o.dagDis || 105, H = o.dag ?? 26;
    const h = (x, z) => {
      const r = Math.hypot(x, z * (o.oval || 1));
      let y = (katli(x * .045 + 9, z * .045 + 3) - .5) * (o.dalga ?? 1.6) * yum(8, 30, r);
      const k = yum(r1, r2, r); if (k > 0) { const s = 1 - Math.abs(gurultu(x * .035 + 20, z * .035 + 5) * 2 - 1); y += k * H * (s * s * .8 + katli(x * .06, z * .06) * .45); }
      return o.ek ? o.ek(x, z, y) : y;
    };
    const g = new THREE.PlaneGeometry(B, B, N, N).toNonIndexed(); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, h(p.getX(i), p.getZ(i))); g.computeVertexNormals();
    const ot = C(o.renk || "#b7a457"), ot2 = C(o.renk2 || "#8d9148"), kaya = C(o.kaya || "#7d6a55"), kar = C("#f4f1ea"), col = new Float32Array(p.count * 3), nn = g.attributes.normal, c = C(0);
    for (let i = 0; i < p.count; i += 3) {
      const x = p.getX(i), z = p.getZ(i), y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3;
      c.copy(ot).lerp(ot2, yum(.35, .65, katli(x * .05, z * .05 + 40))).lerp(kaya, yum(.93, .72, nn.getY(i)) * yum(1.5, 5, y)); if (H > 8) c.lerp(kar, yum(H * .5, H * .66, y + (hash(x, z) - .5) * 3));
      c.multiplyScalar(o.duz ? 1 : .94 + hash(x * 3.1, z * 1.7) * .1); if (o.boya) o.boya(x, z, y, c);
      for (let k = 0; k < 3; k++) { col[(i + k) * 3] = c.r; col[(i + k) * 3 + 1] = c.g; col[(i + k) * 3 + 2] = c.b; }
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const m = new THREE.Mesh(g, mat()); m.receiveShadow = true; sahne.add(m); m.h = h; return m;
  }
  function serp(sahne, geoF, n, h, o = {}) {                      // taş, ot, ağaç serpiştir
    const m = new THREE.InstancedMesh(geoF, mat(), n), M = new THREE.Matrix4(), q = new THREE.Quaternion(); let k = 0, t = 0;
    while (k < n && t++ < n * 20) { const a = R() * Math.PI * 2, r = (o.ic || 10) + Math.sqrt(R()) * ((o.dis || 60) - (o.ic || 10)), x = Math.cos(a) * r, z = Math.sin(a) * r; if (o.sart && !o.sart(x, z)) continue; const s = (o.olcek || 1) * (.7 + R() * .7); q.setFromEuler(new THREE.Euler(0, R() * 6.3, 0)); M.compose(V(x, h(x, z) - .05, z), q, V(s, s, s)); m.setMatrixAt(k++, M); }
    m.count = k; m.castShadow = !!o.golge; m.receiveShadow = true; sahne.add(m); return m;
  }
  const camGeo = () => birlestir([parca(sil(.16, .24, 1.2, 5), "#5b3a20", { p: [0, .6, 0] }), parca(koni(1.35, 2.2, 7), "#2f5a3a", { p: [0, 2, 0] }), parca(koni(1.05, 1.9, 7), "#376a43", { p: [0, 3.1, 0] }), parca(koni(.7, 1.5, 7), "#427a4c", { p: [0, 4.1, 0] })]);
  const otGeo = (r = "#a99a48") => birlestir([0, 1, 2].map((i) => parca(koni(.07, .55 + i * .12, 3), r, { p: [Math.cos(i * 2.1) * .12, .25, Math.sin(i * 2.1) * .12], r: [(i - 1) * .3, 0, (i - 1) * .25] })));
  const tasGeo = () => parca(new THREE.IcosahedronGeometry(.4, 0), "#8d8272", { s: [1.2, .7, 1] });
  function irmak(sahne, noktalar, w, h, renk = "#5aa7c4") {
    const e = new THREE.CatmullRomCurve3(noktalar.map((p) => V(p[0], 0, p[1]))), n = 90, pos = [], idx = [];
    for (let i = 0; i <= n; i++) { const p = e.getPointAt(i / n), t = e.getTangentAt(i / n), g = w * (.85 + .3 * gurultu(i * .2, 1)); for (const s of [-1, 1]) { const x = p.x - t.z * g * s, z = p.z + t.x * g * s; pos.push(x, h(p.x, p.z) + .1, z); } if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshPhongMaterial({ color: renk, shininess: 90, specular: "#cfe8ef", side: THREE.DoubleSide })); m.receiveShadow = true; m.egri = e; sahne.add(m); return m;
  }
  function gok(sahne, o) {
    const g = new THREE.SphereGeometry(400, 24, 14), u = { a: { value: C(o.ust) }, b: { value: C(o.ufuk) }, gy: { value: V(...(o.gunes || [60, 50, 40])).normalize() }, gr: { value: C(o.gunesRenk || "#fff0c8") } };
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: "varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: "varying vec3 v; uniform vec3 a,b,gy,gr; void main(){ vec3 d=normalize(v); float t=pow(clamp(d.y*1.7,0.,1.),.6); vec3 c=mix(b,a,t); float s=max(dot(d,gy),0.); c+=gr*(pow(s,350.)*1.2+pow(s,14.)*.22); gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}" }));
    m.renderOrder = -10; sahne.add(m); m.u = u; return m;
  }
  function isik(sahne, o = {}) {
    const he = new THREE.HemisphereLight(o.gokIsik || "#dfe9f5", o.yerIsik || "#8a6f45", o.ortam ?? 1.7); sahne.add(he);
    const s = new THREE.DirectionalLight(o.gunes || "#ffe2b0", o.siddet ?? 3.1); s.position.set(...(o.yon || [34, 46, 26])); s.castShadow = true; const d = o.alan || 34;
    Object.assign(s.shadow.camera, { left: -d, right: d, top: d, bottom: -d, near: 1, far: 160 }); s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -.0006; s.shadow.normalBias = .05; sahne.add(s); return { he, s };
  }
  function parcacik(n, o = {}) {                                 // ateş, duman, kıvılcım, yağmur
    const g = new THREE.BufferGeometry(), a = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = Math.random();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("a", new THREE.BufferAttribute(a, 4));
    const u = { uT: saat, guc: { value: o.guc ?? 1 }, r: { value: o.r || .5 }, h: { value: o.h || 3 }, sure: { value: o.sure || 1.2 }, boy: { value: o.boy || 40 }, c1: { value: C(o.c1 || "#ffd36b") }, c2: { value: C(o.c2 || "#d8421a") }, al: { value: o.al || .8 }, ruz: { value: o.ruz || 0 } };
    const p = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: o.duman ? THREE.NormalBlending : THREE.AdditiveBlending,
      vertexShader: "attribute vec4 a; uniform float uT,guc,r,h,sure,boy,ruz; varying float t; varying float ac; void main(){ t=fract(uT/sure*(0.7+a.w*.6)+a.x); ac=step(a.z,guc); float an=a.y*6.283; float rr=r*sqrt(a.z)*(1.-t*" + (o.duman ? "-1.2" : ".75") + "); vec3 q=vec3(cos(an)*rr+sin(uT*3.+a.x*20.)*.12*t+ruz*t, t*h*(.6+a.w*.6), sin(an)*rr); vec4 m=modelViewMatrix*vec4(q,1.); gl_Position=projectionMatrix*m; gl_PointSize=boy*(" + (o.duman ? ".5+t*1.6" : "1.15-t") + ")*(20./-m.z)*(.6+a.w*.6); }",
      fragmentShader: "uniform vec3 c1,c2; uniform float al; varying float t; varying float ac; void main(){ float d=length(gl_PointCoord-.5); if(d>.5||ac<.5) discard; float f=smoothstep(.5,.05,d)*(1.-t)*smoothstep(0.,.12,t)*al; gl_FragColor=vec4(mix(c1,c2,t),f);\n#include <colorspace_fragment>\n}" }));
    p.frustumCulled = false; p.u = u; return p;
  }
  function kampAtesi(o = {}) {
    const g = new THREE.Group(); g.add(mesh([0, 1, 2, 3].map((i) => parca(sil(.1, .12, 1.5, 6), "#4b2e18", { p: [0, .25, 0], r: [1.15, i * .8, 0] })).concat(Array.from({ length: 8 }, (_, i) => parca(new THREE.IcosahedronGeometry(.24, 0), "#7d7466", { p: [Math.cos(i * .785) * .95, .12, Math.sin(i * .785) * .95] })))));
    g.ates = parcacik(o.n || 70, { r: .5, h: 2.4, boy: 34, ...o }); g.ates.position.y = .25; g.add(g.ates); return g;
  }

  /* ---------- Harita sahnesi: parşömen kara, lacivert deniz ---------- */
  function izdusum(lon0, lat0, f1, f2, k) {                       // Albers eşit alanlı konik
    const r = Math.PI / 180, n = (Math.sin(f1 * r) + Math.sin(f2 * r)) / 2, c = Math.cos(f1 * r) ** 2 + 2 * n * Math.sin(f1 * r), ro = (p) => Math.sqrt(c - 2 * n * Math.sin(p * r)) / n, r0 = ro(lat0);
    return (lon, lat) => { const q = ro(lat), t = n * (lon - lon0) * r; return [q * Math.sin(t) * k, -(r0 - q * Math.cos(t)) * k]; };
  }
  const GOLLER = [[[58.5, 45.8], [59.5, 45], [60.5, 45.2], [61, 46]], [[104, 51.6], [106.5, 52.6], [108.5, 54], [109.5, 55.5]], [[74, 45.6], [76, 46.6], [79, 46.7]]];
  const IRMAKLAR = [[[72, 41], [68, 41], [66, 44], [61.5, 46]], [[73, 37.5], [68, 37], [64, 39.5], [60.5, 42.5], [59.5, 44]], [[98, 49], [102, 49.5], [106, 50.5], [106.7, 52.3]], [[101, 46.8], [102.8, 47.5], [105, 49.6], [106, 50.4]], [[94, 51.5], [92, 56], [91, 62], [87, 68], [83, 72]], [[86, 47], [80, 50.5], [74, 55], [70, 60], [68, 66]], [[100, 35], [104, 37], [107, 41], [111, 40.5], [110.5, 35], [118, 37.5]], [[98, 32], [104, 29], [112, 30], [120, 32]], [[35, 57], [44, 56], [49, 54], [46, 50], [48, 46]], [[8.5, 47.5], [16, 48], [19, 45.5], [28, 45]], [[8, 47.7], [7, 51], [5, 52]]];
  const DAGLAR = [[72, 37, 103, 29.5, 34, 2.6], [68, 41, 95, 43, 34, 2.2], [84, 51, 98, 46.5, 26, 2.2], [92, 52, 108, 52, 14, 1.4], [40, 42.8, 49, 41, 10, 1.6], [58, 52, 59, 66, 16, 1.2], [110, 46, 121, 53, 16, 1.2], [7, 45.5, 15, 47, 16, 1.7], [20, 49, 26, 45.8, 10, 1.1], [46, 36, 57, 29, 18, 1.4], [-1, 43, 3, 42.4, 6, 1.2]];
  function harita(sahne, o = {}) {
    const pr = o.pr || izdusum(82, 43, 30, 58, 62), kap = o.kap || [-50, -34, 50, 34], w = kap[2] - kap[0], hh = kap[3] - kap[1], cv = document.createElement("canvas"); cv.width = 3072; cv.height = Math.round(3072 * hh / w);
    const x = cv.getContext("2d"), S = cv.width / w, P = (l) => { const p = pr(l[0], l[1]); return [(p[0] - kap[0]) * S, (p[1] - kap[1]) * S]; };
    const gr = x.createRadialGradient(cv.width / 2, cv.height / 2, 200, cv.width / 2, cv.height / 2, cv.width * .6); gr.addColorStop(0, "#1f4468"); gr.addColorStop(1, "#0b1c36"); x.fillStyle = gr; x.fillRect(0, 0, cv.width, cv.height);
    const yol = () => { x.beginPath(); HARITA.kara.forEach((pol) => pol.forEach((h) => { h.forEach((l, i) => { const p = P(l); i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); }); x.closePath(); })); };
    x.lineJoin = "round"; yol(); for (const [lw, c] of [[46, "rgba(150,196,214,.07)"], [30, "rgba(150,196,214,.09)"], [16, "rgba(170,208,222,.14)"]]) { x.lineWidth = lw; x.strokeStyle = c; x.stroke(); }
    x.fillStyle = "#e6d6b0"; x.fill("evenodd"); x.save(); x.clip("evenodd");
    for (let i = 0; i < 900; i++) { const X = R() * cv.width, Y = R() * cv.height, r = 30 + R() * 130, a = x.createRadialGradient(X, Y, 0, X, Y, r); a.addColorStop(0, i % 3 ? "rgba(255,246,220,.1)" : "rgba(150,110,60,.09)"); a.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = a; x.fillRect(X - r, Y - r, 2 * r, 2 * r); }
    x.lineCap = "round"; x.strokeStyle = "#5f93a8"; IRMAKLAR.forEach((l) => { x.lineWidth = 5; x.beginPath(); egri(x, l.map(P)); x.stroke(); }); x.strokeStyle = "#35678a"; GOLLER.forEach((l, i) => { x.lineWidth = [36, 17, 13][i]; x.beginPath(); egri(x, l.map(P)); x.stroke(); }); x.restore();
    yol(); x.lineWidth = 4; x.strokeStyle = "#6b5230"; x.stroke();
    x.textAlign = "center"; (o.yazi || []).forEach(([t, lo, la, b, r]) => { const p = P([lo, la]); x.save(); x.translate(...p); x.rotate(r || 0); x.font = `600 ${b || 46}px "Playfair Display", serif`; x.letterSpacing = (b || 46) * .22 + "px"; x.fillStyle = t.startsWith("~") ? "rgba(178,208,222,.8)" : "rgba(92,66,34,.72)"; x.fillText(t.replace("~", ""), 0, 0); x.restore(); });
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), new THREE.MeshLambertMaterial({ map: tx })); m.rotation.x = -Math.PI / 2; m.position.set((kap[0] + kap[2]) / 2, 0, (kap[1] + kap[3]) / 2); m.receiveShadow = true; sahne.add(m);
    const cer = mesh([[0, kap[1] - .5, w + 2, 1], [0, kap[3] + .5, w + 2, 1]].map(([a, z, b, c]) => parca(kutu(b, 1, c), "#6d4a28", { p: [a, -.1, z] })).concat([[kap[0] - .5, hh], [kap[2] + .5, hh]].map(([X, b]) => parca(kutu(1, 1, b), "#6d4a28", { p: [X, -.1, 0] })))); sahne.add(cer);
    const dag = []; DAGLAR.forEach(([a, b, c, d, n, bo]) => { for (let i = 0; i < n; i++) { const t = (i + R()) / n, yay = bo > 2.5 ? 6 : 1.6, p = pr(a + (c - a) * t + (R() - .5) * 3, b + (d - b) * t + (R() - .5) * yay); if (p[0] < kap[0] + 1 || p[0] > kap[2] - 1 || p[1] < kap[1] + 1 || p[1] > kap[3] - 1) continue; const s = bo * (.35 + R() * .45) * (o.dagOlcek || 1); dag.push(parca(koni(s * .8, s, 5), "#b79f74", { p: [p[0], s / 2, p[1]], r: [0, R() * 3, 0] }), parca(koni(s * .31, s * .4, 5), "#fbf6ea", { p: [p[0], s * .81, p[1]], r: [0, R() * 3, 0] })); } }); if (dag.length) sahne.add(mesh(dag, { flatShading: true }));
    return { pr, yer: (lo, la, y = 0) => { const p = pr(lo, la); return V(p[0], y, p[1]); }, ulke: (k, renk, op) => ulke(sahne, pr, k, renk, op), rota: (l, renk, op) => rota(sahne, l.map(([a, b]) => { const p = pr(a, b); return V(p[0], .35, p[1]); }), renk, op) };
  }
  function egri(x, p) { x.moveTo(...p[0]); for (let i = 1; i < p.length - 1; i++) x.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); x.lineTo(...p[p.length - 1]); }
  function ulke(sahne, pr, k, renk, o = {}) {
    const g = new THREE.Group(), y = .55, sekil = HARITA.ulke[k].map((pol) => { const s = new THREE.Shape(pol[0].map((l) => { const p = pr(...l); return new THREE.Vector2(p[0], -p[1]); })); s.holes = pol.slice(1).map((h) => new THREE.Path(h.map((l) => { const p = pr(...l); return new THREE.Vector2(p[0], -p[1]); }))); return s; });
    const ge = new THREE.ExtrudeGeometry(sekil, { depth: y, bevelEnabled: false }); ge.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(ge, new THREE.MeshLambertMaterial({ color: renk, emissive: renk, emissiveIntensity: .04, transparent: true, opacity: .8 })); m.castShadow = true; g.add(m);
    const cizgi = new THREE.LineBasicMaterial({ color: "#fff1c9", transparent: true }); HARITA.ulke[k].forEach((pol) => { g.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pol[0].map((l) => { const p = pr(...l); return V(p[0], y + .03, p[1]); })), cizgi)); });
    g.k = o.acik ? 1 : 0; g.hedef = g.k; g.govde = m; g.opak = .8; g.adim = (dt) => { g.k += (g.hedef - g.k) * Math.min(1, dt * 3.2); if (Math.abs(g.hedef - g.k) < .002) g.k = g.hedef; g.visible = g.k > .01; g.scale.y = Math.max(.02, g.k); g.position.y = .05; m.material.opacity = g.opak * g.k; cizgi.opacity = g.k; }; g.adim(0); g.ac = (v = 1) => { g.hedef = v; return g; }; sahne.add(g); return g;
  }
  function rota(sahne, nokta, renk = "#d9a441", o = {}) {
    const e = new THREE.CatmullRomCurve3(nokta), n = 100, ge = new THREE.TubeGeometry(e, n, o.kalin || .2, 6), m = new THREE.Mesh(ge, new THREE.MeshLambertMaterial({ color: renk, emissive: renk, emissiveIntensity: .45, transparent: true })); const top = ge.index.count; m.k = 0; m.hedef = 0; m.egri = e; m.hiz = o.hiz || .6;
    m.adim = (dt) => { const d = m.hedef - m.k; m.k += Math.sign(d) * Math.min(Math.abs(d), dt * m.hiz); ge.setDrawRange(0, Math.floor(n * m.k) * 36); if (m.ok) { m.ok.visible = m.k > .02; const p = e.getPointAt(Math.min(1, m.k)), t = e.getTangentAt(Math.min(1, Math.max(.01, m.k))); m.ok.position.copy(p); m.ok.quaternion.setFromUnitVectors(V(0, 1, 0), t); } };
    if (o.ok) { m.ok = new THREE.Mesh(koni((o.kalin || .2) * 3.2, (o.kalin || .2) * 6.5, 10), m.material); sahne.add(m.ok); } m.adim(0); sahne.add(m); return m;
  }

  /* ---------- Çekirdek: kamera, etiketler, döngü ---------- */
  let bas = null, bs = 0, ren, kam, tuval, etk, aktif = null, dusuk = 0, kaydir = 0, kaydirHedef = 0, kareler = [];
  const K = { t: 0, f: 1, r: 40, h: V(), dt: 0, df: 1, dr: 40, dh: V(), min: 8, max: 80 };
  function kamera(t, f, r, h, hemen) { K.dt = t; K.df = f; K.dr = r * Math.max(1, 1.55 / Math.max(.6, innerWidth / innerHeight)); K.dh.set(...h); K.ev = [t, f, r, h]; if (hemen) { K.t = t; K.f = f; K.r = K.dr; K.h.copy(K.dh); } }
  function boyut() { const w = tuval.clientWidth || innerWidth, h = tuval.clientHeight || innerHeight; ren.setSize(w, h, false); kam.aspect = w / h; kam.updateProjectionMatrix(); }
  function baslat() {
    tuval = document.getElementById("tuval"); etk = document.getElementById("etiketler");
    ren = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: "high-performance" }); ren.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1.02;
    kam = new THREE.PerspectiveCamera(40, 1, .5, 900); boyut(); addEventListener("resize", boyut);
    const par = new Map(); let bas = null, uzak = 0; const ray = new THREE.Raycaster();
    tuval.addEventListener("pointerdown", (e) => { par.set(e.pointerId, [e.clientX, e.clientY]); try { tuval.setPointerCapture(e.pointerId); } catch (_) {} bas = par.size === 1 ? [e.clientX, e.clientY] : null; uzak = 0; });
    tuval.addEventListener("pointermove", (e) => { const o = par.get(e.pointerId); if (!o) return; if (par.size === 1) { K.dt -= (e.clientX - o[0]) * .005; K.df = Math.max(.12, Math.min(1.45, K.df - (e.clientY - o[1]) * .004)); } par.set(e.pointerId, [e.clientX, e.clientY]); if (par.size === 2) { const [a, b] = [...par.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (uzak) K.dr = Math.max(K.min, Math.min(K.max, K.dr * uzak / d)); uzak = d; } });
    const birak = (e) => { par.delete(e.pointerId); uzak = 0; if (bas && Math.hypot(e.clientX - bas[0], e.clientY - bas[1]) < 9 && aktif && aktif.hedefler.length && e.type === "pointerup") { const r = tuval.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), kam); const v = ray.intersectObjects(aktif.hedefler.map((h) => h.o), true)[0]; if (v) { const h = aktif.hedefler.find((q) => { let o = v.object; while (o) { if (o === q.o) return true; o = o.parent; } }); h && h.f(v); } } bas = null; };
    tuval.addEventListener("pointerup", birak); tuval.addEventListener("pointercancel", birak);
    tuval.addEventListener("wheel", (e) => { e.preventDefault(); K.dr = Math.max(K.min, Math.min(K.max, K.dr * (1 + e.deltaY * .001))); }, { passive: false });
    let son = performance.now(); const don = (n) => { requestAnimationFrame(don); if (Motor.dur) return; const ham = (n - son) / 1000; son = n; if (document.hidden || !aktif) return; kare(Math.min(.05, Math.max(.001, ham))); kareler.push(ham); if (kareler.length >= 90) { const o = kareler.reduce((a, b) => a + b) / 90; kareler = []; if (o > .034 && dusuk < 3) kaliteDusur(); } }; requestAnimationFrame(don);
  }
  function kaliteDusur() { dusuk++; if (dusuk === 1) ren.setPixelRatio(1); if (dusuk === 2 && aktif) golgeKapat(); if (dusuk === 3) ren.setPixelRatio(.75); boyut(); }
  function golgeKapat() { ren.shadowMap.enabled = false; aktif.sahne.traverse((o) => { if (o.material && o.material.needsUpdate !== undefined) o.material.needsUpdate = true; if (o.isLight) o.castShadow = false; }); }
  function kare(dt) {
    saat.value += dt; const S = aktif; S.adim(dt); const k = Math.min(1, dt * 3.4); K.t += (K.dt - K.t) * k; K.f += (K.df - K.f) * k; K.r += (K.dr - K.r) * k; K.h.lerp(K.dh, k); kaydir += (kaydirHedef - kaydir) * k;
    const s = Math.sin(K.f); kam.position.set(K.h.x + K.r * s * Math.sin(K.t), K.h.y + K.r * Math.cos(K.f), K.h.z + K.r * s * Math.cos(K.t)); if (S.yerH) kam.position.y = Math.max(kam.position.y, S.yerH(kam.position.x, kam.position.z) + 1.5); kam.lookAt(K.h);
    const w = tuval.clientWidth, h = tuval.clientHeight; kam.setViewOffset(w, h, kaydir, innerWidth > 820 ? h * .03 : h * .12, w, h); ren.render(S.sahne, kam);
    if (!(bs++ % 20)) { bas = [document.querySelector("#baslik h1"), document.querySelector("#baslik p")].map((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); }); } const bx = Math.max(bas[0].right, bas[1].right) + 12, by = Math.max(bas[0].bottom, bas[1].bottom) + 8;
    const p = V(), dolu = []; S.etiketler.forEach((e) => { p.copy(typeof e.yer === "function" ? e.yer() : e.yer).project(kam); const X = (p.x * .5 + .5) * w, G = e.el.offsetWidth, U = e.el.offsetHeight; let Y = (.5 - p.y * .5) * h; const g = p.z < 1 && X > -60 && X < w + 60 && !e.gizli; e.el.style.visibility = g ? "visible" : "hidden"; if (g && Y > -30) { if (X - G / 2 < bx && Y - U < by) Y = by + U; else Y = Math.max(Y, bas[0].top + U); for (const d of dolu) if (Math.abs(X - d[0]) < (G + d[2]) / 2 && Y > d[1] - d[3] && Y - U < d[1]) { const ust = d[1] - d[3] - 3; Y = X - G / 2 < bx && ust - U < by ? d[1] + U + 3 : ust; } dolu.push([X, Y, G, U]); } if (g) e.el.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) translate(-50%,-100%)`; });
  }
  function adimla(dt) { if (!aktif) return; saat.value += dt; aktif.adim(dt); const k = Math.min(1, dt * 3.4); K.t += (K.dt - K.t) * k; K.f += (K.df - K.f) * k; K.r += (K.dr - K.r) * k; K.h.lerp(K.dh, k); kaydir += (kaydirHedef - kaydir) * k; }
  class Sahne {
    constructor() { this.sahne = new THREE.Scene(); this.etiketler = []; this.hedefler = []; this.isler = []; this.canli = true; this.guncel = null; this.adimlar = []; }
    ekle(...o) { o.forEach((x) => { if (x.grup) { this.sahne.add(x.grup); this.adimlar.push(x); } else { if (!x.parent) this.sahne.add(x); if (x.adim) this.adimlar.push(x); } }); return o[0]; }
    adim(dt) { for (const a of this.adimlar) a.adim(dt); for (const i of [...this.isler]) { i.t += dt; const k = Math.min(1, i.t / i.s); i.f(i.e(k)); if (k >= 1) { this.isler.splice(this.isler.indexOf(i), 1); i.coz(); } } if (this.guncel) this.guncel(dt, saat.value); }
    akis(s, f, e = (t) => t * t * (3 - 2 * t)) { return new Promise((coz) => this.isler.push({ s: Math.max(.001, s), f, e, t: 0, coz })); }
    bekle(s) { return this.akis(s, () => {}); }
    dokun(o, f) { this.hedefler.push({ o, f }); }
    etiket(metin, yer, o = {}) { const el = document.createElement(o.dokun ? "button" : "div"); el.className = "etiket " + (o.sinif || "") + (o.dokun ? " dokun" : ""); el.innerHTML = metin; if (o.dokun) el.onclick = o.dokun; etk.append(el); const e = { el, yer, sil: () => { el.remove(); this.etiketler = this.etiketler.filter((q) => q !== e); }, yaz: (m) => { el.innerHTML = m; } }; el.style.visibility = "hidden"; this.etiketler.push(e); return e; }
    kamera(...a) { kamera(...a); }
    kapat() { this.canli = false; this.isler = []; this.etiketler.forEach((e) => e.el.remove()); this.etiketler = []; const ortak = new Set(Object.values(geo)), kt = new Set(Object.values(kusaklar)); this.sahne.traverse((o) => { if (o.geometry && !ortak.has(o.geometry)) o.geometry.dispose(); const m = o.material; if (m) { if (m.map && !kt.has(m.map)) m.map.dispose(); if (m.bumpMap) m.bumpMap.dispose(); m.dispose(); } if (o.isLight && o.shadow && o.shadow.map) o.shadow.map.dispose(); if (o.isInstancedMesh) o.dispose(); }); }
  }
  function gec(S) { if (aktif && aktif !== S) aktif.kapat(); aktif = S; bs = 0; kaydirHedef = 0; kareler = []; if (dusuk >= 2) golgeKapat(); }
  function sis(S, renk, a, b) { S.sahne.fog = new THREE.Fog(renk, a, b); S.sahne.background = C(renk); }
  return { baslat, gec, kare, adimla, Sahne, Suru, V, C, R, yum, gurultu, saat, parca, birlestir, mesh, kure, sil, kutu, koni, mat, duz, otag, sancak, kosk, uygurEvi, kubbeliYapi, saray, tapinak, surlar, araba, zemin, serp, camGeo, otGeo, tasGeo, irmak, gok, isik, parcacik, kampAtesi, harita, izdusum, sis, K, kaydir: (v) => { kaydirHedef = v; }, kameraSifirla: () => K.ev && kamera(...K.ev), kameraSinir: (a, b) => { K.min = a; K.max = b; }, get aktif() { return aktif; }, get kam() { return kam; }, get dusuk() { return dusuk; } };
})();
