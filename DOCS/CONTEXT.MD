# CONTEXT.md — Sistema de Chamada Escolar

## 1. Visão Geral do Projeto
Sistema web **Mobile-First e Desktop** para controle de frequência escolar, desenvolvido para usuários com pouca prática em sistemas digitais. O foco absoluto é **usabilidade, interface limpa, textos curtos e ações intuitivas**.

- **Frontend:** React (Vite) + Tailwind CSS — hospedado na **Vercel** via **GitHub**.
- **Backend / API:** Google Apps Script (Web App) — versionado e publicado via **clasp**.
- **Banco de Dados:** Google Sheets e Google Drive (sem banco relacional externo).

---

## 2. Estrutura de Pastas do Monorepo
```text
/
├── back/       # Código Google Apps Script (clasp, .clasp.json, appsscript.json, src/)
├── front/      # Aplicação React + Vite + TailwindCSS (raiz de deploy na Vercel)
└── doc/        # Documentação, variáveis de ambiente/links, CONTEXT.md e PROMPTS.md
3. Arquitetura de Dados (Google Drive & Google Sheets)
3.1. Pasta da Lista Piloto (Origem de Turmas e Alunos)
Configurável pelo usuário dentro do sistema através do link da pasta do Google Drive.

Cada arquivo dentro dessa pasta representa uma Turma (o nome do arquivo é o nome da turma, ex: 1º ANO A).

Regra de Exclusão: Ignorar automaticamente qualquer arquivo/turma que contenha (AEE) no nome (case-insensitive).

Leitura de Alunos e Movimentações (a partir da linha 6):

Coluna C (C6 em diante): Nome do aluno (até a última linha preenchida).

Coluna D (D6 em diante): Código de movimentação, quando houver (ex: TR, TRAN, BXTR, NCOM, etc.).

Coluna E (E6 em diante): Data da movimentação correspondente ao código da coluna D.

Sincronização Automática: Toda vez que o sistema é aberto, ele deve sincronizar e atualizar a listagem de turmas, alunos e seus respectivos status/datas de movimentação com base na pasta configurada.

3.2. Pasta de Destino (Planilhas Mensais de Chamada)
Configurável pelo usuário dentro do sistema através do link da pasta do Google Drive onde as planilhas geradas serão salvas.

Estrutura: 1 planilha individual por mês/ano (ex: Chamada - 2026-11 ou Chamada - Novembro 2026).

Abas: Dentro da planilha do mês, cada aba corresponde a uma turma (ex: 1º ANO A, 1º ANO B).

Planilha de Controle/Configuração (Metadados): O backend pode manter uma planilha interna (ou aba oculta/dedicada de metadados na pasta de destino) para armazenar:

Link/ID da Pasta da Lista Piloto;

Link/ID da Pasta de Destino das Chamadas;

Registro estruturado de Dias Sem Aula (data, escopo GERAL ou TURMA, motivo);

Registro estruturado de Atestados (mês, turma, aluno, data início, quantidade de dias, datas efetivamente marcadas, observação) para exibição rápida no rodapé de observações.

3.3. Layout da Planilha de Chamada (Referência Visual)
Cada aba de turma na planilha mensal deve seguir um padrão limpo e compatível com a rotina escolar:

Cabeçalho: Nome da turma em destaque + colunas contendo apenas os dias úteis do mês no formato DD/MM com o dia da semana abreviado abaixo (seg., ter., qua., qui., sex.).

Colunas fixas à esquerda: Número do aluno (Nº), Nome do aluno e coluna MOV (exibindo o código de movimentação e data, quando houver).

Colunas de totalizadores à direita: Totais automáticos por aluno (ATESTADOS, PRESENÇAS, FALTAS) usando fórmulas COUNTIF / CONT.SE.

4. Regras de Negócio Essenciais
4.1. Códigos de Frequência
C — Presença (Compareceu)

F — Falta

A — Atestado Médico / Justificado

4.2. Alunos Movimentados (Transferidos, Baixados, etc.)
Se a coluna D (D6 em diante) da Lista Piloto contiver qualquer código de movimentação (ex: TR, TRAN, BXTR, NCOM, etc.), o sistema deve ler a data de movimentação na coluna E (E6 em diante).

Regra de Bloqueio por Data:

Antes da data de movimentação: o aluno funciona normalmente e pode receber registros de frequência (C, F, A).

A partir da data de movimentação (data da chamada >= data de movimentação): o aluno deve ser exibido com uma cor diferenciada (ex: cinza/verde-acinzentado suave de destaque) e ficar totalmente bloqueado para registro de chamada e atestado (tanto na interface Mobile/Desktop quanto na validação do Backend).

Se houver código na coluna D mas a coluna E estiver vazia, considerar o aluno bloqueado para qualquer data por segurança.

Ação em Lote ("Marcar todos como Presentes"): deve ignorar automaticamente alunos bloqueados por movimentação naquela data.

Exibição Obrigatória: Tanto na visualização mensal (Desktop) quanto na Impressão, deve ser exibido claramente o código de movimentação e a data (ex: TRAN - 12/11/2026 ou badge equivalente) junto à linha do aluno, além do destaque visual nas células bloqueadas a partir daquela data.

4.3. Calendário, Fins de Semana e Dias Sem Aula
Ao gerar um mês, o sistema deve desconsiderar automaticamente sábados e domingos.

O usuário pode marcar qualquer dia útil como "Sem Aula", informando o motivo (ex: Feriado, Reunião Pedagógica, Falta de Água, Conselho de Classe).

A marcação de "Sem Aula" deve permitir escolher o escopo: Geral (todas as turmas) ou Específico para uma turma.

4.4. Lançamento Inteligente de Atestados
O sistema permite lançar um atestado informando: Aluno, Data de início e Quantidade de dias corridos (ex: 3 dias a partir do dia 20 → dias 20, 21 e 22).

Regra de Pulo: Se algum dos dias do período cair em sábado, domingo, dia marcado como "Sem Aula" (geral ou daquela turma) ou a partir da data de movimentação do aluno, o sistema ignora aquele dia (não lança A, respeitando a contagem de dias corridos do atestado).

Todos os atestados lançados no mês devem gerar um registro exibido na seção de Observações do Mês (tanto na tela Desktop quanto na Impressão).

5. Experiência do Usuário (UX) e Funcionalidades por Dispositivo
5.1. Diretrizes de Design e Usabilidade
Público-alvo: Professores e funcionários de secretaria com pouca familiaridade com tecnologia.

Visual: Clean, alto contraste, botões grandes e fáceis de tocar no celular, ícones intuitivos, sem blocos longos de texto explicativo.

Separação clara: Cada funcionalidade em sua própria tela/aba ou modal bem definido.

Cores Semânticas Consistentes:

Presença (C): Verde suave / Neutro legível.

Falta (F): Vermelho (obrigatório na visualização Desktop e Impressão).

Atestado (A): Azul (obrigatório na visualização Desktop e Impressão).

Aluno Movimentado (a partir da data): Cor diferenciada neutra/destacada (ex: fundo acinzentado ou esverdeado suave com texto suave e badge com código + data), deixando claro visualmente que está inativo/bloqueado.

Sem Aula: Cinza / Amarelo suave com badge do motivo.

5.2. Fluxo Mobile-First (Foco em agilidade na sala de aula)
Tela Inicial: Exibe os cards das Turmas disponíveis (atualizadas automaticamente ao abrir).

Seleção de Data: Ao escolher a turma, permite confirmar o dia atual (padrão) ou selecionar outra data letiva facilmente.

Lista de Chamada:

Lista limpa de alunos com controles rápidos de 1 toque para marcar C, F ou A.

Alunos movimentados na data selecionada (data >= data de movimentação) aparecem com cor diferenciada, exibindo o código e a data da movimentação, com os botões de chamada desabilitados.

Ações rápidas: Botão dedicado para Lançar Atestado (por período) e botão para marcar Dia Sem Aula.

5.3. Fluxo Desktop (Foco em gestão, conferência e secretaria)
Grade Mensal Completa: Visualização em tabela de toda a turma no mês selecionado (alunos nas linhas, dias úteis nas colunas), exibindo código e data de movimentação na linha do aluno movimentado, destacando em cor diferente e bloqueando a edição das células a partir da data de movimentação, além dos totalizadores de C, F e A.

Bloco de Observações de Atestados: Exibido abaixo da tabela mensal, listando todos os atestados lançados naquele mês para a turma selecionada.

Impressão Estilizada (@media print): Botão para imprimir a lista de chamada de uma turma e mês específicos em formato limpo (A4 paisagem), fácil de ler, preservando Faltas em vermelho, Atestados em azul, destaque visual + código e data dos alunos movimentados e o bloco de observações de atestados ao final da folha.

Gestão de Meses: Interface simples para gerar a planilha de um novo mês (criando automaticamente o arquivo no Drive e todas as abas das turmas).

Configurações:

Alterar o link da Pasta da Lista Piloto (Drive) e forçar sincronização manual se desejado.

Alterar o link da Pasta de Destino onde as planilhas de chamada são salvas.

Gerenciar Dias Sem Aula (feriados/eventos gerais ou por turma).

6. Padrões Técnicos e Autonomia da IA
CORS no Google Apps Script: Usar estratégia compatível com chamadas fetch do React (ex: POST com Content-Type: text/plain;charset=utf-8 e payload JSON no body, evitando bloqueios de preflight OPTIONS).

Resiliência: Tratar estados de carregamento (skeletons/spinners), erros de rede e validações de links do Drive (extraindo o Folder ID automaticamente tanto de URLs completas quanto de IDs puros).

Autonomia: A IA tem liberdade para propor filtros úteis (busca por aluno, filtro por status/movimentados, indicadores de frequência), atalhos de produtividade (ex: "Marcar todos como Presentes" ignorando movimentados) e refinamentos visuais que tornem o sistema mais agradável e rápido.