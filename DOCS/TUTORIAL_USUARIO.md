# Manual do Usuário — Sistema de Chamada Escolar

Bem-vindo ao **Sistema de Chamada Escolar** da **EM Jardim Panorama**.
Este guia foi feito para ajudar professores e equipe da secretaria a usar todas as funções do sistema no dia a dia, tanto pelo **celular** quanto pelo **computador**, de forma simples e rápida.

---

## O que significam as letras e cores?

Em todo o sistema, você vai ver apenas **3 letras**:

- **`C` (Verde) — Compareceu / Presente:** o aluno veio à aula.
- **`F` (Vermelho) — Falta:** o aluno não veio à aula.
- **`A` (Azul) — Atestado:** falta justificada por atestado médico.
- **Cinza com cadeado — Aluno Movimentado:** aluno transferido ou baixado (não recebe mais chamada a partir da data de saída).
- **Amarelo — Dia Sem Aula:** feriado, reunião ou outro motivo em que não houve aula.

---

## 1. Primeiros Passos (Configuração Inicial)

Antes de começar a usar (ou quando mudar de ano), confira se as pastas do Google Drive estão ligadas corretamente:

1. No menu, abra **Ajustes** (ícone de engrenagem).
2. Confira os dois campos principais:
   - **Pasta da Lista Piloto:** é a pasta no Google Drive onde ficam as planilhas com os nomes das turmas e dos alunos.
   - **Pasta das Chamadas:** é a pasta no Google Drive onde o sistema salva automaticamente as planilhas de chamada de cada mês.
   - **Ano Letivo da Lista Piloto:** mostra o ano atual das turmas (ex.: `2026`).
3. Se precisar trocar alguma pasta, basta abrir a pasta no Google Drive, copiar o endereço lá em cima no navegador, colar no campo e clicar em **Salvar**.
4. Sempre que você entrar no sistema, ele já busca automaticamente as turmas e alunos atualizados. Se quiser atualizar na hora, clique em **Atualizar** (no topo do celular) ou **Sincronizar Turmas** (em Ajustes).

> **Importante:** Turmas que tenham **AEE** no nome são ignoradas automaticamente pelo sistema e não aparecem na chamada.

---

## 2. Fazendo a Chamada (Pelo Celular ou Computador)

A aba **Chamada** é a tela inicial, pensada para ser bem rápida dentro da sala de aula.

### Passo a passo:
1. Na tela **Turmas**, você pode filtrar pelo período (**Todas**, **Manhã**, **Tarde**, etc.) ou digitar o nome da turma na busca.
   - Se a chamada do dia já tiver sido feita naquela turma, o cartão mostra em verde quantos alunos estavam **presentes** hoje.
2. Toque na turma desejada.
3. **Confira a data:** o sistema já abre no dia de hoje (ou na sexta-feira mais próxima, se for fim de semana).
   - Para mudar de dia, use as setas **`<`** e **`>`** ou toque na data para escolher no calendário.
   - O botão **Ir para hoje** volta rapidamente para a data atual.
4. **Dica para ganhar tempo:** clique no botão verde **Todos Presentes (C)**. Ele marca todos os alunos ativos como presentes de uma vez só (sem mexer em quem já tem atestado e ignorando alunos transferidos).
5. Depois, toque em **`F`** (vermelho) apenas nos alunos que faltaram, ou em **`A`** se houver atestado.
   - Se tocar na mesma letra duas vezes, a marcação é apagada.
6. Confira na barra de baixo o resumo (`C`, `F`, `A`) e toque em **Salvar**.

> **E se o mês ainda não existir?**
> Se aparecer um aviso azul dizendo que o mês ainda não foi gerado, basta tocar no botão **Gerar mês** na própria tela. Em poucos segundos o sistema cria a planilha do mês e libera a chamada.

### Alunos Transferidos / Movimentados
Quando um aluno tem movimentação na Lista Piloto (como `TRAN`, `BXTR`, `NCOM`):
- Antes da data de saída, ele recebe chamada normalmente.
- A partir da data de saída, o nome dele fica em **cinza** com o motivo e a data, e os botões ficam travados para evitar lançamentos por engano.

---

## 3. Lançando Atestados

Você pode lançar atestados de duas formas:
- Tocando no botão **Atestado** dentro da tela da turma; ou
- Indo direto na aba **Atestados** do menu (não precisa abrir a chamada da turma).

### Como lançar um atestado:
1. Escolha a **Turma** e o **Aluno**.
2. Escolha a **Data de início** do atestado.
3. Informe a quantidade de **Dias corridos** (usando `-` e `+` ou digitando o número).
4. Se quiser, escreva uma **Observação** (opcional).
5. Antes de confirmar, o sistema mostra uma **prévia automática**:
   - Em **azul**, os dias letivos que serão marcados com **`A`**.
   - Em **cinza**, os dias que serão pulados automaticamente (sábados, domingos, dias sem aula ou datas após a saída do aluno).
6. Clique em **Registrar** (ou **Confirmar Atestado**).

### E se o atestado for longo (ex.: 40 dias) e pegar o próximo mês?
Não se preocupe! Pode lançar os **40 dias** normalmente:
- O sistema marca **`A`** nos dias deste mês e guarda os dias do próximo mês.
- Assim que alguém gerar o próximo mês no sistema, **todos os `A` do atestado são preenchidos automaticamente** na nova planilha.

### Imprimir Relatório de Atestados do Mês
Na aba **Atestados**, na parte de baixo da tela:
1. Escolha o **Mês do Relatório** (e filtre por **Turma** ou busque um aluno, se quiser).
2. Clique em **Imprimir** para gerar a lista organizada com datas e observações, pronta para assinar.

---

## 4. Marcando Dias Sem Aula (Feriados, Reuniões, etc.)

Quando não houver aula em algum dia útil, é importante registrar no sistema para que:
- Ninguém lance falta nesse dia por engano;
- Os atestados pulem esse dia automaticamente.

### Como marcar:
Você pode clicar em **Sem Aula** dentro da chamada/grade, ou ir na aba **Meses** → seção **Dias Sem Aula**:
1. Escolha a **Data** em que não houve (ou não haverá) aula.
2. Escolha para quem vale:
   - **Turma:** apenas uma turma específica.
   - **Período:** apenas um período inteiro (ex.: só **Manhã** ou só **Tarde**).
   - **Geral:** a escola toda.
3. Digite o **Motivo** (ou toque em uma das opções prontas: *Feriado*, *Ponto Facultativo*, *Reunião Pedagógica*, *Conselho de Classe*).
4. Clique em **Confirmar** / **Adicionar**.

> Se precisar cancelar, clique em **Desfazer** (na chamada) ou no ícone de **lixeira** na lista da aba **Meses**.

---

## 5. Grade Mensal e Impressão (Secretaria / Conferência)

Na aba **Grade**, você acompanha o mês inteiro de cada turma.

### No Computador (Desktop):
- Escolha o **Mês** e a **Turma** no topo.
- **Presentes no Dia:** logo abaixo dos seletores, escolha qualquer dia do mês para ver na hora quantos alunos estavam **presentes** na **Manhã**, **Tarde** e no **Total Escola**.
- **Corrigir na Grade:** clique diretamente em qualquer quadradinho da tabela para alternar entre `C → F → A → vazio` e depois clique em **Salvar**.
- **Filtros rápidos:** use a busca por nome ou clique em **3+ Faltas**, **Com Atestados** ou **Movimentados**.
- **Observações do Mês:** abaixo da tabela aparecem todos os atestados lançados e os dias sem aula daquela turma.

### No Celular:
- Para facilitar a leitura na tela pequena, cada aluno aparece em um cartão com seus totais (`C`, `F`, `A`).
- Toque no nome do aluno para abrir todos os dias do mês e editar se precisar.

### Como Imprimir (Folha A4 Paisagem)
Na aba **Grade**, você tem duas opções:
1. **Imprimir:** imprime a turma que está aberta na tela, ajustada para caber em **1 folha A4 deitada (paisagem)**, com faltas em vermelho, atestados em azul, rodapé de observações e espaço para assinaturas.
2. **Imprimir Lote:** abre uma janela para você escolher com 1 clique:
   - **Todas** as turmas do mês;
   - Apenas um **Período** inteiro (ex.: todas as turmas da **Manhã** ou da **Tarde**);
   - Ou marcar exatamente as **turmas** que deseja imprimir (sai **1 folha por turma**).

---

## 6. Meses e Atualização de Alunos no Meio do Mês

Na aba **Meses**, você controla as planilhas mensais:

- **Gerar um novo mês:** escolha o Mês/Ano e clique em **Gerar**. O sistema cria a planilha no Google Drive com uma aba para cada turma ativa e já vincula atestados longos que vieram do mês anterior.
- **Abrir no Google Sheets:** clique em **Sheets** no cartão do mês para abrir a planilha original no Google Drive.
- **Entrou aluno novo ou alguém foi transferido no meio do mês?**
  O sistema já atualiza automaticamente sempre que você abre a turma. Mas se quiser atualizar todas as abas do mês de uma vez só, clique em **Alunos** no cartão do mês.
  - Alunos novos entram no final da lista, sem apagar nenhuma chamada já feita.
  - Alunos transferidos recebem a marcação na coluna `MOV` e ficam bloqueados a partir da data de saída.

---

## 7. Virada de Ano Letivo (Próximo Ano)

Quando começar um novo ano letivo e os alunos mudarem de turma na nova Lista Piloto:

1. Crie a nova pasta no Google Drive com as planilhas das turmas do novo ano (por exemplo, `LISTA PILOTO 2027`).
2. Abra a aba **Ajustes** no sistema.
3. Cole o link da nova pasta em **Pasta da Lista Piloto**.
4. Confira o campo **Ano Letivo da Lista Piloto** (ex.: mude para `2027`).
5. Clique em **Salvar**.

**O que acontece com o ano anterior?**
- Nada é perdido ou misturado! Todos os meses de `2026` continuam salvos como **Histórico** na aba **Meses** e na **Grade**, mantendo os alunos e turmas exatamente como eram naquele ano para consulta e impressão a qualquer momento.

---

## Dúvidas Rápidas

- **Posso usar no celular e no computador ao mesmo tempo?**
  Sim. Tudo é salvo na mesma planilha no Google Drive. O que o professor lança no celular aparece na hora na Grade da secretaria.
- **Posso marcar "Todos Presentes" se já tiver aluno com atestado?**
  Sim. O botão respeita quem já tem atestado (`A`) e pula alunos transferidos.
- **Preciso criar a planilha do mês antes de lançar atestado?**
  Não. Se o atestado pegar um mês que ainda não foi criado, o sistema guarda e aplica o `A` automaticamente assim que esse mês for gerado.
