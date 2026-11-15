// Background Service Worker para a extensão NotNow

// Inicialização de alarmes e estado na instalação/atualização
chrome.runtime.onInstalled.addListener(() => {
  ensureAlarm();
  checkAllTabs();
});

// Garante que o alarme e a verificação rodem ao iniciar o navegador
chrome.runtime.onStartup.addListener(() => {
  ensureAlarm();
  checkAllTabs();
});

function ensureAlarm() {
  chrome.alarms.get('checkActiveTabs', (alarm) => {
    if (!alarm) {
      chrome.alarms.create('checkActiveTabs', { periodInMinutes: 1 });
    }
  });
}

// Listener de alarme para verificação periódica (a cada 1 minuto)
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'checkActiveTabs') {
    checkAllTabs();
  }
});

// Listener de alteração na navegação (quando a URL é atualizada)
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.url || changeInfo.status === 'loading') {
    if (tab.url) {
      evaluateTab(tabId, tab.url);
    }
  }
});

// Listener de abas criadas
chrome.tabs.onCreated.addListener((tab) => {
  if (tab.url) {
    evaluateTab(tab.id, tab.url);
  }
});

// Reavalia abas quando as regras ou o status master mudarem no storage
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'sync' || namespace === 'local') {
    if (changes.rules || changes.masterEnabled) {
      checkAllTabs();
    }
  }
});

// Função principal para checar todas as abas abertas no navegador
function checkAllTabs() {
  chrome.storage.sync.get(['rules', 'masterEnabled'], (result) => {
    const masterEnabled = result.masterEnabled !== false; // Padrão: ativado
    const rules = result.rules || [];

    if (!masterEnabled || rules.length === 0) return;

    chrome.tabs.query({}, (tabs) => {
      tabs.forEach((tab) => {
        if (tab.id && tab.url) {
          if (shouldBlockUrl(tab.url, rules)) {
            chrome.tabs.remove(tab.id, () => {
              // Ignorar erros se a aba já foi fechada
              if (chrome.runtime.lastError) {}
            });
          }
        }
      });
    });
  });
}

// Avalia uma aba específica individualmente
function evaluateTab(tabId, url) {
  chrome.storage.sync.get(['rules', 'masterEnabled'], (result) => {
    const masterEnabled = result.masterEnabled !== false;
    const rules = result.rules || [];

    if (!masterEnabled || rules.length === 0) return;

    if (shouldBlockUrl(url, rules)) {
      chrome.tabs.remove(tabId, () => {
        if (chrome.runtime.lastError) {}
      });
    }
  });
}

// Verifica se a URL atual deve ser bloqueada de acordo com as regras ativas
function shouldBlockUrl(url, rules) {
  if (!url) return false;

  // Ignorar páginas internas do sistema e extensões
  if (
    url.startsWith('chrome://') ||
    url.startsWith('edge://') ||
    url.startsWith('about:') ||
    url.startsWith('chrome-extension://') ||
    url.startsWith('extension://')
  ) {
    return false;
  }

  let hostname = '';
  try {
    hostname = new URL(url).hostname.toLowerCase();
  } catch (e) {
    return false;
  }

  const now = new Date();
  const currentDay = now.getDay(); // 0 = Dom, 1 = Seg, ..., 6 = Sáb
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  return rules.some((rule) => isRuleMatching(rule, hostname, currentDay, currentMinutes));
}

// Avalia se uma regra individual coincide com o domínio, dia e horário
function isRuleMatching(rule, hostname, currentDay, currentMinutes) {
  if (!rule || !rule.domain) return false;

  // Limpeza do domínio da regra
  let targetDomain = rule.domain.toLowerCase().trim();
  targetDomain = targetDomain.replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/^www\./, '');

  if (!targetDomain) return false;

  // 1. Verificação de Domínio
  const domainMatches = hostname === targetDomain || hostname.endsWith('.' + targetDomain);
  if (!domainMatches) return false;

  // 2. Verificação de Dia da Semana (se especificado)
  if (Array.isArray(rule.days) && rule.days.length > 0) {
    const daysAsInts = rule.days.map(d => parseInt(d, 10));
    if (!daysAsInts.includes(currentDay)) {
      return false;
    }
  }

  // 3. Verificação de Horário (Início e Fim)
  if (!rule.start || !rule.end) {
    return true; // Se não tem horário definido, bloqueia o dia todo
  }

  const [startH, startM] = rule.start.split(':').map(Number);
  const [endH, endM] = rule.end.split(':').map(Number);

  const startMinutes = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;

  if (startMinutes <= endMinutes) {
    // Exemplo: 08:00 às 18:00
    return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
  } else {
    // Exemplo: Bloqueio Noturno cruzando a meia-noite (ex: 22:00 às 06:00)
    return currentMinutes >= startMinutes || currentMinutes <= endMinutes;
  }
}