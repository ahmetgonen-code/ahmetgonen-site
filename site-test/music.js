(() => {
  "use strict";
  const panel = document.getElementById("site-music");
  if (!panel) return;
  const audio = document.getElementById("music-audio");
  const button = document.getElementById("music-play");
  const slider = document.getElementById("music-volume");
  const level = document.getElementById("music-level");
  const status = document.getElementById("music-status");
  const initial = 5;
  function setVolume(value) {
    const volume = Math.max(0, Math.min(100, Number(value)));
    audio.volume = volume / 100;
    slider.value = String(volume);
    level.textContent = volume + "%";
  }
  const start = document.createElement("button");
  start.className = "start-sound";
  start.type = "button";
  start.hidden = true;
  start.textContent = "▶ " + panel.dataset.play + " · 5%";
  start.setAttribute("aria-label", panel.dataset.play + " 5%");
  panel.before(start);
  let blocked = false;
  function showStart() {
    start.hidden = !blocked || panel.open || !enabled || audio.volume === 0;
  }
  panel.addEventListener("toggle", showStart);
  start.addEventListener("click", () => play());
  const summary = panel.querySelector("summary span");
  const name = summary.textContent;
  const pos = "ahmetgonen.music.time";
  function read(k) {
    try {
      return sessionStorage.getItem(k);
    } catch {
      return null;
    }
  }
  function save(k, v) {
    try {
      sessionStorage.setItem(k, String(v));
    } catch {}
  }
  let enabled = true;
  let pending = false;
  function sync() {
    const playing = !audio.paused && !audio.ended;
    button.textContent = playing ? panel.dataset.pause : panel.dataset.play;
    button.setAttribute("aria-pressed", String(playing));
    if (playing) blocked = false;
    showStart();
    panel.classList.toggle("is-playing", playing);
    summary.textContent = playing
      ? name + " · " + level.textContent
      : name + " · " + panel.dataset.play;
  }
  function stop() {
    if (audio.currentTime > 0) save(pos, audio.currentTime);
    audio.pause();
    sync();
  }
  async function play() {
    if (!enabled || document.hidden || !audio.paused || pending) return;
    pending = true;
    status.textContent = "";
    try {
      await audio.play();
    } catch (e) {
      if (e.name === "NotAllowedError") blocked = true;
      if (!["NotAllowedError", "AbortError"].includes(e.name))
        status.textContent = panel.dataset.error;
    } finally {
      pending = false;
      sync();
    }
  }
  audio.addEventListener(
    "loadedmetadata",
    () => {
      const t = Number(read(pos));
      if (t > 0 && t < audio.duration) audio.currentTime = t;
    },
    { once: true },
  );
  setVolume(initial);
  slider.addEventListener("input", () => {
    setVolume(slider.value);
    sync();
    if (audio.volume > 0) play();
  });
  for (const event of ["playing", "pause", "ended"])
    audio.addEventListener(event, sync);
  audio.addEventListener("error", () => {
    status.textContent = panel.dataset.error;
    sync();
  });
  button.addEventListener("click", () => {
    enabled = audio.paused;

    if (!enabled) {
      stop();
      return;
    }
    if (audio.volume === 0) setVolume(5);
    play();
  });
  function interact(event) {
    if (event.target.closest("#music-play,.launch-industry,.start-sound"))
      return;
    if (audio.volume > 0) play();
  }
  document.addEventListener("click", interact);
  document.addEventListener("keydown", (e) => {
    if (!e.repeat && ["Enter", " "].includes(e.key)) interact(e);
  });
  window.addEventListener("pagehide", stop);
  window.addEventListener("pageshow", () => {
    setVolume(initial);
    sync();
    if (audio.volume > 0) play();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else if (audio.volume > 0) play();
  });
  document
    .querySelectorAll(".launch-industry")
    .forEach((link) => link.addEventListener("click", stop));
  panel.hidden = false;
  sync();
  if (audio.volume > 0) play();
})();
