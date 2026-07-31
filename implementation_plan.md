# Plano de Implementação - Extensão de Bloqueio por Horário (Chrome / Edge)

Desenvolvimento de uma extensão Chrome/Edge (Manifest V3) para bloquear e fechar automaticamente abas de sites específicos de acordo com horários e dias da semana configurados pelo usuário.

## 1. Escolha do Nome da Extensão

Como o diretório do projeto se chama `NotNow-app`, selecionamos algumas opções destacadas para o nome público da extensão:

1. **NotNow** (Recomendado - Direto ao ponto, moderno e coincide com o repositório)
2. **FocusLock** (Sério e voltado à produtividade)
3. **TimeGate** (Enfatiza o controle por horários)
4. **OffLimits** (Passa a ideia de sites restritos)

> [!NOTE]
> Você pode escolher qualquer um desses nomes ou sugerir outro. Usaremos **NotNow** como nome padrão na configuração inicial.

---

## 2. Decisões de Design e Arquitetura

- **Compatibilidade**: Manifest V3 (suportado nativamente tanto no **Google Chrome** quanto no **Microsoft Edge**).
- **Fechamento de Abas**:
  - **Tempo Real (`chrome.tabs.onUpdated` / `chrome.tabs.onCreated`)**: Fecha a aba imediatamente no momento em que o usuário tenta navegar para o site bloqueado.
  - **Verificação Periódica (`chrome.alarms`)**: Checa de minuto em minuto todas as abas abertas. Se o horário de bloqueio de um site começar enquanto ele já estiver aberto em segundo plano, a aba é fechada automaticamente.
- **Suporte a Horários Noturnos**: Lógica tratada corretamente para intervalos que cruzam a meia-noite (ex: das 22:00 às 06:00).
- **Interface do Usuário (Popup)**:
  - Estética moderna, limpa e responsiva (Dark Mode com acentos coloridos, badges de status "Ativo agora" vs "Agendado").
  - Seleção fácil de dias da semana (botões rápidos: "Dias úteis", "Fim de semana", "Todos os dias").
  - Botão Master (Ligar/Desligar extensão globalmente).
  - Gerenciamento simples de regras (adicionar, remover, listar).

---

## Proposed Changes

### Estrutura do Projeto

#### [MODIFY] [manifest.json](file:///c:/Users/victo/OneDrive/Documentos/GitHub/NotNow-app/manifest.json)
- Atualizar manifesto para Manifest V3.
- Incluir permissões: `"tabs"`, `"storage"`, `"alarms"`.
- Definir nome, descrição e ícones.

#### [NEW] [background.js](file:///c:/Users/victo/OneDrive/Documentos/GitHub/NotNow-app/background.js)
- Implementar Service Worker de background.
- Funções para checar regras ativas (`isRuleActiveNow`).
- Normalização de domínio para corresponder a subdomínios (ex: `youtube.com` engloba `www.youtube.com`, `m.youtube.com`).
- Listener de navegação de abas e alarme recorrente para fechar abas ativas durante o horário bloqueado.

#### [NEW] [popup.html](file:///c:/Users/victo/OneDrive/Documentos/GitHub/NotNow-app/popup.html)
- Interface visual para o popup da extensão.
- Form de inclusão de regras (Domínio, Horário Início, Horário Fim, Seleção de Dias).
- Lista interativa de regras salvas com toggle e lixeira para remover.

#### [NEW] [popup.js](file:///c:/Users/victo/OneDrive/Documentos/GitHub/NotNow-app/popup.js)
- Lógica do formulário, validação de horários e dias.
- Sincronização com `chrome.storage.sync` (ou `chrome.storage.local`).
- Renderização dinâmica da lista de regras com indicador visual se a regra está ativa no momento.

#### [NEW] [styles.css](file:///c:/Users/victo/OneDrive/Documentos/GitHub/NotNow-app/styles.css)
- CSS estilizado com tema moderno, tipografia clara, botões com hover feedback e micro-animações.

---

## Verification Plan

### Automated Tests / Syntax Verification
- Validar a sintaxe JavaScript e JSON do `manifest.json`, `background.js` e `popup.js`.

### Manual Verification
1. Carregar a extensão em modo do desenvolvedor no Chrome (`chrome://extensions`) e no Edge (`edge://extensions`).
2. Adicionar regra para o site de teste (ex: `youtube.com`) definindo o horário atual e o dia atual.
3. Abrir o site no navegador e verificar se a aba é imediatamente fechada.
4. Testar horários fora do intervalo bloqueado para confirmar que o site funciona normalmente.
5. Testar o botão de exclusão de regra e o switch Master Ligar/Desligar.
