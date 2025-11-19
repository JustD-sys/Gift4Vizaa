// 1) Countdown ke 24 November tiap tahun
(function initCountdown() {
  // Target tanggal tiap tahun: 24 November
  function getTargetDate() {
    const now = new Date();
    const year = now.getFullYear();
    const candidate = new Date(year, 10, 24, 0, 0, 0, 0); // bulan 0-based: 10 = November
    // Jika sekarang sudah lewat 24 November tahun ini, targetkan 24 November tahun depan
    if (now > candidate) {
      return new Date(year + 1, 10, 24, 0, 0, 0, 0);
    }
    return candidate;
  }

  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");

  const targetDate = getTargetDate();

  function update() {
    const now = new Date();
    const diff = targetDate - now;
    if (diff <= 0) {
      daysEl.textContent = "0";
      hoursEl.textContent = "00";
      minutesEl.textContent = "00";
      secondsEl.textContent = "00";
      return;
    }
    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);
    daysEl.textContent = d;
    hoursEl.textContent = String(h).padStart(2, "0");
    minutesEl.textContent = String(m).padStart(2, "0");
    secondsEl.textContent = String(s).padStart(2, "0");
  }
  update();
  setInterval(update, 1000);
})();

// 2) Isi ucapan (reveal)
(function initUcapanReveal() {
  const revealBtn = document.getElementById("revealBtn");
  const ucapanKonten = document.getElementById("ucapanKonten");

  // Konten ucapan contoh (bahasa Indonesia utama + segmen bahasa Inggris)
  const contentID = [
    "Hari ini adalah hari milikmu, kekasihku. Semoga setiap langkahmu dipenuhi dengan cahaya kasih dan tawa. I love you more than words can say, and I thank the stars for you every single day.",
    "Kau membuat hidupku lebih berarti. Bersamamu aku belajar sabar, berani, dan berbahagia. Happy Birthday, my love!"
  ].join(" ");

  // Konten default; bisa diubah sesuai kebutuhan
  const contentHTML = `
    <p>${contentID}</p>
  `;

  let opened = false;

  // Fungsi untuk cek tanggal 24 November (setiap tahun)
  function isTodayTarget() {
    const now = new Date();
    const month = now.getMonth(); // 0-11
    const date = now.getDate();
    return month === 10 && date === 24; // November = 10
  }

  // Inisialisasi
  revealBtn.addEventListener("click", () => {
    if (opened) return; // sudah dibuka
    const now = new Date();
    const isTarget = isTodayTarget();
    // Jika hari ini adalah 24 November, tampilkan konten
    if (isTarget) {
      ucapanKonten.innerHTML = contentHTML;
      // tampilkan dengan fade
      ucapanKonten.style.display = "block";
      ucapanKonten.style.opacity = 0;
      let op = 0;
      const fade = setInterval(() => {
        op += 0.08;
        ucapanKonten.style.opacity = op;
        if (op >= 1) {
          clearInterval(fade);
        }
      }, 30);
      opened = true;
      // Optional: juga memperbarui tombol teks
      revealBtn.textContent = "Ucapan Terbuka";
    } else {
      // bukan tanggalnya
      alert("Isi ucapan baru bisa dibuka pada tanggal 24 November setiap tahun.");
    }
  });

  // Optional: jika pengguna membuka halaman sebelum tanggal, kita tampilkan info
  if (!isTodayTarget()) {
    // tidak mengubah tombol, hanya memberi info via hint di tombol atau di bawah countdown
  }
})();

// 3) Pesan lokal
(function initMessages() {
  const btn = document.getElementById("sendBtn");
  const textarea = document.getElementById("msg");
  const status = document.getElementById("status");
  const previewList = document.getElementById("previewList");

  function loadMessages() {
    const raw = localStorage.getItem("birthday_messages");
    if (!raw) return [];
    try { return JSON.parse(raw); } catch { return []; }
  }
  function renderMessages() {
    const msgs = loadMessages();
    previewList.innerHTML = "";
    if (msgs.length === 0) {
      previewList.innerHTML = "<em>Tidak ada pesan lagi.</em>";
      return;
    }
    msgs.slice(-5).reverse().forEach(m => {
      const div = document.createElement("div");
      div.textContent = new Date(m.date).toLocaleString() + " - " + m.text;
      div.style.padding = "6px 0";
      previewList.appendChild(div);
    });
  }

  btn.addEventListener("click", () => {
    const text = textarea.value.trim();
    if (!text) {
      status.textContent = "Tolong tulis pesan dulu.";
      return;
    }
    const messages = loadMessages();
    messages.push({ text, date: new Date().toISOString() });
    localStorage.setItem("birthday_messages", JSON.stringify(messages));
    textarea.value = "";
    status.textContent = "Pesan tersimpan lokal!";
    renderMessages();
  });

  const clearBtn = document.getElementById("clearBtn");
  clearBtn.addEventListener("click", () => {
    localStorage.removeItem("birthday_messages");
    status.textContent = "Pesan lokal telah dihapus.";
    renderMessages();
  });

  renderMessages();
})();

// 4) Kuis sederhana
(function initKuis() {
  const results = { score: 0, answered: new Set() };
  const quizOptions = document.querySelectorAll(".quiz .option");
  quizOptions.forEach((opt) => {
    opt.addEventListener("click", () => {
      const parent = opt.closest(".quiz");
      const qKey = parent.querySelector(".quiz-question").dataset.q;
      if (results.answered.has(qKey)) return;
      const val = opt.getAttribute("data-val");
      // scoring sederhana
      if (qKey === "1" && (val === "Spaghetti" || val === "Sushi")) {
        results.score += 1;
      }
      if (qKey === "2" && (val === "Memasak" || val === "Menyanyi")) {
        results.score += 1;
      }
      results.answered.add(qKey);
      // highlight pilihan
      const siblings = parent.querySelectorAll(".option");
      siblings.forEach(s => s.style.borderColor = "#555");
      opt.style.borderColor = "#ff69b4";
    });
  });

  const submit = document.getElementById("submitQuiz");
  const resultEl = document.getElementById("quizResult");
  submit.addEventListener("click", () => {
    const score = results.score;
    let msg = "";
    if (score >= 2) msg = "Kamu benar-benar mengenalnya dengan sangat baik!";
    else if (score === 1) msg = "Sedikit demi sedikit, kamu makin paham dia.";
    else msg = "Tetap semangat belajar mengenalnya lebih dalam!";
    resultEl.textContent = "Hasil kuis: " + score + "/2. " + msg;
  });
})();

// 5) Tahun di footer
(function initYear() {
  const yearSpan = document.getElementById("year");
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();
})();

// 6) Tema (pink) - simple toggle
(function initTheme() {
  const btn = document.getElementById("themeBtn");
  let mode = "Terang";
  function apply(m) {
    if (m === "Gelap") {
      document.documentElement.style.setProperty("--bg", "#0a0a14");
      document.documentElement.style.setProperty("--card", "rgba(18,12,28,0.95)");
      document.documentElement.style.setProperty("--text", "#f8e7f3");
      document.documentElement.style.setProperty("--accent", "#ff5aa5");
      btn.textContent = "Tema: Gelap";
    } else {
      document.documentElement.style.setProperty("--bg", "#0b1020");
      document.documentElement.style.setProperty("--card", "rgba(20,23,42,0.85)");
      document.documentElement.style.setProperty("--text", "#f8eaf7");
      document.documentElement.style.setProperty("--accent", "#ff69b4");
      btn.textContent = "Tema: Terang";
    }
    mode = m === "Terang" ? "Gelap" : "Terang";
  }
  btn.addEventListener("click", () => apply(mode));
  document.addEventListener("DOMContentLoaded", () => apply(mode));
})();