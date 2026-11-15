# 🛑 NotNow — Bloqueador de Sites por Horário e Dia da Semana

**NotNow** é uma extensão web moderna para **Google Chrome** e **Microsoft Edge** (construída com **Manifest V3**) que bloqueia e fecha automaticamente abas de sites específicos em horários e dias da semana pré-configurados.

Ideal para manter o foco durante o expediente, estudos ou para gerenciar seu tempo de navegação sem distrações.

---

## ✨ Funcionalidades Principais

- ⏰ **Bloqueio por Horário e Dias da Semana**: Escolha exatamente o intervalo de horário (ex: `08:00` às `18:00`) e os dias da semana (ex: Seg-Sex) para cada site.
- ⚡ **Fechamento Automático Instantâneo**: Fecha a aba do site imediatamente assim que você tenta acessá-lo durante o período bloqueado.
- 🌙 **Suporte a Horários Noturnos**: Bloqueios que cruzam a meia-noite (ex: das `22:00` às `06:00`) são calculados e executados perfeitamente.
- 🔴 **Status em Tempo Real**: Veja quais regras estão ativas neste exato momento através das tags **`● Bloqueado Agora`** ou **`Inativo`**.
- ✏️ **Edição e Exclusão Fácil**: Altere horários, dias ou domínios de qualquer regra existente com um único clique no botão de edição (✏️).
- 🎛️ **Master Switch (Ligar/Pausar)**: Alterne rapidamente entre *Ativado* e *Pausado* para desligar temporariamente todas as regras sem precisar apagá-las.
- ⚡ **Presets Rápidos de Dias**: Botões de 1-clique para selecionar rapidamente "Dias úteis", "Fim de semana" ou "Todos os dias".
- 🎨 **Interface Dark Mode Premium**: Design elegante com cores harmoniosas, micro-animações e tipografia clara.

---

## 🚀 Como Instalar e Rodar no Navegador

### 🟢 No Google Chrome

1. Baixe ou clone este repositório para o seu computador.
2. Abra o Chrome e navegue até `chrome://extensions/`.
3. No canto superior direito, ative a chave **"Modo do desenvolvedor"**.
4. Clique no botão **"Carregar sem compactação"** *(Load unpacked)* no canto superior esquerdo.
5. Selecione a pasta do projeto `NotNow-app`.
6. Prontinho! Fixe o ícone do **NotNow** (🧩) na barra de ferramentas do seu navegador.

### 🔵 No Microsoft Edge

1. Baixe ou clone este repositório para o seu computador.
2. Abra o Edge e navegue até `edge://extensions/`.
3. No menu lateral esquerdo, ative a chave **"Modo do desenvolvedor"**.
4. Clique em **"Carregar estendida"** *(Load unpacked)*.
5. Selecione a pasta do projeto `NotNow-app`.

---

## 💡 Como Usar

1. Clique no ícone do **NotNow** na barra de extensoes.
2. Digite o domínio que deseja bloquear (ex: `youtube.com`, `instagram.com` ou `reddit.com`).
3. Ajuste o **Horário de Início** e **Horário de Fim**.
4. Selecione os **Dias Ativos** (ou use os botões rápidos: *Úteis*, *Fim de sem.*, *Todos*).
5. Clique em **+ Adicionar Regra de Bloqueio**.
6. Pronto! Se você tentar acessar o site dentro do horário e dias definidos, a aba será encerrada automaticamente.

---

## 📁 Estrutura dos Arquivos

```text
NotNow-app/
├── icons/            # Ícones oficiais da extensão (16x16, 32x32, 48x48 e 128x128)
├── manifest.json     # Configurações do Manifest V3 (Chrome/Edge) e permissões
├── background.js     # Service Worker para escuta de abas, alarms e fechamento automático
├── popup.html        # Interface gráfica do formulário e lista de regras
├── popup.js          # Lógica do popup, edição de regras e sincronização no chrome.storage
├── styles.css        # Estilos CSS com tema Dark Mode glassmorphic
├── build.ps1         # Script gerador de ícones e do pacote .zip para as lojas
├── PRIVACY_POLICY.md # Política de privacidade e justificativa de permissões
└── README.md         # Documentação do projeto
```

---

## 🔒 Privacidade & Permissões

- **`tabs`**: Necessária para identificar a URL da aba atual e fechá-la caso esteja bloqueada.
- **`storage`**: Necessária para salvar suas regras e configurações de forma síncrona no navegador.
- **`alarms`**: Necessária para realizar checagens em segundo plano a cada minuto de abas mantidas abertas.

> 🛡️ **Nota de Privacidade**: O NotNow roda 100% localmente no seu navegador. Nenhum dado de navegação ou regra configurada é enviado para servidores externos.

---

## 📄 Licença

Este projeto é de código aberto e está disponível sob a licença [MIT](LICENSE).
