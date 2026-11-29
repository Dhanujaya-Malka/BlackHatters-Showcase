/**
 * BlackHatters // Standalone Static Home Page Sequential Audio Player (Parts 1-5 Loop)
 */

(function () {
  "use strict";

  const audioWrap = document.getElementById("audio-hud");
  const toggleBtn = document.getElementById("audio-toggle");
  const muteBtn = document.getElementById("audio-mute");
  const iconPlay = document.getElementById("icon-play");
  const iconPause = document.getElementById("icon-pause");
  const iconVolOn = document.getElementById("icon-vol-on");
  const iconVolOff = document.getElementById("icon-vol-off");

  if (!toggleBtn || !audioWrap) return;

  const tracks = [
    "./music/Phonk Music Mix 2025 - Part 1.mp3",
    "./music/Phonk Music Mix 2025 - Part 2.mp3",
    "./music/Phonk Music Mix 2025 - Part 3.mp3",
    "./music/Phonk Music Mix 2025 - Part 4.mp3",
    "./music/Phonk Music Mix 2025 - Part 5.mp3",
  ];

  const KEY_PLAY = "bh_showcase_play";
  const KEY_TIME = "bh_showcase_time";
  const KEY_TRACK = "bh_showcase_track";
  const KEY_MUTED = "bh_showcase_muted";

  const audio = new Audio();
  audio.preload = "auto";
  audio.volume = 0.35;

  const prefetcher = new Audio();
  prefetcher.preload = "auto";
  let prefetchedUrl = "";

  let trackIdx = Number(localStorage.getItem(KEY_TRACK) || 0);
  if (trackIdx < 0 || trackIdx >= tracks.length) trackIdx = 0;
  let wantPlay = localStorage.getItem(KEY_PLAY) !== "0";
  const userMuted = localStorage.getItem(KEY_MUTED) === "1";
  let autoMutedByPolicy = false;
  audio.muted = userMuted;

  function updateUI() {
    const isPlaying = !audio.paused;
    const dotEl = toggleBtn.querySelector(".audio-dot");
    toggleBtn.classList.toggle("is-playing", isPlaying && !audio.muted);
    if (iconPlay) iconPlay.classList.toggle("hidden", isPlaying);
    if (iconPause) iconPause.classList.toggle("hidden", !isPlaying);
    if (iconVolOn) iconVolOn.classList.toggle("hidden", audio.muted);
    if (iconVolOff) iconVolOff.classList.toggle("hidden", !audio.muted);

    if (dotEl) {
      dotEl.style.background = isPlaying && !audio.muted ? "var(--green)" : "var(--red)";
      dotEl.style.boxShadow = isPlaying && !audio.muted ? "0 0 8px var(--green)" : "none";
    }
  }

  function saveState() {
    try {
      localStorage.setItem(KEY_TRACK, String(trackIdx));
      if (!autoMutedByPolicy) {
        localStorage.setItem(KEY_MUTED, audio.muted ? "1" : "0");
      }
      if (!Number.isNaN(audio.currentTime) && audio.currentTime > 0) {
        localStorage.setItem(KEY_TIME, String(audio.currentTime));
      }
    } catch {
      // Ignore storage errors
    }
  }

  let lastSaved = 0;
  audio.addEventListener("timeupdate", () => {
    const now = Date.now();
    if (now - lastSaved > 2000) {
      lastSaved = now;
      saveState();
      if (tracks.length > 1 && audio.duration > 0 && audio.currentTime / audio.duration >= 0.7) {
        const nextUrl = tracks[(trackIdx + 1) % tracks.length];
        if (prefetchedUrl !== nextUrl) {
          prefetchedUrl = nextUrl;
          prefetcher.src = nextUrl;
        }
      }
    }
  });
  window.addEventListener("pagehide", saveState);
  window.addEventListener("beforeunload", saveState);
  audio.addEventListener("play", updateUI);
  audio.addEventListener("pause", updateUI);

  audio.addEventListener("ended", () => {
    trackIdx = (trackIdx + 1) % tracks.length;
    try {
      localStorage.setItem(KEY_TRACK, String(trackIdx));
      localStorage.setItem(KEY_TIME, "0");
    } catch {
      // Ignore storage errors
    }
    loadTrack(trackIdx, true);
  });

  let unlockBound = false;
  function bindFirstGestureUnlock() {
    if (unlockBound) return;
    unlockBound = true;
    function unlock(e) {
      document.removeEventListener("pointerdown", unlock, true);
      document.removeEventListener("touchstart", unlock, true);
      document.removeEventListener("keydown", unlock, true);
      unlockBound = false;
      const onMuteBtn = e && e.target && e.target.closest && e.target.closest("#audio-mute");
      if (autoMutedByPolicy && !onMuteBtn) {
        autoMutedByPolicy = false;
        audio.muted = localStorage.getItem(KEY_MUTED) === "1";
      }
      if (localStorage.getItem(KEY_PLAY) !== "0") {
        if (audio.paused) {
          attemptPlay();
        } else {
          updateUI();
        }
      }
    }
    document.addEventListener("pointerdown", unlock, true);
    document.addEventListener("touchstart", unlock, true);
    document.addEventListener("keydown", unlock, true);
  }

  async function attemptPlay() {
    try {
      await audio.play();
      updateUI();
    } catch {
      // Browser blocked unmuted autoplay: pre-start muted so audio buffers & plays instantly on first tap
      if (!audio.muted) {
        autoMutedByPolicy = true;
        audio.muted = true;
        try {
          await audio.play();
        } catch {
          // Wait for first user gesture
        }
      }
      updateUI();
      bindFirstGestureUnlock();
    }
  }

  function loadTrack(idx, autoStart) {
    trackIdx = ((idx % tracks.length) + tracks.length) % tracks.length;
    audio.src = tracks[trackIdx];
    prefetchedUrl = "";
    try {
      localStorage.setItem(KEY_TRACK, String(trackIdx));
    } catch {
      // Ignore storage errors
    }
    updateUI();

    const resumeTime = Number(localStorage.getItem(KEY_TIME) || 0);
    if (resumeTime <= 0 && autoStart) {
      attemptPlay();
      return;
    }

    audio.addEventListener(
      "loadedmetadata",
      () => {
        if (resumeTime > 0 && resumeTime < (audio.duration || Infinity)) {
          try {
            audio.currentTime = resumeTime;
          } catch {
            // Ignore seek errors
          }
        }
        if (autoStart) attemptPlay();
      },
      { once: true }
    );
  }

  function toggleMute() {
    autoMutedByPolicy = false;
    audio.muted = !audio.muted;
    saveState();
    updateUI();
  }

  toggleBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (audio.paused) {
      wantPlay = true;
      localStorage.setItem(KEY_PLAY, "1");
      attemptPlay();
    } else {
      wantPlay = false;
      localStorage.setItem(KEY_PLAY, "0");
      audio.pause();
      saveState();
      updateUI();
    }
  });

  if (muteBtn) {
    muteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMute();
    });
  }

  window.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === "m") {
      toggleMute();
    }
  });

  audioWrap.classList.remove("hidden");
  loadTrack(trackIdx, wantPlay);
})();
