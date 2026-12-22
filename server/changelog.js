'use strict';

// Histórico de alterações do sistema (o mais recente primeiro).
// Para cada mudança: aumente a versão em package.json (e aqui), e adicione uma entrada com
// a data (AAAA-MM-DD), a hora (HH:MM) e o que foi feito. Esse histórico aparece na aba "Sobre".
const CHANGELOG = [
  {
    version: '1.0.0',
    date: '2026-12-21',
    time: '00:00',
    changes: [
      'Versão inicial: checklist diário de cozinha e recepção, pedido de compras, estoque, presença, tarefas, fichas técnicas com custo e CMV, financeiro para administradores, vendas e repasse, embalagem, login por empresa e plataforma de empresas.',
      'A instalação começa vazia: o administrador da plataforma cria a primeira empresa com o nome e o código que escolher e cadastra usuários e itens.',
    ],
  },
];

module.exports = { CHANGELOG };
