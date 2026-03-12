/**
 * Pomodoro Timer
 * A clean, minimal pomodoro timer with circular progress ring,
 * sound notifications, and session tracking.
 */

(() => {
  'use strict';

  // === Configuration ===
  const WORK_MINUTES = 25;
  const BREAK_MINUTES = 5;
  const CIRCUMFERENCE = 2 * Math.PI * 120; // r=120 from SVG

  // === DOM Elements ===
  const $minutes = document.getElementById('minutes');
  const $seconds = document.getElementById('seconds');
  const $btnStart = document.getElementById('btn-start');
  const $btnReset = document.getElementById('btn-reset');
  const $btnSkip = document.getElementById('btn-skip');
  const $ring = document.querySelector('.progress-ring__circle');
  const $sessionDots = document.getElementById('session-dots');
  const $sessionCount = document.getElementById('session-count');
  const $modeTabs = document.querySelectorAll('.mode-tab');
  const $iconPlay = $btnStart.querySelector('.icon-play');
  const $iconPause = $btnStart.querySelector('.icon-pause');

  // === State ===
  let mode = 'work';           // 'work' | 'break'
  let totalSeconds = WORK_MINUTES * 60;
  let remainingSeconds = totalSeconds;
  let running = false;
  let intervalId = null;
  let completedSessions = 0;

  // === Sound Generation ===
  // Creates a pleasant chime using the Web Audio API
  function playNotification() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();

      // Play three ascending tones for a pleasant chime
      [0, 0.15, 0.3].forEach((delay, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = 'sine';
        osc.frequency.value = [523.25, 659.25, 783.99][i]; // C5, E5, G5
        gain.gain.setValueAtTime(0.3, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.5);

        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + 0.5);
      });
    } catch (e) {
      // Audio not supported — fail silently
    }
  }

  // === Display Helpers ===
  function updateDisplay() {
    const mins = Math.floor(remainingSeconds / 60);
    const secs = remainingSeconds % 60;
    $minutes.textContent = String(mins).padStart(2, '0');
    $seconds.textContent = String(secs).padStart(2, '0');

    // Update page title
    document.title = `${$minutes.textContent}:${$seconds.textContent} — Pomodoro`;

    // Update progress ring
    const progress = 1 - (remainingSeconds / totalSeconds);
    $ring.style.strokeDasharray = CIRCUMFERENCE;
    $ring.style.strokeDashoffset = CIRCUMFERENCE * (1 - progress);
  }

  function updatePlayPauseIcon() {
    $iconPlay.classList.toggle('hidden', running);
    $iconPause.classList.toggle('hidden', !running);
  }

  function renderSessionDots() {
    // Show up to 8 dots for visual tracking, more shows as count
    const dotCount = Math.min(completedSessions, 8);
    $sessionDots.innerHTML = Array.from({ length: Math.max(dotCount, 4) }, (_, i) =>
      `<div class="session-dot ${i < completedSessions ? 'filled' : ''}"></div>`
    ).join('');
    $sessionCount.textContent = completedSessions;
  }

  // === Mode Switching ===
  function setMode(newMode, autoStart = false) {
    mode = newMode;
    totalSeconds = (mode === 'work' ? WORK_MINUTES : BREAK_MINUTES) * 60;
    remainingSeconds = totalSeconds;
    running = false;
    clearInterval(intervalId);

    // Update UI
    document.body.classList.toggle('break-mode', mode === 'break');
    $modeTabs.forEach(tab => tab.classList.toggle('active', tab.dataset.mode === mode));
    updatePlayPauseIcon();
    updateDisplay();

    if (autoStart) start();
  }

  // === Timer Logic ===
  function tick() {
    remainingSeconds--;
    if (remainingSeconds <= 0) {
      clearInterval(intervalId);
      running = false;
      updatePlayPauseIcon();
      playNotification();

      if (mode === 'work') {
        completedSessions++;
        renderSessionDots();
        // Auto-switch to break
        setMode('break', true);
      } else {
        // Auto-switch back to work
        setMode('work', false);
      }
      return;
    }
    updateDisplay();
  }

  function start() {
    running = true;
    updatePlayPauseIcon();
    intervalId = setInterval(tick, 1000);
  }

  function pause() {
    running = false;
    clearInterval(intervalId);
    updatePlayPauseIcon();
  }

  // === Event Listeners ===
  $btnStart.addEventListener('click', () => {
    running ? pause() : start();
  });

  $btnReset.addEventListener('click', () => {
    pause();
    remainingSeconds = totalSeconds;
    updateDisplay();
  });

  $btnSkip.addEventListener('click', () => {
    pause();
    if (mode === 'work') {
      // Skipping work counts as a completed session
      completedSessions++;
      renderSessionDots();
      setMode('break', true);
    } else {
      setMode('work', false);
    }
  });

  $modeTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      if (tab.dataset.mode !== mode) {
        pause();
        setMode(tab.dataset.mode);
      }
    });
  });

  // === Keyboard Shortcuts ===
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') { e.preventDefault(); running ? pause() : start(); }
    if (e.code === 'KeyR') { $btnReset.click(); }
    if (e.code === 'KeyS') { $btnSkip.click(); }
  });

  // === Init ===
  renderSessionDots();
  updateDisplay();

})();
