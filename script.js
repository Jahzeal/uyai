(() => {
  const S = window.STORY;
  const $ = (s, el = document) => el.querySelector(s);
  const isVideo = (src) => /\.(mp4|mov|webm)$/i.test(src);

  // ---------- Fill content ----------
  document.querySelectorAll("[data-name]").forEach((el) => (el.textContent = S.name));
  $("#introBg").style.backgroundImage = `url("${S.heroImage}")`;
  $("#openingQuote").textContent = S.opening;
  $("#finalImg").src = S.finalImage;
  $("#lastLine").textContent = S.lastThing;

  const sizeClass = (n) => (n === 1 ? "one" : n === 2 ? "two" : n === 4 ? "four" : "");
  $("#chapters").innerHTML = S.chapters
    .map(
      (c, i) => `
    <section class="chapter">
      <div class="chapter-head reveal">
        <div class="chapter-num">${String(i + 1).padStart(2, "0")}</div>
        <h2>${c.title}</h2>
        <div class="kicker">${c.kicker}</div>
        <p class="caption">${c.caption}</p>
      </div>
      <div class="gallery ${sizeClass(c.media.length)}">
        ${c.media
          .map((src) =>
            isVideo(src)
              ? `<figure class="polaroid reveal" data-src="${src}"><div class="frame">
                   <video src="${src}#t=0.1" muted loop playsinline preload="metadata"></video></div>
                   <span class="tag">▶ VIDEO</span></figure>`
              : `<figure class="polaroid reveal" data-src="${src}"><div class="frame">
                   <img src="${src}" alt="" loading="lazy"></div></figure>`
          )
          .join("")}
      </div>
    </section>`
    )
    .join("");

  $("#loveGrid").innerHTML = S.loves
    .map(
      ([t, m]) => `
    <button class="love reveal" type="button">
      <div class="love-inner">
        <div class="love-face love-front"><div><span class="h">♡</span><h3>${t}</h3></div></div>
        <div class="love-face love-back">“${m}”</div>
      </div>
    </button>`
    )
    .join("");
  document.querySelectorAll(".love").forEach((b) => b.addEventListener("click", () => b.classList.toggle("flipped")));

  $("#letterBody").innerHTML = S.letter.map((p) => `<p class="line reveal">${p}</p>`).join("");

  // ---------- Counter ----------
  const start = new Date(S.startDate + "T00:00:00");
  const tick = () => {
    const ms = Date.now() - start.getTime();
    $("#cDays").textContent = Math.floor(ms / 864e5).toLocaleString();
    $("#cHours").textContent = Math.floor(ms / 36e5).toLocaleString();
    $("#cMins").textContent = Math.floor(ms / 6e4).toLocaleString();
  };
  tick();
  setInterval(tick, 30000);

  // ---------- Intro hearts ----------
  const heartBox = $(".intro-hearts");
  const spawnHeart = () => {
    const h = document.createElement("span");
    h.className = "heart";
    h.textContent = "♥";
    h.style.left = Math.random() * 100 + "%";
    h.style.fontSize = 10 + Math.random() * 16 + "px";
    h.style.animationDuration = 7 + Math.random() * 6 + "s";
    heartBox.appendChild(h);
    setTimeout(() => h.remove(), 14000);
  };
  const heartTimer = setInterval(spawnHeart, 700);

  // ---------- Music ----------
  const audio = $("#song");
  const musicBtn = $("#musicBtn");
  let musicWanted = false;
  audio.src = S.song;
  audio.addEventListener("error", () => (musicBtn.hidden = true));
  const setPlaying = (on) => {
    musicBtn.classList.toggle("playing", on);
    musicBtn.setAttribute("aria-label", on ? "Pause music" : "Play music");
  };
  const playMusic = () => audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  musicBtn.addEventListener("click", () => {
    if (audio.paused) { musicWanted = true; playMusic(); }
    else { musicWanted = false; audio.pause(); setPlaying(false); }
  });

  // ---------- Open the gift ----------
  $("#openBtn").addEventListener("click", () => {
    $("#intro").classList.add("gone");
    document.body.classList.remove("locked");
    clearInterval(heartTimer);
    musicBtn.hidden = false;
    musicWanted = true;
    audio.load();
    playMusic();
    window.scrollTo({ top: 0 });
  });

  // ---------- Reveal on scroll + autoplay videos in view ----------
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
    { threshold: 0.15 }
  );
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  const vio = new IntersectionObserver(
    (entries) => entries.forEach((e) => (e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause())),
    { threshold: 0.4 }
  );
  document.querySelectorAll(".polaroid video").forEach((v) => vio.observe(v));

  // ---------- Lightbox ----------
  const lb = $("#lightbox");
  const stage = $(".lb-stage", lb);
  let resumeMusic = false;
  const closeLb = () => {
    stage.innerHTML = "";
    lb.hidden = true;
    if (resumeMusic) playMusic();
  };
  document.addEventListener("click", (e) => {
    const fig = e.target.closest(".polaroid");
    if (!fig) return;
    const src = fig.dataset.src;
    resumeMusic = false;
    if (isVideo(src)) {
      // videos open with sound, so pause the song while one plays
      resumeMusic = musicWanted && !audio.paused;
      audio.pause(); setPlaying(false);
      stage.innerHTML = `<video src="${src}" controls autoplay playsinline></video>`;
    } else {
      stage.innerHTML = `<img src="${src}" alt="">`;
    }
    lb.hidden = false;
  });
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.classList.contains("lb-close")) closeLb(); });
  document.addEventListener("keydown", (e) => e.key === "Escape" && !lb.hidden && closeLb());

  // ---------- One last thing ----------
  $("#lastBtn").addEventListener("click", (e) => {
    e.currentTarget.hidden = true;
    $("#lastReveal").hidden = false;
    const r = $("#lastReveal").getBoundingClientRect();
    for (let i = 0; i < 28; i++) {
      const h = document.createElement("span");
      h.className = "burst";
      h.textContent = "♥";
      h.style.left = window.innerWidth / 2 + "px";
      h.style.top = Math.min(r.top, window.innerHeight * 0.6) + "px";
      h.style.fontSize = 12 + Math.random() * 18 + "px";
      const a = Math.random() * Math.PI * 2, d = 80 + Math.random() * 180;
      h.style.setProperty("--dx", Math.cos(a) * d + "px");
      h.style.setProperty("--dy", Math.sin(a) * d - 60 + "px");
      document.body.appendChild(h);
      setTimeout(() => h.remove(), 1700);
    }
    setTimeout(() => $("#lastReveal").scrollIntoView({ behavior: "smooth", block: "center" }), 200);
  });
})();
