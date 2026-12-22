'use strict';

// Modelo padrão de exemplo, copiado para uma empresa nova quando a
// administração escolhe usar o modelo. São só itens genéricos de
// restaurante/delivery, sem preço e sem fornecedor: apague, renomeie e
// ajuste para a sua loja em Itens. Também é possível criar a empresa
// sem modelo e cadastrar tudo do zero.
// kind: 'estoque' = marca TEM ou COMPRAR | 'tarefa' = marca FEITO
// category: 'embalagens' entra no controle de embalagem; o resto é 'mercado'.

const TEMPLATE = [];

function add(sector, group, kind, list, category = 'mercado') {
  for (const entry of list) {
    const [name, minimum = ''] = Array.isArray(entry) ? entry : [entry];
    TEMPLATE.push({ sector, group, kind, name, minimum, category });
  }
}

// ---------- COZINHA ----------
add('cozinha', 'Embalagens', 'estoque', [
  ['Luva descartável', '1 caixa'],
  ['Marmitex grande', '1 caixa'],
  ['Marmitex média', '1 caixa'],
  ['Pote 500 ml com tampa', '1 caixa'],
  ['Pote 1 L com tampa', '1 caixa'],
  ['Saco de lixo 60 L', '1 pacote'],
  ['Sacola plástica', '1 pacote'],
  ['Touca descartável', '1 pacote'],
], 'embalagens');

add('cozinha', 'Ingredientes', 'estoque', [
  'Arroz',
  'Cebola',
  'Cenoura',
  'Frango',
  'Óleo de soja',
  'Ovo',
  'Sal',
  'Tomate',
]);

add('cozinha', 'Limpeza', 'estoque', [
  'Água sanitária',
  'Detergente',
  'Esponja',
  'Pano de chão',
  'Sabão em pó',
]);

// ---------- RECEPÇÃO / FRENTE DE CAIXA ----------
add('recepcao', 'Abertura da loja', 'tarefa', [
  'Verificar limpeza e organização',
  'Verificar se há itens suficientes para a abertura',
  'Verificar se o caixa foi aberto',
  'Verificar se os produtos do cardápio estão corretos e se o status está aberto ou fechado',
]);

add('recepcao', 'Frente de caixa', 'estoque', [
  ['Bobina térmica 80 mm', '2 rolos fechados'],
  ['Caneta', '2 unidades'],
  ['Colher descartável', '1 pacote'],
  ['Guardanapo', '1 pacote fechado'],
  ['Papel higiênico', '1 fardo'],
  ['Papel toalha', '1 pacote'],
  ['Sacola de papel grande', '1 pacote'],
  ['Sacola de papel média', '1 pacote'],
], 'embalagens');

add('recepcao', 'Bebidas', 'estoque', [
  ['Água sem gás 500 ml', '6 un.'],
  ['Refrigerante 2 L', '6 un.'],
  ['Refrigerante lata 350 ml', '6 un.'],
]);

module.exports = { TEMPLATE };
