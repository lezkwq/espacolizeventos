import {
  venue, address, cityLine, logo, privacyPath, title, description, heroDesktop, heroMobile, wideHero,
  infrastructure, navigation, gallery, categories, types, reviews, questions,
} from './data.mjs';
import { directContact } from './booking.mjs';

const external = 'target="_blank" rel="noopener noreferrer"';
const og = '/og-espaco-liz.png';
const ogAlt = 'Logotipo dourado do Espaço Liz Eventos sobre fundo preto';

const escapeHtml = (value) => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const logoImage = (alt = '', priority = false) =>
  `<img src="${logo}" width="640" height="646" alt="${alt}"${priority ? '' : ' loading="lazy"'}>`;
const links = (base = '') => navigation.map(([id, label]) => `<li><a href="${base}#${id}">${label}</a></li>`).join('');
const bookingButton = (label) => `<button class="button button-gold" type="button" data-booking>${label}</button>`;
const mapLink = (body, className = '') => `<a class="${className}" href="${escapeHtml(venue.map)}" ${external}>${body}</a>`;

function head({ origin, legal }) {
  const pageTitle = legal ? `Política de Privacidade | ${venue.name}` : title;
  const venueSchema = {
    '@context': 'https://schema.org', '@type': 'EventVenue', name: venue.name,
    address: { '@type': 'PostalAddress', streetAddress: venue.street, addressLocality: venue.city,
      addressRegion: venue.state, postalCode: venue.postalCode, addressCountry: 'BR' },
    geo: { '@type': 'GeoCoordinates', latitude: venue.latitude, longitude: venue.longitude },
    telephone: `+${venue.international}`, hasMap: venue.map, sameAs: [venue.instagram, venue.linktree],
    ...(origin && { url: origin + '/', image: origin + og }),
  };
  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${pageTitle}</title>
  <meta name="description" content="${description}">
  <meta name="robots" content="noindex, nofollow">
  <meta name="theme-color" content="#0e0d0b">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:site_name" content="${venue.name}">
  <meta property="og:image:alt" content="${ogAlt}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image:alt" content="${ogAlt}">
  ${origin ? `<link rel="canonical" href="${origin}${legal ? privacyPath : '/'}">
  <meta property="og:url" content="${origin}/">
  <meta property="og:image" content="${origin}${og}">
  <meta name="twitter:image" content="${origin}${og}">` : ''}
  <link rel="icon" type="image/png" sizes="16x16" href="/images/identidade/flor-16.png">
  <link rel="icon" type="image/png" sizes="32x32" href="/images/identidade/flor-32.png">
  <link rel="icon" type="image/png" sizes="512x512" href="/images/identidade/flor-512.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/images/identidade/flor-180.png">
  <link rel="preload" href="/fonts/aboreto.woff2" as="font" type="font/woff2" crossorigin>
  ${legal ? '' : `<link rel="preload" as="image" href="${heroDesktop}" media="${wideHero}" fetchpriority="high">
  <link rel="preload" as="image" href="${heroMobile}" media="not all and ${wideHero}" fetchpriority="high">`}
  <link rel="stylesheet" href="/styles.css">
  <script type="application/ld+json">${JSON.stringify(venueSchema)}</script>
  ${legal ? '' : '<script type="module" src="/main.mjs"></script>'}
</head>`;
}

function hero() {
  return `<header class="hero" id="inicio">
    <picture class="hero-media">
      <source media="${wideHero}" srcset="${heroDesktop}">
      <img src="${heroMobile}" width="720" height="1280" alt="Piscina com cascata do Espaço Liz ao entardecer" fetchpriority="high">
    </picture>
    <div class="hero-veil"></div>
    <nav class="desktop-nav" aria-label="Navegação principal"><ul>${links()}</ul></nav>
    <button type="button" class="menu-trigger button" aria-haspopup="dialog" aria-controls="menu">Menu</button>
    <div class="hero-content">
      <div class="hero-brand">${logoImage('', true)}</div>
      <h1>Seu evento em Redenção<span class="sr-only"> · ${venue.name}</span></h1>
      <p>Um espaço com piscina, área coberta e estrutura para reunir até ${venue.capacity} convidados.</p>
      ${bookingButton('Consultar uma data')}
    </div>
  </header>`;
}

function footer(legal = false) {
  return `<footer class="site-footer">
    <div class="footer-layout wrap">
      <a href="${legal ? '/' : '#inicio'}" class="footer-brand" aria-label="${venue.name}, início">${logoImage()}</a>
      <nav aria-label="Navegação do rodapé"><ul>${links(legal ? '/' : '')}</ul></nav>
      <ul class="footer-contact">
        <li><a href="${escapeHtml(directContact)}" ${external}>WhatsApp ${venue.phone}</a></li>
        <li><a href="${venue.instagram}" ${external}>Instagram ${venue.handle}</a></li>
        <li><a href="${venue.linktree}" ${external}>Linktree</a></li>
        <li>${mapLink(address)}</li>
      </ul>
    </div>
    <div class="footer-bottom wrap">
      <small>© ${new Date().getUTCFullYear()} ${venue.name}. Todos os direitos reservados.</small>
      <a href="${privacyPath}"${legal ? ' aria-current="page"' : ''}>Política de Privacidade</a>
    </div>
  </footer>`;
}

function structure() {
  return `<section id="estrutura" aria-labelledby="structure-title">
    <div class="section-heading wrap">
      <h2 id="structure-title" data-reveal>Conheça o espaço de perto</h2>
      <p>Da área coberta à piscina, veja como o Espaço Liz está preparado para receber sua comemoração.</p>
    </div>
    <div class="gallery" role="region" aria-label="Galeria da estrutura" tabindex="0">
      <div class="gallery-track" id="gallery-track">
        ${gallery.map(([file, caption, alt, focus]) => `<button type="button" class="gallery-slide" style="--focus:${focus}" aria-haspopup="dialog" aria-label="Ampliar foto: ${caption}" data-caption="${caption}">
          <img src="/images/estrutura/${file}.jpg" alt="${alt}" width="720" height="1280" loading="lazy" decoding="async" draggable="false">
          <span class="gallery-caption">${caption}</span>
        </button>`).join('')}
      </div>
      <button type="button" class="gallery-arrow previous" aria-label="Foto anterior" aria-controls="gallery-track" aria-disabled="true"></button>
      <button type="button" class="gallery-arrow next" aria-label="Próxima foto" aria-controls="gallery-track"></button>
    </div>
    <div class="structure-info wrap">
      <div class="facts"><p>Até ${venue.capacity} convidados</p><p>${venue.tables} mesas e ${venue.chairs} cadeiras</p></div>
      <p>${infrastructure}</p>
      <p>O espaço também conta com pergolado, redário, Wi-Fi, TV, freezer e cervejeira.</p>
    </div>
  </section>`;
}

function fields(input, label, control, hint = '') {
  return `<div class="field">
    <label for="field-${input}">${label}</label>
    ${control}
    ${hint ? `<small id="hint-${input}">${hint}</small>` : ''}
    <span class="error" id="error-${input}" aria-live="polite"></span>
  </div>`;
}

function dialogs() {
  return `<dialog id="menu" class="menu-dialog" aria-label="Menu">
    <div class="dialog-frame">
      <button class="close-button" type="button" data-close autofocus>Fechar</button>
      <nav aria-label="Navegação principal"><ul>${links()}</ul></nav>
    </div>
  </dialog>
  <dialog id="booking" class="booking-dialog" aria-labelledby="booking-title" aria-describedby="booking-intro">
    <div class="dialog-frame">
      <button class="close-button" type="button" data-close>Fechar</button>
      <h2 id="booking-title">Consultar uma data</h2>
      <p id="booking-intro">Informe os dados do seu evento para abrir a conversa no WhatsApp. Você pode revisar a mensagem antes de enviar.</p>
      <form id="booking-form" novalidate>
        ${fields('name', 'Nome', '<input id="field-name" name="name" autocomplete="name" required autofocus aria-describedby="error-name">')}
        ${fields('type', 'Tipo de evento', `<select id="field-type" name="type" required aria-describedby="error-type"><option value="">Selecione o tipo de evento</option>${types.map((type) => `<option>${type}</option>`).join('')}</select>`)}
        <div id="other-field" hidden>${fields('other', 'Qual tipo de evento?', '<input id="field-other" name="other" maxlength="100" aria-describedby="error-other">')}</div>
        ${fields('date', 'Data desejada', `<div class="date-controls">
          <input id="field-date" name="date" type="text" placeholder="DD/MM/AAAA" inputmode="numeric" autocomplete="off" required aria-describedby="error-date">
          <div class="calendar-control">
            <button id="calendar-trigger" type="button">Escolher no calendário</button>
            <input id="calendar-picker" type="date" tabindex="-1" aria-label="Data desejada no calendário">
          </div>
        </div>`)}
        <label class="check"><input name="unknown" type="checkbox"> Ainda não defini a data</label>
        ${fields('guests', 'Quantidade de convidados', '<input id="field-guests" name="guests" inputmode="numeric" required aria-describedby="hint-guests error-guests">', `Pode ser uma estimativa. O espaço recebe até ${venue.capacity} convidados.`)}
        <button class="button button-gold submit" type="submit">Continuar no WhatsApp</button>
        <p class="form-privacy">Ao continuar, você abre o WhatsApp com os dados preenchidos. A reserva depende da confirmação da equipe. <a href="${privacyPath}" ${external}>Política de Privacidade</a></p>
      </form>
    </div>
  </dialog>
  <dialog id="lightbox" class="lightbox" aria-labelledby="photo-caption">
    <div class="dialog-frame">
      <button class="close-button" type="button" data-close autofocus>Fechar</button>
      <figure><img alt=""><figcaption id="photo-caption"></figcaption></figure>
    </div>
  </dialog>`;
}

export function home(origin, embedUrl) {
  return `${head({ origin })}
<body>
  <a class="skip" href="#conteudo">Pular para o conteúdo</a>
  ${hero()}
  <main id="conteudo" tabindex="-1">
    <section id="o-espaco" class="intro wrap" aria-labelledby="intro-title">
      <figure data-reveal><img src="/images/estrutura/jardim-lounge.jpg" width="720" height="1280" loading="lazy" decoding="async" alt="Poltronas no jardim sob o pergolado de madeira, com a piscina ao fundo"></figure>
      <div class="intro-copy" data-reveal>
        <h2 id="intro-title">Um espaço para receber quem importa</h2>
        <p>Em Redenção, o Espaço Liz foi pensado para quem quer reunir a família, os amigos ou a equipe em um mesmo lugar. Temos área coberta para as mesas, jardim, piscina com cascata e um cantinho para as crianças brincarem.</p>
        <p>Você pode conhecer cada ambiente antes de escolher a data e planejar sua comemoração com calma.</p>
      </div>
    </section>
    ${structure()}
    <section id="eventos" class="events wrap" aria-labelledby="events-title">
      <div class="section-heading">
        <h2 id="events-title" data-reveal>O que você quer comemorar?</h2>
        <p>Escolha o tipo de evento que está planejando para consultar uma data com a gente.</p>
      </div>
      <div class="mosaic">
        ${categories.map(([label, file, type, focus]) => `<button type="button" data-booking="${type}" style="--focus:${focus}" aria-label="Consultar data para ${label.toLocaleLowerCase('pt-BR')}" aria-haspopup="dialog">
          <img src="/images/eventos/${file}.jpg" width="720" height="960" loading="lazy" decoding="async" alt="">
          <span>${label}</span>
        </button>`).join('')}
      </div>
    </section>
    <section id="avaliacoes" class="reviews" aria-labelledby="reviews-title">
      <div class="section-heading wrap">
        <h2 id="reviews-title" data-reveal>Quem já comemorou aqui</h2>
        <p class="rating">${venue.rating} de 5 no Google · ${venue.reviewsCount} avaliações</p>
      </div>
      <p class="review-source">Trechos de avaliações do Google</p>
      <div class="review-stage" aria-live="polite">
        ${reviews.map(([by, quote], i) => `<figure class="review" id="review-${i}"${i ? ' hidden' : ''}>
          <blockquote>“${quote}”</blockquote><figcaption>${by}</figcaption>
        </figure>`).join('')}
      </div>
      <div class="review-buttons" role="group" aria-label="Escolher avaliação">
        ${reviews.map(([by], i) => `<button type="button" aria-controls="review-${i}" aria-pressed="${i === 0}" aria-label="Avaliação de ${by}"></button>`).join('')}
      </div>
      ${mapLink('Veja as avaliações no Google', 'text-link')}
    </section>
    <section id="localizacao" aria-labelledby="location-title">
      <div class="section-heading location-heading wrap">
        <h2 id="location-title" data-reveal>Nossa localização</h2>
        <p>Estamos no bairro Santos Dumont, em Redenção. Venha conhecer o espaço antes de escolher a data do seu evento.</p>
        <address>${mapLink(`${venue.street}<br>${cityLine}`)}</address>
      </div>
      ${embedUrl ? `<div class="map" data-embed="${escapeHtml(embedUrl)}">
        <button class="button button-outline" type="button">Carregar mapa</button>
      </div>` : ''}
    </section>
    <section id="duvidas" class="faq wrap" aria-labelledby="faq-title">
      <h2 id="faq-title" data-reveal>Antes de escolher a data</h2>
      ${questions.map(([q, a], i) => `<div class="faq-item">
        <h3><button type="button" aria-controls="answer-${i}" aria-expanded="false">${q}<span aria-hidden="true">+</span></button></h3>
        <div class="answer" id="answer-${i}" inert><div><p>${a}</p></div></div>
      </div>`).join('')}
    </section>
    <section class="closing" aria-labelledby="closing-title">
      <div class="closing-layout wrap">
        <figure data-reveal><img src="/images/estrutura/jardim-caminho.jpg" width="720" height="1280" loading="lazy" decoding="async" alt="Caminho junto ao gramado, com palmeira e área coberta ao fundo"></figure>
        <div>
          <h2 id="closing-title">Já tem uma data em mente?</h2>
          <p>Conte pra gente o que você está planejando. Vamos conversar sobre a disponibilidade e os detalhes do seu evento.</p>
          ${bookingButton('Solicitar orçamento')}
        </div>
      </div>
    </section>
    <a class="whatsapp-float" href="${escapeHtml(directContact)}" aria-label="Falar com o Espaço Liz pelo WhatsApp" ${external} hidden>WhatsApp</a>
  </main>
  ${footer()}
  ${dialogs()}
</body>
</html>
`;
}

export function privacy(origin, copy) {
  const sections = copy.trim().split(/\n(?=\d+\. )/).map((block) => {
    const [heading, ...paragraphs] = block.split(/\r?\n/);
    return `<section><h2>${escapeHtml(heading)}</h2>${paragraphs.filter((paragraph) => paragraph.trim())
      .map((paragraph) => `<p>${escapeHtml(paragraph)
        .replace(venue.phone, `<a href="${escapeHtml(directContact)}" ${external}>${venue.phone}</a>`)
        .replace(address, mapLink(address))}</p>`).join('')}</section>`;
  });
  return `${head({ origin, legal: true })}
<body>
  <a class="skip" href="#conteudo">Pular para o conteúdo</a>
  <header class="legal-header"><div class="wrap">
    <a href="/" aria-label="${venue.name}, início">${logoImage('', true)}</a>
    <a href="/">Voltar ao site</a>
  </div></header>
  <main id="conteudo" class="legal wrap" tabindex="-1">
    <h1>Política de Privacidade</h1>
    <p class="legal-name">${venue.name}</p>
    ${sections.join('\n')}
  </main>
  ${footer(true)}
</body>
</html>
`;
}
