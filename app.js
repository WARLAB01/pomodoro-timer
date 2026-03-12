/**
 * Pomodoro Timer
 * A clean, minimal pomodoro timer with circular progress ring,
 * session tracking, and sound notifications.
 */

(() => {
  'use strict';

  // === DOM Elements ===
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');
  const sessionLabel = document.getElementById('sessionLabel');
  const startBtn = document.getElementById('startBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const resetBtn = document.getElementById('resetBtn');
  const pomodoroCountEl = document.getElementById('pomodoroCount');
  const totalMinutesEl = document.getElementById('totalMinutes');
  const progressCircle = document.querySelector('.progress-ring__circle');
  const timerWrapper = document.querySelector('.timer-wrapper');
  const workInput = document.getElementById('workDuration');
  const breakInput = document.getElementById('breakDuration');

  // === Constants ===
  const CIRCUMFERENCE = 2 * Math.PI * 120; // r=120
  progressCircle.style.strokeDasharray = CIRCUMFERENCE;

  // === State ===
  let workDuration = 25 * 60;   // seconds
  let breakDuration = 5 * 60;
  let timeRemaining = workDuration;
  let totalDuration = workDuration;
  let isRunning = false;
  let isBreak = false;
  let intervalId = null;
  let pomodoroCount = 0;
  let totalFocusSeconds = 0;

  // === Audio ===
  // Generate a pleasant notification sound using Web Audio API
  function playNotification() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const notes = [523.25, 659.25, 783.99]; // C5, E5, G5

      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.3, ctx.currentTime + i * 0.15);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.15 + 0.4);
        osc.start(ctx.currentTime + i * 0.15);
        osc.stop(ctx.currentTime + i * 0.15 + 0.4);
      });
    } catch (e) {
      // Audio not supported — silent fallback
    }
  }

  // === Display ===
  function updateDisplay() {
    const mins = Math.floor(timeRemaining / 60);
    const secs = timeRemaining % 60;
    minutesEl.textContent = String(mins).padStart(2, '0');
    secondsEl.textContent = String(secs).padStart(2, '0');

    // Update progress ring
    const progress = 1 - (timeRemaining / totalDuration);
    const offset = CIRCUMFERENCE * (1 - progress);
    progressCircle.style.strokeDashoffset = offset;

    // Update page title
    document.title = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')} — ${isBreak ? 'Break' : 'Focus'}`;
  }

  // === Timer Logic ===
  function tick() {
    if (timeRemaining <= 0) {
      clearInterval(intervalId);
      intervalId = null;
      isRunning = false;
      playNotification();

      if (!isBreak) {
        // Work session complete
        pomodoroCount++;
        totalFocusSeconds += workDuration;
        pomodoroCountEl.textContent = pomodoroCount;
        totalMinutesEl.textContent = Math.round(totalFocusSeconds / 60);
        switchToBreak();
      } else {
        // Break complete — back to work
        switchToWork();
      }
      return;
    }
    timeRemaining--;
    if (!isBreak) totalFocusSeconds++;
    updateDisplay();
  }

  function switchToBreak() {
    isBreak = true;
    timeRemaining = breakDuration;
    totalDuration = breakDuration;
    sessionLabel.textContent = 'Break';
    timerWrapper.classList.add('on-break');
    updateDisplay();
    // Auto-start break
    start();
  }

  function switchToWork() {
    isBreak = false;
    timeRemaining = workDuration;
    totalDuration = workDuration;
    sessionLabel.textContent = 'Work';
    timerWrapper.classList.remove('on-break');
    updateDisplay();
    updateButtons();
  }

  function start() {
    if (isRunning) return;
    isRunning = true;
    intervalId = setInterval(tick, 1000);
    updateButtons();
  }

  function pause() {
    if (!isRunning) return;
    isRunning = false;
    clearInterval(intervalId);
    intervalId = null;
    updateButtons();
  }

  function reset() {
    pause();
    isBreak = false;
    workDuration = parseInt(workInput.value, 10) * 60 || 25 * 60;
    breakDuration = parseInt(breakInput.value, 10) * 60 || 5 * 60;
    timeRemaining = workDuration;
    totalDuration = workDuration;
    sessionLabel.textContent = 'Work';
    timerWrapper.classList.remove('on-break');
    updateDisplay();
    updateButtons();
  }

  function updateButtons() {
    startBtn.disabled = isRunning;
    pauseBtn.disabled = !isRunning;
  }

  // === Event Listeners ===
  startBtn.addEventListener('click', start);
  pauseBtn.addEventListener('click', pause);
  resetBtn.addEventListener('click', reset);

  // Update durations when settings change (only while paused/reset)
  workInput.addEventListener('change', () => {
    if (!isRunning && !isBreak) {
      workDuration = parseInt(workInput.value, 10) * 60 || 25 * 60;
      timeRemaining = workDuration;
      totalDuration = workDuration;
      updateDisplay();
    }
  });

  breakInput.addEventListener('change', () => {
    breakDuration = parseInt(breakInput.value, 10) * 60 || 5 * 60;
  });

  // === Init ===
  updateDisplay();
  updateButtons();
})();
