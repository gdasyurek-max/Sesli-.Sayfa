/* ===== Sesli Sayfa - script.js ===== */
(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const store = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sessiz geç */ } },
  };

  /* ---------- Bildirim ---------- */
  const toastEl = $("#toast");
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3200);
  }

  /* ---------- Yıldızlı gökyüzü kapağı ---------- */
  const stars = $("#stars");
  if (stars) {
    const NS = "http://www.w3.org/2000/svg";
    for (let i = 0; i < 70; i++) {
      const c = document.createElementNS(NS, "circle");
      c.setAttribute("cx", (Math.random() * 300).toFixed(1));
      c.setAttribute("cy", (Math.random() * 110).toFixed(1));
      c.setAttribute("r", (Math.random() * 1.2 + 0.3).toFixed(2));
      c.setAttribute("opacity", (Math.random() * 0.7 + 0.3).toFixed(2));
      stars.appendChild(c);
    }
  }

  /* ---------- Yazı boyutu ---------- */
  const MIN = 12, MAX = 24, STEP = 2;
  let size = store.get("fontSize", 16);
  const fontLabel = $("#fontLabel");
  function applySize() {
    document.documentElement.style.setProperty("--base", size + "px");
    fontLabel.textContent = size + "px";
    store.set("fontSize", size);
  }
  $("#fontUp").addEventListener("click", () => { size = Math.min(MAX, size + STEP); applySize(); });
  $("#fontDown").addEventListener("click", () => { size = Math.max(MIN, size - STEP); applySize(); });
  applySize();

  /* ---------- Tema (gece/gündüz) ve erişilebilirlik ---------- */
  const themeBtn = $("#themeBtn");
  const a11yBtn = $("#a11yBtn");
  function applyTheme(dark) {
    document.body.classList.toggle("light", !dark);
    themeBtn.setAttribute("aria-pressed", String(dark));
    store.set("dark", dark);
  }
  function applyContrast(on) {
    document.body.classList.toggle("contrast", on);
    a11yBtn.setAttribute("aria-pressed", String(on));
    store.set("contrast", on);
  }
  themeBtn.addEventListener("click", () => applyTheme(document.body.classList.contains("light")));
  a11yBtn.addEventListener("click", () => {
    const on = !document.body.classList.contains("contrast");
    applyContrast(on);
    toast(on ? "Yüksek kontrast modu açık" : "Yüksek kontrast modu kapalı");
  });
  applyTheme(store.get("dark", true));
  applyContrast(store.get("contrast", false));

  /* ---------- Okuma oranı göstergesi ---------- */
  const gauge = $("#gaugeFill");
  const PERCENT = 67;
  requestAnimationFrame(() => {
    gauge.style.strokeDashoffset = 251.3 * (1 - PERCENT / 100);
  });

  /* ---------- Arama ---------- */
  const books = $$(".book");
  const noResult = $("#noResult");
  $("#searchInput").addEventListener("input", (e) => {
    const q = e.target.value.trim().toLocaleLowerCase("tr");
    let visible = 0;
    books.forEach((b) => {
      const hay = `${b.dataset.title} ${b.dataset.author} ${b.dataset.genre}`.toLocaleLowerCase("tr");
      const show = !q || hay.includes(q);
      b.hidden = !show;
      if (show) visible++;
    });
    noResult.hidden = visible !== 0;
  });

  /* ---------- Sesli okuma (Web Speech API) ---------- */
  const synth = "speechSynthesis" in window ? window.speechSynthesis : null;
  const playBtn = $("#playBtn");
  const iconPlay = $("#iconPlay");
  const iconPause = $("#iconPause");
  const volume = $("#volume");
  let current = 0;
  let playing = false;
  let customText = null; // yüklenen .txt içeriği

  function setPlaying(state) {
    playing = state;
    iconPlay.hidden = state;
    iconPause.hidden = !state;
    playBtn.setAttribute("aria-label", state ? "Duraklat" : "Oynat");
  }

  function markActive() {
    books.forEach((b, i) => b.classList.toggle("active", i === current));
  }

  function speak() {
    if (!synth) { toast("Tarayıcınız sesli okumayı desteklemiyor."); return; }
    synth.cancel();
    const text = customText || books[current].dataset.text;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "tr-TR";
    u.volume = volume.value / 100;
    const trVoice = synth.getVoices().find((v) => v.lang && v.lang.toLowerCase().startsWith("tr"));
    if (trVoice) u.voice = trVoice;
    u.onend = () => setPlaying(false);
    u.onerror = () => setPlaying(false);
    synth.speak(u);
    setPlaying(true);
  }

  playBtn.addEventListener("click", () => {
    if (!synth) { toast("Tarayıcınız sesli okumayı desteklemiyor."); return; }
    if (playing) {
      synth.pause();
      setPlaying(false);
    } else if (synth.paused) {
      synth.resume();
      setPlaying(true);
    } else {
      markActive();
      speak();
    }
  });

  function change(dir) {
    const visible = books.map((b, i) => (b.hidden ? -1 : i)).filter((i) => i >= 0);
    if (!visible.length) return;
    const pos = visible.indexOf(current);
    current = visible[(pos + dir + visible.length) % visible.length];
    customText = null;
    markActive();
    books[current].scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    if (playing) speak();
    toast(`Seçilen: ${books[current].dataset.title}`);
  }
  $("#prevBtn").addEventListener("click", () => change(-1));
  $("#nextBtn").addEventListener("click", () => change(1));

  books.forEach((b, i) => {
    b.addEventListener("click", (e) => {
      if (e.target.closest(".dots")) { toast("Seçenekler yakında eklenecek."); return; }
      current = i; customText = null; markActive(); speak();
    });
  });

  volume.addEventListener("input", () => {
    // Çalan konuşmanın sesi anlık değişemez; bir sonraki okumada geçerli olur.
    store.set("volume", volume.value);
  });
  volume.value = store.get("volume", 60);

  if (synth && synth.onvoiceschanged !== undefined) synth.onvoiceschanged = () => {};
  window.addEventListener("beforeunload", () => synth && synth.cancel());

  /* ---------- Dosya yükleme ---------- */
  $("#fileInput").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.name.toLowerCase().endsWith(".txt")) {
      const reader = new FileReader();
      reader.onload = () => {
        customText = String(reader.result).slice(0, 20000);
        toast(`"${file.name}" yüklendi, okunuyor...`);
        speak();
      };
      reader.onerror = () => toast("Dosya okunamadı.");
      reader.readAsText(file, "utf-8");
    } else {
      toast(`"${file.name}" alındı. Bu biçimin okunması için sunucu desteği gerekir.`);
    }
    e.target.value = "";
  });

  /* ---------- Kamera erişimi ---------- */
  $("#cameraBtn").addEventListener("click", async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast("Bu tarayıcı kamera erişimini desteklemiyor (HTTPS gerekir).");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      stream.getTracks().forEach((t) => t.stop());
      toast("Kamera izni verildi. Sayfa tarama özelliği yakında!");
    } catch {
      toast("Kamera izni verilmedi.");
    }
  });

  /* ---------- Diğer düğmeler ---------- */
  $("#settingsBtn").addEventListener("click", () => toast("Ayarlar yakında eklenecek."));
  $("#libraryBtn").addEventListener("click", (e) => { e.preventDefault(); toast("Kütüphane sayfası yakında!"); });

  markActive();
})();
