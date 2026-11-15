# Política de Privacidade — NotNow

**Última atualização:** Novembro de 2026

A extensão **NotNow - Bloqueador de Sites por Horário** respeita integralmente a sua privacidade.

## 1. Coleta e Uso de Dados
O **NotNow** **não coleta, não armazena em servidores externos, não compartilha e não vende** nenhum dado pessoal, histórico de navegação ou informação de uso.

- Todas as regras de bloqueio (domínios, horários e dias da semana) criadas pelo usuário são salvas exclusivamente no armazenamento local/sincronizado do próprio navegador (`chrome.storage.sync`).
- A verificação de URLs (`chrome.tabs`) ocorre **100% localmente** no dispositivo do usuário apenas para comparar o endereço da aba aberta com a lista de domínios configurados pelo próprio usuário.
- Nenhuma requisição de rede externa, telemetria ou rastreamento (analytics) é realizada pela extensão.

## 2. Justificativa de Permissões
- **`tabs`**: Utilizada exclusivamente localmente para verificar se o domínio da aba ativa/aberta coincide com algum site bloqueado pelo usuário no horário vigente e, em caso positivo, fechar a aba automaticamente.
- **`storage`**: Utilizada para salvar localmente no navegador as regras de domínios, horários, dias da semana e o estado do botão Ativado/Pausado.
- **`alarms`**: Utilizada para verificar periodicamente (a cada 1 minuto) se alguma aba já aberta entrou no horário de bloqueio configurado.

## 3. Contato
Em caso de dúvidas sobre esta Política de Privacidade, entre em contato através do repositório oficial do projeto no GitHub.

