import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const root = process.cwd();
const read = (path) => readFileSync(`${root}/${path}`, 'utf8');
const home = read('mirror/pages/home.html');
const blogsSource = read('mirror/pages/blogs.html');

const ensure = (path) => mkdirSync(dirname(`${root}/${path}`), { recursive: true });
const write = (path, content) => {
  ensure(path);
  writeFileSync(`${root}/${path}`, content);
};

const decode = (value = '') =>
  value
    .replace(/&amp;/g, '&')
    .replace(/&#039;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, ' ')
    .replace(/&pound;/g, '£');

const text = (value = '') => decode(value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim());
const cleanParagraph = (html = '') =>
  html
    .replace(/\sclass="[^"]*"/g, '')
    .replace(/\sstyle="[^"]*"/g, '')
    .replace(/\sdata-[^=]+="[^"]*"/g, '')
    .replace(/\s+/g, ' ')
    .replace(/> </g, '><')
    .trim();

const imgPath = (src) => {
  if (!src) return '';
  return src
    .replace('https://www.terryfisher.com/images/', 'assets/images/')
    .replace('https://terryfisher.com/images/', 'assets/images/')
    .replace('images/popup-images/', 'assets/images/popup-images/');
};

const uploadPath = (src) => src.replace(/^\/?uploads\//, 'assets/uploads/');

const getBlockById = (html, id) => {
  const start = html.indexOf(`id="${id}"`);
  if (start === -1) throw new Error(`Missing ${id}`);
  const next = html.indexOf('<!-- Home Logo Modal', start + 1);
  return html.slice(start, next === -1 ? undefined : next);
};

const modal = (id) => {
  const block = getBlockById(home, id);
  const image = block.match(/<img src="([^"]+)"/)?.[1] ?? '';
  const title = text(block.match(/<h1 class="logomodaltitle1">([\s\S]*?)<\/h1>/)?.[1] ?? '');
  const category = text(block.match(/<h4 class="logomodal-sub-title">([\s\S]*?)<\/h4>/)?.[1] ?? '');
  const paragraphs = [...block.matchAll(/<p class="logomodaltext1">([\s\S]*?)<\/p>/g)].map((m) => cleanParagraph(`<p>${m[1]}</p>`));
  const rawUrl = block.match(/popup-btn[\s\S]*?<a[^>]+href="([^"]+)"/)?.[1] ?? '';
  const website = rawUrl.startsWith('javascript') ? '' : rawUrl;
  return { title, category, popupImage: imgPath(image), paragraphs, website };
};

const companySeeds = [
  ['Centtrip', 'Tech', 'technology', 'assets/images/centtrip-home.webp', 'logomodal1'],
  ['Craft Irish Whiskey', 'Food & drink', 'food-drink', 'assets/images/craft-irish-whiskey-home.webp', 'logomodal13'],
  ['David Henty', 'Art', 'art', 'assets/images/david-henty-home.webp', 'logomodal2'],
  ['Genio', 'Food & drink', 'food-drink', 'assets/images/genio-home.webp', 'logomodal3'],
  ['Going Places', 'Travel', 'travel', 'assets/images/going-places-home.webp', 'logomodal8'],
  ['Gold Medal', 'Travel', 'travel', 'assets/images/gold-medal-home.webp', 'logomodal9'],
  ['Huddersfield Town', 'Sport', 'sport', 'assets/images/huddersfield-hpme.webp', 'logomodal14'],
  ['Hangar X', 'Investment', 'investment', 'assets/images/hangarx-home.webp', 'logomodal15'],
  ['Ingame', 'Sport', 'sport', 'assets/images/ingame-home.webp', 'logomodal6'],
  ['Leeds United', 'Sport', 'sport', 'assets/images/leeds-home.webp', 'logomodal16'],
  ['Mapperarti', 'Travel', 'travel', 'assets/images/mapperarti-home.webp', 'logomodal12'],
  ['Netflights', 'Travel', 'travel', 'assets/images/netflights-home.webp', 'logomodal10'],
  ['OH4', 'Energy', 'energy', 'assets/images/oh4-home.webp', 'logomodal7'],
  ['SurgEase', 'Health', 'health', 'assets/images/surgease-home.webp', 'logomodal5'],
  ['Thomas Cook', 'Travel', 'travel', 'assets/images/thomas-cook-home.webp', 'logomodal4'],
  ['Voisey', 'Tech', 'technology', 'assets/images/voisey-home.webp', 'logomodal11'],
  ['Whiskey & Wealth Club', 'Food & drink', 'food-drink', 'assets/images/wwc-home.webp', 'logomodal17'],
];

const companies = companySeeds.map(([name, category, filter, image, id]) => {
  const detail = modal(id);
  return {
    name,
    modalTitle: detail.title,
    category,
    filter,
    image,
    popupImage: detail.popupImage,
    paragraphs: detail.paragraphs,
    website: detail.website,
  };
});

companies.push({
  name: 'V1 Energy',
  modalTitle: 'V1 Energy',
  category: 'Energy',
  filter: 'energy',
  image: 'assets/companies/v1-energy.png',
  popupImage: 'assets/companies/v1-energy.png',
  paragraphs: [
    '<p>V1 Energy Solutions is a high-performance energy efficiency technology platform for commercial and industrial buildings. Combining advanced monitoring with intelligent optimisation, V1 helps organisations cut energy consumption, reduce operating costs and lower their carbon footprint — without disrupting day-to-day operations. The platform gives businesses real-time visibility and a clear, measurable roadmap toward stronger ESG performance and sustainable, long-term returns.</p>',
  ],
  website: 'https://v1-energy.com',
  review: 'New supplied blurb - flagged for review.',
});

const blogMatches = [...blogsSource.matchAll(/<a href="https:\/\/www\.terryfisher\.com\/blog-detail\/([^"]+)"\s+class="blogs-listing-item[\s\S]*?<img src="([^"]+)" alt="([^"]*)"[\s\S]*?<h1 class="blogs-listing-item-title-1">([^<]+)<\/h1>\s*<p class="blogs-listing-item-brief-1">([\s\S]*?)<\/p>/g)];
const blogs = blogMatches.map((m) => ({
  slug: m[1],
  liveUrl: `https://www.terryfisher.com/blog-detail/${m[1]}`,
  image: uploadPath(m[2]),
  title: decode(m[4].trim()),
  brief: text(m[5]),
}));

const latestBlogs = blogs.slice(0, 9);
const localBlogHref = (slug) => `blog-detail/${slug}.html`;

const nav = (active = '') => `
<header class="site-header">
  <a class="brand" href="index.html"><img src="assets/images/logo.png" alt="Terry Fisher" width="200" height="53"></a>
  <button class="nav-toggle" type="button" aria-label="Toggle navigation" aria-expanded="false"><span></span><span></span></button>
  <nav class="site-nav" aria-label="Main navigation">
    ${[
      ['Home', 'index.html', 'home'],
      ['About Terry', 'about.html', 'about'],
      ['Podcasts', 'podcasts.html', 'podcasts'],
      ['Insights', 'blogs.html', 'blogs'],
      ['Art', 'art.html', 'art'],
    ].map(([label, href, key]) => `<a ${active === key ? 'aria-current="page"' : ''} href="${href}">${label}</a>`).join('')}
  </nav>
  <a class="button header-cta" href="contact.html">Contact Terry</a>
</header>`;

const footer = `
<footer class="footer">
  <div class="footer-grid">
    <div>
      <h2>Main menu</h2>
      <a href="index.html">Home</a>
      <a href="about.html">About Terry</a>
      <a href="contact.html">Contact</a>
      <a href="blogs.html">Insights</a>
      <a href="art.html">Art</a>
    </div>
    <div>
      <h2>Legal policies</h2>
      <a href="https://www.terryfisher.com/terms">Terms & conditions</a>
      <a href="https://www.terryfisher.com/privacy-policy">Privacy policy</a>
      <a href="https://www.terryfisher.com/cookie-policy">Cookie policy</a>
    </div>
    <div class="footer-contact">
      <h2>Contact Terry</h2>
      <p>If you'd like more information <br> or want to chat with Terry, don't <br> hesitate to send us an email.</p>
      <p><strong>e:</strong> <a href="mailto:terry@terryfisher.com">terry@terryfisher.com</a></p>
      <h2>Follow Terry</h2>
      <div class="socials">
        <a href="https://www.linkedin.com/in/terryfisherinvestor/" target="_blank" rel="noreferrer">LinkedIn</a>
        <a href="https://www.instagram.com/tfish_" target="_blank" rel="noreferrer">Instagram</a>
      </div>
    </div>
  </div>
  <div class="copyright">©2025 Terry Fisher - all rights reserved</div>
</footer>`;

const featured = `
<section class="section featured-strip" aria-labelledby="featured-title">
  <div class="section-head centered">
    <h2 id="featured-title">As featured on</h2>
  </div>
  <div class="featured-logos">
    ${Array.from({ length: 10 }, (_, i) => `<img src="assets/images/featured-logo${i + 1}.webp" alt="As featured on" loading="lazy">`).join('')}
  </div>
</section>`;

const latestNews = `
<section class="section latest-news dark" aria-labelledby="latest-title">
  <div class="section-head">
    <h2 id="latest-title">The latest news, articles and insights from Terry</h2>
  </div>
  <div class="latest-grid">
    ${latestBlogs.map((blog) => `
      <a class="article-card" href="${localBlogHref(blog.slug)}">
        <img src="${blog.image}" alt="${blog.title.replace(/"/g, '&quot;')}" loading="lazy">
        <h3>${blog.title}</h3>
      </a>`).join('')}
  </div>
  <a class="button ghost-light" href="blogs.html">View all blogs</a>
</section>`;

const page = ({ title, active, description, body }) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="assets/images/main-banner.webp">
  <link rel="icon" href="assets/images/favicon.png">
  <link rel="stylesheet" href="assets/css/styles.css">
</head>
<body>
${nav(active)}
<main>
${body}
</main>
${footer}
<script src="assets/data/portfolio.js"></script>
<script src="assets/js/main.js"></script>
</body>
</html>`;

const portfolioSection = `
<section class="section portfolio-section" id="portfolio" aria-labelledby="portfolio-title">
  <div class="section-head centered">
    <h2 id="portfolio-title">Leading global brands to success</h2>
  </div>
  <div class="filter-bar" role="tablist" aria-label="Portfolio categories">
    ${[
      ['all', 'All'],
      ['travel', 'Travel'],
      ['art', 'Art'],
      ['health', 'Health'],
      ['food-drink', 'Food & drink'],
      ['sport', 'Sport'],
      ['energy', 'Energy'],
      ['technology', 'Tech'],
      ['investment', 'Investment'],
    ].map(([value, label], index) => `<button class="filter-button${index === 0 ? ' is-active' : ''}" type="button" data-filter="${value}">${label}</button>`).join('')}
  </div>
  <div class="portfolio-grid" data-portfolio-grid></div>
</section>
<dialog class="company-modal" data-company-modal aria-labelledby="modal-title">
  <button class="modal-close" type="button" aria-label="Close" data-modal-close>×</button>
  <div class="modal-layout">
    <img data-modal-image alt="">
    <div class="modal-copy">
      <p class="eyebrow" data-modal-category></p>
      <h2 id="modal-title" data-modal-title></h2>
      <div data-modal-body></div>
      <a class="button" data-modal-link target="_blank" rel="noreferrer">Visit website</a>
    </div>
  </div>
</dialog>`;

write('assets/data/portfolio.js', `window.portfolioCompanies = ${JSON.stringify(companies, null, 2)};\n`);

write('index.html', page({
  title: 'Terry Fisher',
  active: 'home',
  description: 'Terry Fisher is a serial angel investor, business scale up mentor, Non-Exec Director and board-level advisor.',
  body: `
<section class="hero">
  <img src="assets/images/main-banner.webp" alt="Terry Fisher" class="hero-image">
  <div class="hero-copy reveal">
    <p class="eyebrow">Say hello to</p>
    <h1>Terry Fisher</h1>
    <ul>
      <li>Serial Angel Investor</li>
      <li>Business Scale Up Mentor</li>
      <li>Non-Exec Director</li>
      <li>Board-Level Advisor</li>
    </ul>
  </div>
</section>
<section class="section track-record" aria-labelledby="track-title">
  <div class="section-head centered"><h2 id="track-title">A track record that speaks for itself</h2></div>
  <div class="stats-grid">
    <article><img src="assets/images/track-record-box-icons-1.png" alt=""><h3>Most recent exit <span>sold to Snapchat</span></h3></article>
    <article><img src="assets/images/track-record-box-icons-2.png" alt=""><h3>CEO of 2 x Billion <span>Dollar Businesses</span></h3></article>
    <article><img src="assets/images/track-record-box-icons-3.png" alt=""><h3>Six successful <span>business exits</span></h3></article>
  </div>
</section>
<section class="section split dark bio-block">
  <img src="assets/images/terry-fisher.webp" alt="terry fisher" loading="lazy">
  <div class="copy-stack">
    <h2>Having been the CEO of 2 x multi-billion dollar brands, created 6 successful exits and still having an active role in 10+ start up / scale up ventures at any given time Terry Fisher is a serial entrepreneur with unrivalled cross-sector experience.</h2>
    <p>Terry is an in-demand board-level advisor and NED as well as renowned disruptive industry leader whose out of the box thinking has led to him gaining real-world expertise as a Founder, CEO and Investor across the travel, publishing, social media, sport, art, property, wellness, Fintech, eSports, FMCG, advertising and communication sectors.</p>
    <p>Clients range from scale up founders of fast-growth brands to established business who need deep multi-national business development expertise in Non-Exec Director positions on their board.</p>
  </div>
</section>
<section class="section dark chart-section">
  <div class="section-head centered"><h2>Career highlights</h2></div>
  <img src="assets/images/career-highlights-chart.webp" alt="Career Highlights" loading="lazy">
</section>
<section class="section current-project spotlight-project v1-project">
  <div class="section-head centered"><h2>Learn more about Terry’s current <br> projects and investments</h2></div>
  <div class="split v1-feature">
    <div class="copy-stack">
      <p class="eyebrow">Current projects</p>
      <h2>V1 Energy Solutions</h2>
      <p>V1 Energy Solutions is a high-performance energy efficiency technology platform for commercial and industrial buildings. Combining advanced monitoring with intelligent optimisation, V1 helps organisations cut energy consumption, reduce operating costs and lower their carbon footprint — without disrupting day-to-day operations. The platform gives businesses real-time visibility and a clear, measurable roadmap toward stronger ESG performance and sustainable, long-term returns.</p>
      <a class="button" href="https://v1-energy.com/" target="_blank" rel="noreferrer">Visit v1-energy.com</a>
    </div>
    <div class="v1-visual" aria-label="V1 Energy">
      <div class="v1-logo-card">
        <img src="assets/companies/v1-energy.png" alt="V1 Energy" loading="lazy">
      </div>
      <div class="v1-signal-grid" aria-hidden="true">
        <span>Advanced monitoring</span>
        <span>Intelligent optimisation</span>
        <span>Stronger ESG performance</span>
      </div>
    </div>
  </div>
</section>
${portfolioSection}
${latestNews}
${featured}`,
}));

write('about.html', page({
  title: 'About - Terry Fisher',
  active: 'about',
  description: 'Discover the story of Terry Fisher, a British entrepreneur and investor behind multiple successful business exits',
  body: `
<section class="inner-hero">
  <img src="assets/images/about-terry-new.webp" alt="Terry Fisher">
  <div><h1>Meet Terry</h1><p>Discover the story of Terry Fisher, a British entrepreneur and investor behind multiple successful business exits</p></div>
</section>
<section class="section copy-page">
  <p>Terry Fisher is a British entrepreneur, investor, and former FTSE250 CEO recognized for building and selling six businesses across travel, tech, publishing, property, and hospitality. He is known for raising £500M in 45 minutes to attempt the Thomas Cook acquisition and for his role in the Voisey exit to Snapchat. Today, he continues to advise founders, build ventures, andinvest globally. Terry Fisher is a British entrepreneur, investor, and former FTSE250 CEO recognized for building and selling six businesses across travel, tech, publishing, property, and hospitality. He is known for raising £500M in 45 minutes to attempt the Thomas Cook acquisition and for his role in the Voisey exit to Snapchat. Today, he continues to advise founders, build ventures, and invest globally.</p>
  <div class="split">
    <img src="assets/images/about-top-img.webp" alt="Terry Fisher" loading="lazy">
    <div><p>Terry Fisher is a serial entrepreneur and investor whose career spans more than three decades and multiple industries. At 19, he founded Travelworld and scaled it from one shop to 132 locations, becoming the largest independent travel retailer in the UK before selling to Airtours. He later became CEO of Gold Medal Travel Group, where he turned losses into £9M profit and led an £86.5M sale - £37M above the top estimate. His long-held ambition was to run Thomas Cook, a goal he set at 19 and achieved at 46.</p><p>A proven turnaround specialist, Terry is known for bold leadership moments such as raising £500M in 45 minutes to attempt acquiring Thomas Cook. He also became the youngest Football League chairman at 29 when he took over Huddersfield Town FC, driving major growth in attendance and infrastructure.</p></div>
  </div>
  <p>His tech success includes investing in Voisey, a music collaboration app sold to Snapchat for $100M+, delivering a 60x return and creating multiple millionaires. Today he operates across sectors including tech, spirits, property, energy storage, healthcare, and hospitality, while advising founders and investing in high-growth ventures worldwide.</p>
</section>
<section class="section timeline">
  <h2>Entrepreneurial beginnings</h2>
  <p>Having been made redundant from his first ever job at the age of just 19 Terry committed to removing his reliance on a job, vowed to take control of life on his own terms and set up shop, opening the first ever Travelworld store. Through the innovative model that Travelworld created, the brand grew to 123 stores across the UK with a £130 million annual turnover. The market share that this challenger business was able to capture propelled Terry into the travel industry spotlight which led to an acquisition from Airtours, which was the UK’s largest travel retailer at that time. Shortly after joining the board, as part of the merger, Terry was installed as the business’s CEO which saw him manage over 7,000 staff across 1,000 UK-wide stores. During this period Terry also became the youngest ever Chairman in the Football League when he bought Huddersfield Town. In his time as owner, the club enjoyed a drastic turnaround - on and off the pitch - with promotion to a higher division and the creation of a brand new, state of the art stadium.</p>
  <div class="split"><div><p>Once internal brands were aligned and profitability increased at Going Places Terry was hungry for a new challenge and relocated to Spain where he turned his attention to disrupting the real estate market, working with struggling property organisations, helping them to make business model adjustments to turn them into highly profitable companies. Terry and his team spotted a gap in the market with providing ‘show home’ style, contemporary apartments that offered high net-worth buyers a turn-key solution for relocating, which led to the building of a number of bespoke developments and complexes.</p><h2>Headhunted for acquisition</h2></div><img src="assets/images/about-1.webp" alt="Terry Fisher" loading="lazy"></div>
  <p>After a spell in Spain Terry was offered the chance to relocate to Los Angeles to set up a new business so headed to the bright lights of LA - instantly falling in love with the place. But short-ly after arriving Terry was Headhunted to return to the UK in order to become CEO of specialist travel brand Gold Medal Travel with a view to preparing the company for an acquisition. Ter-ry oversaw the rebranding of Gold Medal and its sister company ‘Airline Network’ which be-came Netflights.com. During his tenure Terry changed the entire board, returned the business to substantial profitability and created a new high-end sub-brand in the form of Pure Luxury Travel. Having come into the role with a brief to prepare the business for sale at around a £50 million valuation, Terry ended up selling the company and all its brands to Thomas Cook for £86.5 Million.</p>
  <h2>The dream realised</h2>
  <p>The sale to Thomas Cook led to a very exciting opportunity as Terry’s lifelong dream was to be-come the CEO of this 150 year old travel industry institution. This has been his goal and stat-ed ambition since opening that first Travelworld store at just 19. But the tenure in this long sought-after role was bitter sweet as Terry quickly hit a stalemate with the shareholders of the business who seemingly refused to see the online revolution coming and the changes in con-sumer behaviour. After much soul searching Terry decided that the only way to move Thomas Cook in the right direction would be to own the business, so he left his role as CEO in order to launch a £400 million bid to buy the business. Sadly the offer was refused by the board and sadly the business later went into liquidation.</p>
  <div class="split"><img src="assets/images/about-2.webp" alt="Terry Fisher" loading="lazy"><div><h2>Selling to Snapchat</h2><p>Profitable niches saw Terry head back to California where he founded Mapperarti, a bespoke map and exclusive marketing literature publishing company aimed at the luxury hotel market. This uniquely fund-ed model had a great level of adoption globally and the success of the concept was the catalyst to Terry’s next business DigiMapps which was an all-in-one trav-el technology solution. The customers of Mapperarti and Digimapps encouraged the creation of the next brand which was Nutshell WiFi, a powerful marketing automation tool and consumer content platform. Due to their success in the marketplace DigiMapps and Mapperarti we sold to the companies biggest compet-itors in 2018. </p></div></div>
  <p>With the sale of the American brands, Terry returned to the Europe, splitting his time between London and Spain to work on a number of new investment opportunities which is when he became an early stage seed investor in Voisey. The premise of the app was to connect singers, songwriters, artists, and producers through collaborative songwriting and its popularity upon launch was huge, with over 2 million downloads in its first month - making it the most popular music app on the App Store. The consumer and media attention that the app generated re-sulted in most of the major social media platforms looking at acquiring the app, which culmi-nated with Terry leading negotiations with multiple suitors until eventually agreeing terms for a sale with Snapchat. Voisey’s journey was only 18 months from an idea on a piece of paper to exit - one of Terry’s biggest achievements to date. </p>
  <div class="split"><div><p>Although the Voisey deal had happened at breakneck speed, there was no chance of Terry sitting back and resting on his laurels - immediately after the sale to Snapchat he aggressively increased his investment position, entering into a number of new sectors. Some of Terry’s most recent investments include Centtrip, KlashX.com, ingame, Una Pizza and SurgEase. </p><p>As well as working on his growing portfolio of invest-ments, Terry is also an in-demand business mentor helping fast-growth brands to gain momentum, scale up and secure funding to accelerate their develop-ment. He also works directly with a small number of very high level CEOs and large organisation C-Suite executives to offer guidance, support and experi-enced-backed advice to household name brands.</p></div><img src="assets/images/about-3.webp" alt="Terry Fisher" loading="lazy"></div>
</section>
<section class="section cta-band"><h2>Work with Terry</h2><p>If you would like to work with Terry, then please feel free to send him a message.</p><a class="button" href="contact.html">Contact Terry</a></section>
<section class="section dark chart-section"><div class="section-head centered"><h2>Career highlights</h2></div><img src="assets/images/career-highlights-chart.webp" alt="Career Highlights" loading="lazy"></section>
${latestNews}
${featured}`,
}));

const podcasts = [
  ['video1.mp4', 'The Ones That Got Away', 'The episode opens with James Burt on a familiar investing truth: missed opportunities. No one picks every winner, and passed-over deals can later become successes. You can’t back everything, and you won’t be right every time. I try to focus on the investments I did make, though it’s hard not to sometimes think, “what if?”'],
  ['video2.mp4', 'The Power of Connections', 'This episode looks at the power of the right network. In every business I’ve worked in, the people around me have made the biggest difference. A strong network opens doors, speeds up growth and creates value money can’t buy. Across travel, football or whiskey, trusted relationships solve problems, spark opportunities and shape the future. Connections are essential.'],
  ['video3.mp4', 'Believe in Yourself', 'At nineteen I was asked to leave my travel course for lacking “relevant qualifications” and told I’d never succeed in the industry. Instead of accepting it, I used it as motivation. I set a clear goal: become CEO of the world’s largest travel company. It took two decades of work, setbacks, risk and resilience, but I kept trusting my instincts and moving forward. Self-belief doesn’t guarantee success, but without it, you have no chance.'],
  ['video4.mp4', 'The Highest Offer Is Not Always the Best Offer', 'When you sell a business, the highest offer isn’t always the right one. A good exit is about the future of what you built, not just the cheque. Pick a buyer who protects your team, understands your values and carries the vision forward. A sale should feel like a handover, not a goodbye. The best deal is the one that respects what you’ve built.'],
  ['video5.mp4', 'Work Life Balance Is Not a Myth', 'A successful career shouldn’t come at the expense of the people you love. When I attended the Monaco Grand Prix as CEO of a whiskey brand, I brought my daughter along. I delivered for the business and still created special memories with her. It proved work and life don’t always need to be separate. Balance isn’t choosing one or the other — it’s finding moments where both can win.'],
];

write('podcasts.html', page({
  title: 'Podcasts - Terry Fisher',
  active: 'podcasts',
  description: 'Podcasts from Terry Fisher.',
  body: `
<section class="page-title"><h1>Podcasts</h1></section>
<section class="section podcast-grid">
${podcasts.map(([video, title, copy]) => `<article class="podcast-card"><video controls preload="metadata" src="assets/images/videos/${video}">Your browser does not support the video tag.</video><div><h2>${title}</h2><p>${copy}</p></div></article>`).join('')}
</section>
${latestNews}
${featured}`,
}));

write('art.html', page({
  title: 'Art - Terry Fisher',
  active: 'art',
  description: 'Art & Terry.',
  body: `
<section class="section art-intro centered-copy">
  <h1>Art & Terry</h1>
  <p>What started out as a hobby and a passion has now developed into an art advisory business. Terry’s passion for contemporary art and his relationship with artists, galleries and collectors has enabled him to advise, curate and source art pieces for friends, family and now clients.</p>
  <img src="assets/images/art-terry.webp" alt="Art & Terry" loading="lazy">
  <p>Terrys own enviable collection includes pieces from artists such as basquiat, Damien Hirst, Retna, Harland Miller and many more.</p>
  <p>Terry is available to advise and source key pieces of contemporary art for novice and experienced collectors alike and can arrange viewings.</p>
  <p>For more information please contact Terry today.</p>
</section>
<section class="art-gallery">
  <img src="assets/images/art-image-1.webp" alt="Terry Fisher" loading="lazy">
  <img src="assets/images/art-image-2.webp" alt="Terry Fisher" loading="lazy">
  <img src="assets/images/art-image-3.webp" alt="Terry Fisher" loading="lazy">
</section>
${latestNews}
${featured}`,
}));

write('contact.html', page({
  title: 'Contact - Terry Fisher',
  active: 'contact',
  description: 'Whether considering organically growing via cashflow or scaling via acquisitions, businesses engage Terry to utilise his experience, enviable network and superb reputation to empower their growth plans.',
  body: `
<section class="inner-hero">
  <img src="assets/images/contact-hero.jpg" alt="Terry Fisher">
  <div><h1>Contact Terry</h1><p>Whether considering organically growing via cashflow or scaling via acquisitions, businesses engage Terry to utilise his experience, enviable network and superb reputation to empower their growth plans.</p></div>
</section>
<section class="section contact-intro">
  <div class="section-head centered"><h2>Looking to grow, scale or exit?</h2></div>
  <div class="split">
    <div><p>Due to the fast-growth nature of the mentoring and strategic consultancy that Terry undertakes, his NED roles, board-level positions and advisory services are offered on an application only basis.</p><p>Terry’s influence with driving profitability also leads to a lot of businesses ready for exit to enrol Terry in creating a strategy for increased revenue generation and preparation for sale.</p></div>
    <div class="contact-panel"><h2>How can Terry add maximum value to your business?</h2><p>Fill in the brief business assessment questionnaire to find out now</p><a class="button" href="mailto:info@terryfisher.com">Contact Terry</a></div>
  </div>
</section>
<section class="section contact-grid">
  <div>
    <h2>Contact</h2>
    <p>For more information connect the team via the contact form or fill in the short business assessment questionnaire now.</p>
    <a href="mailto:info@terryfisher.com"><img src="assets/images/envelope-icon.png" alt="" width="20">info@terryfisher.com</a>
    <a href="https://www.terryfisher.com"><img src="assets/images/globe-icon.png" alt="" width="20">www.terryfisher.com</a>
    <p><strong>Follow me on</strong></p>
    <a href="https://www.linkedin.com/in/terryfisherinvestor/" target="_blank" rel="noreferrer">LinkedIn</a>
    <a href="https://www.instagram.com/tfish_/" target="_blank" rel="noreferrer">Instagram</a>
  </div>
</section>
${latestNews}
${featured}`,
}));

write('blogs.html', page({
  title: 'Blogs - Terry Fisher',
  active: 'blogs',
  description: 'Insights from Terry Fisher.',
  body: `
<section class="page-title"><h1>Insights</h1></section>
<section class="section blogs-list">
  <div class="category-row">
    <a class="is-active" href="blogs.html">All articles</a>
    <a href="https://www.terryfisher.com/blogs?cid=2">Business development</a>
    <a href="https://www.terryfisher.com/blogs?cid=1">Scale up</a>
    <a href="https://www.terryfisher.com/blogs?cid=3">Creativity</a>
    <a href="https://www.terryfisher.com/blogs?cid=6">Motivation</a>
  </div>
  ${blogs.map((blog) => `<a class="blog-row" href="${localBlogHref(blog.slug)}"><img src="${blog.image}" alt="${blog.title.replace(/"/g, '&quot;')}" loading="lazy"><div><h2>${blog.title}</h2><p>${blog.brief}</p></div></a>`).join('')}
</section>
${latestNews}
${featured}`,
}));

const detailFiles = [
  ['2025-the-year-i-took-my-health-seriously', 'blog-2025-health.html'],
  ['OH4-a-Smart-investment-in-a-smarter-energy-future', 'blog-oh4.html'],
  ['from-childhood-visits-to-ownership-my-journey-with-the-mermaid', 'blog-mermaid.html'],
  ['speaking-at-rise-up-a-privilege-and-a-pleasure', 'blog-rise-up.html'],
  ['why-setting-goals-for-2022-involves-a-lot-of-saying-no', 'blog-goals.html'],
  ['the-30million-xmas-gift', 'blog-xmas.html'],
  ['i-wasn-t-qualified-to-work-in-travel', 'blog-qualified.html'],
  ['get-creative', 'blog-creative.html'],
  ['how-unique-is-your-offering-really', 'blog-unique.html'],
  ['growing-with-cashflow', 'blog-cashflow.html'],
  ['leveraging-your-company-with-a-better-feedback-culrture', 'blog-feedback.html'],
  ['why-missed-opportunites-can-be-a-blessing-in-disguise', 'blog-missed.html'],
  ['business-development-success-through-relationships', 'blog-relationships.html'],
  ['schoolday', 'blog-schoolday.html'],
  ['will-people-find-you', 'blog-find-you.html'],
  ['destiny', 'blog-destiny.html'],
  ['people-business', 'blog-people.html'],
  ['complacency-is-the-enemy-of-progress', 'blog-complacency.html'],
  ['create-a-system-that-gives-you-the-basis-for-scale', 'blog-system.html'],
];

for (const [slug, file] of detailFiles) {
  const source = read(`mirror/pages/${file}`);
  const title = decode(source.match(/<h1 class="blog-detail-title-1">([\s\S]*?)<\/h1>/)?.[1]?.trim() ?? slug);
  const bodyBlock = source.match(/<h1 class="blog-detail-title-1">[\s\S]*?<\/h1>([\s\S]*?)<section class="space-80 blackbg2/)?.[1] ?? '';
  const bodyHtml = bodyBlock
    .replace(/<p class="blog-detail-cntnt-1">/g, '<p>')
    .replace(/\sclass="[^"]*"/g, '')
    .replace(/\sstyle="[^"]*"/g, '')
    .replace(/https:\/\/www\.terryfisher\.com\/uploads\//g, '../assets/uploads/')
    .replace(/src="uploads\//g, 'src="../assets/uploads/')
    .replace(/<\/div>\s*<\/div>\s*$/g, '')
    .trim();
  const detailPage = page({
    title: `${title} - Terry Fisher`,
    active: 'blogs',
    description: title,
    body: `<section class="page-title"><h1>Insights</h1></section><article class="section article-detail"><h1>${title}</h1>${bodyHtml}</article>${latestNews}${featured}`,
  })
    .replaceAll('href="assets/', 'href="../assets/')
    .replaceAll('src="assets/', 'src="../assets/')
    .replaceAll('content="assets/', 'content="../assets/')
    .replaceAll('href="index.html"', 'href="../index.html"')
    .replaceAll('href="about.html"', 'href="../about.html"')
    .replaceAll('href="podcasts.html"', 'href="../podcasts.html"')
    .replaceAll('href="blogs.html"', 'href="../blogs.html"')
    .replaceAll('href="art.html"', 'href="../art.html"')
    .replaceAll('href="contact.html"', 'href="../contact.html"')
    .replaceAll('href="blog-detail/', 'href="');
  write(`blog-detail/${slug}.html`, detailPage);
}

write('assets/js/main.js', `
const navToggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.site-nav');
if (navToggle && nav) {
  navToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
}

const grid = document.querySelector('[data-portfolio-grid]');
const modal = document.querySelector('[data-company-modal]');
const modalClose = document.querySelector('[data-modal-close]');
let lastFocus = null;

function truncate(html) {
  const text = html.replace(/<[^>]*>/g, '').trim();
  return text.length > 190 ? text.slice(0, 190).trim() + '...' : text;
}

function renderPortfolio(filter = 'all') {
  if (!grid || !window.portfolioCompanies) return;
  const items = window.portfolioCompanies.filter((item) => filter === 'all' || item.filter === filter);
  grid.innerHTML = items.map((item) => \`
    <article class="portfolio-card" data-filter="\${item.filter}">
      <img src="\${item.image}" alt="\${item.name}" loading="lazy">
      <div>
        <p class="eyebrow">\${item.category}</p>
        <h3>\${item.name}</h3>
        <p>\${truncate(item.paragraphs[0])}</p>
        <button type="button" data-company="\${item.name}">Find out more</button>
      </div>
    </article>\`).join('');
}

function openCompany(name) {
  const item = window.portfolioCompanies.find((company) => company.name === name);
  if (!item || !modal) return;
  lastFocus = document.activeElement;
  modal.querySelector('[data-modal-image]').src = item.popupImage;
  modal.querySelector('[data-modal-image]').alt = item.modalTitle || item.name;
  modal.querySelector('[data-modal-category]').textContent = item.category;
  modal.querySelector('[data-modal-title]').textContent = item.modalTitle || item.name;
  modal.querySelector('[data-modal-body]').innerHTML = item.paragraphs.join('');
  const link = modal.querySelector('[data-modal-link]');
  if (item.website) {
    link.href = item.website;
    link.hidden = false;
  } else {
    link.hidden = true;
  }
  modal.showModal();
  document.body.classList.add('modal-open');
  modalClose?.focus();
}

function closeCompany() {
  if (!modal?.open) return;
  modal.close();
  document.body.classList.remove('modal-open');
  lastFocus?.focus();
}

renderPortfolio();
document.querySelectorAll('.filter-button').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.filter-button').forEach((item) => item.classList.remove('is-active'));
    button.classList.add('is-active');
    renderPortfolio(button.dataset.filter);
  });
});
grid?.addEventListener('click', (event) => {
  const button = event.target.closest('[data-company]');
  if (button) openCompany(button.dataset.company);
});
modalClose?.addEventListener('click', closeCompany);
modal?.addEventListener('click', (event) => {
  const rect = modal.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeCompany();
});
modal?.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeCompany();
  if (event.key !== 'Tab') return;
  const focusable = [...modal.querySelectorAll('a[href], button:not([disabled])')].filter((item) => !item.hidden);
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('is-visible');
  });
}, { threshold: 0.12 });
document.querySelectorAll('.section, .reveal').forEach((item) => observer.observe(item));
`);

write('assets/css/styles.css', `
@font-face{font-family:Montserrat;src:url('../fonts/Montserrat-Light.woff') format('woff');font-weight:300;font-display:swap}
@font-face{font-family:Montserrat;src:url('../fonts/Montserrat-Regular.woff') format('woff');font-weight:400;font-display:swap}
@font-face{font-family:Montserrat;src:url('../fonts/Montserrat-Medium.woff') format('woff');font-weight:500;font-display:swap}
@font-face{font-family:Montserrat;src:url('../fonts/Montserrat-SemiBold.woff') format('woff');font-weight:600;font-display:swap}
@font-face{font-family:Montserrat;src:url('../fonts/Montserrat-Bold.woff') format('woff');font-weight:700;font-display:swap}
:root{--blue:#2F6DE9;--ink:#231f20;--black:#000;--white:#fff;--panel:#f5f6f7;--muted:#f1f1f1;--charcoal:#1B1C21;--container:min(1160px,calc(100vw - 40px));--r:8px;--s1:8px;--s2:16px;--s3:24px;--s4:40px;--s5:72px;--s6:112px}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;font-family:Montserrat,Arial,sans-serif;color:var(--ink);background:var(--white);line-height:1.6}body.modal-open{overflow:hidden}img,video{max-width:100%;display:block}a{color:inherit;text-decoration:none}p{font-size:clamp(1rem,.95rem + .25vw,1.18rem)}h1,h2,h3{line-height:1.05;margin:0 0 var(--s3);letter-spacing:0}h1{font-size:clamp(3rem,8vw,6.5rem)}h2{font-size:clamp(2rem,4vw,4rem)}h3{font-size:clamp(1.2rem,2vw,1.7rem)}:focus-visible{outline:3px solid var(--blue);outline-offset:4px}.site-header{position:sticky;top:0;z-index:50;display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:24px;min-height:86px;padding:16px clamp(20px,4vw,54px);background:rgba(255,255,255,.92);backdrop-filter:blur(18px);border-bottom:1px solid rgba(0,0,0,.08)}.brand img{width:180px;height:auto}.site-nav{display:flex;justify-content:center;gap:28px;font-weight:600}.site-nav a{border-bottom:3px solid transparent;padding:8px 0}.site-nav a:hover,.site-nav a[aria-current=page]{border-color:var(--blue)}.nav-toggle{display:none}.button{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 22px;border:2px solid var(--blue);border-radius:var(--r);background:var(--blue);color:#fff;font-weight:700}.button:hover{background:transparent;color:var(--blue)}.ghost-light{background:transparent;color:#fff;border-color:#fff}.ghost-light:hover{background:#fff;color:#000}.hero{position:relative;min-height:calc(100vh - 86px);display:grid;align-items:center;overflow:hidden;background:#000}.hero-image{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:70% center;opacity:.82}.hero-copy{position:relative;width:var(--container);margin:auto;color:#fff;padding:var(--s6) 0}.eyebrow{color:var(--blue);font-weight:800;text-transform:uppercase;letter-spacing:.08em;font-size:.78rem}.hero ul{font-size:clamp(1.1rem,2vw,1.6rem);font-weight:600;list-style:none;margin:0;padding:0}.hero li{margin:10px 0}.section{padding:var(--s6) max(20px,calc((100vw - 1160px)/2));opacity:0;transform:translateY(18px);transition:opacity .6s ease,transform .6s ease}.section.is-visible,.reveal.is-visible{opacity:1;transform:none}.section-head{max-width:760px;margin-bottom:var(--s4)}.section-head.centered{text-align:center;margin-left:auto;margin-right:auto}.dark{background:#000;color:#fff}.track-record{padding-bottom:var(--s5)}.stats-grid,.portfolio-grid,.latest-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}.stats-grid article{background:var(--panel);border-radius:var(--r);padding:44px 28px;text-align:center}.stats-grid img{height:74px;margin:0 auto 24px}.stats-grid span{display:block}.split{display:grid;grid-template-columns:1fr 1fr;gap:clamp(28px,5vw,72px);align-items:center}.split>img{width:100%;height:100%;max-height:760px;object-fit:cover;border-radius:var(--r)}.copy-stack{max-width:620px}.copy-stack h2{font-size:clamp(1.8rem,3vw,3rem)}.chart-section img{width:100%;border-radius:var(--r)}.project-images{position:relative}.project-images img:first-child{height:680px;width:100%;object-fit:cover;border-radius:var(--r)}.project-images img:last-child{width:min(430px,80%);height:180px;object-fit:cover;border-radius:var(--r);margin:-120px 0 0 -48px;border:8px solid #fff}.portfolio-section{background:var(--panel)}.filter-bar{position:sticky;top:86px;z-index:4;display:flex;flex-wrap:wrap;gap:8px;padding:12px;margin-bottom:34px;background:rgba(245,246,247,.9);backdrop-filter:blur(12px)}.filter-button{border:1px solid var(--blue);background:#fff;color:var(--blue);border-radius:var(--r);padding:8px 14px;font-weight:700;cursor:pointer}.filter-button.is-active,.filter-button:hover{background:var(--blue);color:#fff}.portfolio-grid{grid-template-columns:repeat(4,1fr)}.portfolio-card{background:#fff;border-radius:var(--r);overflow:hidden;box-shadow:0 16px 42px rgba(0,0,0,.08);transition:transform .25s ease,box-shadow .25s ease}.portfolio-card:hover{transform:translateY(-6px);box-shadow:0 24px 60px rgba(0,0,0,.14)}.portfolio-card img{width:100%;aspect-ratio:4/3;object-fit:cover;background:#fff}.portfolio-card div{padding:22px}.portfolio-card p:not(.eyebrow){font-size:.95rem}.portfolio-card button{border:0;background:transparent;color:var(--blue);font-weight:800;text-decoration:underline;cursor:pointer;padding:0}.company-modal{width:min(1050px,calc(100vw - 32px));border:0;padding:0;border-radius:var(--r);box-shadow:0 28px 90px rgba(0,0,0,.45)}.company-modal::backdrop{background:rgba(0,0,0,.7)}.modal-close{position:absolute;right:14px;top:14px;z-index:2;border:0;background:#000;color:#fff;border-radius:999px;width:40px;height:40px;font-size:26px;cursor:pointer}.modal-layout{display:grid;grid-template-columns:.95fr 1.05fr}.modal-layout>img{width:100%;height:100%;min-height:520px;object-fit:cover}.modal-copy{padding:42px;display:flex;flex-direction:column}.modal-copy h2{font-size:clamp(2rem,4vw,3.5rem)}.modal-copy .button{margin-top:auto;align-self:flex-start}.latest-news{background:var(--charcoal)}.latest-grid{grid-template-columns:repeat(3,1fr);margin-bottom:var(--s4)}.article-card img{width:100%;aspect-ratio:16/11;object-fit:cover;border-radius:var(--r);overflow:hidden}.article-card h3{font-size:1.1rem;margin-top:18px;color:#fff}.featured-logos{width:var(--container);margin:auto;display:grid;grid-template-columns:repeat(5,1fr);gap:36px;align-items:center}.featured-logos img{max-height:70px;margin:auto;filter:grayscale(1)}.footer{background:var(--panel)}.footer-grid{width:var(--container);margin:auto;padding:70px 0;display:grid;grid-template-columns:1fr 1fr 1.4fr;gap:48px}.footer h2{font-size:1.1rem;margin-bottom:16px}.footer a{display:block;margin:8px 0}.footer a:hover{color:var(--blue)}.footer-contact{text-align:right}.socials{display:flex;justify-content:flex-end;gap:16px}.copyright{background:#000;color:#fff;padding:22px max(20px,calc((100vw - 1160px)/2));font-size:.9rem}.inner-hero{position:relative;min-height:520px;background:#000;color:#fff;display:grid;align-items:end}.inner-hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.72}.inner-hero div{position:relative;width:var(--container);margin:0 auto;padding:0 0 70px}.inner-hero p{max-width:760px;font-weight:600}.page-title{padding:90px 20px 34px;text-align:center}.page-title h1{font-size:clamp(3rem,6vw,5rem)}.copy-page>p,.timeline>p,.timeline .split,.timeline h2,.centered-copy{max-width:980px;margin-left:auto;margin-right:auto}.timeline{background:var(--panel)}.timeline .split{margin-top:50px;margin-bottom:50px}.timeline .split img{height:520px}.cta-band{text-align:center;background:var(--panel)}.podcast-grid{display:grid;gap:28px}.podcast-card{display:grid;grid-template-columns:1fr 1fr;background:var(--blue);color:#fff;border-radius:var(--r);overflow:hidden}.podcast-card video{width:100%;height:100%;min-height:420px;object-fit:cover}.podcast-card div{padding:42px}.art-intro img{width:min(770px,100%);margin:36px auto;border-radius:var(--r)}.centered-copy{text-align:center}.art-gallery{display:grid;grid-template-columns:repeat(3,1fr)}.art-gallery img{width:100%;height:520px;object-fit:cover}.contact-panel{background:var(--panel);padding:40px;border-radius:var(--r)}.contact-grid{background:var(--panel)}.contact-grid a{display:flex;align-items:center;gap:10px;margin:14px 0;color:var(--blue);font-weight:700}.blogs-list{padding-top:40px}.category-row{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:40px}.category-row a{padding:10px 16px;border:1px solid var(--blue);border-radius:var(--r);color:var(--blue);font-weight:700}.category-row .is-active{background:var(--blue);color:#fff}.blog-row{display:grid;grid-template-columns:360px 1fr;gap:36px;align-items:center;padding:28px 0;border-top:1px solid #ddd}.blog-row img{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:var(--r)}.blog-row h2{font-size:clamp(1.6rem,3vw,2.6rem)}.article-detail{max-width:860px;margin:auto}.article-detail h1{font-size:clamp(2.6rem,5vw,4.8rem);margin-bottom:32px}.article-detail ul{font-size:1.1rem;margin:20px 0 30px 24px}.article-detail a{color:var(--blue);font-weight:700}.article-detail img{border-radius:var(--r);margin:32px 0}@media (max-width:980px){.site-header{grid-template-columns:auto auto;justify-content:space-between}.header-cta{display:none}.nav-toggle{display:grid;gap:5px;border:0;background:transparent}.nav-toggle span{display:block;width:30px;height:2px;background:#000}.site-nav{position:fixed;inset:86px 0 auto;display:none;flex-direction:column;background:#fff;padding:34px;text-align:center;box-shadow:0 20px 40px rgba(0,0,0,.15)}.site-nav.is-open{display:flex}.stats-grid,.split,.latest-grid,.footer-grid,.podcast-card,.modal-layout,.blog-row{grid-template-columns:1fr}.portfolio-grid{grid-template-columns:repeat(2,1fr)}.footer-contact{text-align:left}.socials{justify-content:flex-start}.modal-layout>img{min-height:280px}.project-images img:first-child{height:460px}.project-images img:last-child{margin:-60px auto 0}.featured-logos{grid-template-columns:repeat(2,1fr)}.art-gallery{grid-template-columns:1fr}.blog-row{gap:18px}}@media (max-width:620px){:root{--s6:70px}.hero{min-height:720px}.hero-copy{padding:90px 0 50px}.portfolio-grid,.stats-grid{grid-template-columns:1fr}.section{padding-left:20px;padding-right:20px}.filter-bar{top:80px}.featured-logos{gap:24px}.podcast-card video{min-height:300px}.modal-copy{padding:28px}.footer-grid{padding:50px 0}.brand img{width:156px}}
@media (prefers-reduced-motion:reduce){*{scroll-behavior:auto!important;transition:none!important}.section,.reveal{opacity:1;transform:none}}
`);

write('CONTENT_MAP.md', `# Terry Fisher Content Map

## Capture Notes
- Requested wget command was attempted first, but this environment does not have wget installed. Pages and assets were captured with curl instead.
- Source pages captured in \`mirror/pages/\`: Home, About, Podcasts, Blogs, Art, Contact, and homepage-linked blog details.
- V1 Energy logo downloaded to \`assets/companies/v1-energy.png\`.

## Brand
- Fonts: Montserrat Light, Regular, Medium, SemiBold, Bold, ExtraBold from the live site.
- Palette: \`#2F6DE9\`, \`#000000\`, \`#ffffff\`, \`#231f20\`, \`#1B1C21\`, \`#f1f1f1\`, \`#f5f6f7\`.

## Homepage Sections
1. Sticky header / nav: Logo, Home, About Terry, Podcasts, Insights, Art, Contact Terry.
2. Hero: "Say hello to Terry Fisher" and the four role bullets, using \`assets/images/main-banner.webp\`.
3. Track record: three exact stat cards.
4. Bio block: exact three-paragraph copy and \`assets/images/terry-fisher.webp\`.
5. Career highlights: \`assets/images/career-highlights-chart.webp\`.
6. Current projects: V1 Energy supplied blurb, \`assets/companies/v1-energy.png\`, \`https://v1-energy.com/\`.
7. Portfolio: filterable grid.
8. Insights: latest nine blog links.
9. As featured on: \`assets/images/featured-logo1.webp\` through \`featured-logo10.webp\`.
10. Footer: menu, legal, email, social, copyright.

## Portfolio Companies
${companies.map((company) => `### ${company.name}
- Category: ${company.category}
- Card image: ${company.image}
- Popup image: ${company.popupImage}
- Website: ${company.website || 'No outbound website URL on live modal'}
- Popup title: ${company.modalTitle}
- Copy:
${company.paragraphs.map((p) => `  - ${text(p)}`).join('\n')}
${company.review ? `- Note: ${company.review}` : ''}`).join('\n\n')}

## Blog Links
${blogs.map((blog) => `- ${blog.title} | ${blog.liveUrl} | ${blog.image}`).join('\n')}

## Global Links
- LinkedIn: https://www.linkedin.com/in/terryfisherinvestor/
- Instagram: https://www.instagram.com/tfish_
- Footer email: terry@terryfisher.com
- Contact email: info@terryfisher.com
- Legal: https://www.terryfisher.com/terms, https://www.terryfisher.com/privacy-policy, https://www.terryfisher.com/cookie-policy
`);

write('README.md', `# Terry Fisher Static Rebuild

Premium static rebuild of https://www.terryfisher.com/ using vanilla HTML, CSS and JavaScript.

## What Changed
- Rebuilt the site as static pages with a premium editorial visual system derived from the original brand.
- Preserved live-site copy and original assets, with the approved addition of V1 Energy.
- Updated the homepage current-project feature to V1 Energy and styled it with a darker, more technical treatment inspired by the V1 site.
- Added a data-driven portfolio grid in \`assets/data/portfolio.js\`.
- Added accessible portfolio modal behavior, category filtering, responsive layout, lazy-loaded imagery and local Montserrat fonts.

## Local Run
\`\`\`sh
python3 -m http.server 8000
\`\`\`

Then open http://localhost:8000.

## Editing A Company
Edit one object in \`assets/data/portfolio.js\`. Each company supports:
- \`name\`
- \`modalTitle\`
- \`category\`
- \`filter\`
- \`image\`
- \`popupImage\`
- \`paragraphs\`
- \`website\`

## Notes
- The requested \`wget\` command was attempted, but \`wget\` is not installed in this environment. Capture was completed with \`curl\`.
- V1 Energy uses the supplied blurb and is flagged for review in \`CONTENT_MAP.md\`.
- The broken live-site “The Mermaid” portfolio card was intentionally excluded per approved plan; its article remains in Insights.
`);
