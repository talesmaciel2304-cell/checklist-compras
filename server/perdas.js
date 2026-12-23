'use strict';

// Perdas e desperdícios: toda a equipe lança (copo quebrado, osso de costela,
// batata de pedido errado...). O valor financeiro é gravado no lançamento
// (snapshot): calculado pelo custo cadastrado do item quando a unidade é
// compatível, ou informado manualmente. Só o administrador vê todos os
// lançamentos e o relatório semanal/mensal; funcionário e supervisor veem
// apenas os próprios (supervisor é tratado como funcionário aqui, porque os
// totais financeiros são do administrador, como no Financeiro).
const crypto = require('crypto');
const { ingredientCost } = require('./custos');
const { parseNum } = require('./estoque');

const newId = () => crypto.randomUUID();
const round2 = (n) => Math.round(n * 100) / 100;

function httpError(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}

// Unidades do lançamento (as que a equipe usa no dia a dia) e a unidade
// equivalente no cadastro de custo do item (server/custos.js).
const LOSS_UNITS = ['un', 'kg', 'g', 'L', 'ml', 'pacote', 'caixa'];
const COST_UNIT = { un: 'unidade', kg: 'kg', g: 'g', L: 'litro', ml: 'ml', pacote: 'pacote', caixa: 'caixa' };

const REASONS = {
  quebra: 'Quebra',
  erro_pedido: 'Erro de pedido',
  vencido: 'Vencido',
  erro_preparo: 'Erro de preparo',
  queda: 'Queda',
  outro: 'Outro',
};

function lossJson(r) {
  return {
    id: r.id,
    itemId: r.item_id || null,
    description: r.description,
    quantity: Number(r.quantity),
    unit: r.unit,
    reason: r.reason,
    reasonLabel: REASONS[r.reason] || r.reason,
    unitValue: r.unit_value == null ? null : Number(r.unit_value),
    totalValue: r.total_value == null ? null : Number(r.total_value),
    valueSource: r.value_source || (r.total_value == null ? 'sem_valor' : 'manual'),
    note: r.note || '',
    userId: r.user_id,
    userName: r.user_name || '',
    createdAt: r.created_at,
  };
}

// Segunda-feira da semana de uma data 'YYYY-MM-DD' (semana seg–dom)
function mondayOf(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const dow = dt.getUTCDay(); // 0 = domingo
  dt.setUTCDate(dt.getUTCDate() - (dow === 0 ? 6 : dow - 1));
  return dt.toISOString().slice(0, 10);
}
function addDays(iso, n) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

function summarize(rows, from, to) {
  const inRange = rows.filter((r) => r.day >= from && r.day <= to);
  const withValue = inRange.filter((r) => r.total_value != null);
  return {
    from,
    to,
    total: round2(withValue.reduce((s, r) => s + Number(r.total_value), 0)),
    count: inRange.length,
    withoutValue: inRange.length - withValue.length,
  };
}

function ranking(rows, keyFn, labelFn) {
  const map = new Map();
  for (const r of rows) {
    const k = keyFn(r);
    if (!map.has(k)) map.set(k, { label: labelFn(r), total: 0, count: 0, withoutValue: 0 });
    const e = map.get(k);
    e.count += 1;
    if (r.total_value == null) e.withoutValue += 1;
    else e.total += Number(r.total_value);
  }
  return [...map.values()]
    .map((e) => ({ ...e, total: round2(e.total) }))
    .sort((a, b) => b.total - a.total || b.count - a.count)
    .slice(0, 10);
}

function registerLossRoutes(app, { pool, auth, requireCompany, audit, todayISO }) {
  const isAdmin = (req) => req.user.role === 'admin';

  // Lista: administrador vê todos (+ relatório); demais veem só os próprios.
  // Inclui os itens de estoque ativos para o seletor do formulário (sem custo:
  // preço é informação restrita; só dizemos se o item tem custo cadastrado).
  app.get('/api/losses', auth, async (req, res) => {
    requireCompany(req);
    const { rows: items } = await pool.query(
      `SELECT id, name, unit, (cost > 0) AS has_cost FROM items
        WHERE company_id = $1 AND active AND kind = 'estoque'
        ORDER BY sector, sort_order, name`,
      [req.user.companyId]
    );
    const base = {
      items: items.map((i) => ({ id: i.id, name: i.name, unit: i.unit, hasCost: !!i.has_cost })),
      units: LOSS_UNITS,
      reasons: Object.entries(REASONS).map(([key, label]) => ({ key, label })),
      isAdmin: isAdmin(req),
    };
    if (!isAdmin(req)) {
      const { rows } = await pool.query(
        `SELECT l.*, u.name AS user_name FROM losses l
           LEFT JOIN users u ON u.id = l.user_id
          WHERE l.company_id = $1 AND l.user_id = $2
          ORDER BY l.created_at DESC LIMIT 100`,
        [req.user.companyId, req.user.id]
      );
      return res.json({ ...base, losses: rows.map(lossJson), summary: null });
    }
    const today = todayISO();
    const weekFrom = mondayOf(today);
    const monthFrom = `${today.slice(0, 8)}01`;
    const from = weekFrom < monthFrom ? weekFrom : monthFrom;
    const { rows } = await pool.query(
      `SELECT l.*, u.name AS user_name,
              (l.created_at AT TIME ZONE 'America/Sao_Paulo')::date::text AS day
         FROM losses l
         LEFT JOIN users u ON u.id = l.user_id
        WHERE l.company_id = $1
        ORDER BY l.created_at DESC LIMIT 200`,
      [req.user.companyId]
    );
    const { rows: period } = await pool.query(
      `SELECT l.*, u.name AS user_name,
              (l.created_at AT TIME ZONE 'America/Sao_Paulo')::date::text AS day
         FROM losses l
         LEFT JOIN users u ON u.id = l.user_id
        WHERE l.company_id = $1
          AND (l.created_at AT TIME ZONE 'America/Sao_Paulo')::date >= $2::date`,
      [req.user.companyId, from]
    );
    const monthRows = period.filter((r) => r.day >= monthFrom && r.day <= today);
    return res.json({
      ...base,
      losses: rows.map(lossJson),
      summary: {
        week: summarize(period, weekFrom, addDays(weekFrom, 6)),
        month: summarize(period, monthFrom, today),
        byItem: ranking(monthRows, (r) => r.description.toLowerCase(), (r) => r.description),
        byReason: ranking(monthRows, (r) => r.reason, (r) => REASONS[r.reason] || r.reason),
        byPerson: ranking(monthRows, (r) => r.user_id || r.user_name || '', (r) => r.user_name || '—'),
      },
    });
  });

  app.post('/api/losses', auth, async (req, res) => {
    requireCompany(req);
    const body = req.body || {};
    const quantity = parseNum(body.quantity);
    if (quantity == null || !(quantity > 0) || quantity > 1000000) {
      throw httpError(400, 'Informe a quantidade perdida (maior que zero)');
    }
    const unit = String(body.unit || 'un').trim();
    if (!LOSS_UNITS.includes(unit)) throw httpError(400, 'Unidade inválida');
    const reason = String(body.reason || '').trim();
    if (!REASONS[reason]) throw httpError(400, 'Informe o motivo da perda');
    const note = String(body.note || '').trim().slice(0, 500);
    let description = String(body.description || '').trim().slice(0, 200);

    let item = null;
    if (body.itemId) {
      const { rows } = await pool.query(
        `SELECT id, name, unit, cost FROM items
          WHERE id = $1 AND company_id = $2 AND active AND kind = 'estoque'`,
        [String(body.itemId), req.user.companyId]
      );
      item = rows[0] || null;
      if (!item) throw httpError(400, 'Item inválido');
      if (!description) description = item.name;
    }
    if (!description) throw httpError(400, 'Informe o que foi perdido');

    // Valor: manual informado vence; senão calcula pelo custo do item quando a
    // unidade do lançamento converte para a unidade do custo (kg↔g, L↔ml,
    // un/pacote/caixa só na mesma unidade). Sem conversão possível ou sem
    // custo, fica sem valor (o administrador pode corrigir depois).
    const manual = parseNum(body.totalValue ?? body.value);
    if (manual != null && (manual < 0 || manual > 99999999)) throw httpError(400, 'Valor estimado inválido');
    let totalValue = null;
    let valueSource = 'sem_valor';
    if (manual != null) {
      totalValue = round2(manual);
      valueSource = 'manual';
    } else if (item && Number(item.cost) > 0) {
      const calc = ingredientCost(quantity, COST_UNIT[unit], Number(item.cost), item.unit);
      if (calc != null) {
        totalValue = round2(calc);
        valueSource = 'custo_item';
      }
    }
    const unitValue = totalValue == null ? null : Math.round((totalValue / quantity) * 10000) / 10000;

    const id = newId();
    const { rows } = await pool.query(
      `INSERT INTO losses (id, company_id, user_id, item_id, description, quantity, unit, reason,
                           unit_value, total_value, value_source, note)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
       RETURNING *, (SELECT name FROM users WHERE id = $3) AS user_name`,
      [id, req.user.companyId, req.user.id, item ? item.id : null, description, quantity, unit, reason,
        unitValue, totalValue, valueSource, note]
    );
    await audit(req.user, 'perda_lancada',
      `${description}: ${quantity} ${unit} (${REASONS[reason]})${totalValue == null ? ' sem valor' : ` R$ ${totalValue.toFixed(2)}`}`);
    res.status(201).json({ loss: lossJson(rows[0]) });
  });

  // Administrador corrige o valor (ex.: lançamento sem valor ou estimativa errada).
  // totalValue null limpa o valor.
  app.patch('/api/losses/:id', auth, async (req, res) => {
    requireCompany(req);
    if (!isAdmin(req)) throw httpError(403, 'Só o administrador corrige o valor da perda');
    const raw = req.body ? (req.body.totalValue ?? req.body.value) : undefined;
    const total = raw === null || raw === '' ? null : parseNum(raw);
    if (raw !== null && raw !== '' && (total == null || total < 0 || total > 99999999)) {
      throw httpError(400, 'Valor inválido');
    }
    const { rows } = await pool.query(
      'SELECT * FROM losses WHERE id = $1 AND company_id = $2',
      [req.params.id, req.user.companyId]
    );
    const loss = rows[0];
    if (!loss) throw httpError(404, 'Lançamento não encontrado');
    const totalValue = total == null ? null : round2(total);
    const unitValue = totalValue == null ? null : Math.round((totalValue / Number(loss.quantity)) * 10000) / 10000;
    const { rows: updated } = await pool.query(
      `UPDATE losses SET total_value = $1, unit_value = $2, value_source = $3
        WHERE id = $4 AND company_id = $5
        RETURNING *, (SELECT name FROM users WHERE id = losses.user_id) AS user_name`,
      [totalValue, unitValue, totalValue == null ? 'sem_valor' : 'manual', loss.id, req.user.companyId]
    );
    await audit(req.user, 'perda_valor_corrigido',
      `${loss.description}: ${totalValue == null ? 'valor removido' : `R$ ${totalValue.toFixed(2)}`}`);
    res.json({ loss: lossJson(updated[0]) });
  });

  // Excluir: quem lançou exclui o próprio; administrador exclui qualquer um.
  app.delete('/api/losses/:id', auth, async (req, res) => {
    requireCompany(req);
    const { rows } = await pool.query(
      'SELECT * FROM losses WHERE id = $1 AND company_id = $2',
      [req.params.id, req.user.companyId]
    );
    const loss = rows[0];
    if (!loss || (!isAdmin(req) && loss.user_id !== req.user.id)) {
      throw httpError(404, 'Lançamento não encontrado');
    }
    await pool.query('DELETE FROM losses WHERE id = $1 AND company_id = $2', [loss.id, req.user.companyId]);
    await audit(req.user, 'perda_excluida', `${loss.description}: ${Number(loss.quantity)} ${loss.unit}`);
    res.json({ ok: true });
  });
}

module.exports = { registerLossRoutes, LOSS_UNITS, REASONS, mondayOf };
