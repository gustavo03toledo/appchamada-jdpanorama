# PROMPTS.md — Roteiro de Criação em 3 Etapas (Antigravity)

> **Instrução de uso:** Antes de rodar o Prompt 1, certifique-se de preencher os links iniciais no arquivo de variáveis dentro da pasta `doc/`. Execute um prompt por vez e valide o resultado antes de avançar para o próximo.

---

## PROMPT 1 — Backend (Google Apps Script + Clasp + Integração Drive/Sheets)

```text
Leia atentamente o arquivo `doc/CONTEXT.md` e o arquivo de variáveis/links na pasta `doc/`.

Sua missão nesta Etapa 1 é construir TODO o backend do sistema dentro da pasta `back/`, estruturado para funcionar com `clasp` (Google Apps Script).

### O que você deve criar em `back/`:
1. **Estrutura modular e configuração do Clasp:**
   - `appsscript.json` com os escopos necessários (Drive, Spreadsheets, ScriptApp) e configuração de Web App (`ANYONE_ANONYMOUS` ou configurável conforme documentação).
   - `.clasp.json` (usando o Script ID definido em `doc/` se houver, ou template pronto para preencher).
   - Código organizado em módulos limpos (ex: `Code.gs`, `ConfigService.gs`, `DriveService.gs`, `AttendanceService.gs`, `CertificateService.gs`, `Utils.gs`).

2. **Leitura da Lista Piloto (Google Drive):**
   - Função que recebe o link ou ID da pasta da Lista Piloto, extrai o ID automaticamente e lista todos os arquivos Google Sheets dentro dela.
   - O nome de cada arquivo é o nome da turma.
   - **Ignorar obrigatoriamente** qualquer turma cujo nome contenha `(AEE)` (independente de maiúsculas/minúsculas).
   - Ler os nomes dos alunos a partir da célula `C6` até a última linha preenchida de cada planilha.

3. **Gerenciamento das Planilhas Mensais:**
   - Função para gerar um novo mês (`YYYY-MM`) criando uma **nova planilha Google Sheets individual** dentro da pasta de destino configurada.
   - Criar **uma aba por turma** ativa.
   - Gerar automaticamente as colunas apenas para os **dias úteis** do mês (excluindo sábados e domingos), formatadas de forma clara (`DD/MM` + dia da semana abreviado), com colunas de Nº, Nome do Aluno e totalizadores (`ATESTADO`, `PRESENÇA`, `FALTA`) com fórmulas `CONT.SE`/`COUNTIF`, seguindo uma formatação limpa e legível no próprio Google Sheets.

4. **Regras de Chamada, Dias Sem Aula e Atestados:**
   - Registrar/atualizar frequência (`C`, `F`, `A`) em lote (uma turma/dia inteiro de uma vez para máxima performance no Apps Script).
   - Registrar e consultar **Dias Sem Aula** com motivo e escopo (`GERAL` ou `TURMA`).
   - Registrar **Atestado por período** (aluno, data inicial, quantidade de dias corridos): o backend deve calcular as datas, **ignorar sábados, domingos e dias marcados como "Sem Aula"**, gravar `A` apenas nos dias letivos válidos da planilha correspondente e salvar o registro na base de observações do mês.
   - Retornar os dados completos de um mês/turma (incluindo a lista de observações de atestados e dias sem aula) para alimentar a visão Desktop e a Impressão.

5. **API HTTP (`doGet` e `doPost`):**
   - Implementar roteamento limpo por `action` (ex: `syncPilot`, `getConfig`, `saveConfig`, `listMonths`, `createMonth`, `getAttendance`, `saveAttendance`, `addCertificate`, `setNoClassDay`).
   - Garantir compatibilidade total com `fetch` no React (aceitar JSON via `text/plain` no `doPost` para evitar bloqueios de CORS preflight do Apps Script).
   - Incluir um pequeno guia em `back/README.md` com os comandos do `clasp` (`login`, `push`, `deploy`) para publicar a API.

Tenha autonomia para otimizar leituras/escritas em lote (`getValues`/`setValues`), usar cache (`CacheService` ou `PropertiesService`) quando fizer sentido e garantir tratamento de erros claros em português.


Leia o arquivo `doc/CONTEXT.md`, o arquivo de variáveis na pasta `doc/` e revise as rotas/contratos da API que você criou na pasta `back/`.

Sua missão nesta Etapa 2 é criar o projeto frontend completo dentro da pasta `front/` (React + Vite + Tailwind CSS), pronto para deploy na Vercel, com foco total na **experiência Mobile-First** e na arquitetura de integração com a API.

### O que você deve criar em `front/`:
1. **Setup e Arquitetura:**
   - Projeto React + Vite + Tailwind CSS configurado e pronto para Vercel (incluindo `vercel.json` se usar rotas SPA e `.env.example` para a URL da API Apps Script).
   - Camada de serviço (`src/services/api.js`) comunicando-se com todos os endpoints do Apps Script, com tratamento amigável de erros e feedback visual de carregamento.
   - **Sincronização automática ao abrir o sistema:** assim que o app inicia, busca as configurações, meses disponíveis e atualiza a listagem de turmas e alunos da Lista Piloto (com indicador discreto de atualização para não travar o usuário).

2. **Design System Limpo e Acessível:**
   - Visual moderno, minimalista, alto contraste e extremamente fácil para usuários sem prática com sistemas.
   - Textos curtos e objetivos; ícones claros (use `lucide-react`).
   - Navegação responsiva: barra inferior ou cabeçalho limpo no Mobile, e menu lateral/superior organizado no Desktop (já deixando os espaços/rotas prontos para os módulos Desktop da Etapa 3).

3. **Fluxo Completo Mobile-First:**
   - **Tela de Turmas:** Cards grandes e bem espaçados exibindo as turmas (sem turmas AEE), quantidade de alunos e busca rápida se houver muitas turmas.
   - **Seleção de Data:** Ao tocar na turma, abre a seleção do dia já pré-selecionada na **data atual** (se for dia útil) ou no dia útil mais próximo, permitindo trocar facilmente de data e mostrando alertas caso o dia escolhido seja fim de semana ou "Dia Sem Aula" (exibindo o motivo).
   - **Tela de Chamada (Lista de Alunos):**
     - Botão de produtividade: **"Marcar todos como Presentes (C)"** para agilizar a rotina do professor.
     - Lista limpa de alunos com 3 botões grandes e de fácil toque para cada aluno: **`C`** (Presente), **`F`** (Falta - vermelho), **`A`** (Atestado - azul).
     - Barra fixa inferior com resumo em tempo real (quantos `C`, `F`, `A`) e botão destacado de **Salvar Chamada**.
   - **Modal de Atestado Rápido:** Permite selecionar o aluno, a data de início e a quantidade de dias corridos, exibindo uma prévia amigável de quais dias serão marcados (já avisando quais fins de semana/dias sem aula serão ignorados) antes de confirmar.
   - **Modal de Dia Sem Aula:** Permite marcar a data selecionada como "Sem Aula" informando o motivo e escolhendo se vale apenas para aquela turma ou para a escola toda (Geral).

Use sua autonomia para incluir micro-interações agradáveis (toasts de confirmação, skeletons de loading, aviso se tentar sair sem salvar) mantendo a tela sempre leve e descomplicada.


Leia o arquivo `doc/CONTEXT.md` e revise tudo que foi construído em `back/` e `front/`.

Sua missão nesta Etapa 3 é finalizar o sistema construindo a **experiência Desktop completa**, o **painel de gestão/configurações** e o **módulo de impressão estilizada**.

### O que você deve implementar em `front/` (e ajustar em `back/` se necessário):
1. **Visualização Mensal Completa (Desktop):**
   - Tela dedicada onde o usuário seleciona o **Mês** e a **Turma** e visualiza a grade completa de chamadas do mês (alunos nas linhas, dias úteis nas colunas, totalizadores de Presenças, Faltas e Atestados à direita).
   - Estilização clara:
     - **Faltas (`F`) em vermelho** com destaque legível.
     - **Atestados (`A`) em azul** com destaque legível.
     - **Presenças (`C`)** limpas e discretas.
     - Colunas de **Dias Sem Aula** identificadas visualmente com tooltip/legenda do motivo.
   - **Edição Direta no Desktop:** Permitir registrar ou corrigir presenças diretamente pela grade mensal (ex: clicando na célula para alternar ou abrir um seletor rápido) e salvar alterações, além de atalhos para lançar atestado ou marcar dia sem aula.
   - **Bloco de Observações de Atestados:** Exibido logo abaixo da grade mensal, listando de forma organizada todos os atestados lançados naquele mês para a turma (Nome do aluno, período/datas e quantidade de dias).

2. **Módulo de Impressão Estilizada (`@media print`):**
   - Botão **"Imprimir Lista de Chamada"** na visão mensal.
   - Layout exclusivo para impressão em **A4 Paisagem**, removendo menus, botões e barras de navegação.
   - Cabeçalho limpo com Nome da Turma, Mês/Ano e legenda (`C` = Presença, `F` = Falta, `A` = Atestado).
   - Tabela compacta e de fácil leitura com bordas finas, preservando cores na impressão (`print-color-adjust: exact`): **Faltas em vermelho** e **Atestados em azul**.
   - **Rodapé de Observações:** Imprimir abaixo da tabela todos os atestados lançados naquele mês e eventuais dias sem aula com seus motivos.

3. **Gestão de Meses e Calendário:**
   - Tela separada e intuitiva para **Gerar Novo Mês** (escolher Mês/Ano → cria a planilha no Drive com todas as abas das turmas e dias úteis já configurados, com feedback de progresso).
   - Visualização e gerenciamento dos **Dias Sem Aula** do mês (listar, adicionar e remover, filtrando por Geral ou Turma).

4. **Tela de Configurações (Links do Drive):**
   - Formulário simples para visualizar e alterar:
     - **Link da Pasta da Lista Piloto (Google Drive)** — com botão para testar/forçar atualização imediata das turmas e alunos.
     - **Link da Pasta de Destino das Planilhas de Chamada (Google Drive)** — onde os novos meses serão salvos.
   - Validação amigável do link colado pelo usuário, sem jargões técnicos.

5. **Polimento Final e Filtros Inteligentes:**
   - Adicione filtros úteis e discretos na visão Desktop (ex: buscar aluno pelo nome, filtrar alunos com muitas faltas ou com atestados no mês, cards resumidos de frequência da turma).
   - Revise toda a responsividade (Mobile e Desktop), garanta que não há textos longos ou telas poluídas e verifique se o build de produção (`npm run build`) compila sem erros para deploy na Vercel.