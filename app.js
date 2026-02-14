// =========================
// CONFIG (ganti aset di sini)
// =========================
const ASSETS = {
  sadCats: [
    "https://tenor.com/view/mochi-cat-chibi-cat-white-cat-mushy-cat-gif-23262704.gif", // 0 - nunggu
    "https://tenor.com/view/sad-gif-14793935792466690001.gif", // 1 - sedih ringan
    "https://tenor.com/view/sad-gif-9149140573733274617.gif", // 2 - mulai nangis
    "https://tenor.com/view/rabbits-gif-11173804541300596004.gif", // 3 - nangis berat
    "https://tenor.com/view/ngoclan-gif-5083449416197192189.gif", // 4 - terisak
    "https://tenor.com/view/cat-sneaky-hide-peek-gif-16979111.gif", // 5 - super drama
  ],
  memories: [
    { src: "D:/web valentino/foto/3134244786_83419372972910_1769615303685.png"},
    { src: "D:/web valentino/foto/3134244786_18649596490_1763303139705.png"},
    { src: "D:/web valentino/foto/3134244786_122165169258616_1759419670207.png"},
    { src: "D:/web valentino/foto/photo_2025-12-11_20-17-31.png"},
    { src: "D:/web valentino/foto/photo_2025-12-30_00-09-53.png"},
    { src: "D:/web valentino/foto/photo_2026-02-14_15-55-37.png"},
  ],
  tickets: {
    bouquet: "D:/web valentino/foto/bouquet.png",
    museum: "D:/web valentino/foto/Jakarta Museum Tour.png",
    anything: "D:/web valentino/foto/free.png",
  },
};

// =========================
// STATE
// =========================
const steps = ["opening", "flower", "question", "letter", "memories", "gifts"];
let stepIndex = 0;

let noCount = 0;
const maxNo = 5;
let yesScale = 1;
let noScale = 1;

// Gift rules:
// - 3 kotak hadiah (ikon 🎁)
// - Klik 1 & 2 => RANDOM bouquet/museum (tanpa duplikat)
// - Klik ke-3 => "apapun terserah kamu" + syarat
// - Jika modal syarat ditutup sebelum selesai => user bisa klik lagi (tidak ke-lock)
const boxes = ["box1", "box2", "box3"];
const chosenBoxes = new Set(); // box yang sudah FINAL dipilih (klik 1&2 langsung final, klik 3 setelah syarat lulus)
let selectionCount = 0; // jumlah hadiah yang sudah final (0..3)

let randomPool = shuffle(["bouquet", "museum"]); // hadiah untuk klik ke-1 & ke-2 (tanpa duplikat)

// Third gift flow
let thirdStatus = "idle"; // "idle" | "pending" | "claimed"
let pendingThirdBoxKey = null; // box yang dipakai untuk klaim hadiah ke-3 (hanya jika pending)

// Sad lines
const sadLines = [
  "Yakin? aku udah nyiapin semuanya... 🥺",
  "Aduh... hatiku retak dikit 😭",
  "Kalau kamu nolak, aku jadi sedih 😿",
  "Please? cuma kamu valentine-ku 💘",
  "Oke... tapi tombol NO-nya capek... 😔",
];

// =========================
// HELPERS
// =========================
const $ = (id) => document.getElementById(id);

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function setStepPill() {
  let shown = 1;
  if (stepIndex <= 1) shown = 1;
  else if (stepIndex === 2) shown = 2;
  else if (stepIndex === 3) shown = 3;
  else if (stepIndex === 4) shown = 4;
  else shown = 5;

  $("stepPill").textContent = `Step ${shown}/5`;
}

function goTo(stepName) {
  // stop pollen when leaving flower page
  if (steps[stepIndex] === "flower" && stepName !== "flower") {
    stopPollen();
  }
  stepIndex = steps.indexOf(stepName);
  if (stepIndex < 0) stepIndex = 0;
  render();
}

// =========================
// MODAL + CONFETTI
// =========================
function openModal(title, html, withConfetti = true) {
  $("modalTitle").textContent = title;
  $("modalBody").innerHTML = html;
  $("modalBackdrop").style.display = "flex";
  if (withConfetti) confettiInModal(55);
}

function closeModal() {
  $("modalBackdrop").style.display = "none";
  $("modalBody").innerHTML = "";
  const modal = document.querySelector(".modal");
  const layer = modal?.querySelector(".confetti-layer");
  if (layer) layer.remove();
}

$("modalClose").addEventListener("click", closeModal);
$("modalBackdrop").addEventListener("click", (e) => {
  if (e.target === $("modalBackdrop")) closeModal();
});

function confettiInModal(count = 40) {
  const modal = document.querySelector(".modal");
  if (!modal) return;

  const old = modal.querySelector(".confetti-layer");
  if (old) old.remove();

  const layer = document.createElement("div");
  layer.className = "confetti-layer";
  modal.appendChild(layer);

  const colors = [
    "rgba(255,95,162,.95)",
    "rgba(255,45,85,.95)",
    "rgba(255,255,255,.95)",
    "rgba(255,154,199,.95)",
    "rgba(255,211,77,.95)",
  ];

  const w = modal.getBoundingClientRect().width;

  for (let i = 0; i < count; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti";
    piece.style.left = Math.random() * w + "px";
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];

    const dx = (Math.random() * 160 - 80).toFixed(0) + "px";
    const dur = (650 + Math.random() * 850).toFixed(0) + "ms";
    const rot = (Math.random() * 180 - 90).toFixed(0) + "deg";

    piece.style.setProperty("--dx", dx);
    piece.style.setProperty("--dur", dur);
    piece.style.setProperty("--rot", rot);

    layer.appendChild(piece);
    setTimeout(() => piece.remove(), parseInt(dur, 10) + 50);
  }

  setTimeout(() => layer.remove(), 2000);
}

// =========================
// FLOATING HEARTS
// =========================
const heartsEl = $("hearts");
function spawnHeart() {
  const h = document.createElement("div");
  h.className = "heart";

  const left = Math.random() * 100;
  const size = 10 + Math.random() * 18;
  const dur = 5 + Math.random() * 7;
  const op = 0.15 + Math.random() * 0.35;

  h.style.left = left + "%";
  h.style.width = size + "px";
  h.style.height = size + "px";
  h.style.opacity = op;
  h.style.animationDuration = dur + "s";
  h.style.background = `rgba(255, ${Math.round(95 + Math.random() * 40)}, ${Math.round(
    162 + Math.random() * 20
  )}, ${op})`;

  heartsEl.appendChild(h);
  setTimeout(() => h.remove(), dur * 1000);
}
setInterval(spawnHeart, 650);

// =========================
// POLLEN (serbuk sari)
// =========================
function startPollen() {
  const layer = document.getElementById("pollenLayer");
  if (!layer) return;

  // sumber serbuk sari (perkiraan posisi 3 bunga, dalam % dari container)
  const sources = [
    { x: 56, y: 34 }, // bunga tengah
    { x: 41, y: 48 }, // bunga kiri
    { x: 67, y: 45 }, // bunga kanan
  ];

  if (layer._pollenTimer) clearInterval(layer._pollenTimer);

  layer._pollenTimer = setInterval(() => {
    const burst = 2 + Math.floor(Math.random() * 4); // 2-5 butir per burst
    for (let i = 0; i < burst; i++) {
      const s = sources[Math.floor(Math.random() * sources.length)];
      spawnOnePollen(layer, s.x, s.y);
    }
  }, 180);
}

function stopPollen() {
  const layer = document.getElementById("pollenLayer");
  if (!layer) return;
  if (layer._pollenTimer) clearInterval(layer._pollenTimer);
  layer._pollenTimer = null;
}

function spawnOnePollen(layer, sxPercent, syPercent) {
  const p = document.createElement("div");
  p.className = "pollen";

  // start dekat kelopak (dengan jitter kecil)
  const jitterX = Math.random() * 10 - 5;
  const jitterY = Math.random() * 10 - 5;
  p.style.left = `calc(${sxPercent}% + ${jitterX}px)`;
  p.style.top = `calc(${syPercent}% + ${jitterY}px)`;

  // drift mengikuti "angin": naik + agak menyamping
  const dx = (40 + Math.random() * 160) * (Math.random() < 0.35 ? -1 : 1);
  const dy = -(80 + Math.random() * 260);
  const dur = 1200 + Math.random() * 1800;

  p.style.setProperty("--dx", dx.toFixed(0) + "px");
  p.style.setProperty("--dy", dy.toFixed(0) + "px");
  p.style.setProperty("--dur", dur.toFixed(0) + "ms");

  const sz = 4 + Math.random() * 5;
  p.style.width = sz + "px";
  p.style.height = sz + "px";
  p.style.opacity = (0.55 + Math.random() * 0.35).toFixed(2);

  layer.appendChild(p);
  setTimeout(() => p.remove(), dur + 60);
}


// =========================
// RENDER
// =========================
function render() {
  setStepPill();
  const step = steps[stepIndex];
  const content = $("content");

  if (step === "opening") {
    content.innerHTML = `
      <div class="opening-wrap fade-in">
        <div class="hero-card">
          <div class="hero-title">
            <h1>Hai Erika 💗</h1>
          </div>
          <p class="muted">Aku punya sesuatu kecil (tapi niat) buat kamu.</p>
          <div class="divider"></div>
          <p>Siap masuk ke kejutan Valentine?</p>
          <div class="btn-row" style="justify-content:flex-start">
            <button class="btn btn-primary" id="openBtn">✨ Open</button>
          </div>
        </div>

        <div class="flower-scene" aria-hidden="true">
          <div class="stars"></div>
          <div class="glow"></div>
          <div class="ground"></div>
          <div style="position:absolute; inset:0; display:grid; place-items:center; padding:22px">
            <div style="text-align:center; color:white">
              <div style="letter-spacing:.25em; opacity:.75">I HAVE SOMETHING</div>
            </div>
          </div>
        </div>
      </div>
    `;
    $("openBtn").onclick = () => goTo("flower");
    $("skipBtn").onclick = () => goTo("question");
    return;
  }

  if (step === "flower") {
  content.innerHTML = `
    <div class="grid fade-in" style="gap:16px">
      <div class="center">
        <h2>Buat kamu 🌸</h2>
        <p class="muted">Lihat… bunganya tumbuh pelan-pelan. Kayak hubungan kita</p>
      </div>

      <div style="
        border-radius:22px;
        overflow:hidden;
        border:1px solid rgba(255,45,85,.14);
        box-shadow: 0 12px 34px rgba(0,0,0,.14);
        background:#000;
      ">
        <iframe
          src="./vendor/flowers/flower.html"
          title="Flowers"
          style="width:100%; height:520px; border:0; display:block; background:#000;"
          loading="lazy"
        ></iframe>
      </div>

      <div class="btn-row">
        <button class="btn btn-primary" id="toQuestion">Next →</button>
      </div>
    </div>
  `;

  $("toQuestion").onclick = () => goTo("question");
  return;
}

  if (step === "question") {
    content.innerHTML = `
      <div class="q-wrap fade-in">
        <div class="grid">
          <div class="center">
            <h2>will you be my valentine?</h2>
          </div>

          <div class="sad-text" id="sadBox">
            <div style="font-weight:900">😔</div>
            <div id="sadLine" style="margin-top:4px"></div>
          </div>

          <div class="btn-row">
            <button class="btn btn-primary" id="yesBtn">yes</button>
            <button class="btn btn-danger" id="noBtn">No</button>
          </div>
        </div>

        <div class="gif-box">
          <div class="gif-placeholder" id="gifPh">
            <div style="font-size:44px">GIF</div>
            <b>sad cat gif will appear</b>
            <div class="tiny">Saat kamu klik "No"</div>
          </div>
          <img id="sadGif" alt="sad cat gif" />
        </div>
      </div>
    `;

    const yesBtn = $("yesBtn");
    const noBtn = $("noBtn");
    const sadGif = $("sadGif");
    const gifPh = $("gifPh");
    const sadBox = $("sadBox");
    const sadLine = $("sadLine");

    // RESET setiap masuk halaman question
noCount = 0;
yesScale = 1;
noScale = 1;

// Tampilkan gif pertama (kucing nunggu)
sadGif.src = ASSETS.sadCats[0];
sadGif.style.display = "block";
gifPh.style.display = "none";
sadBox.style.display = "none";

    yesBtn.style.transform = `scale(${yesScale})`;
    noBtn.style.transform = `scale(${noScale})`;

    yesBtn.onclick = () => {
      noCount = 0;
      yesScale = 1;
      noScale = 1;
      goTo("letter");
    };

    noBtn.onclick = () => {
    noCount++;

    // Ambil gif berikutnya (max 5)
    const gifIndex = Math.min(noCount, ASSETS.sadCats.length - 1);
    sadGif.src = ASSETS.sadCats[gifIndex];

    sadBox.style.display = "block";
    sadLine.textContent =
        sadLines[Math.min(noCount - 1, sadLines.length - 1)];

    // Animasi tombol
    yesScale = Math.min(yesScale + 0.18, 2.2);
    noScale = Math.max(noScale - 0.16, 0.35);

    yesBtn.style.transform = `scale(${yesScale})`;
    noBtn.style.transform = `scale(${noScale})`;

    if (noCount >= maxNo) {
        noBtn.style.display = "none";
        sadLine.textContent =
        "Oke… tombol NO-nya hilang 😌 sekarang tinggal YES 💗";
    }
    };
    return;
  }

if (step === "letter") {
  content.innerHTML = `
    <div class="grid fade-in" style="gap:16px">
      <div class="center">
        <h2>YEAYY MAKASIH YA! 💌</h2>
        <p class="muted">Baca suratnya ya…</p>
      </div>

      <div class="letter">
        <h3 style="font-size:18px">Untuk kamu,</h3>
        <div class="hand" id="typeText" style="margin-top:10px"></div>
        <div class="cursor" id="cursor">|</div>
        <div class="divider"></div>
      </div>

      <div class="btn-row">
        <button class="btn btn-primary" id="toMem" disabled>Next →</button>
      </div>
    </div>
  `;

  const message = `
Happy Valentine’s Day Erika! 💗
aku cuma mau bilang makasih udah sabar sama aku
yang kadang random, kadang nyakitin hati kamu, 
tapi selalu sayang kamu (ini penting, digarisbawahi ya 😌)

Maaf juga valentine ini belum bisa ngasih apa-apa
hadiahnya nanti menyusul pas kita ketemu ya
udah aku bingung mau ngomong apa lagi

sekali lagi
Happy Valentine, my favorite notification. 💗
  `;

  typeWriterEffect(message, "typeText", "cursor", () => {
    $("toMem").disabled = false;
  });

  $("toMem").onclick = () => goTo("memories");
  return;
}

function typeWriterEffect(text, elementId, cursorId, onComplete) {
  const el = document.getElementById(elementId);
  const cursor = document.getElementById(cursorId);

  let i = 0;
  const speed = 28; // makin kecil makin cepat

  function typing() {
    if (i < text.length) {
      el.textContent += text.charAt(i);
      i++;
      setTimeout(typing, speed);
    } else {
      if (cursor) cursor.style.display = "none";
      if (onComplete) onComplete();
    }
  }

  el.textContent = "";
  typing();
}


  if (step === "memories") {
    const pols = ASSETS.memories
      .map((m, i) => {
        const rot = i % 3 === 0 ? -2.2 : i % 3 === 1 ? 1.8 : -0.8;
        return `
          <div class="pol" style="--r:${rot}deg">
            <img src="${m.src}" alt="memory ${i + 1}" />
          </div>
        `;
      })
      .join("");

    content.innerHTML = `
      <div class="grid fade-in" style="gap:14px">
        <div class="center">
          <h2>Our Memories 📸</h2>
          <p class="muted">Foto-foto kecil yang aku simpen di kepala.</p>
        </div>

        <div class="memories">
          <div class="rope">
            <div class="pins"><span>📎</span><span>📎</span><span>📎</span><span>📎</span><span>📎</span><span>📎</span></div>
          </div>
          <div class="polaroids">${pols}</div>
        </div>

        <div class="btn-row">
          <button class="btn btn-primary" id="toGifts">Next →</button>
        </div>
      </div>
    `;
    $("toGifts").onclick = () => goTo("gifts");
    return;
  }

  if (step === "gifts") {
    content.innerHTML = `
      <div class="grid fade-in" style="gap:14px">
        <div class="center">
          <h2>Pilih Hadiah 🎁</h2>
          <p class="muted"><b>Pilih 2 aja</b> (kalau mau 3 ada syaratnya 😏)</p>
        </div>

        <div class="gifts">
          ${giftCard("box1", "Hadiah 1")}
          ${giftCard("box2", "Hadiah 2")}
          ${giftCard("box3", "Hadiah 3")}
        </div>

        <div class="tiny center">
        </div>
      </div>
    `;

    attachGiftHandlers();
    applyGlow();
    return;
  }
}

// =========================
// GIFTS
// =========================
function giftCard(boxKey, labelText) {
  const isChosen = chosenBoxes.has(boxKey);
  const isPendingThis = thirdStatus === "pending" && pendingThirdBoxKey === boxKey;

  // Tombol:
  // - Jika sudah dipilih => disabled
  // - Jika pending (kotak yg sama) => boleh klik (Lanjutkan)
  // - Jika belum dipilih => boleh klik
  const disabled = isChosen && !isPendingThis;

  const btnText = isChosen ? "Sudah dipilih" : isPendingThis ? "Lanjutkan" : "Pilih";

  return `
    <div class="gift ${disabled ? "disabled" : ""} ${isPendingThis ? "glow" : ""}" id="gift-${boxKey}">
      <div class="gift-icon">🎁</div>
      <div class="gift-label">${labelText}</div>
      <button class="btn ${disabled ? "btn-ghost" : "btn-primary"}" id="btn-${boxKey}" ${disabled ? "disabled" : ""}>
        ${btnText}
      </button>
    </div>
  `;
}

function attachGiftHandlers() {
  for (const boxKey of boxes) {
    const btn = document.getElementById(`btn-${boxKey}`);
    const card = document.getElementById(`gift-${boxKey}`);
    if (!btn || !card) continue;

    card.onclick = (e) => {
      if (e.target?.id?.startsWith("btn-")) return;
      btn.click();
    };

    btn.onclick = (e) => {
      e.stopPropagation();
      onGiftClick(boxKey, card);
    };
  }
}

function onGiftClick(boxKey, cardEl) {
  // Pop anim
  cardEl.classList.remove("pop");
  void cardEl.offsetWidth;
  cardEl.classList.add("pop");

  // Jika box sudah dipilih dan bukan pending => stop
  if (chosenBoxes.has(boxKey) && !(thirdStatus === "pending" && pendingThirdBoxKey === boxKey)) return;

  // Kalau lagi pending dan klik kotak yg sama => buka lagi modal syarat
  if (thirdStatus === "pending" && pendingThirdBoxKey === boxKey) {
    openThirdRequirementModal();
    return;
  }

  // Jika sudah pilih 2 hadiah (final), klik berikutnya => masuk syarat hadiah ke-3
  if (selectionCount === 2 && thirdStatus !== "claimed") {
    thirdStatus = "pending";
    pendingThirdBoxKey = boxKey;
    render();
    openThirdRequirementModal();
    return;
  }

  // Klik ke-1 / ke-2 => random bouquet/museum (tanpa duplikat)
  if (selectionCount < 2) {
    chosenBoxes.add(boxKey);
    selectionCount++;

    const prizeKey = randomPool.shift(); // bouquet / museum
    const ticketImg = prizeKey === "bouquet" ? ASSETS.tickets.bouquet : ASSETS.tickets.museum;

    render();
    openModal(
      "🎫 Ticket hadiah",
      `
        <div class="ticket">
          <img src="${ticketImg}" alt="ticket ${prizeKey}" />
        </div>
        <div class="divider"></div>
        <div style="font-weight:900">SS lalu kirim chat untuk klaim hadiah ✅</div>
      `,
      true
    );
  }
}

function applyGlow() {
  // reset
  for (const key of boxes) {
    const el = document.getElementById(`gift-${key}`);
    if (el) el.classList.remove("glow");
  }

  // Jika pending => glow kotak pending
  if (thirdStatus === "pending" && pendingThirdBoxKey) {
    const el = document.getElementById(`gift-${pendingThirdBoxKey}`);
    if (el) el.classList.add("glow");
    return;
  }

  // Jika sudah pilih 2 hadiah dan belum claimed => glow kotak yang tersisa
  if (selectionCount === 2 && thirdStatus !== "claimed") {
    const remaining = boxes.find((k) => !chosenBoxes.has(k));
    if (remaining) {
      const el = document.getElementById(`gift-${remaining}`);
      if (el) el.classList.add("glow");
    }
  }
}

function openThirdRequirementModal() {
  openModal(
    "😏 Syarat dulu dong",
    `
      <div class="center" style="padding:6px 4px 0">
        <h2 style="font-size:26px;margin-bottom:8px">Kamu rakus banget sih mau semuanya 😌</h2>
        <div class="divider"></div>
        <div style="font-weight:900">SYARAT: bilang <span style="color:var(--red)">"i love you"</span> 3x</div>
        <div class="tiny" style="margin-top:8px">
        </div>
      </div>

      <div style="margin-top:14px">
        <input class="input" id="loveInput" placeholder='ketik: i love you i love you i love you' />
        <div class="okrow">
          <button class="btn btn-ghost" id="notYet">belum</button>
          <button class="btn btn-primary" id="doneBtn">sudah</button>
        </div>
        <div class="tiny" id="loveHint" style="margin-top:10px"></div>
      </div>
    `,
    true
  );

  setTimeout(() => {
    const doneBtn = document.getElementById("doneBtn");
    const notYet = document.getElementById("notYet");
    const inp = document.getElementById("loveInput");
    const hint = document.getElementById("loveHint");

    const ok = () => {
      const val = (inp.value || "").toLowerCase().trim();
      const matches = val.match(/i love you/g) || [];
      return matches.length >= 3;
    };

    notYet.onclick = () => {
      hint.textContent = "Hehe… ayo dong 😚";
    };

    doneBtn.onclick = () => {
      if (!ok()) {
        hint.textContent = 'Belum cukup… harus ada "i love you" 3x ya 🥺';
        return;
      }

      // Finalize hadiah ke-3 (baru di-lock setelah syarat sukses)
      thirdStatus = "claimed";
      selectionCount = 3;

      if (pendingThirdBoxKey) chosenBoxes.add(pendingThirdBoxKey);

      render();
      closeModal();

      openModal(
        "💖 Yeay!",
        `
          <div class="center">
            <h2 style="margin-bottom:10px">Deal! Apapun terserah kamu 💗</h2>
            <p class="muted">Sekarang tinggal klaim hadiahnya 😌</p>
            <div class="divider"></div>
            <div class="ticket">
              <img src="${ASSETS.tickets.anything}" alt="ticket anything" />
            </div>
            <div class="divider"></div>
            <div style="font-weight:900">SS lalu kirim chat untuk klaim hadiah ✅</div>
          </div>
        `,
        true
      );
    };
  }, 0);
}

let _svgWindRAF = null;

function startSvgWind() {
  const svg = document.querySelector(".flower-stage .flower-art");
  if (!svg) return;

  // target group (sesuai class di SVG kamu)
  const grass  = svg.querySelector("g.grass");
  const base   = svg.querySelector("g.base");
  const stems  = svg.querySelector("g.stems");
  const flowers= svg.querySelector("g.flowers");

  // pivot (koordinat viewBox 1000x700)
  const P = {
    grass:   { x: 500, y: 700 },
    base:    { x: 520, y: 650 },
    stems:   { x: 520, y: 650 },
    flowers: { x: 520, y: 360 },
  };

  const t0 = performance.now();

  const tick = (t) => {
    const s = (t - t0) / 1000;

    // angin halus (derajat)
    const aGrass   = Math.sin(s * 1.7) * 1.2;
    const aBase    = Math.sin(s * 1.2 + 0.8) * 0.7;
    const aStems   = Math.sin(s * 1.4 + 0.4) * 1.0;
    const aFlowers = Math.sin(s * 1.5 + 1.0) * 1.1;

    // sedikit goyang kiri-kanan (px)
    const xWob = Math.sin(s * 1.6) * 2;

    setSvgPivotTransform(grass,   P.grass.x,   P.grass.y,   aGrass,   xWob);
    setSvgPivotTransform(base,    P.base.x,    P.base.y,    aBase,    xWob * 0.6);
    setSvgPivotTransform(stems,   P.stems.x,   P.stems.y,   aStems,   xWob * 0.9);
    setSvgPivotTransform(flowers, P.flowers.x, P.flowers.y, aFlowers, xWob);

    _svgWindRAF = requestAnimationFrame(tick);
  };

  stopSvgWind();                 // pastiin nggak double
  _svgWindRAF = requestAnimationFrame(tick);
}

function stopSvgWind() {
  if (_svgWindRAF) cancelAnimationFrame(_svgWindRAF);
  _svgWindRAF = null;
}

// rotate around pivot with SVG transform attribute (stabil!)
function setSvgPivotTransform(el, px, py, deg, tx = 0) {
  if (!el) return;
  el.setAttribute(
    "transform",
    `translate(${tx} 0) translate(${px} ${py}) rotate(${deg}) translate(${-px} ${-py})`
  );
}

// =========================
// INIT
// =========================
render();
