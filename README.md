# Espaço Liz Eventos

Site institucional de uma página com política de privacidade em `/politica-de-privacidade`. Os dois documentos são gerados em HTML estático com CSS próprio e JavaScript nativo para as interações.

## Desenvolvimento e produção local

Requer Node.js 22 ou superior. O projeto tem lockfile e zero dependências de execução.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

O servidor de desenvolvimento usa a porta 5173. A prévia de produção serve `dist/` na porta 4173. A variável `PORT` pode substituir a porta.

Para repetir os testes de navegador, instale o Playwright como ferramenta local e rode o script após o build.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
npm run build
node tests/browser.mjs
```

`CHROME_PATH` pode apontar para um Chrome já instalado. `PLAYWRIGHT_MODULE` permite usar uma instalação existente do Playwright que esteja fora do projeto. Defina `CAPTURES_DIR` para salvar as capturas. O teste inicia um servidor HTTP efêmero de produção e intercepta a abertura do WhatsApp.

## Conteúdo e privacidade

Edite os dados comerciais, navegação, galeria, categorias, avaliações e FAQ em `src/data.mjs`. A [curadoria](docs/curadoria.md) descreve de onde vieram os JPGs e a arte de marca. As licenças das fontes Aboreto e Lato ficam em `public/fonts/`.

O visitante pode consultar pelo formulário ou abrir o WhatsApp diretamente. O formulário preserva valores em memória durante a visita e só monta o texto do WhatsApp após validação. O botão abre uma conversa para que o visitante revise e envie sua mensagem. O mapa carrega após a ação “Carregar mapa”. O endereço abre a ficha do Google Maps a qualquer momento.

## Vercel

Use a configuração do repositório. O comando de build é `npm run build` e o diretório de saída é `dist`. A branch `main` está excluída de deploys automáticos. Para uma prévia, use uma implantação de Preview com proteção de acesso se disponível. O projeto usa `noindex, nofollow` no HTML e nos cabeçalhos configurados na Vercel.

- `SITE_URL` recebe a origem HTTPS pública aprovada quando ela existir. Em Preview na Vercel, o build dá prioridade a `VERCEL_URL` do ambiente. Sem uma origem configurada, as tags que dependem de URL absoluta são omitidas.
- `MAP_EMBED_URL` pode substituir a incorporação oficial por outra URL oficial do mesmo local. Com valor vazio, o endereço clicável continua disponível.

Após autorização para publicação comercial e indexação, confira domínio e canonical, retire as diretivas `noindex` em `src/render.mjs` e `vercel.json`, ajuste os cabeçalhos do ambiente definitivo e gere o sitemap usando o domínio aprovado. Revise com a empresa as práticas de privacidade, condições de locação e eventuais inclusões divulgadas antes de abrir o site ao público.
