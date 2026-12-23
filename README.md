# Checklist de Compras

Checklist diário de estoque (Cozinha e Recepção / Frente de caixa) que vira
**pedido de compras** automaticamente. Funciona no navegador do celular e pode
ser instalado na tela inicial (PWA). Dados num **Postgres na nuvem** (um banco único,
seu).

A instalação começa **vazia**: nenhuma empresa, usuário, item ou preço vem
cadastrado. O administrador da plataforma cria a primeira empresa com o nome
e o código que escolher. O modelo de itens que acompanha o código
(`server/template.js`) traz só exemplos genéricos de restaurante, sem preço
e sem fornecedor — use, ajuste ou crie a empresa sem modelo.

## O que tem

- **Login por empresa**: cada empresa tem código, usuários e senhas próprios,
  dados totalmente separados.
- **Plataforma (superadmin)**: cadastra empresas, ativa/desativa e redefine
  senha de administrador.
- **Administrador da empresa**: cadastra funcionários, setores e itens; vê
  os registros.
- **Checklist do dia**: cada item recebe **✓ Tem** ou **🛒 Comprar** (com
  quantidade e observação). Tarefas recebem só **✓ Feito**.
- **Pedido de compras**: lista automática de tudo marcado como "Comprar" e
  ainda não comprado, com baixa de **✔ Comprado** e botão para
  copiar/compartilhar (WhatsApp).
- **Estoque e preços**: compra registrada soma estoque, atualiza custo e
  guarda histórico de preço; alerta de abaixo do mínimo.
- **Presença, tarefas e câmara fria** (temperatura 2x ao dia).
- **Fichas técnicas** dos produtos, alimentadas pelas compras, com custo,
  CMV por canal (WhatsApp/iFood) e preço ideal.
- **Financeiro** (só administradores): contas a pagar e a receber com baixa,
  pessoa jurídica e pessoa física separadas, compras por data, vendas e
  repasse por canal e turno.
- **Embalagem**: contagem física, teto semanal de gasto e trava de compra
  acima do teto.
- **Perdas e desperdícios**: toda a equipe lança (quebra, erro de pedido,
  vencido, erro de preparo, queda); o valor sai do custo do item ou de
  estimativa manual, e o administrador acompanha o total financeiro da
  semana e do mês, com ranking de itens, motivos e pessoas.
- **Ajuda** dentro do sistema e mensagem de acesso pronta para cada funcionário.
- **Log de usuários**: login, marcações, compras, cadastros, alterações de senha.

## Como rodar no seu computador (teste)

Precisa de Node.js 20 ou mais novo.

Terminal 1 — banco local (PostgreSQL de verdade, sem instalar nada):

```bash
npm install
npm run dev-db
```

Terminal 2 — o app:

```bash
DATABASE_URL=postgres://postgres:postgres@127.0.0.1:5432/postgres \
SUPERADMIN_USER=admin \
SUPERADMIN_PASSWORD=troque-esta-senha \
npm run dev
```

Abra `http://localhost:3000`.

1. Entre com **Empresa vazia**, usuário `admin` e a senha que você definiu
   (tela da plataforma).
2. Em **Empresas → +** crie a sua empresa, por exemplo código `minhaloja`,
   com um administrador.
3. Saia, entre com o código da empresa e o usuário administrador.
4. Em **Usuários** cadastre os funcionários (setor Cozinha ou Recepção) e
   em **Itens** ajuste a lista para a sua loja.

Para ver no celular na mesma rede Wi-Fi, use `http://IP-DO-PC:3000`
(libere a porta 3000 no firewall).

## Banco na nuvem (produção)

Qualquer Postgres serve. Opções com plano gratuito: **Neon**, **Supabase**
ou **Render Postgres**. O banco é seu: crie um novo, vazio.

1. Crie o banco e copie a *connection string* (`postgres://usuario:senha@host/banco`).
2. Hospede o app (Render, Railway ou Fly.io) como **Web Service** com
   `npm install` (build) e `npm start` (start). No Render, o arquivo
   `render.yaml` deste pacote já traz essa configuração.
3. Configure as variáveis de ambiente do serviço (nunca no código):
   - `DATABASE_URL` — a connection string do seu banco
   - `SUPERADMIN_USER` — usuário do dono da plataforma (ex.: `admin`)
   - `SUPERADMIN_PASSWORD` — senha forte que você inventa
   - `APP_URL` — endereço público do app (ex.: `https://seu-servico.onrender.com`),
     usado no link de recuperação de senha e na mensagem de acesso
   - Opcionais para "esqueci minha senha" por e-mail: `RESEND_API_KEY` +
     `EMAIL_FROM`, ou `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`
     (e `EMAIL_FROM`). Sem isso, o resto funciona igual e a tela avisa que
     a recuperação por e-mail ainda não está ativada.
4. Abra o endereço do serviço, entre como superadmin (empresa vazia) e
   crie a sua empresa.

## Segurança

- Senhas e a connection string vivem **só nas variáveis de ambiente** do
  serviço. Nunca escreva senha dentro do código nem compartilhe.
- O Financeiro só aparece para administradores da empresa.
- Faça backup do banco pela ferramenta do provedor (Neon/Supabase/Render
  têm backup; há também `npm run backup` no código, que usa `DATABASE_URL`).
