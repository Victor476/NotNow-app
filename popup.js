document.addEventListener('DOMContentLoaded', () => {
  initApp();
});

const DAY_NAMES = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
let editingIndex = null;

function initApp() {
  loadMasterState();
  loadRules();
  setupEventListeners();
}

function setupEventListeners() {
  document.getElementById('addRule').addEventListener('click', saveRule);
  document.getElementById('cancelEdit').addEventListener('click', cancelEditing);

  // Switch Master Ligar/Desligar
  document.getElementById('masterToggle').addEventListener('change', (e) => {
    const isEnabled = e.target.checked;
    chrome.storage.sync.set({ masterEnabled: isEnabled }, () => {
      updateMasterStatusLabel(isEnabled);
      loadRules();
    });
  });

  // Presets de Dias
  document.getElementById('presetWeekdays').addEventListener('click', () => setDaysPreset([1, 2, 3, 4, 5]));
  document.getElementById('presetWeekend').addEventListener('click', () => setDaysPreset([0, 6]));
  document.getElementById('presetAll').addEventListener('click', () => setDaysPreset([0, 1, 2, 3, 4, 5, 6]));
}

function loadMasterState() {
  chrome.storage.sync.get(['masterEnabled'], (result) => {
    const isEnabled = result.masterEnabled !== false;
    document.getElementById('masterToggle').checked = isEnabled;
    updateMasterStatusLabel(isEnabled);
  });
}

function updateMasterStatusLabel(isEnabled) {
  const label = document.getElementById('masterStatusLabel');
  if (label) {
    label.textContent = isEnabled ? 'Ativado' : 'Pausado';
    label.style.color = isEnabled ? 'var(--success-green)' : 'var(--text-muted)';
  }
}

function setDaysPreset(dayValues) {
  for (let i = 0; i <= 6; i++) {
    const checkbox = document.getElementById(`day-${i}`);
    if (checkbox) {
      checkbox.checked = dayValues.includes(i);
    }
  }
}

function loadRules() {
  chrome.storage.sync.get(['rules', 'masterEnabled'], (result) => {
    const rules = result.rules || [];
    const masterEnabled = result.masterEnabled !== false;
    const list = document.getElementById('ruleList');
    const emptyState = document.getElementById('emptyState');
    const rulesCount = document.getElementById('rulesCount');

    list.innerHTML = '';
    rulesCount.textContent = rules.length;

    if (rules.length === 0) {
      emptyState.style.display = 'block';
      return;
    } else {
      emptyState.style.display = 'none';
    }

    const now = new Date();
    const currentDay = now.getDay();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    rules.forEach((rule, index) => {
      const isActiveNow = masterEnabled && checkIfRuleIsActiveNow(rule, currentDay, currentMinutes);
      const li = createRuleElement(rule, index, isActiveNow);
      list.appendChild(li);
    });
  });
}

function checkIfRuleIsActiveNow(rule, currentDay, currentMinutes) {
  if (!rule || !rule.domain) return false;

  // Checa dia
  if (Array.isArray(rule.days) && rule.days.length > 0) {
    const daysAsInts = rule.days.map(d => parseInt(d, 10));
    if (!daysAsInts.includes(currentDay)) return false;
  }

  // Checa horário
  if (!rule.start || !rule.end) return true;

  const [startH, startM] = rule.start.split(':').map(Number);
  const [endH, endM] = rule.end.split(':').map(Number);

  const startMinutes = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;

  if (startMinutes <= endMinutes) {
    return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
  } else {
    return currentMinutes >= startMinutes || currentMinutes <= endMinutes;
  }
}

function createRuleElement(rule, index, isActiveNow) {
  const li = document.createElement('li');
  li.className = `rule-item ${isActiveNow ? 'is-active' : ''} ${editingIndex === index ? 'is-editing' : ''}`;

  // Formata os dias ativos em string simples
  let daysText = 'Todos os dias';
  if (Array.isArray(rule.days) && rule.days.length > 0 && rule.days.length < 7) {
    daysText = rule.days.sort((a, b) => a - b).map(d => DAY_NAMES[d]).join(', ');
  }

  const badgeHtml = isActiveNow
    ? `<span class="status-badge active">● Bloqueado Agora</span>`
    : `<span class="status-badge inactive">Inativo</span>`;

  li.innerHTML = `
    <div class="rule-info">
      <div class="rule-domain-row">
        <span class="rule-domain" title="${escapeHtml(rule.domain)}">${escapeHtml(rule.domain)}</span>
        ${badgeHtml}
      </div>
      <div class="rule-meta">
        <span>⏰ ${rule.start || '00:00'} - ${rule.end || '23:59'}</span>
        <span>•</span>
        <span>${daysText}</span>
      </div>
    </div>
    <div class="rule-actions">
      <button class="btn-edit" title="Editar regra" data-index="${index}">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
        </svg>
      </button>
      <button class="btn-delete" title="Excluir regra" data-index="${index}">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="3 6 5 6 21 6"></polyline>
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
        </svg>
      </button>
    </div>
  `;

  li.querySelector('.btn-edit').addEventListener('click', () => {
    startEditingRule(index, rule);
  });

  li.querySelector('.btn-delete').addEventListener('click', () => {
    if (editingIndex === index) {
      cancelEditing();
    }
    removeRule(index);
  });

  return li;
}

function startEditingRule(index, rule) {
  editingIndex = index;

  document.getElementById('domain').value = rule.domain || '';
  document.getElementById('start').value = rule.start || '08:00';
  document.getElementById('end').value = rule.end || '18:00';

  const days = rule.days || [1, 2, 3, 4, 5];
  setDaysPreset(days);

  document.getElementById('btnRuleText').textContent = '✓ Salvar Alterações';
  document.getElementById('cancelEdit').style.display = 'block';

  document.getElementById('domain').focus();
  loadRules();
}

function cancelEditing() {
  editingIndex = null;

  document.getElementById('domain').value = '';
  document.getElementById('start').value = '08:00';
  document.getElementById('end').value = '18:00';
  setDaysPreset([1, 2, 3, 4, 5]);

  document.getElementById('btnRuleText').textContent = '+ Adicionar Regra de Bloqueio';
  document.getElementById('cancelEdit').style.display = 'none';

  loadRules();
}

function saveRule() {
  const domainInput = document.getElementById('domain');
  let domain = domainInput.value.trim().toLowerCase();
  
  // Limpa protocolos e caminhos se o usuário colou a URL inteira
  domain = domain.replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/^www\./, '');

  const start = document.getElementById('start').value;
  const end = document.getElementById('end').value;

  const selectedDays = Array.from(document.querySelectorAll('.days-grid input:checked'))
    .map(cb => parseInt(cb.value, 10));

  if (!domain) {
    domainInput.focus();
    domainInput.style.borderColor = '#ef4444';
    setTimeout(() => { domainInput.style.borderColor = ''; }, 1500);
    return;
  }

  chrome.storage.sync.get(['rules'], (result) => {
    const rules = result.rules || [];

    if (editingIndex !== null && editingIndex >= 0 && editingIndex < rules.length) {
      // Atualiza a regra existente
      rules[editingIndex] = { domain, start, end, days: selectedDays };
    } else {
      // Adiciona uma nova regra
      rules.push({ domain, start, end, days: selectedDays });
    }

    chrome.storage.sync.set({ rules }, () => {
      cancelEditing();
    });
  });
}

function removeRule(index) {
  chrome.storage.sync.get(['rules'], (result) => {
    const rules = result.rules || [];
    rules.splice(index, 1);
    chrome.storage.sync.set({ rules }, () => {
      loadRules();
    });
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}