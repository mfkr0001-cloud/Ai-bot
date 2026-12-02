(function (global) {
  'use strict';

  const STORAGE_KEY = 'top4ik.control.v1';
  const DEFAULTS = {
    name: 'Top4ik',
    difficulty: 'normal',
    reaction: 65,
    autonomy: 60,
    stayClose: true,
    autoAccept: false,
    logs: []
  };

  function safeParse(value, fallback) {
    try { return value ? JSON.parse(value) : fallback; }
    catch (_) { return fallback; }
  }

  function loadState() {
    const saved = safeParse(localStorage.getItem(STORAGE_KEY), {});
    return Object.assign({}, DEFAULTS, saved, {
      logs: Array.isArray(saved.logs) ? saved.logs.slice(0, 30) : []
    });
  }

  let state = loadState();

  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (_) { /* The app remains usable for the current session if storage is unavailable. */ }
  }

  function updateSettings(patch) {
    state = Object.assign({}, state, patch || {});
    persist();
    return getState();
  }

  function submitCommand(kind, customText) {
    const command = kind === 'custom'
      ? global.Top4ikAI.createCustomPlan(customText, state)
      : global.Top4ikAI.createPlan(kind, state);
    if (!command) return null;

    const entry = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      title: command.title,
      plan: command.plan,
      createdAt: new Date().toISOString(),
      delivery: 'local'
    };
    state.logs.unshift(entry);
    state.logs = state.logs.slice(0, 30);
    state.lastCommand = entry.title;
    persist();
    return entry;
  }

  function clearLogs() {
    state.logs = [];
    state.lastCommand = '';
    persist();
  }

  function reset() {
    state = Object.assign({}, DEFAULTS, {
      logs: state.logs.slice(0, 30),
      lastCommand: state.lastCommand || ''
    });
    persist();
    return getState();
  }

  function getState() {
    return JSON.parse(JSON.stringify(state));
  }

  global.Top4ikBot = { getState, updateSettings, submitCommand, clearLogs, reset };
})(window);
