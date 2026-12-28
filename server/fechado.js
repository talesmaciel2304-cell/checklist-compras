'use strict';

// Dias fechados da loja: nesses dias o checklist fica pausado (sem cobrança de
// abertura/fechamento e sem selo de atraso).
// - Quarta-feira é o dia de folga semanal da GAUCHERIA (fechada toda quarta).
// - Feriados e folgas pontuais são cadastrados pelo administrador em
//   closed_days (ex.: 1º de janeiro) e vêm em `closedDates`.

// closedDates: lista de datas 'AAAA-MM-DD' ou de objetos { date, reason }.
// Retorna { closed: boolean, reason: string }.
function isClosedDay(dateISO, closedDates = []) {
  const iso = String(dateISO || '');
  for (const entry of closedDates || []) {
    const date = typeof entry === 'string' ? entry : entry && entry.date;
    // Datas vindas do Postgres (DATE) podem chegar como Date; normaliza p/ ISO.
    const entryISO = date instanceof Date ? date.toISOString().slice(0, 10) : String(date || '').slice(0, 10);
    if (entryISO === iso) {
      const reason = (entry && typeof entry === 'object' && entry.reason) || '';
      return { closed: true, reason: String(reason || '') };
    }
  }
  // Quarta-feira (dia da semana 3, com domingo = 0), calculado ao meio-dia
  // para não escorregar de dia por fuso.
  const dow = new Date(`${iso}T12:00:00Z`).getUTCDay();
  if (dow === 3) return { closed: true, reason: 'Folga semanal (quarta-feira)' };
  return { closed: false, reason: '' };
}

module.exports = { isClosedDay };
