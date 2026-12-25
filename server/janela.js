'use strict';

// Janela de horário para conferência de um item/tarefa do checklist.
// Horário LOCAL DA LOJA: America/Campo_Grande (UTC-4, sem horário de verão).
// Atenção: outras partes do sistema usam Brasília para o "hoje"; esta janela
// usa Campo Grande de propósito (a loja fica lá), como pedido pelo Tales.
// A janela é opcional: início/fim vazios = sem janela. Fim <= início cruza a
// meia-noite (ex.: fechamento 23:00–00:30 vale até 00:30 do dia seguinte).

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const CG_OFFSET_MIN = -4 * 60; // America/Campo_Grande

function isValidTime(s) {
  return TIME_RE.test(String(s || ''));
}

// Valida o par vindo do formulário. Retorna { start, end } com nulls quando
// vazio; lança erro (com .status) quando inválido ou só um lado preenchido.
function cleanWindow(body) {
  const start = String(body.windowStart || '').trim();
  const end = String(body.windowEnd || '').trim();
  if (!start && !end) return { start: null, end: null };
  const err = (m) => { const e = new Error(m); e.status = 400; throw e; };
  if (!start || !end) err('Informe o início e o fim da janela de horário (ou deixe os dois vazios)');
  if (!isValidTime(start) || !isValidTime(end)) err('Horário da janela inválido: use o formato 16:30');
  if (start === end) err('O início e o fim da janela não podem ser iguais');
  return { start, end };
}

const toMin = (hhmm) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));

// Instante (ms) de uma data+hora de parede em Campo Grande.
function cgInstant(dateISO, minutes) {
  const [y, m, d] = dateISO.split('-').map(Number);
  return Date.UTC(y, m - 1, d) + (minutes - CG_OFFSET_MIN) * 60000;
}

// Limites absolutos da janela do dia `dateISO`: { startMs, endMs } ou null.
function windowBounds(dateISO, start, end) {
  if (!isValidTime(start) || !isValidTime(end)) return null;
  const s = toMin(start);
  let e = toMin(end);
  if (e <= s) e += 1440; // cruza a meia-noite: fim é no dia seguinte
  return { startMs: cgInstant(dateISO, s), endMs: cgInstant(dateISO, e) };
}

// Estado da janela do dia `dateISO` no instante `now` (Date ou ms):
// 'antes' | 'dentro' | 'atrasada' | null (sem janela).
function windowState(dateISO, start, end, now = new Date()) {
  const b = windowBounds(dateISO, start, end);
  if (!b) return null;
  const t = now instanceof Date ? now.getTime() : Number(now);
  if (t < b.startMs) return 'antes';
  if (t <= b.endMs) return 'dentro';
  return 'atrasada';
}

// A marcação feita em `checkedAt` (Date/ISO/ms) foi depois do fim da janela?
function checkedLate(dateISO, start, end, checkedAt) {
  const b = windowBounds(dateISO, start, end);
  if (!b || !checkedAt) return false;
  const t = checkedAt instanceof Date ? checkedAt.getTime() : new Date(checkedAt).getTime();
  return Number.isFinite(t) && t > b.endMs;
}

module.exports = { TIME_RE, isValidTime, cleanWindow, windowBounds, windowState, checkedLate };
