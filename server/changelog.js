'use strict';

// Histórico de alterações do sistema (o mais recente primeiro).
// Para cada mudança: aumente a versão em package.json (e aqui), e adicione uma entrada com
// a data (AAAA-MM-DD), a hora (HH:MM) e o que foi feito. Esse histórico aparece na aba "Sobre".
const CHANGELOG = [
  {
    version: '1.8.0',
    date: '2026-12-30',
    time: '01:49',
    changes: [
      'Nova categoria de compra "Pães (pedir para entregar)", como o Hortifruti: na lista de compras e no texto do WhatsApp, os pães aparecem no bloco de pedir para entregar, não mais no Mercado.',
      'Os 5 itens do grupo Pães da GAUCHERIA foram movidos para a nova categoria.',
    ],
  },
  {
    version: '1.7.0',
    date: '2026-12-29',
    time: '17:09',
    changes: [
      'No Checklist, as tarefas agora aparecem primeiro — Abertura, depois Fechamento — e os itens de compra vêm abaixo.',
      'O contador no topo mostra o progresso separado: Tarefas x/y · Itens x/y.',
    ],
  },
  {
    version: '1.6.0',
    date: '2026-12-29',
    time: '00:53',
    changes: [
      'Todos os itens da GAUCHERIA agora aparecem para a equipe toda, em qualquer setor — sem duplicar o item. Item novo já nasce compartilhado com todos os setores; o administrador pode desmarcar no formulário do item.',
      'As tarefas pessoais continuam aparecendo só para a pessoa responsável.',
    ],
  },
  {
    version: '1.5.0',
    date: '2026-12-28',
    time: '11:46',
    changes: [
      'Dias fechados: às quartas-feiras (folga semanal) e nos feriados cadastrados, o checklist fica pausado — aparece "Loja fechada neste dia" e não há cobrança de abertura/fechamento nem marcação de atraso.',
      'Já cadastrados para a GAUCHERIA: 31/12/2026 (Véspera de Ano Novo) e 01/01/2027 (Ano Novo).',
      'Na aba Itens, o administrador cadastra e remove dias fechados na seção "Dias fechados".',
    ],
  },
  {
    version: '1.4.0',
    date: '2026-12-28',
    time: '01:52',
    changes: [
      'Item compartilhado entre setores: no formulário do item, o administrador marca "Também aparece para" e o item passa a aparecer no checklist daquele setor também, sem duplicar.',
      'Todas as Embalagens (grupo da Cozinha) agora também aparecem para a equipe de Recepção / Frente de caixa.',
    ],
  },
  {
    version: '1.3.1',
    date: '2026-12-28',
    time: '00:06',
    changes: [
      'O nome exibido na página principal e no app instalado passa a ser apenas "Checklist".',
    ],
  },
  {
    version: '1.3.0',
    date: '2026-12-24',
    time: '21:50',
    changes: [
      'Janela de horário para conferência (horário local da loja, Campo Grande): as tarefas de abertura devem ser concluídas das 16:30 às 18:00 e as de fechamento das 23:00 às 00:30, já preenchidas automaticamente nos itens "Abertura:" e "Fechamento:".',
      'No checklist, cada tarefa com janela mostra o selo 🕐 com o horário: laranja dentro do horário, vermelho "atrasada" quando passa do fim sem marcar, e "feita com atraso" quando é marcada depois do fim. Marcar fora da janela continua liberado.',
      'O administrador pode ajustar ou limpar a janela de cada item no formulário do item (aba Itens).',
    ],
  },
  {
    version: '1.2.0',
    date: '2026-12-23',
    time: '23:31',
    changes: [
      'Identidade visual GAUCHERIA: a logo oficial (com o slogan "O sabor vai te surpreender") aparece na tela de login, no topo do app e como ícone na tela inicial do celular.',
      'Cores do app combinando com a logo: vermelho da faixa nos botões e no topo (gradiente vermelho para laranja/dourado), verde das bandeiras no "Tem/Feito", dourado nos destaques e barra de abas escura com a aba ativa em dourado.',
      'O app instalado passa a se chamar GAUCHERIA Checklist.',
    ],
  },
  {
    version: '1.1.0',
    date: '2026-12-23',
    time: '13:43',
    changes: [
      'Nova aba Perdas: toda a equipe lança desperdícios e perdas (o que foi, quantidade, unidade e motivo — quebra, erro de pedido, vencido, erro de preparo, queda ou outro).',
      'O valor financeiro é calculado pelo custo cadastrado do item quando ele é escolhido, ou informado como estimativa; fica gravado no lançamento.',
      'Cada pessoa vê e exclui só os próprios lançamentos. O administrador vê todos, corrige valores e acompanha o total financeiro da semana e do mês, com ranking de itens, motivos e pessoas.',
    ],
  },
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
