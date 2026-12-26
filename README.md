# Arena Cards — versão para Vercel

Sistema para avaliar amigos que jogam FIFA/EA FC e gerar cartinhas personalizadas.
Este pacote contém o código-fonte independente do ChatGPT Sites, preparado para
Next.js e PostgreSQL na Vercel.

## O que foi preservado

- Painel administrativo: cadastro, edição e exclusão de jogadores, posição e foto.
- Molde branco e dourado fornecido pelo usuário, com sua marca original.
- Upload de fotos com filtro automático preto e branco.
- Convites individuais para o quiz (cada participante não pode votar em si mesmo
  nem repetir a avaliação do mesmo amigo).
- Cálculo do overall conforme a posição, com 6 atributos e 12 perguntas.
- Acompanhamento das avaliações, abertura/encerramento e exportação PNG.

## Tecnologias

Next.js (App Router), React, TypeScript e Neon PostgreSQL via driver serverless.
O banco armazena os dados, avaliações e fotos WebP. Não precisa de Cloudflare R2,
D1, serviço do ChatGPT ou API de IA.

## Publicar na Vercel

### 1. Crie seu banco no Neon

Acesse https://neon.com/ e crie um projeto PostgreSQL. Você também pode integrar
Neon pelo Marketplace da Vercel (https://vercel.com/docs/marketplace-storage).

Copie a connection string (preferencialmente a URL pooled) do banco, por exemplo:

```text
postgresql://usuario:senha@host.neon.tech/banco?sslmode=require
```

No editor SQL do Neon, cole o conteúdo completo de `db/schema.sql` e execute.
Este script cria quatro tabelas e os índices. Ele pode ser executado novamente
sem apagar os dados existentes.

### 2. Crie o repositório no GitHub

Extraia o ZIP e abra o diretório `arena-cards-vercel`. Envie os arquivos para um
repositório GitHub privado de sua preferência. O arquivo `.gitignore` já exclui
as dependências, compilações e credenciais locais.

Se usar Git no seu computador:

```bash
git init
git add .
git commit -m "Arena Cards - versão Vercel"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/SEU-REPOSITORIO.git
git push -u origin main
```

### 3. Importe o repositório na Vercel

Em https://vercel.com/new, importe o repositório e confirme:

- Framework Preset: **Next.js**
- Root Directory: a pasta que contém o `package.json` (normalmente `./`)
- Build Command: padrão, `npm run build`
- Install Command: padrão, `npm install` ou `npm ci`
- Node.js: 22.x ou 24.x

Antes de publicar, configure os três valores abaixo em **Environment Variables**:

| Variável | Valor |
|---|---|
| `DATABASE_URL` | Connection string do Neon |
| `ADMIN_PASSWORD` | Sua senha administrativa, com pelo menos 12 caracteres |
| `SESSION_SECRET` | Texto aleatório com pelo menos 32 caracteres |

Para gerar um segredo aleatório, execute no terminal:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Guarde a senha e o segredo de maneira privada. Não utilize prefixo
`NEXT_PUBLIC_` nessas variáveis. Não adicione `.env.local` ao Git.

Depois, clique em Deploy. Se configurar/alterar as variáveis depois da publicação,
faça um novo deploy para que o projeto as utilize.

> Documentação: https://vercel.com/docs/environment-variables/managing-environment-variables

### 4. Use o administrador e convide os amigos

Abra o domínio atribuído pela Vercel seguido de `/admin`, por exemplo:

```text
https://seu-projeto.vercel.app/admin
```

Informe a senha que você definiu em ADMIN_PASSWORD. O painel exibirá o elenco.
Cadastre seus jogadores e use "Copiar link individual" na aba Avaliações. Envie
cada link somente ao respectivo participante.

A página inicial permite entrar na administração. Quem possui um convite
válido pode responder ao quiz e ver a galeria, sem precisar criar uma conta
ChatGPT. Visitantes sem convite não recebem os dados nem fotos do elenco.
O acesso de administração é separado do acesso dos jogadores.

As fotos são salvas em preto e branco no momento do envio, conservando
transparência se houver. O molde continua nas cores originais.

## Rodar localmente

Requisitos: Node.js 22.13+ e npm.

```bash
npm ci
```

Copie `.env.example` para `.env.local` (no Windows, use `copy .env.example .env.local`).
Preencha as três variáveis com seus valores reais e execute:

```bash
npm run db:setup
npm run dev
```

Abra http://localhost:3000/admin. Use um banco Neon separado se desejar manter
testes locais isolados da produção.

Para compilar e executar uma build de produção:

```bash
npm run build
npm run start
```

## Verificação

```bash
npm test
npm run typecheck
npm run build
```

Os testes cobrem a escala de cinza, a fórmula de overall, a validação de sessão
administrativa e a rejeição de origens cruzadas.

## Dados e privacidade

Esta é uma nova instalação: o pacote contém o código e os recursos visuais,
não uma cópia dos registros do banco interno do ChatGPT Sites. Os jogadores,
fotos e avaliações cadastrados lá devem ser importados ou cadastrados novamente
se você deseja reaproveitá-los. O site existente não foi modificado.

Cada link de votação funciona como um convite secreto. Compartilhe-o apenas com
o jogador correspondente. O administrador tem acesso aos totais e ao progresso
individual, e não há tela que exponha as respostas individuais. Guarde a
ADMIN_PASSWORD e a SESSION_SECRET e use senha forte. Trocar qualquer uma dessas
variáveis invalida as sessões administrativas anteriores após o novo deploy.

As fotos dos jogadores são armazenadas no próprio PostgreSQL, comprimidas para
WebP. Se o elenco crescer muito, monitore o armazenamento e considere migrar as
fotos para um serviço de objetos.

## Estrutura

- `app/page.tsx` — interface e painel administrativo
- `app/admin/page.tsx` — login administrativo
- `app/api/arena/route.ts` — operações de jogadores e votos
- `app/api/auth/route.ts` — login e logout
- `app/card.tsx` — renderização e exportação das cartinhas em PNG
- `app/photo.ts` — conversão automática para preto e branco
- `app/model.ts` — perguntas, posições e cálculo de overall
- `public/card-template.webp` — molde fornecido pelo usuário
- `db/schema.sql` — esquema PostgreSQL
- `lib/db.ts` e `lib/auth.ts` — banco e autenticação
