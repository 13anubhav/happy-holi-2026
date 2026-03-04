
const COLORS = ['#FF3CAC', '#FF6B35', '#FFD700', '#00D084', '#00E5FF', '#784BA0', '#FF2D55', '#2B86C5'];
const W = () => window.innerWidth, H = () => window.innerHeight;

/* ── POWDER KEYFRAMES ── */
const ps = document.createElement('style');
ps.textContent = '@keyframes powderFloat{0%{transform:translate(0,0) scale(1);opacity:.9}100%{transform:translate(var(--tx),var(--ty)) scale(0);opacity:0}}';
document.head.appendChild(ps);

/* ── CURSOR ── */
const cur = document.getElementById('cur'), ring = document.getElementById('cur-ring');
let mx = 0, my = 0, rx = 0, ry = 0;
document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cur.style.left = mx + 'px'; cur.style.top = my + 'px';
    const c = COLORS[Math.floor(Date.now() / 300) % COLORS.length];
    cur.style.background = `radial-gradient(circle,${c},#FFD700)`;
    cur.style.boxShadow = `0 0 16px ${c}`;
});
(function ta() { rx += (mx - rx) * .13; ry += (my - ry) * .13; ring.style.left = rx + 'px'; ring.style.top = ry + 'px'; requestAnimationFrame(ta) })();

/* ── BG CANVAS ── */
const bgC = document.getElementById('bg-canvas'), bgX = bgC.getContext('2d');
function rsz() { bgC.width = W(); bgC.height = H() } rsz(); window.addEventListener('resize', rsz);
const blobs = COLORS.map(c => ({ x: Math.random() * W(), y: Math.random() * H(), r: 200 + Math.random() * 300, vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4, color: c }));
(function bg() {
    bgX.fillStyle = '#07000f'; bgX.fillRect(0, 0, bgC.width, bgC.height);
    blobs.forEach(b => {
        b.x += b.vx; b.y += b.vy;
        if (b.x < -b.r) b.x = W() + b.r; if (b.x > W() + b.r) b.x = -b.r;
        if (b.y < -b.r) b.y = H() + b.r; if (b.y > H() + b.r) b.y = -b.r;
        const g = bgX.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        g.addColorStop(0, b.color + '28'); g.addColorStop(1, 'transparent');
        bgX.fillStyle = g; bgX.fillRect(0, 0, bgC.width, bgC.height);
    });
    requestAnimationFrame(bg);
})();

/* ── FIREWORKS ── */
const fwC = document.getElementById('fw-canvas'), fwX = fwC.getContext('2d');
fwC.width = W(); fwC.height = H(); window.addEventListener('resize', () => { fwC.width = W(); fwC.height = H() });
class Rocket {
    constructor(tx, ty, c) { this.x = tx; this.y = H() + 20; this.tx = tx; this.ty = ty || Math.random() * H() * .5; this.c = c || COLORS[~~(Math.random() * COLORS.length)]; this.done = false; this.tr = [] }
    update() { const dx = this.tx - this.x, dy = this.ty - this.y, d = Math.hypot(dx, dy); if (d < 6) { this.explode(); return } const s = Math.min(9, d); this.x += dx / d * s; this.y += dy / d * s; this.tr.push({ x: this.x, y: this.y, a: 1 }); if (this.tr.length > 8) this.tr.shift(); this.tr.forEach(p => p.a -= .1) }
    explode() { for (let i = 0; i < 80; i++) { const a = (i / 80) * Math.PI * 2, sp = 2 + Math.random() * 5; ptcls.push(new Ptcl(this.tx, this.ty, Math.cos(a) * sp, Math.sin(a) * sp, this.c)) } this.done = true }
    draw() { this.tr.forEach(p => { fwX.beginPath(); fwX.arc(p.x, p.y, 2.5, 0, Math.PI * 2); fwX.fillStyle = this.c + Math.max(0, ~~(p.a * 255)).toString(16).padStart(2, '0'); fwX.fill() }) }
}
class Ptcl {
    constructor(x, y, vx, vy, c) { this.x = x; this.y = y; this.vx = vx; this.vy = vy; this.c = c; this.a = 1; this.s = 2 + Math.random() * 2 }
    update() { this.x += this.vx; this.y += this.vy; this.vy += .06; this.vx *= .98; this.a -= .016 }
    draw() { fwX.beginPath(); fwX.arc(this.x, this.y, this.s, 0, Math.PI * 2); fwX.fillStyle = this.c + Math.max(0, ~~(this.a * 255)).toString(16).padStart(2, '0'); fwX.shadowBlur = 5; fwX.shadowColor = this.c; fwX.fill() }
}
const rockets = [], ptcls = [];
function launchRocket(tx, ty) { rockets.push(new Rocket(tx || Math.random() * W(), ty)) }
setInterval(() => launchRocket(), 1800);
(function fl() {
    fwX.clearRect(0, 0, fwC.width, fwC.height); fwX.shadowBlur = 0;
    for (let i = rockets.length - 1; i >= 0; i--) { rockets[i].update(); rockets[i].draw(); if (rockets[i].done) rockets.splice(i, 1) }
    for (let i = ptcls.length - 1; i >= 0; i--) { ptcls[i].update(); ptcls[i].draw(); if (ptcls[i].a <= 0) ptcls.splice(i, 1) }
    requestAnimationFrame(fl);
})();

/* ── POWDER ── */
let lpx = 0, lpy = 0, pf = 0;
function spawnPowder(x, y, n = 4) {
    for (let i = 0; i < n; i++) {
        const el = document.createElement('div'), sz = 4 + Math.random() * 14, c = COLORS[~~(Math.random() * COLORS.length)];
        const a = Math.random() * Math.PI * 2, sp = 30 + Math.random() * 100;
        Object.assign(el.style, { position: 'fixed', borderRadius: '50%', pointerEvents: 'none', zIndex: 9998, width: sz + 'px', height: sz + 'px', background: c, left: (x - sz / 2) + 'px', top: (y - sz / 2) + 'px', '--tx': Math.cos(a) * sp + 'px', '--ty': (Math.sin(a) * sp - 40) + 'px', animation: `.${4 + Math.random() * .7 | 0}s ease-out forwards powderFloat`, boxShadow: `0 0 ${sz}px ${c}` });
        el.style.animation = `powderFloat ${.4 + Math.random() * .7}s ease-out forwards`;
        document.body.appendChild(el); setTimeout(() => el.remove(), 1200);
    }
}
document.addEventListener('mousemove', e => { if (++pf % 4 !== 0) return; if (Math.hypot(e.clientX - lpx, e.clientY - lpy) < 8) return; lpx = e.clientX; lpy = e.clientY; spawnPowder(e.clientX, e.clientY, 2) });
document.addEventListener('touchmove', e => { const t = e.touches[0]; spawnPowder(t.clientX, t.clientY, 5) }, { passive: true });
document.addEventListener('touchstart', e => { const t = e.touches[0]; spawnPowder(t.clientX, t.clientY, 10) }, { passive: true });

/* ── HERO THROW ── */
let throwCount = 0, meterVal = 0;
function bigThrow(e) {
    throwCount++; meterVal = Math.min(100, meterVal + 8);
    document.getElementById('meter-fill').style.width = meterVal + '%';
    document.getElementById('meter-count').textContent = throwCount + (throwCount === 1 ? ' throw' : ' throws');
    for (let i = 0; i < 60; i++)spawnPowder(e.clientX + (Math.random() - .5) * 60, e.clientY + (Math.random() - .5) * 60, 1);
    launchRocket(e.clientX, e.clientY); launchRocket(e.clientX + 50, e.clientY - 50);
    const fl = document.createElement('div'), fc = COLORS[~~(Math.random() * COLORS.length)];
    Object.assign(fl.style, { position: 'fixed', inset: 0, background: fc, opacity: .22, zIndex: 9000, pointerEvents: 'none', transition: 'opacity .6s' });
    document.body.appendChild(fl); requestAnimationFrame(() => { fl.style.opacity = '0'; setTimeout(() => fl.remove(), 700) });
    if (throwCount % 5 === 0) showToast('🎨 ' + throwCount + ' throws! Keep going!');
    if (meterVal >= 100) { showToast('🌈 COLOR MASTER! HOLI LEGEND! 🎊'); meterVal = 0; }
}

/* ── PAINT WALL ── */
const pw = document.getElementById('paint-wall'), px2 = pw.getContext('2d');
let painting = false, paintColor = '#FF3CAC', brushSz = 20;
function resizePW() { const w = pw.parentElement.clientWidth; pw.width = w; pw.height = Math.min(400, window.innerHeight * .5); drawWallBg() }
function drawWallBg() { const g = px2.createLinearGradient(0, 0, pw.width, pw.height); g.addColorStop(0, 'rgba(20,0,35,1)'); g.addColorStop(1, 'rgba(5,0,15,1)'); px2.fillStyle = g; px2.fillRect(0, 0, pw.width, pw.height); px2.strokeStyle = 'rgba(255,255,255,.03)'; for (let x = 0; x < pw.width; x += 40) { px2.beginPath(); px2.moveTo(x, 0); px2.lineTo(x, pw.height); px2.stroke() } for (let y = 0; y < pw.height; y += 40) { px2.beginPath(); px2.moveTo(0, y); px2.lineTo(pw.width, y); px2.stroke() } }
resizePW(); window.addEventListener('resize', resizePW);
function getPP(e) { const r = pw.getBoundingClientRect(); return e.touches ? { x: e.touches[0].clientX - r.left, y: e.touches[0].clientY - r.top } : { x: e.clientX - r.left, y: e.clientY - r.top } }
function doPaint(e) {
    if (!painting) return; const { x, y } = getPP(e);
    px2.globalAlpha = .75;
    const g = px2.createRadialGradient(x, y, 0, x, y, brushSz);
    g.addColorStop(0, paintColor + 'ff'); g.addColorStop(.5, paintColor + 'aa'); g.addColorStop(1, paintColor + '00');
    px2.beginPath(); px2.arc(x, y, brushSz, 0, Math.PI * 2); px2.fillStyle = g; px2.fill();
    px2.globalAlpha = 1;
    for (let i = 0; i < 3; i++) { const gx = x + (Math.random() - .5) * brushSz * 2, gy = y + (Math.random() - .5) * brushSz * 2; px2.beginPath(); px2.arc(gx, gy, 1.5, 0, Math.PI * 2); px2.fillStyle = 'rgba(255,255,255,.6)'; px2.fill() }
}
pw.addEventListener('mousedown', e => { painting = true; doPaint(e) });
pw.addEventListener('mousemove', doPaint);
pw.addEventListener('mouseup', () => painting = false);
pw.addEventListener('mouseleave', () => painting = false);
pw.addEventListener('touchstart', e => { e.preventDefault(); painting = true; doPaint(e) }, { passive: false });
pw.addEventListener('touchmove', e => { e.preventDefault(); doPaint(e) }, { passive: false });
pw.addEventListener('touchend', () => painting = false);
document.querySelectorAll('.color-swatch').forEach(s => {
    s.addEventListener('click', () => {
        document.querySelectorAll('.color-swatch').forEach(x => x.classList.remove('active'));
        s.classList.add('active'); paintColor = s.dataset.color;
        spawnPowder(s.getBoundingClientRect().left + 17, s.getBoundingClientRect().top + 17, 14);
    });
});
document.getElementById('brush-size').addEventListener('input', e => brushSz = +e.target.value);
function clearWall() { px2.clearRect(0, 0, pw.width, pw.height); drawWallBg(); showToast('🗑 Canvas cleared!') }
function saveWall() { const a = document.createElement('a'); a.href = pw.toDataURL(); a.download = 'my-holi-art.png'; a.click(); showToast('💾 Saved!') }

/* ── SPIN WHEEL ── */
const wc = document.getElementById('color-wheel'), wCtx = wc.getContext('2d');
const SLICES = [{ color: '#FF3CAC', name: 'Gulal Pink 🌸' }, { color: '#FF6B35', name: 'Marigold 🌼' }, { color: '#FFD700', name: 'Turmeric ✨' }, { color: '#00D084', name: 'Mint Green 🌿' }, { color: '#00E5FF', name: 'Peacock 🦚' }, { color: '#2B86C5', name: 'Indigo 💙' }, { color: '#784BA0', name: 'Violet 🔮' }, { color: '#FF2D55', name: 'Vermilion 🔴' }];
let wAngle = 0, spinning = false, wVel = 0;
function drawWheel(a) {
    wCtx.clearRect(0, 0, 300, 300); const cx = 150, cy = 150, r = 134, sl = Math.PI * 2 / SLICES.length;
    SLICES.forEach((s, i) => {
        const sa = a + i * sl;
        wCtx.beginPath(); wCtx.moveTo(cx, cy); wCtx.arc(cx, cy, r, sa, sa + sl); wCtx.closePath();
        wCtx.fillStyle = s.color; wCtx.fill();
        wCtx.strokeStyle = 'rgba(0,0,0,.25)'; wCtx.lineWidth = 2; wCtx.stroke();
        wCtx.save(); wCtx.translate(cx, cy); wCtx.rotate(sa + sl / 2);
        wCtx.textAlign = 'right'; wCtx.font = '16px serif'; wCtx.fillText(s.name.split(' ').pop(), r - 12, 6);
        wCtx.restore();
    });
    const cg = wCtx.createRadialGradient(cx, cy, 0, cx, cy, 28); cg.addColorStop(0, '#fff'); cg.addColorStop(1, '#ddd');
    wCtx.beginPath(); wCtx.arc(cx, cy, 28, 0, Math.PI * 2); wCtx.fillStyle = cg; wCtx.fill();
    wCtx.strokeStyle = 'rgba(0,0,0,.1)'; wCtx.lineWidth = 2; wCtx.stroke();
    wCtx.fillStyle = '#FF3CAC'; wCtx.font = 'bold 10px sans-serif'; wCtx.textAlign = 'center'; wCtx.fillText('HOLI', cx, cy + 4);
}
drawWheel(0);
function spinWheel() {
    if (spinning) return; spinning = true; wVel = .28 + Math.random() * .22;
    document.getElementById('wheel-result').textContent = '🌀 Spinning…';
    (function loop() {
        wAngle += wVel; wVel *= .986; drawWheel(wAngle);
        if (wVel > .003) { requestAnimationFrame(loop) } else {
            spinning = false;
            const norm = ((-wAngle % (Math.PI * 2) + Math.PI * 2)) % (Math.PI * 2);
            const idx = ~~((norm / (Math.PI * 2)) * SLICES.length) % SLICES.length;
            const w = SLICES[idx];
            document.getElementById('wheel-result').innerHTML = `Your color: <span style="color:${w.color}">${w.name}</span>`;
            spawnPowder(wc.getBoundingClientRect().left + 150, wc.getBoundingClientRect().top + 150, 50);
            launchRocket(wc.getBoundingClientRect().left + 150, wc.getBoundingClientRect().top);
        }
    })();
}

/* ── GREETING CARD ── */
const MSGS = ["May this Holi fill your life with vibrant colors of happiness, prosperity, and love! 🌈", "Wishing you a Holi as colorful as your smile and as sweet as gujiyas! 🍬", "Let the colors of Holi spread the message of peace and love. Have a blast! 🎊", "May the divine colors of Holi bring joy and prosperity to you and your family! 🌸", "This Holi, may your life be painted with the most beautiful shades of success! ✨"];
const GRADS = ['linear-gradient(135deg,rgba(255,60,172,.25),rgba(120,75,160,.2))', 'linear-gradient(135deg,rgba(0,229,255,.2),rgba(43,134,197,.2))', 'linear-gradient(135deg,rgba(255,215,0,.2),rgba(255,107,53,.2))', 'linear-gradient(135deg,rgba(0,208,132,.2),rgba(0,229,255,.2))'];
function genCard() {
    const name = document.getElementById('name-input').value.trim() || 'Friend';
    const card = document.getElementById('greeting-card');
    document.getElementById('gc-bg').style.background = GRADS[~~(Math.random() * GRADS.length)];
    document.getElementById('gc-name').textContent = 'Dear ' + name + ',';
    document.getElementById('gc-msg').textContent = MSGS[~~(Math.random() * MSGS.length)];
    document.getElementById('gc-emojis').textContent = '🎨🌈🎊✨🌸💫🎉';
    card.style.cssText = 'display:block;opacity:0;transform:scale(.8) rotate(-3deg)';
    requestAnimationFrame(() => { card.style.transition = 'all .6s cubic-bezier(.175,.885,.32,1.275)'; card.style.opacity = '1'; card.style.transform = ''; });
    for (let i = 0; i < 30; i++)spawnPowder(W() * .5 + (Math.random() - .5) * 200, H() * .4 + (Math.random() - .5) * 100, 1);
}

/* ── EMOJI RAIN ── */
const RAIN = ['🎨', '🌈', '🎊', '✨', '🌸', '💫', '🎉', '🎁', '🌺', '🎆', '🎇', '🌟', '🎭', '🪅', '🎐', '🎑', '🌻', '🦋'];
function startEmojiRain() {
    let n = 0;
    (function drop() {
        if (n++ >= 60) return;
        const el = document.createElement('div'); el.classList.add('rain-emoji');
        el.textContent = RAIN[~~(Math.random() * RAIN.length)];
        Object.assign(el.style, { left: Math.random() * 100 + 'vw', top: '-60px', animationDuration: (3 + Math.random() * 3) + 's', animationDelay: Math.random() * .5 + 's', fontSize: (1.5 + Math.random() * 2) + 'rem' });
        document.body.appendChild(el); setTimeout(() => el.remove(), 8000);
        setTimeout(drop, 70 + Math.random() * 60);
    })();
    showToast('🌈 Holi rain started!');
}

/* ── QUIZ ── */
const QUIZ = [
    { q: "What does Holi primarily celebrate?", o: ["End of winter & arrival of spring", "Harvest season", "Birth of Lord Rama", "New Year"], a: 0 },
    { q: "Which demoness was burned in Holika Dahan?", o: ["Surpanakha", "Holika", "Tadaka", "Putana"], a: 1 },
    { q: "'Braj ki Holi' is famous for?", o: ["Water cannons", "Flower Holi (Phoolon wali Holi)", "Mud Holi", "Color runs"], a: 1 },
    { q: "The color red during Holi symbolizes…", o: ["Danger", "Love and fertility", "Fire", "Spring"], a: 1 },
    { q: "Traditional Holi drink Thandai is made with?", o: ["Coconut milk", "Milk, nuts & spices", "Yogurt & sugar", "Mango pulp"], a: 1 },
    { q: "Holi is celebrated on the…", o: ["New moon night", "Full moon night", "Solstice day", "First day of spring"], a: 1 },
    { q: "'Lathmaar Holi' is celebrated where?", o: ["Vrindavan", "Mathura/Barsana", "Jaipur", "Varanasi"], a: 1 },
    { q: "Which color is traditionally made from Palash flowers?", o: ["Red", "Green", "Orange", "Blue"], a: 0 },
];
let qIdx = 0, score = 0, answered = false;
function loadQ() {
    answered = false; const q = QUIZ[qIdx % QUIZ.length];
    document.getElementById('quiz-q').textContent = `Q${qIdx + 1}: ${q.q}`;
    const opts = document.getElementById('quiz-opts'); opts.innerHTML = '';
    q.o.forEach((o, i) => { const b = document.createElement('button'); b.classList.add('quiz-opt'); b.textContent = o; b.onclick = () => ansQ(i, q.a, b); opts.appendChild(b) });
    document.getElementById('quiz-next').style.display = 'none'; document.getElementById('quiz-score').textContent = '';
}
function ansQ(idx, ans, btn) {
    if (answered) return; answered = true;
    document.querySelectorAll('.quiz-opt')[ans].classList.add('correct');
    if (idx === ans) { score++; document.getElementById('quiz-score').textContent = '✅ Correct! Score: ' + score + '/' + (qIdx + 1); spawnPowder(btn.getBoundingClientRect().left + 60, btn.getBoundingClientRect().top + 20, 20) }
    else { btn.classList.add('wrong'); document.getElementById('quiz-score').textContent = '❌ Wrong! Score: ' + score + '/' + (qIdx + 1) }
    document.getElementById('quiz-next').style.display = 'inline-block';
}
function nextQ() { qIdx++; loadQ() }
loadQ();

/* ── RANGOLI ── */
const rc = document.getElementById('rangoli-canvas'), rx2 = rc.getContext('2d');
let rType = 'lotus', rAnim = null;
function setRangoli(t, btn) { rType = t; document.querySelectorAll('.r-btn').forEach(b => b.classList.remove('active')); btn.classList.add('active') }
function drawRangoli(t) {
    const c = rc.width / 2, r = c - 10; rx2.clearRect(0, 0, rc.width, rc.height);
    const bg = rx2.createRadialGradient(c, c, 0, c, c, r); bg.addColorStop(0, 'rgba(25,0,40,1)'); bg.addColorStop(1, 'rgba(8,0,20,1)');
    rx2.fillStyle = bg; rx2.beginPath(); rx2.arc(c, c, r + 10, 0, Math.PI * 2); rx2.fill();
    if (rType === 'lotus') drawLotus(c, c, r, t);
    else if (rType === 'star') drawStar(c, c, r, t);
    else if (rType === 'spiral') drawSpiral(c, c, r, t);
    else drawMandala(c, c, r, t);
}
function petal(cx, cy, r, angle, color, t) {
    rx2.save(); rx2.translate(cx, cy); rx2.rotate(angle + t * .5);
    const g = rx2.createRadialGradient(0, -r * .3, 0, 0, -r * .3, r * .5); g.addColorStop(0, color + 'ff'); g.addColorStop(1, color + '33');
    rx2.beginPath(); rx2.bezierCurveTo(r * .3, 0, r * .3, -r, 0, -r); rx2.bezierCurveTo(-r * .3, -r, -r * .3, 0, 0, 0);
    rx2.fillStyle = g; rx2.fill(); rx2.restore();
}
function drawLotus(cx, cy, r, t) {
    [{ n: 8, r: r * .8, c: ['#FF3CAC', '#FF6B35', '#FFD700', '#FF2D55'] }, { n: 12, r: r * .55, c: ['#784BA0', '#2B86C5', '#00E5FF', '#00D084'] }, { n: 6, r: r * .3, c: ['#FFD700', '#FF3CAC'] }].forEach((l, li) => {
        for (let i = 0; i < l.n; i++) { const a = (i / l.n) * Math.PI * 2; petal(cx + Math.cos(a) * l.r * .15, cy + Math.sin(a) * l.r * .15, l.r * .45, a, l.c[i % l.c.length], t * (li + 1) * .3) }
    });
    const cg = rx2.createRadialGradient(cx, cy, 0, cx, cy, r * .12); cg.addColorStop(0, '#FFD700'); cg.addColorStop(1, '#FF6B35');
    rx2.beginPath(); rx2.arc(cx, cy, r * .12, 0, Math.PI * 2); rx2.fillStyle = cg; rx2.fill();
}
function drawStar(cx, cy, r, t) {
    [0, 1, 2].forEach(p => {
        const sc = r * (1 - p * .28); rx2.save(); rx2.translate(cx, cy); rx2.rotate(t * .4 + p * .2);
        rx2.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 - Math.PI / 2, rad = i % 2 === 0 ? sc : sc * .45; i === 0 ? rx2.moveTo(Math.cos(a) * rad, Math.sin(a) * rad) : rx2.lineTo(Math.cos(a) * rad, Math.sin(a) * rad) }
        rx2.closePath(); const sg = rx2.createRadialGradient(0, 0, 0, 0, 0, sc); sg.addColorStop(0, COLORS[p * 2] + 'cc'); sg.addColorStop(1, COLORS[p * 2] + '22');
        rx2.fillStyle = sg; rx2.fill(); rx2.strokeStyle = COLORS[p * 2] + '88'; rx2.lineWidth = 1.5; rx2.stroke(); rx2.restore();
    });
}
function drawSpiral(cx, cy, r, t) {
    for (let a = 0; a < 6; a++) {
        const base = (a / 6) * Math.PI * 2 + t * .3; rx2.beginPath(); rx2.strokeStyle = COLORS[a % COLORS.length] + 'cc'; rx2.lineWidth = 2.5;
        for (let i = 0; i < 200; i++) { const th = i * .05 + base, rad = (i / 200) * r * .9; const x = cx + Math.cos(th) * rad, y = cy + Math.sin(th) * rad; i === 0 ? rx2.moveTo(x, y) : rx2.lineTo(x, y) } rx2.stroke();
    }
}
function drawMandala(cx, cy, r, t) {
    [8, 12, 16, 20, 8].forEach((n, ri) => {
        const rad = r * (ri + 1) / 6, col = COLORS[ri % COLORS.length];
        for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2 + t * .2 * (ri % 2 === 0 ? 1 : -1), x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
            rx2.beginPath(); rx2.arc(x, y, 4 + ri * 1.5, 0, Math.PI * 2); const dg = rx2.createRadialGradient(x, y, 0, x, y, 6 + ri * 2); dg.addColorStop(0, col + 'ee'); dg.addColorStop(1, col + '22'); rx2.fillStyle = dg; rx2.fill();
        }
    });
}
let rT = 0;
(function rl() { rT += .025; drawRangoli(rT); requestAnimationFrame(rl) })();

/* ── BALLOON BLAST GAME ── */
const gCanvas = document.getElementById('game-canvas'), gCtx = gCanvas.getContext('2d');
let gScore = 0, gCombo = 1, gLastPop = 0, gBalloons = [];
function resizeGame() { gCanvas.width = gCanvas.parentElement.clientWidth; gCanvas.height = gCanvas.parentElement.clientHeight; }
resizeGame(); window.addEventListener('resize', resizeGame);
class Balloon {
    constructor() {
        this.r = 20 + Math.random() * 25; this.x = Math.random() * (gCanvas.width - this.r * 2) + this.r; this.y = gCanvas.height + this.r;
        this.vy = -(1.5 + Math.random() * 2.5); this.c = COLORS[~~(Math.random() * COLORS.length)]; this.pop = false;
        this.vx = Math.sin(Math.random() * Math.PI * 2) * 0.5;
    }
    draw() {
        gCtx.beginPath();
        gCtx.moveTo(this.x, this.y + this.r);
        gCtx.quadraticCurveTo(this.x + this.r, this.y + this.r, this.x + this.r, this.y);
        gCtx.quadraticCurveTo(this.x + this.r, this.y - this.r, this.x, this.y - this.r);
        gCtx.quadraticCurveTo(this.x - this.r, this.y - this.r, this.x - this.r, this.y);
        gCtx.quadraticCurveTo(this.x - this.r, this.y + this.r, this.x, this.y + this.r);
        const grad = gCtx.createRadialGradient(this.x - this.r * 0.3, this.y - this.r * 0.3, 0, this.x, this.y, this.r);
        grad.addColorStop(0, '#fff'); grad.addColorStop(0.2, this.c); grad.addColorStop(1, 'rgba(0,0,0,0.5)');
        gCtx.fillStyle = grad; gCtx.fill();
        gCtx.beginPath(); gCtx.moveTo(this.x, this.y + this.r); gCtx.lineTo(this.x, this.y + this.r + 12); gCtx.strokeStyle = 'rgba(255,255,255,0.3)'; gCtx.stroke();
    }
    update() { this.y += this.vy; this.x += this.vx; if (this.y < -this.r) this.pop = true; }
}
function spawnBalloon() { if (gBalloons.length < 12) gBalloons.push(new Balloon()) }
setInterval(spawnBalloon, 600);
function handlePop(ex, ey) {
    const rect = gCanvas.getBoundingClientRect();
    const x = ex - rect.left, y = ey - rect.top;
    gBalloons.forEach(b => {
        if (!b.pop && Math.hypot(b.x - x, b.y - y) < b.r + 10) {
            b.pop = true; gScore += 10 * gCombo;
            const now = Date.now();
            if (now - gLastPop < 800) gCombo++; else gCombo = 1;
            gLastPop = now;
            document.getElementById('game-score').textContent = gScore;
            document.getElementById('game-combo').textContent = gCombo + 'x';
            spawnPowder(ex, ey, 25);
            showPopText(ex, ey, '+' + (10 * gCombo));
            if (mOn) { const o = aCtx.createOscillator(), g = aCtx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(400 + Math.random() * 400, aCtx.currentTime); g.gain.setValueAtTime(0.1, aCtx.currentTime); g.gain.exponentialRampToValueAtTime(0.01, aCtx.currentTime + 0.1); o.connect(g); g.connect(aCtx.destination); o.start(); o.stop(aCtx.currentTime + 0.1); }
        }
    });
}
function showPopText(x, y, txt) {
    const el = document.createElement('div'); el.classList.add('pop-text'); el.textContent = txt;
    el.style.left = (x - 20) + 'px'; el.style.top = (y - 20) + 'px'; document.getElementById('game-canvas-wrap').appendChild(el);
    setTimeout(() => el.remove(), 600);
}
gCanvas.addEventListener('mousedown', e => handlePop(e.clientX, e.clientY));
gCanvas.addEventListener('touchstart', e => { e.preventDefault(); handlePop(e.touches[0].clientX, e.touches[0].clientY); }, { passive: false });
(function gLoop() {
    gCtx.clearRect(0, 0, gCanvas.width, gCanvas.height);
    gBalloons = gBalloons.filter(b => !b.pop);
    gBalloons.forEach(b => { b.update(); b.draw(); });
    requestAnimationFrame(gLoop);
})();

/* ── MUSIC ── */
let aCtx = null, mOn = false;
const bgMusic = document.getElementById('bg-music');

function initAudio() {
    if (!aCtx) aCtx = new (window.AudioContext || window.webkitAudioContext)();
}

document.getElementById('music-btn').addEventListener('click', () => {
    initAudio();
    mOn = !mOn;
    document.getElementById('music-btn').textContent = mOn ? '🔊' : '🎵';
    document.getElementById('music-btn').classList.toggle('playing', mOn);

    if (mOn) {
        bgMusic.play().catch(e => console.log("Audio play blocked"));
    } else {
        bgMusic.pause();
    }
});

/* ── SHARE ── */
function doShare(p) {
    const url = encodeURIComponent('https://13anubhav.github.io/happy-holi-2026'), text = encodeURIComponent('🎨 Happy Holi! Celebrate the Festival of Colors! 🌈✨');
    if (p === 'whatsapp') window.open(`https://wa.me/?text=${text}%20${url}`, '_blank');
    else if (p === 'twitter') window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
    else if (p === 'telegram') window.open(`https://t.me/share/url?url=${url}&text=${text}`, '_blank');
    else { navigator.clipboard.writeText('https://13anubhav.github.io/happy-holi-2026').then(() => showToast('🔗 Link copied!')); return }
    showToast('🎊 Sharing Holi vibes!');
}

/* ── TOAST ── */
let tT = null;
function showToast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('show'), 2800) }

/* ── SCROLL REVEAL ── */
new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('show') }), { threshold: .12 }).observe.bind(document.querySelectorAll('.reveal'));
document.querySelectorAll('.reveal').forEach(el => new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add('show') }), { threshold: .12 }).observe(el));

/* ── AUTO BURSTS ── */
(function ab() { spawnPowder(Math.random() * W(), Math.random() * H(), 5); setTimeout(ab, 1000 + Math.random() * 2500) })();

/* ── DOUBLE TAP = FIREWORK ── */
document.addEventListener('dblclick', e => launchRocket(e.clientX, e.clientY));
let tapT = null;
document.addEventListener('touchstart', e => {
    if (tapT) { clearTimeout(tapT); tapT = null; launchRocket(e.touches[0].clientX, e.touches[0].clientY) }
    else tapT = setTimeout(() => tapT = null, 300);
}, { passive: true });

/* ── NAV LOGIC ── */
function toggleNav() {
    document.getElementById('nav-links').classList.toggle('open');
    document.getElementById('nav-toggle').classList.toggle('open');
}
function closeNav() {
    document.getElementById('nav-links').classList.remove('open');
    document.getElementById('nav-toggle').classList.remove('open');
}
window.addEventListener('scroll', () => {
    const nav = document.getElementById('nav');
    if (window.scrollY > 50) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');

    const secs = document.querySelectorAll('section');
    const links = document.querySelectorAll('.nav-link');
    let curr = '';
    secs.forEach(s => {
        const top = s.offsetTop;
        if (window.pageYOffset >= top - 150) curr = s.getAttribute('id');
    });
    links.forEach(l => {
        l.classList.remove('active');
        if (l.getAttribute('href') === '#' + curr) l.classList.add('active');
    });
});
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        document.querySelector(this.getAttribute('href')).scrollIntoView({ behavior: 'smooth' });
    });
});

/* WELCOME */
setTimeout(() => { for (let i = 0; i < 5; i++)launchRocket(); showToast('🎨 Welcome! Click, draw & play to celebrate Holi! 🌈') }, 700);
