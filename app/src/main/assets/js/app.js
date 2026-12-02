(function () {
  'use strict';

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));
  const bot = window.Top4ikBot;
  let toastTimer = null;
  let selectedCommand = 'follow';

  const difficultyLabels = { easy: 'Easy', normal: 'Normal', hard: 'Hard' };
  const commandButtons = $$('.command-card');

  function showToast(message) {
    const toast = $('#toast');
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 2400);
  }

  function formatTime(iso) {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[char]));
  }

  function renderLogs(state) {
    const host = $('#commandLog');
    if (!state.logs.length) {
      host.innerHTML = '<div class="empty-state">Пока команд нет. Выбери действие выше.</div>';
      return;
    }
    host.innerHTML = state.logs.slice(0, 6).map((entry) => `
      <div class="log-entry">
        <i class="log-dot"></i>
        <div class="log-body">
          <div class="log-title">${escapeHtml(entry.title)}</div>
          <div class="log-plan">${escapeHtml(entry.plan)}</div>
        </div>
        <time class="log-time">${escapeHtml(formatTime(entry.createdAt))}</time>
      </div>`).join('');
  }

  function render() {
    const state = bot.getState();
    $('#homeDifficulty').textContent = difficultyLabels[state.difficulty] || 'Normal';
    $('#lastCommand').textContent = state.lastCommand || 'Нет команд';
    $('#botName').value = state.name;
    $('#difficulty').value = state.difficulty;
    $('#reaction').value = state.reaction;
    $('#autonomy').value = state.autonomy;
    $('#reactionValue').textContent = state.reaction + '%';
    $('#autonomyValue').textContent = state.autonomy + '%';
    $('#stayClose').checked = Boolean(state.stayClose);
    $('#autoAccept').checked = Boolean(state.autoAccept);
    renderLogs(state);
  }

  function showPage(pageName) {
    const home = pageName !== 'settings';
    $('#homePage').classList.toggle('active', home);
    $('#settingsPage').classList.toggle('active', !home);
    $('#homePage').hidden = !home;
    $('#settingsPage').hidden = home;
    $$('.nav-button').forEach((button) => {
      button.classList.toggle('active', button.dataset.page === (home ? 'home' : 'settings'));
    });
    window.scrollTo(0, 0);
  }

  function saveSettings() {
    const patch = {
      name: ($('#botName').value.trim() || 'Top4ik').slice(0, 20),
      difficulty: $('#difficulty').value,
      reaction: Number($('#reaction').value),
      autonomy: Number($('#autonomy').value),
      stayClose: $('#stayClose').checked,
      autoAccept: $('#autoAccept').checked
    };
    bot.updateSettings(patch);
    $('#saveStatus').textContent = 'Сохранено на устройстве';
    render();
  }

  function issueCommand(kind, customText) {
    const entry = bot.submitCommand(kind, customText);
    if (!entry) return;
    render();
    showToast('Команда сохранена. Игровое подключение пока не активно.');
  }

  commandButtons.forEach((button) => {
    button.addEventListener('click', () => {
      selectedCommand = button.dataset.command;
      commandButtons.forEach((item) => item.classList.toggle('selected', item === button));
      issueCommand(selectedCommand);
    });
  });

  $('#sendCustom').addEventListener('click', () => {
    const input = $('#customCommand');
    if (!input.value.trim()) {
      showToast('Сначала напиши команду.');
      input.focus();
      return;
    }
    issueCommand('custom', input.value);
    input.value = '';
  });

  $('#customCommand').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') $('#sendCustom').click();
  });

  $$('.nav-button').forEach((button) => button.addEventListener('click', () => showPage(button.dataset.page)));
  $('#clearLog').addEventListener('click', () => {
    bot.clearLogs();
    render();
    showToast('История команд очищена.');
  });

  ['botName', 'difficulty', 'reaction', 'autonomy', 'stayClose', 'autoAccept'].forEach((id) => {
    const element = $('#' + id);
    element.addEventListener('input', saveSettings);
    element.addEventListener('change', saveSettings);
  });

  $('#resetSettings').addEventListener('click', () => {
    bot.reset();
    render();
    showToast('Настройки сброшены.');
  });

  window.Top4ikApp = { goHome: () => showPage('home') };
  render();
})();
