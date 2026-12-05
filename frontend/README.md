# Site oficial da LAES

Portal da **Liga Acadêmica de Engenharia de Software (LAES)** da Universidade Católica do Tocantins (UniCatólica · Palmas/TO).

Site completo para calouros, alunos, professores, empresas e a comunidade conhecerem a Liga, acompanharem atividades e saberem como participar. Pronto para receber um domínio próprio (ex.: `laes.com.br`).

## Páginas

| Rota | Conteúdo |
| --- | --- |
| `/` | Início |
| `/sobre` | Missão, visão, valores e história |
| `/diretoria` | Diretoria e membros |
| `/projetos` | Projetos (com busca) |
| `/eventos` | Agenda (com filtros) |
| `/eventos/:slug` | Detalhe + inscrição |
| `/processo-seletivo` | Como participar |
| `/parceiros` | Parceiros |
| `/contato` | Formulário e canais |

Também há **modo claro/escuro**.

## Como rodar no computador

```bash
npm install
npm run dev
```

Abra o endereço que o Vite mostrar (geralmente `http://localhost:5173`).

Build de produção:

```bash
npm run build
npm run preview
```

## Como a Liga atualiza o conteúdo

O que muda com frequência **não fica hardcoded nas páginas**. Os dados estão em JSON na pasta:

```text
public/content/
  site.json        → nome, contato, Formspree, domínio
  home.json        → textos da home
  about.json       → missão, visão, valores, história
  board.json       → diretoria/membros
  projects.json    → projetos
  events.json      → eventos/agenda
  selection.json   → processo seletivo
  partners.json    → parceiros
```

1. Edite o arquivo JSON correspondente.
2. Faça commit e push (ou republicar no provedor).
3. O site carrega os arquivos com `fetch` — sem mexer no HTML/React das páginas.

Textos ainda não oficiais estão marcados como `[conteúdo a confirmar pela LAES]`.

### Formulário de contato / inscrição

Em `public/content/site.json`:

- `formEndpoint`: URL do [Formspree](https://formspree.io/) (ou serviço similar) para envio real.
- Se estiver vazio e houver e-mail real em `email`, o site abre `mailto:`.
- Se houver WhatsApp real em `whatsapp` (somente números, ex.: `5563999999999`), o contato pode abrir o WhatsApp.

## Publicação (Vercel)

1. Crie um repositório público no GitHub com este código.
2. Importe o projeto em [vercel.com](https://vercel.com).
3. Framework preset: Vite. Build: `npm run build`. Output: `dist`.
4. O arquivo `vercel.json` já trata as rotas do React Router.

### Ligar o domínio da LAES

Quando a Liga registrar o domínio (ex.: `laes.com.br`):

1. No painel da Vercel → Project → **Settings** → **Domains** → adicione `laes.com.br` e `www.laes.com.br`.
2. No provedor do domínio, crie os registros que a Vercel indicar (geralmente `A`/`CNAME`).
3. Aguarde a propagação DNS e o certificado HTTPS automático.

### Alternativa: Netlify / GitHub Pages

- **Netlify:** mesma pasta `dist`; use redirect SPA para `index.html`.
- **GitHub Pages:** configure `base` no `vite.config.ts` se o site ficar em `https://usuario.github.io/repo/`, e use um `404.html` copiado do `index.html` para rotas do React.

## Identidade visual

Paleta proposta (enquanto a Liga não enviar manual oficial):

- Azul-tinta `#071A2B`
- Verde-água `#2DD4BF`
- Dourado `#E8A838`

Tipografia: Syne (marca) + Figtree (texto).

## Stack

React + TypeScript + Vite + React Router.

## Aviso sobre dados pessoais

Nomes e fotos de integrantes só devem ser publicados com autorização da LAES. Não inclua telefone pessoal, matrícula ou outros dados sensíveis.
