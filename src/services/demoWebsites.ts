import type { WebsiteDocument } from '../types/preview'

const demoLabel = '<div class="demo-label">Demonstration template</div>'

const safeAccent = (value: string) =>
  /^#[0-9a-f]{6}$/i.test(value) ? value : '#007BFF'

const baseStyles = `
*{box-sizing:border-box}
:root{--accent:#007BFF;--navy:#0A1633;--tan:#D2B48C;--paper:#f7f4ee;--ink:#17243a}
html{scroll-behavior:smooth}
body{margin:0;font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--ink);background:var(--paper)}
a{color:inherit;text-decoration:none}
button,input,textarea{font:inherit}
.demo-label{position:fixed;z-index:20;right:12px;bottom:12px;border:1px solid rgba(255,255,255,.35);border-radius:999px;padding:7px 10px;background:rgba(10,22,51,.88);color:#fff;font-size:9px;font-weight:800;letter-spacing:.06em;text-transform:uppercase}
nav{height:72px;display:flex;align-items:center;justify-content:space-between;padding:0 6%;border-bottom:1px solid rgba(10,22,51,.1);background:rgba(247,244,238,.94)}
.brand{display:flex;align-items:center;gap:9px;font-family:Georgia,"Times New Roman",serif;font-size:20px;font-weight:700}
.brand-mark{width:34px;height:34px;display:grid;place-items:center;border:1px solid var(--accent);border-radius:50%;color:var(--accent)}
.nav-links{display:flex;gap:22px;font-size:12px;font-weight:800}
.nav-links a:hover{color:var(--accent)}
.page{min-height:calc(100vh - 72px)}
.eyebrow{text-transform:uppercase;letter-spacing:.16em;font-size:10px;font-weight:900;color:var(--accent)}
h1,h2,h3{margin:0;font-family:Georgia,"Times New Roman",serif}
.button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;border-radius:999px;padding:0 18px;background:var(--accent);color:#fff;font-size:12px;font-weight:900}
.grid{display:grid;gap:18px}
.card{border:1px solid rgba(10,22,51,.1);border-radius:16px;background:#fff}
footer{display:flex;justify-content:space-between;gap:20px;padding:28px 6%;background:var(--navy);color:#fff;font-size:11px}
@media(max-width:620px){nav{height:62px}.nav-links{gap:10px;font-size:10px}.brand{font-size:16px}.brand-mark{width:28px;height:28px}.page{min-height:calc(100vh - 62px)}footer{flex-direction:column}}
`

const navMarkup = (
  title: string,
  links: Array<{ id: string; title: string }>,
) => `
<nav aria-label="Primary">
  <a class="brand" href="#home"><span class="brand-mark">A</span>${title}</a>
  <div class="nav-links">${links.map((link) => `<a href="#${link.id}">${link.title}</a>`).join('')}</div>
</nav>`

const script = (initialPage: string) => `
<script>
(() => {
  const allowed = ${'["home","about","services","products","portfolio","contact","insights"]'}
  const initial = ${JSON.stringify(initialPage)};
  const notify = () => {
    const raw = location.hash.replace('#','');
    const page = allowed.includes(raw) ? raw : 'home';
    parent.postMessage({type:'arthurs-preview:navigate', page}, '*');
  };
  addEventListener('hashchange', notify);
  if (!location.hash && allowed.includes(initial)) location.hash = initial;
  else notify();
})();
</script>`

const businessTemplate = (initialPage: string, accent: string) => `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; font-src data:; navigate-to 'self'"><style>${baseStyles}:root{--accent:${accent}}.hero{min-height:560px;display:grid;grid-template-columns:1.05fr .95fr;align-items:center;padding:4% 6%;background:linear-gradient(135deg,#f7f4ee 65%,#d9d1bd)}.hero h1{max-width:620px;font-size:clamp(48px,7vw,86px);line-height:.94;letter-spacing:-.05em}.hero p{max-width:520px;line-height:1.7}.hero-art{height:420px;border-radius:40% 55% 42% 58%;background:var(--accent);box-shadow:inset -30px -20px 60px rgba(10,22,51,.18)}.section{padding:70px 6%}.section h2{font-size:clamp(34px,5vw,58px)}.services{grid-template-columns:repeat(3,1fr)}.service{padding:24px}.service span{color:var(--accent);font-size:11px;font-weight:900}.about{grid-template-columns:1fr 1fr;align-items:center;background:#fff}.portrait{height:360px;border-radius:18px;background:linear-gradient(135deg,var(--tan),var(--accent))}.testimonials{grid-template-columns:repeat(3,1fr)}.testimonial{padding:20px}.contact{background:var(--navy);color:#fff}.contact input,.contact textarea{width:100%;border:1px solid rgba(255,255,255,.18);border-radius:8px;margin:7px 0;padding:12px;background:rgba(255,255,255,.08);color:#fff}@media(max-width:620px){.hero{min-height:520px;grid-template-columns:1fr}.hero h1{font-size:48px}.hero-art{display:none}.services,.testimonials,.about{grid-template-columns:1fr}.section{padding:48px 6%}}@media(max-width:390px){.nav-links a:nth-child(n+3){display:none}}</style></head><body>
${navMarkup('North & Finch', [{id:'home',title:'Home'},{id:'about',title:'About'},{id:'services',title:'Services'},{id:'contact',title:'Contact'}])}
${initialPage === 'home' ? `<main class="page"><section class="hero"><div><span class="eyebrow">Independent advisory</span><h1>Make the next move feel inevitable.</h1><p>Clear strategy, thoughtful design, and practical guidance for businesses ready to grow with purpose.</p><a class="button" href="#services">Explore services</a></div><div class="hero-art"></div></section></main>` : ''}
${initialPage === 'about' ? `<main class="page"><section class="section about grid"><div><span class="eyebrow">Our story</span><h2>Built around people and lasting progress.</h2><p>North & Finch brings senior experience to ambitious small teams, with direct partnership and thoughtful execution.</p></div><div class="portrait"></div></section><section class="section"><h2>What clients say</h2><div class="grid testimonials"><article class="card testimonial"><p>“The clearest strategic partner we have worked with.”</p></article><article class="card testimonial"><p>“Their process gave our whole team confidence.”</p></article><article class="card testimonial"><p>“We left with a plan people could actually use.”</p></article></div></section></main>` : ''}
${initialPage === 'services' ? `<main class="page"><section class="section"><span class="eyebrow">Capabilities</span><h2>Services with a clear outcome.</h2><div class="grid services"><article class="card service"><span>01</span><h3>Brand strategy</h3><p>Position, message, and creative direction.</p></article><article class="card service"><span>02</span><h3>Digital experiences</h3><p>Websites and tools built for real people.</p></article><article class="card service"><span>03</span><h3>Growth planning</h3><p>Practical programs that keep teams moving.</p></article></div></section></main>` : ''}
${initialPage === 'contact' ? `<main class="page"><section class="section contact"><span class="eyebrow">Start a conversation</span><h2>Tell us what you are building.</h2><form onsubmit="event.preventDefault()"><input aria-label="Name" placeholder="Name"><input aria-label="Email" type="email" placeholder="Email"><textarea aria-label="Project" placeholder="Project"></textarea><button class="button" type="submit">Send inquiry</button></form></section></main>` : ''}
<footer><strong>North & Finch</strong><span>Strategy · Design · Growth</span></footer>${demoLabel}${script(initialPage)}</body></html>`

const storeTemplate = (initialPage: string, accent: string) => `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; font-src data:; navigate-to 'self'"><style>${baseStyles}:root{--accent:${accent}}.hero-store{min-height:520px;display:grid;grid-template-columns:1fr 1fr;align-items:center;padding:5% 6%;background:#e9e1d3}.hero-store h1{font-size:clamp(44px,7vw,82px);line-height:.96}.store-art{height:420px;border-radius:20px;background:linear-gradient(135deg,var(--accent),#0A1633)}.promos{grid-template-columns:1.4fr 1fr}.promo{min-height:220px;padding:24px}.products{grid-template-columns:repeat(4,1fr)}.product{overflow:hidden}.product-image{height:220px;background:linear-gradient(135deg,#d2b48c,var(--accent))}.product-copy{padding:14px}.product-copy span{color:var(--accent);font-weight:900}@media(max-width:620px){.hero-store{grid-template-columns:1fr}.store-art{display:none}.promos,.products{grid-template-columns:1fr 1fr}.product-image{height:150px}}@media(max-width:390px){.nav-links a:nth-child(n+3){display:none}.products{grid-template-columns:1fr}}</style></head><body>
${navMarkup('Atelier Goods', [{id:'home',title:'Shop'},{id:'products',title:'Collections'},{id:'about',title:'About'},{id:'contact',title:'Contact'}])}
${initialPage === 'home' ? `<main class="page"><section class="hero-store"><div><span class="eyebrow">Seasonal collection</span><h1>Objects for everyday rituals.</h1><p>Thoughtful materials, quiet forms, and lasting quality.</p><a class="button" href="#products">Shop the collection</a></div><div class="store-art"></div></section></main>` : ''}
${initialPage === 'products' ? `<main class="page"><section class="section"><span class="eyebrow">The collection</span><h2>Made for your everyday.</h2><div class="grid products"><article class="card product"><div class="product-image"></div><div class="product-copy"><h3>Stoneware Set</h3><span>$68</span></div></article><article class="card product"><div class="product-image"></div><div class="product-copy"><h3>Linen Throw</h3><span>$94</span></div></article><article class="card product"><div class="product-image"></div><div class="product-copy"><h3>Brass Vessel</h3><span>$42</span></div></article><article class="card product"><div class="product-image"></div><div class="product-copy"><h3>Table Journal</h3><span>$28</span></div></article></div></section></main>` : ''}
${initialPage === 'about' ? `<main class="page"><section class="section"><span class="eyebrow">Our approach</span><h2>Useful, beautiful, responsibly made.</h2><div class="grid promos"><article class="card promo"><h3>Natural materials</h3><p>Selected for durability and a gentler footprint.</p></article><article class="card promo"><h3>Small batches</h3><p>Made in considered quantities by trusted partners.</p></article></div></section></main>` : ''}
${initialPage === 'contact' ? `<main class="page"><section class="section contact"><span class="eyebrow">Customer care</span><h2>How can we help?</h2><p>Orders, returns, and product questions.</p><a class="button" href="mailto:hello@example.com">Contact the store</a></section></main>` : ''}
<footer><strong>Atelier Goods</strong><span>Objects for everyday rituals</span></footer>${demoLabel}${script(initialPage)}</body></html>`

const portfolioTemplate = (initialPage: string, accent: string) => `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; font-src data:; navigate-to 'self'"><style>${baseStyles}:root{--accent:${accent}}nav{background:#0A1633;color:#fff;border:0}.hero-portfolio{min-height:520px;display:grid;place-items:center;text-align:center;padding:8%;background:var(--navy);color:#fff}.hero-portfolio h1{font-size:clamp(54px,9vw,112px);line-height:.86}.hero-portfolio h1 em{color:var(--accent);font-weight:400}.gallery{grid-template-columns:repeat(3,1fr);padding:60px 6%}.project{min-height:280px;position:relative;overflow:hidden;border-radius:14px;background:linear-gradient(135deg,var(--accent),#d2b48c)}.project:nth-child(2){margin-top:42px}.project:nth-child(3){margin-top:84px}.project span{position:absolute;left:16px;bottom:14px;color:#fff;font-weight:900}.about{grid-template-columns:1fr 1fr}.contact{text-align:center;background:var(--accent);color:#fff}@media(max-width:620px){.gallery{grid-template-columns:1fr}.project:nth-child(n){margin-top:0}.hero-portfolio h1{font-size:54px}.about{grid-template-columns:1fr}}@media(max-width:390px){.nav-links a:nth-child(n+3){display:none}}</style></head><body>
${navMarkup('Mira Creative', [{id:'home',title:'Work'},{id:'portfolio',title:'Projects'},{id:'about',title:'About'},{id:'contact',title:'Contact'}])}
${initialPage === 'home' ? `<main class="page"><section class="hero-portfolio"><div><span class="eyebrow">Independent creative studio</span><h1>Ideas made <em>visible.</em></h1></div></section></main>` : ''}
${initialPage === 'portfolio' ? `<main class="page"><section class="grid gallery"><article class="project"><span>Monument Magazine</span></article><article class="project"><span>Field Notes</span></article><article class="project"><span>Common Ground</span></article></section></main>` : ''}
${initialPage === 'about' ? `<main class="page"><section class="section about grid"><div><span class="eyebrow">Mira Chen</span><h2>Art direction, identity, and digital stories.</h2></div><p>Mira is an independent creative director partnering with culture-led brands and thoughtful founders.</p></section></main>` : ''}
${initialPage === 'contact' ? `<main class="page"><section class="section contact"><span class="eyebrow">Available for select projects</span><h2>Let’s create something memorable.</h2><a class="button" href="mailto:hello@example.com" style="background:#0A1633;margin-top:18px">Start a project</a></section></main>` : ''}
<footer><strong>Mira Creative</strong><span>Independent creative studio</span></footer>${demoLabel}${script(initialPage)}</body></html>`

const escapeGeneratedText = (value: string) =>
  value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }
    return entities[character]
  })

const generatedWebsite = (document: WebsiteDocument, activePage: string) => {
  const content = document.content
  if (!content) return null

  const escape = (value: unknown, fallback: string, maxLength = 360) =>
    escapeGeneratedText(
      typeof value === 'string' ? value.slice(0, maxLength) : fallback,
    )
  const list = (value: unknown, fallback: string[], max: number) =>
    (Array.isArray(value) ? value : fallback)
      .filter((item): item is string => typeof item === 'string')
      .slice(0, max)
      .map((item) => escape(item, '', 240))
  const safePages = (Array.isArray(document.pages) ? document.pages : [])
    .filter(
      (page) =>
        Boolean(page) &&
        typeof page === 'object' &&
        ['home', 'about', 'services', 'products', 'portfolio', 'contact', 'insights'].includes(page.id) &&
        typeof page.title === 'string',
    )
  const pages = safePages.length
    ? safePages
    : [{ id: 'home', title: 'Home', path: '/home' }]
  const page = pages.some((item) => item.id === activePage)
    ? activePage
    : 'home'
  const accent = /^#[0-9a-f]{6}$/i.test(document.accent)
    ? document.accent
    : '#007BFF'
  const title = escape(document.title, 'Website preview', 80)
  const tagline = escape(content.tagline, 'A website preview', 100)
  const heroTitle = escape(content.heroTitle, 'A thoughtful website concept', 140)
  const heroDescription = escape(content.heroDescription, 'A responsive website draft based on your direction.')
  const aboutTitle = escape(content.aboutTitle, 'About us', 120)
  const aboutDescription = escape(content.aboutDescription, 'A clear story shaped around your goals.')
  const cta = escape(content.ctaLabel, 'Get in touch', 48)
  const services = list(content.services, ['Creative strategy', 'Digital experiences'], 4)
  const testimonials = list(content.testimonials, ['Thoughtful work and a clear process.'], 3)
  const portfolioItems = list(content.portfolioItems, ['Featured project'], 6)
  const products = (Array.isArray(content.products) ? content.products : [])
    .filter(
      (item): item is { name: string; price: string } =>
        Boolean(item) &&
        typeof item.name === 'string' &&
        typeof item.price === 'string',
    )
    .slice(0, 6)
  const escapedProducts = products.map(
    (item) =>
      `<article class="card"><div class="art"></div><h3>${escape(item.name, 'Product', 80)}</h3><span>${escape(item.price, 'Ask for price', 40)}</span></article>`,
  )
  const section = page === 'home'
    ? `<section class="hero"><span class="eyebrow">${tagline}</span><h1>${heroTitle}</h1><p>${heroDescription}</p><a class="button" href="#${pages.find((item) => ['services', 'products', 'portfolio', 'contact'].includes(item.id))?.id ?? 'contact'}">${cta}</a></section>`
    : page === 'about'
      ? `<section class="section"><span class="eyebrow">${tagline}</span><h1>${aboutTitle}</h1><p>${aboutDescription}</p><div class="grid">${testimonials.map((item) => `<article class="card"><p>“${item}”</p></article>`).join('')}</div></section>`
      : page === 'services'
        ? `<section class="section"><span class="eyebrow">${tagline}</span><h1>${aboutTitle}</h1><div class="grid">${services.map((item) => `<article class="card"><span class="eyebrow">Service</span><h2>${item}</h2><p>${heroDescription}</p></article>`).join('')}</div></section>`
        : page === 'products'
          ? `<section class="section"><span class="eyebrow">${tagline}</span><h1>${aboutTitle}</h1><div class="grid">${escapedProducts.join('')}</div></section>`
          : page === 'portfolio'
            ? `<section class="section"><span class="eyebrow">${tagline}</span><h1>${aboutTitle}</h1><div class="grid">${portfolioItems.map((item) => `<article class="card project"><span>${item}</span></article>`).join('')}</div></section>`
            : page === 'contact'
              ? `<section class="section contact"><span class="eyebrow">${tagline}</span><h1>${heroTitle}</h1><p>${heroDescription}</p><form onsubmit="event.preventDefault()"><label>Name<input aria-label="Name" placeholder="Name"></label><label>Email<input aria-label="Email" type="email" placeholder="Email"></label><label>Project<textarea aria-label="Project" placeholder="Tell us what you need"></textarea></label><button class="button" type="submit">${cta}</button></form></section>`
              : `<section class="section"><span class="eyebrow">${tagline}</span><h1>${aboutTitle}</h1><p>${aboutDescription}</p></section>`
  const nav = pages
    .map(
      (item) =>
        `<a href="#${item.id}">${escape(item.title, 'Page', 40)}</a>`,
    )
    .join('')

  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; font-src data:; navigate-to 'self'"><style>
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:#f7f4ee;color:#17243a;font:16px/1.6 Inter,ui-sans-serif,system-ui,sans-serif}a{color:inherit;text-decoration:none}nav{min-height:68px;display:flex;align-items:center;justify-content:space-between;gap:18px;padding:12px 6%;background:#0A1633;color:#fff}.brand{font:700 20px Georgia,serif}.nav-links{display:flex;gap:18px;flex-wrap:wrap;font-size:13px;font-weight:700}.nav-links a:hover{color:${accent}}.hero{min-height:62vh;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding:8% 10%;background:linear-gradient(135deg,#fff 55%,#e9e1d3)}h1,h2,h3{font-family:Georgia,serif;line-height:1.08}h1{max-width:900px;margin:12px 0;font-size:clamp(42px,8vw,88px);letter-spacing:-.04em}h2{font-size:clamp(24px,4vw,36px)}p{max-width:680px}.eyebrow{text-transform:uppercase;letter-spacing:.14em;font-size:11px;font-weight:900;color:${accent}}.button{display:inline-flex;margin-top:18px;padding:12px 20px;border-radius:999px;background:${accent};color:#fff;font-weight:800}.section{min-height:55vh;padding:7% 8%}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:18px;margin-top:28px}.card{padding:22px;border:1px solid #e1ded7;border-radius:16px;background:#fff}.art{height:160px;margin-bottom:14px;border-radius:10px;background:linear-gradient(135deg,${accent},#D2B48C)}.project{min-height:220px;display:flex;align-items:flex-end;color:#fff;background:linear-gradient(135deg,${accent},#0A1633)}.contact{background:#0A1633;color:#fff}.contact form{max-width:560px;display:grid;gap:12px}.contact input,.contact textarea{display:block;width:100%;margin-top:5px;padding:11px;border:1px solid #69748c;border-radius:8px;background:#162341;color:#fff}.contact .eyebrow{color:#D2B48C}footer{padding:24px 8%;background:#0A1633;color:#fff}.demo-label{position:fixed;right:12px;bottom:12px;padding:7px 10px;border-radius:999px;background:#0A1633;color:#fff;font-size:9px;font-weight:800;letter-spacing:.06em;text-transform:uppercase}@media(max-width:620px){nav{align-items:flex-start;flex-direction:column}.nav-links{gap:10px}.hero{min-height:54vh;padding:12% 7%}.section{padding:12% 7%}}
</style></head><body><nav><a class="brand" href="#home">${title}</a><div class="nav-links">${nav}</div></nav><main>${section}</main><footer>${title} · Preview draft</footer><div class="demo-label">AI-generated preview · not deployed</div>${script(page)}</body></html>`
}

export const renderDemoWebsite = (
  document: WebsiteDocument,
  activePage: string,
) => {
  const pageIds = new Set([
    'home',
    'about',
    'services',
    'products',
    'portfolio',
    'contact',
    'insights',
  ])
  const pages = Array.isArray(document.pages)
    ? document.pages
        .filter(
          (page) =>
            Boolean(page) &&
            typeof page === 'object' &&
            pageIds.has(page.id) &&
            typeof page.title === 'string',
        )
        .map((page) => ({
          id: page.id,
          title: page.title.slice(0, 40),
          path: `/${page.id}`,
        }))
    : []
  const safeDocument = {
    ...document,
    pages,
    accent: safeAccent(document.accent),
  }
  const page = pages.some((item) => item.id === activePage)
    ? activePage
    : 'home'
  const generated = generatedWebsite(safeDocument, page)
  if (generated) return generated

  if (safeDocument.templateId === 'store') {
    return storeTemplate(page, safeDocument.accent)
  }
  if (safeDocument.templateId === 'portfolio') {
    return portfolioTemplate(page, safeDocument.accent)
  }
  return businessTemplate(page, safeDocument.accent)
}
