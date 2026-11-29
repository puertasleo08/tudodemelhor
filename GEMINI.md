# Regras do Projeto: tudodemelhor.com.br

> **Escopo & Regra de Proteção (`lp-*.html`):** Este protocolo de 10 pilares é **obrigatório** para todas as novas páginas e atualizações editoriais (**Reviews, Rankings e Guias/Blog**), com **exceção estrita das páginas `lp-*.html`** (Landing Pages de campanha/teste em `noindex`, que permanecem isoladas e fora da malha orgânica).

---

## 1. Design System e Tailwind Estático (Zero CDN em Produção)
- Tema claro em todo o site. Fundo principal: `#F8FAFC` (`bg-brand-bg`) com gradientes suaves em laranja.
- **PROIBIDO usar CDN em produção:** Nunca carregue `<script src="https://cdn.tailwindcss.com"></script>` nem blocos `tailwind.config` inline nas páginas indexáveis ou novas. Toda página deve carregar exclusivamente `<link rel="stylesheet" href="/assets/css/styles.css">`.
- Sempre que adicionar novas classes utilitárias Tailwind no HTML, execute `npm run build:css` para recompilar `/assets/css/styles.css` (via `tailwind.config.js` e `src/input.css`).
- Cards/Conteúdo: branco `#FFFFFF` com borda `#E2E8F0` e sombra suave (`.glass` = `bg-white border border-slate-200 rounded-2xl shadow-soft`).
- Botões de Ação Principal (CTA / Comprar): amarelo `#FACC15` (`bg-brand-yellow`) com texto preto em negrito.
- Laranja de destaque (`brand.orange` = `#EA580C`): `text-orange-600` apenas em títulos de **24px ou mais**; textos menores, links e kickers em `text-orange-700` (contraste AA no fundo claro); hovers em `orange-500`; bordas ativas em `border-orange-500`.
- Textos: títulos em `#1E293B` (`text-ink`), corpo em `#475569` (`text-brand-muted`), apoio em `#64748B` (`text-brand-dim`).
- Selos de preço/desconto: verde esmeralda (`bg-emerald-50`, `border-emerald-200`, `text-emerald-700`).
- Fontes: Sans-serif moderna e legível (`Inter`, System-UI).
- Nunca use `text-white`, `border-white/xx` nem `bg-white/5` fora de elementos com fundo escuro sólido (selos escuros, overlays sobre fotos).

## 2. Meta Tags, LCP e Performance (Core Web Vitals)
- Toda página nova DEVE conter no `<head>`:
  - `<link rel="preload" as="image" href="..." fetchpriority="high">` apontando para a imagem ou poster LCP principal acima da dobra.
  - `<meta name="theme-color" content="#F8FAFC">`.
  - `<meta property="og:site_name" content="Tudo de Melhor">`.
  - Para artigos, reviews, guias e rankings: `<meta property="article:published_time" content="...">` e `<meta property="article:modified_time" content="...">`.
- **Anti-CLS (`CLS = 0.00`):** 100% das tags `<img>` e `<video>` devem possuir atributos explícitos `width` e `height` (ou container pai com `aspect-*`).
- O HTML deve ser semântico, ultrarrápido e livre de scripts pesados. Todos os scripts externos (Google Tag Manager, Lucide, scripts auxiliares) DEVEM carregar com `async` ou `defer`.

## 3. Arquitetura de URLs, Silos Temáticos e Interligação Interna
- **Slugs e Clean URLs:** Em páginas novas, o nome do arquivo e a URL canonical DEVEM ser exatamente a palavra-chave principal, sem prefixos desnecessários como `review-` (ex.: `foston-x13-max.html` → canonical `https://www.tudodemelhor.com.br/foston-x13-max`). Páginas já indexadas mantêm a URL atual (não renomear sem pedido explícito). A Vercel serve sem `.html` (`cleanUrls`).
- **Links Internos:** Sempre com barra inicial e sem extensão `.html` (ex.: `href="/foston-x13-max"`), com âncoras descritivas contendo a palavra-chave de destino.
- **Isolamento de Silo (Topic Clusters):** Toda página nova deve linkar no corpo do texto e no bloco `<!-- RELACIONADOS:INICIO --> ... <!-- RELACIONADOS:FIM -->` estritamente para páginas do **mesmo silo temático** (`Bicicletas Elétricas ↔ Bicicletas Elétricas`, `Patinetes ↔ Patinetes`, `Scooters ↔ Scooters`, `Motos Elétricas ↔ Motos Elétricas`), conectando a review ao seu ranking pilar e aos guias informativos do mesmo tema.
- **Rodapé Global Padronizado (`<footer>`):**
  - Títulos das colunas usando `<p class="mb-3 text-sm font-bold text-ink">` (para evitar pulo de hierarquia `h2 -> h4`).
  - Coluna **Categorias** com os 4 pilares: Bicicletas Elétricas (`/melhores-bicicletas-eletricas`), Patinetes Elétricos (`/melhores-patinetes-eletricos`), Scooters Elétricas (`/melhores-scooters-eletricas`) e Motos Elétricas (`/melhores-motos-eletricas`).
  - Coluna **Navegação** incluindo o link `Guias` (`/guias`).

## 4. Desambiguação Semântica e Hierarquia de Cabeçalhos (`H1`, `H2`, `H3`)
- **Anti-Canibalização:** Antes de definir `<title>`, `<h1>`, `<h2>` e `<h3>` de uma nova página, verifique as páginas existentes da mesma marca/linha para garantir foco semântico único, especificando marca, variante, potência em Watts, tensão em Volts ou subcategoria nos cabeçalhos. Nunca misture categorias distintas (ex.: termos de scooter dentro de rankings de patinetes).
- **Zero Keyword Stuffing de Marketplace:** Nunca copie títulos brutos de anúncios em `<h2>` ou `<h3>`; use cabeçalhos limpos e naturais (ex.: `<h3>Prós e Contras da [Marca + Modelo]</h3>`).
- **Hierarquia Contínua:** Nunca pule níveis de cabeçalho (`h1` → `h2` → `h3`).
- **FAQ Semântico (`#faq`):** Todas as perguntas dentro de `<details><summary>` DEVEM usar a tag `<h3 class="inline font-bold">...</h3>`, acompanhadas de Schema `FAQPage`.

## 5. E-E-A-T, Author Box de Leonardo Puertas e Schema JSON-LD
- **Author Box Obrigatória:** Toda página nova de review, ranking ou guia deve exibir antes dos relacionados a Caixa do Autor assinada por **Leonardo Puertas** (`Fundador & Analista Chefe` na Tudo de Melhor), com foto oficial (`/assets/ui/capa-autor/autor.capa.jpg`), resumo da metodologia de verificação editorial da equipe, link para `/sobre#leonardo-puertas`, link direto para o LinkedIn (`https://www.linkedin.com/in/leonardo-puertas-033545444/` com `rel="noopener noreferrer" target="_blank"`) e link para `/sobre#metodologia`.
- **Schema.org JSON-LD Validado:** Toda página nova deve conter `<script type="application/ld+json">` validado com `@graph` reunindo `Organization`, `WebSite`, `WebPage`, `BreadcrumbList`, `FAQPage`, `Product` (com `offers`, `review` e `aggregateRating`, quando aplicável) e `Article` / `Review` atribuindo o `author` estritamente ao objeto `@type: "Person"` de Leonardo Puertas e listando as URLs oficiais na propriedade `"citation"`:
  ```json
  "author": {
    "@type": "Person",
    "@id": "https://www.tudodemelhor.com.br/sobre#leonardo-puertas",
    "name": "Leonardo Puertas",
    "jobTitle": "Especialista em Mobilidade Elétrica e Análise de Consumo",
    "url": "https://www.tudodemelhor.com.br/sobre",
    "sameAs": [
      "https://www.linkedin.com/in/leonardo-puertas-033545444/"
    ],
    "worksFor": {
      "@id": "https://www.tudodemelhor.com.br/#organization"
    }
  }
  ```

## 6. Outbound Links de Autoridade e Citação de Fontes Oficiais
- Nenhuma página nova deve possuir apenas links de afiliados como saída externa.
- Sempre que abordar legislação, regras de trânsito (`Resolução CONTRAN nº 996/2023`, `autopropelido`, `ciclomotor`, CNH), economia de combustível ou consumo elétrico, inclua de **1 a 3 links externos contextuais** (`target="_blank" rel="noopener noreferrer"`, sem `nofollow`/`sponsored`) para fontes oficiais:
  - **CONTRAN / Senatran:** `https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao9962023.pdf`
  - **ANP:** `https://www.gov.br/anp/pt-br/assuntos/precos-e-defesa-da-concorrencia/precos`
  - **ANEEL:** `https://www.gov.br/aneel/pt-br/assuntos/tarifas`
  - **INMETRO:** `https://www.gov.br/inmetro/pt-br`
  - Manuais/documentação oficial do fabricante, quando aplicável.
- Nas calculadoras `#economia` e rodapés de fichas técnicas, inclua notas discretas (`text-[11px] text-brand-dim`) referenciando **ANP**, **ANEEL** e **INMETRO**, e liste todas as URLs oficiais citadas em `"citation"` no JSON-LD do `Article`.

## 7. Profundidade Editorial (First-Hand Experience & NEURONwriter 85+)
- Toda criação de conteúdo DEVE consultar palavras-chave LSI, termos de cabeçalho e perguntas NLP no **NEURONwriter via MCP**, garantindo **Content Score 85+**.
- Foque na intenção de busca de Fundo de Funil para Reviews/Rankings (pesquisa comercial e comparativos) e Meio/Topo de Funil educativo para Guias.
- **Proibido Thin Content:** A seção `#analise` deve ir além da ficha técnica, entregando análise prática de engenharia (relação peso × potência × tensão da bateria, comportamento em subidas, resposta de pneus/suspensão no asfalto brasileiro e leitura visual das fotos reais de compradores) e o grid `.glass` com os **3 Cards de Teste de Cenários Reais**:
  1. `Subidas e Aclives`
  2. `Asfalto Irregular e Chuva`
  3. `Rotina de Recarga e Guarda`

## 8. Conexão com Conteúdo Top of Funnel (`/guias` e Blog)
- Toda nova página de **Review ou Ranking** deve linkar contextualmente para pelo menos **1 a 2 páginas do hub `/guias`** (ex.: guia de CNH/CONTRAN 996, cuidado com bateria de lítio ou cálculo de gasto na conta de luz).
- Todo novo **Guia (`/guias`)** deve conter:
  - Breadcrumb (`Início > Guias > Título do Guia`), `<h1>` + TL;DR em bullets `.glass` (para Featured Snippets / AI Overviews), Índice navegável (TOC), tabelas comparativas e quadros de alerta (`border-orange-300 bg-orange-50`), **Contextual Callout Cards** direcionando o leitor para os Rankings e Reviews do mesmo silo, FAQ (`FAQPage`), Author Box + Schema `Person` (`Article`) e bloco `<!-- RELACIONADOS:INICIO -->`.

## 9. SEO Multimídia Avançado (Vídeos Hero e Alt Tags Contextuais)
- Sempre que a página tiver vídeo no Hero (YouTube embed ou `<video>` nativo), adicione logo abaixo do player a gaveta compacta `<details class="mt-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-brand-muted">` com `<summary class="cursor-pointer font-bold text-ink">📄 Ver resumo e destaques do vídeo</summary>` contendo 3 a 4 tópicos curtos (com minutagem/contexto visual) e injete o mesmo resumo na propriedade `"transcript"` do Schema `@type: "VideoObject"`.
- Todas as tags `alt` do produto e das galerias de compradores devem descrever o contexto visual real da imagem (ângulo, cor, painel, cesto, freio, cenário), sem repetição mecânica ou spam de palavras-chave (mantendo `aria-hidden="true"` e `alt=""` apenas nas duplicatas visuais de loop infinito `.animate-marquee`).

## 10. Seção de UGC `#duvidas-leitores`, Frescor Dinâmico & Rastreamento
- Toda página nova de review deve incluir, logo abaixo de `#faq`, a seção `<section id="duvidas-leitores" class="glass p-6 md:p-8 mb-10 scroll-mt-28">` intitulada `💬 Dúvidas de Compradores Respondidas por Leonardo Puertas`, contendo:
  - **3 cards de dúvidas práticas de cauda longa** específicas do modelo (ex.: calibragem em PSI e reposição de pneu/peças, peso máximo/garupa/subidas/estatura, aquecimento de carregador/bateria removível em apartamento), com iniciais, nome, cidade/UF, selo `✔ Dúvida Verificada da Comunidade`, pergunta em `<h3>` e resposta assinada por `Leonardo Puertas (Analista Chefe)` em `border-l-4 border-orange-500 bg-orange-50/50 p-4 rounded-r-xl`.
  - Gaveta `<details>` com formulário `[data-duvida-form data-produto="..."]`, feedback imediato em `[data-duvida-feedback]`, fallback para `/contato?assunto=...` e inclusão de `<script src="assets/js/duvidas-freshness.js" defer></script>` antes de `</body>`.
- **Frescor Editorial no Topo:** Mantenha no selo de oferta verificada do Hero `<time datetime="YYYY-MM-DD" data-freshness-date>DD/MM/AAAA</time>` destacando a revisão editorial recente sem adulterar datas históricas de captura de preço.
- **Preservação de Tracking e Afiliados:** Preserve rigorosamente todos os scripts e eventos (`gtag.js`, Google Ads, `gtag_report_conversion`, `gtagSendEvent`, `tdmAfiliado`, `enviar_duvida_produto`) e o atributo `rel="sponsored noopener"` (ou `rel="sponsored noopener noreferrer"`) em todos os links de afiliado (Mercado Livre / Amazon).

---

## 11. Esqueleto HTML Padrão de Página de Review
Sempre que criar uma página de review ou comparativo de produto, siga esta ordem estrutural:
1. Header com Logo "Tudo de Melhor" e navegação de categorias (incluindo `/guias`).
2. Breadcrumbs (`Início > Categoria > Nome do Produto`).
3. Selo de Oferta Verificada (`data-freshness-date`) + `<h1>` com Nome Exato do Modelo e variante/diferencial único.
4. Resumo Rápido (TL;DR) em 3 a 5 bullets diretos logo após a introdução.
5. Caixas de Veredito Rápido ("Nota Geral" de 0 a 10 e "Para quem é indicado" / "Destaque Principal").
6. Opiniões Reais (E-E-A-T): carrossel de fotos/vídeos de compradores reais com `alt` descritivo e dimensões explícitas.
7. Bloco de Prós e Contras (duas colunas responsivas, cabeçalhos limpos).
8. Tabela de Especificações Técnicas (com fonte oficial no rodapé).
9. Seção `#analise` em `<h2>`/`<h3>` + grid `.glass` com os 3 Cards de Teste de Cenários Reais + links para `/guias` e fontes oficiais.
10. Conclusão com parágrafo de fechamento direcionando explicitamente para o CTA de compra.
11. Botão de Oferta de Afiliado (Mercado Livre / Amazon) com tracking intacto.
12. FAQ Semântico (`#faq`) com `<h3 class="inline font-bold">` dentro de `<details><summary>` + Schema `FAQPage`.
13. Mural `#duvidas-leitores` (`💬 Dúvidas de Compradores Respondidas por Leonardo Puertas` + `<details>` de envio).
14. Author Box de Leonardo Puertas.
15. Bloco `<!-- RELACIONADOS:INICIO --> ... <!-- RELACIONADOS:FIM -->` dentro do mesmo silo temático.
16. Rodapé (`<footer>`) padronizado com os 4 pilares e `/guias`.

---

## 12. Capas Exclusivas do Blog (`/assets/produtos/BLOG/`) e QA (`validar-paginas.py`)
- **Diretório oficial e formato:** Toda capa de guia/blog (`<slug>.html`) deve residir em `/assets/produtos/BLOG/` em formato `.webp`, eliminando o reuso de imagens de `/assets/produtos/RANKING/...`.
  - **Prioridade 1 (Capa Exclusiva):** Existindo `/assets/produtos/BLOG/<slug>.webp`, vincule-a exclusivamente ao guia `<slug>.html`.
  - **Prioridade 2 (Coringa Temática):** Enquanto um guia não possuir capa própria, utilize uma imagem temática compatível de `/assets/produtos/BLOG/` do mesmo cluster.
- **Proporção e Anti-CLS:** Para unificar capas mistas (`16:9` e `4:3`) sem distorção, aplique `aspect-video w-full object-cover object-center` com os atributos explícitos `width` e `height` reais do arquivo tanto na capa do guia quanto na thumbnail correspondente em `guias.html`.
- **Sincronização Completa:** Sempre mantenha o mesmo caminho `/assets/produtos/BLOG/<arquivo>.webp` sincronizado em `<link rel="preload" as="image" ... fetchpriority="high">`, `<meta property="og:image">`, `<meta name="twitter:image">`, JSON-LD (`WebPage.primaryImageOfPage` e `Article.image`), `<img>` principal e `guias.html`.
- **Auditoria Contínua:** Execute `python validar-paginas.py` após qualquer criação ou alteração em guias para verificar:
  1. Imagens quebradas ou ausentes em `/assets/produtos/BLOG/`.
  2. Guias que ainda apontem para `/assets/produtos/RANKING/`.
  3. Imagens coringas compartilhadas entre múltiplos guias, listando o `<slug>.webp` futuro a gerar.
