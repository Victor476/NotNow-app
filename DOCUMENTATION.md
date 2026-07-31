# 📚 Documentação Técnica — NotNow Extension

Esta documentação fornece uma visão aprofundada sobre a arquitetura, estrutura de dados, eventos em segundo plano e funcionamento do **NotNow**.

---

## 1. Arquitetura Geral

O **NotNow** foi construído seguindo a especificação **Manifest V3** da Chrome Extension API. Ele é dividido em três camadas principais:

```mermaid
graph TD
  UI[Popup UI - popup.html / popup.js / styles.css] <-->|chrome.storage.sync| Storage[(Chrome Storage)]
  Storage <-->|chrome.storage.onChanged| Background[Background Service Worker - background.js]
  Background -->|chrome.tabs.onUpdated / onCreated / alarms| Tabs[Abas do Navegador]
  Tabs -->|Fechamento automático| CloseTab[chrome.tabs.remove]
```

1. **Popup UI (`popup.html` / `popup.js` / `styles.css`)**: Interface responsiva para o usuário configurar regras, editar, alternar a chave master e visualizar o status em tempo real.
2. **Armazenamento (`chrome.storage.sync`)**: Banco de dados chave-valor síncrono que persiste as regras entre sessões e dispositivos vinculados à conta do usuário no navegador.
3. **Background Service Worker (`background.js`)**: Processo leve em segundo plano que monitora abas ativas/novas e fecha automaticamente qualquer aba que violar as regras configuradas.

---

## 2. Estrutura de Dados (Data Schemas)

### Objeto de Regra (`Rule`)
Cada regra salva na chave `rules` do `chrome.storage.sync` possui o seguinte formato:

```typescript
interface Rule {
  domain: string;      // Domínio limpo (ex: "reddit.com" ou "youtube.com")
  start: string;       // Horário de início em formato 24h "HH:MM" (ex: "08:00")
  end: string;         // Horário de término em formato 24h "HH:MM" (ex: "18:00")
  days: number[];      // Array com os dias da semana ativos (0 = Dom, 1 = Seg, ..., 6 = Sáb)
}
```

### Configuração Master (`masterEnabled`)
Chave booleana que controla o status global do bloqueador:
- `true` *(Padrão)*: Todas as regras ativas serão aplicadas normalmente.
- `false`: Bloqueador em pausa (nenhuma aba é fechada).

---

## 3. Algoritmo de Avaliação de Regras

A função `isRuleMatching` em `background.js` e a função `checkIfRuleIsActiveNow` em `popup.js` utilizam uma lógica rigorosa em três etapas para determinar se um site deve ser bloqueado:

### Etapa 1: Correspondência de Domínio
A URL acessada é limpa e comparada:
```javascript
const domainMatches = hostname === targetDomain || hostname.endsWith('.' + targetDomain);
```
Isso garante que ao adicionar `youtube.com`, subdomínios como `www.youtube.com` ou `m.youtube.com` também sejam cobertos automaticamente.

### Etapa 2: Dia da Semana
O dia da semana atual (`new Date().getDay()`) é verificado contra o array `rule.days`. Se o dia atual não estiver incluído, a regra é ignorada.

### Etapa 3: Intervalo de Horário (com Suporte Noturno)
Os horários em formato `"HH:MM"` são convertidos para minutos a partir da meia-noite (`Horas * 60 + Minutos`):

- **Intervalo Regular (ex: 08:00 às 18:00)**:
  `startMinutes <= endMinutes`
  `Ativo se: atual >= startMinutes E atual <= endMinutes`

- **Intervalo Noturno / Madrugada (ex: 22:00 às 06:00)**:
  `startMinutes > endMinutes`
  `Ativo se: atual >= startMinutes OU atual <= endMinutes`

---

## 4. Listeners e Ciclo de Vida do Service Worker

O `background.js` utiliza múltiplos manipuladores de eventos para garantir que os bloqueios aconteçam sem falhas:

1. **`chrome.tabs.onUpdated`**: Disparado assim que a URL de uma aba muda ou inicia o carregamento.
2. **`chrome.tabs.onCreated`**: Disparado no momento em que uma nova aba é aberta.
3. **`chrome.alarms` (a cada 1 minuto)**: Dispara uma varredura geral (`checkAllTabs`) em todas as abas abertas. Isso garante que, se uma aba já estiver aberta antes do horário de bloqueio iniciar, ela será encerrada assim que a hora marcada chegar.
4. **`chrome.storage.onChanged`**: Reavalia todas as abas abertas imediatamente sempre que o usuário adiciona, edita, exclui uma regra ou altera a chave Master no popup.

---

## 5. Extensibilidade e Modificações Futuras

- **Adicionar Página Customizada de Redirecionamento**: Em vez de `chrome.tabs.remove(tabId)`, é possível alterar o `background.js` para redirecionar o usuário a uma página local de foco (`chrome.tabs.update(tabId, { url: 'blocked.html' })`).
- **Lista Branca (Whitelist)**: É possível estender a lógica para permitir exceções por subpáginas específicas.
