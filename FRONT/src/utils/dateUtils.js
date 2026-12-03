/**
 * Utilitários de datas, dias úteis, bloqueio por movimentação e prévia de atestados.
 */

export const MONTH_NAMES_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro'
];

export const WEEKDAY_FULL_PT = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado'
];

export const WEEKDAY_SHORT_PT = ['dom.', 'seg.', 'ter.', 'qua.', 'qui.', 'sex.', 'sáb.'];

export function pad2(n) {
  return n < 10 ? `0${n}` : String(n);
}

/**
 * Retorna a data local de hoje em YYYY-MM-DD.
 */
export function getTodayIso() {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

/**
 * Faz parse seguro de YYYY-MM-DD.
 */
export function parseIsoDate(iso) {
  if (!iso || typeof iso !== 'string') return null;
  const m = iso.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const d = new Date(Date.UTC(year, month - 1, day));
  if (
    d.getUTCFullYear() !== year ||
    d.getUTCMonth() !== month - 1 ||
    d.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day, iso: `${year}-${pad2(month)}-${pad2(day)}` };
}

/**
 * Retorna dia da semana (0=dom, ..., 6=sáb) de YYYY-MM-DD.
 */
export function getDayOfWeek(iso) {
  const p = parseIsoDate(iso);
  if (!p) return -1;
  return new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay();
}

export function isWeekend(iso) {
  const dow = getDayOfWeek(iso);
  return dow === 0 || dow === 6;
}

/**
 * Soma dias corridos a uma data YYYY-MM-DD.
 */
export function addCalendarDays(iso, offset) {
  const p = parseIsoDate(iso);
  if (!p) return iso;
  const d = new Date(Date.UTC(p.year, p.month - 1, p.day + offset));
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}

/**
 * Retorna a data atual se for dia útil, ou o dia útil mais próximo (sexta-feira se for sábado/domingo).
 */
export function getNearestBusinessDay(iso = getTodayIso()) {
  const dow = getDayOfWeek(iso);
  if (dow === 6) return addCalendarDays(iso, -1); // Sábado -> sexta
  if (dow === 0) return addCalendarDays(iso, -2); // Domingo -> sexta
  return iso;
}

/**
 * Move para o dia útil anterior ou seguinte (-1 ou +1).
 */
export function stepBusinessDay(iso, direction) {
  let cursor = addCalendarDays(iso, direction >= 0 ? 1 : -1);
  let safety = 0;
  while (isWeekend(cursor) && safety < 7) {
    cursor = addCalendarDays(cursor, direction >= 0 ? 1 : -1);
    safety++;
  }
  return cursor;
}

/**
 * Extrai YYYY-MM de YYYY-MM-DD.
 */
export function getMonthKeyFromDate(iso) {
  const p = parseIsoDate(iso);
  if (!p) return '';
  return `${p.year}-${pad2(p.month)}`;
}

/**
 * Formata YYYY-MM-DD -> DD/MM/YYYY.
 */
export function formatDateBr(iso) {
  const p = parseIsoDate(iso);
  if (!p) return '';
  return `${pad2(p.day)}/${pad2(p.month)}/${p.year}`;
}

/**
 * Formata YYYY-MM-DD -> DD/MM.
 */
export function formatDayMonth(iso) {
  const p = parseIsoDate(iso);
  if (!p) return '';
  return `${pad2(p.day)}/${pad2(p.month)}`;
}

/**
 * Formata YYYY-MM -> "Novembro 2026".
 */
export function formatMonthLabel(monthKey) {
  if (!monthKey || typeof monthKey !== 'string') return '';
  const m = monthKey.match(/^(\d{4})-(\d{2})$/);
  if (!m) return monthKey;
  const idx = Number(m[2]) - 1;
  return `${MONTH_NAMES_PT[idx] || m[2]} ${m[1]}`;
}

/**
 * Formata YYYY-MM-DD -> "Terça-feira, 12/11/2026".
 */
export function formatFullDateLabel(iso) {
  const dow = getDayOfWeek(iso);
  if (dow === -1) return iso || '';
  return `${WEEKDAY_FULL_PT[dow]}, ${formatDateBr(iso)}`;
}

/**
 * Formata texto para comparação sem sensibilidade a maiúsculas/espaços extras.
 */
export function normalizeText(text) {
  return String(text || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toUpperCase();
}

/**
 * Remove acentos e normaliza para maiúsculas.
 */
export function stripAccents(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();
}

/**
 * Identifica o período da turma a partir do nome na Lista Piloto
 * (ex: "1º ANO A MANHÃ" -> "Manhã", "2º ANO B TARDE" -> "Tarde").
 */
export function extractClassPeriod(className) {
  const norm = stripAccents(className);
  if (/\b(MANHA|MATUTINO)\b/.test(norm)) return 'Manhã';
  if (/\b(TARDE|VESPERTINO)\b/.test(norm)) return 'Tarde';
  if (/\b(NOITE|NOTURNO)\b/.test(norm)) return 'Noite';
  if (/\bINTEGRAL\b/.test(norm)) return 'Integral';
  return 'Outros';
}

export const PERIOD_ORDER = ['Manhã', 'Tarde', 'Noite', 'Integral', 'Outros'];

/**
 * Verifica se o nome da turma é AEE (com ou sem parênteses, case-insensitive).
 */
export function isAeeClass(className) {
  if (!className) return false;
  return /\bAEE\b/i.test(stripAccents(className));
}

/**
 * Gera chave única combinando número e nome do aluno (suporta reingresso com mesmo nome em números diferentes).
 */
export function getStudentKey(student) {
  if (!student) return '';
  return `${Number(student.number) || 0}::${normalizeText(student.name)}`;
}

/**
 * Regra de bloqueio de aluno movimentado (CONTEXT.md 4.2):
 * - Sem movCode -> liberado
 * - Com movCode e sem movDate -> bloqueado para qualquer data
 * - Com movCode e movDate -> bloqueado se dateIso >= movDate
 */
export function isStudentBlockedOnDate(student, dateIso) {
  if (!student) return false;
  const movCode = student.movCode ? String(student.movCode).trim() : '';
  if (!movCode) return false;

  const movDate = student.movDate ? String(student.movDate).trim() : '';
  if (!movDate) return true;

  return String(dateIso) >= movDate;
}

/**
 * Encontra o registro de Dia Sem Aula aplicável a uma turma em uma data específica.
 * Precedência: TURMA > PERIODO > GERAL.
 */
export function findNoClassForDate(noClassDays, dateIso, className) {
  if (!Array.isArray(noClassDays) || !dateIso) return null;
  const targetClass = normalizeText(className);
  const targetPeriod = stripAccents(extractClassPeriod(className));
  let periodMatch = null;
  let generalMatch = null;

  for (const item of noClassDays) {
    if (item.date !== dateIso) continue;
    if (item.scope === 'TURMA' && normalizeText(item.className) === targetClass) {
      return item;
    }
    if (
      item.scope === 'PERIODO' &&
      stripAccents(item.period || item.className || '') === targetPeriod
    ) {
      periodMatch = item;
    }
    if (item.scope === 'GERAL') {
      generalMatch = item;
    }
  }
  return periodMatch || generalMatch;
}

/**
 * Formata o rótulo legível do escopo de um Dia Sem Aula.
 */
export function formatNoClassScopeLabel(item) {
  if (!item) return '';
  if (item.scope === 'GERAL') return 'Escola toda';
  if (item.scope === 'PERIODO') return `Período: ${item.period || item.className}`;
  return item.className || 'Turma';
}

/**
 * Gera a prévia inteligente de um atestado antes de enviar ao backend:
 * calcula quais datas serão marcadas como 'A' e quais serão puladas (fim de semana,
 * Dia Sem Aula ou aluno movimentado).
 */
export function previewCertificatePeriod({
  startDate,
  daysCount,
  student,
  className,
  noClassDays = []
}) {
  const count = Number(daysCount);
  if (!parseIsoDate(startDate) || !Number.isInteger(count) || count < 1 || count > 180) {
    return { applied: [], skipped: [] };
  }

  const applied = [];
  const skipped = [];

  for (let i = 0; i < count; i++) {
    const iso = addCalendarDays(startDate, i);
    const dow = getDayOfWeek(iso);
    const weekday = WEEKDAY_SHORT_PT[dow] || '';

    if (dow === 0 || dow === 6) {
      skipped.push({
        date: iso,
        label: formatDayMonth(iso),
        weekday,
        reason: dow === 6 ? 'Sábado' : 'Domingo'
      });
      continue;
    }

    const noClass = findNoClassForDate(noClassDays, iso, className);
    if (noClass) {
      skipped.push({
        date: iso,
        label: formatDayMonth(iso),
        weekday,
        reason: `Sem aula (${noClass.reason})`
      });
      continue;
    }

    if (student && isStudentBlockedOnDate(student, iso)) {
      skipped.push({
        date: iso,
        label: formatDayMonth(iso),
        weekday,
        reason: `Movimentado (${student.movLabel || student.movCode})`
      });
      continue;
    }

    applied.push({
      date: iso,
      label: formatDayMonth(iso),
      weekday
    });
  }

  return { applied, skipped };
}
