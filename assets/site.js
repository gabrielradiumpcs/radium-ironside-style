/* Radium demo, Ironside study: shared header (promo marquee, floating controls), products mega panel, menu, search,
   cart drawer, the quest (achievements), boot sequence, footer, sales mode and helpers.
   Cart persists in localStorage ("rd-ironside-cart"). Sales mode in localStorage ("rd-sale"). Badges in "rd-quest".
   Nothing is sent anywhere. */
(function () {
  var D = window.RD_DATA, RD = window.RD = { D: D };
  var doc = document, root = doc.documentElement;

  /* ---------- helpers ---------- */
  RD.$ = function (s, el) { return (el || doc).querySelector(s); };
  RD.$$ = function (s, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(s)); };
  RD.esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  RD.fmt = function (n) { var c = Math.round(n * 100) / 100; return '$' + c.toLocaleString('en-AU', c % 1 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 }); };
  RD.S = ''; /* owner rule 30 Nov 2026: no "sample" labels anywhere */
  RD.SL = '';
  RD.icon = function (n, cls) { return '<svg class="' + (cls === undefined ? 'ic' : cls) + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  RD.param = function (k) { return new URLSearchParams(location.search).get(k); };
  RD.store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  RD.reduce = reduce;

  /* ---------- products ---------- */
  RD.products = D.products;
  RD.gaming = D.products.filter(function (p) { return p.type !== 'w'; });
  RD.workstations = D.products.filter(function (p) { return p.type === 'w'; });
  RD.find = function (id) { for (var i = 0; i < D.products.length; i++) if (D.products[i].id === id) return D.products[i]; return null; };
  RD.url = function (p) { return 'pc.html?id=' + encodeURIComponent(p.id); };
  RD.gpuShort = function (p) { return p.gpu.replace(/ \d+GB$/, ''); };
  RD.specs = function (p) { return RD.gpuShort(p) + ', ' + p.cpu + ', ' + p.ram + ' GB'; };
  RD.resIdx = { 1080: 0, 1440: 1, 2160: 2 };
  RD.resName = { 1080: '1080p', 1440: '1440p', 2160: '4K' };
  RD.minPrice = function (l) { return Math.min.apply(null, l.map(function (p) { return p.price; })); };

  RD.img = function (st, o) {
    o = o || {};
    var style = 'object-position:' + (st.p || '50% 50%') + (st.z ? ';transform:scale(' + st.z + ');transform-origin:' + (st.o || '50% 50%') : '');
    return '<img src="' + (st.u || 'img/' + st.f) + '" alt="' + RD.esc(o.alt === undefined ? st.alt : o.alt) + '"' + (o.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async" style="' + style + '">';
  };
  RD.big = function (st, w) { return st.u ? st.u.split('?')[0] + '?width=' + (w || 1400) : 'img/' + st.f; };
  RD.runSm = function (p) { if (!p.video) return ''; return '<span class="run sm">' + RD.icon('play', '') + p.min + ' min</span>'; };
  RD.runLg = function (p) { if (!p.video) return ''; return '<span class="run"><i>' + RD.icon('play', '') + '</i>Build video, ' + p.min + ' min</span>'; };

  /* ---------- dispatch dates (like the live dispatch-dates snippet) ---------- */
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function addBiz(d, n) { d = new Date(d); while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) n--; } return d; }
  function dstr(d, withMonth) { return DAYS[d.getDay()] + ' ' + d.getDate() + (withMonth === false ? '' : ' ' + MON[d.getMonth()]); }
  RD.ship = function (p) {
    var now = new Date(), a, b;
    if (p.ship === 'rts') { a = addBiz(now, now.getHours() < 12 && now.getDay() % 6 ? 1 : 2); return { rts: true, date: a, short: 'Usually out ' + dstr(a), range: 'Ready to ship, usually out ' + dstr(a) }; }
    a = addBiz(now, 5); b = addBiz(now, 8);
    return { rts: false, date: b, short: 'Usually ships by ' + dstr(b), range: 'Usually ships ' + dstr(a, a.getMonth() !== b.getMonth()) + ' to ' + dstr(b) };
  };

  /* ---------- sales mode ---------- */
  RD.sale = function () { var v = RD.store.get('rd-sale', null); return v === null ? D.campaign.on : v === 1; };
  RD.setSale = function (on) { RD.store.set('rd-sale', on ? 1 : 0); root.classList.toggle('sale', on); doc.dispatchEvent(new CustomEvent('rd:sale', { detail: on })); RD.renderCart(); syncSaleSwitch(); };

  /* ---------- pricing ---------- */
  RD.defaults = function (p) {
    var sel = { mem: p.ram, sto: p.sto, cool: 'stock', win: 'none', war: 3, theme: null, grill: null };
    if (p.type !== 'w' && RD.sale()) sel.grill = { d: 'logo', c: 'black', n: 3 };
    return sel;
  };
  RD.groups = function (p) {
    return [
      { k: 'mem', label: 'Memory', opts: D.memOpts(p) },
      { k: 'sto', label: 'Storage', opts: D.up.sto },
      { k: 'cool', label: 'Cooler', opts: D.up.cool },
      { k: 'win', label: 'Windows', opts: D.up.win },
      { k: 'war', label: 'Warranty', opts: D.up.war }
    ];
  };
  function optOf(g, val) { for (var i = 0; i < g.opts.length; i++) if (String(g.opts[i].v) === String(val)) return g.opts[i]; return g.opts[0]; }
  RD.grillPrice = function (g, p) {
    if (!g) return 0;
    var pk = D.grills.packs.filter(function (x) { return x.v === g.n; })[0] || D.grills.packs[0];
    if (p && p.type !== 'w' && RD.sale() && g.n === 3) return 0;
    return g.c === 'colour' ? pk.multi : pk.price;
  };
  RD.theme = function (id) { return D.themes.filter(function (t) { return t.id === id; })[0] || null; };
  RD.grillDesign = function (id) { return D.grills.designs.filter(function (d) { return d.id === id; })[0] || D.grills.designs[0]; };
  RD.price = function (p, sel) {
    var total = p.price, ups = [], adds = [];
    RD.groups(p).forEach(function (g) { var o = optOf(g, sel[g.k]); total += o.add; if (o.add) ups.push({ label: g.k === 'war' ? o.label + ' warranty' : g.k === 'sto' ? o.label + ' SSD' : g.k === 'mem' ? o.label + ' memory' : o.label, add: o.add }); });
    var t = sel.theme && RD.theme(sel.theme);
    if (t) { total += t.price; adds.push({ label: t.name + ' theme pack', add: t.price }); }
    if (sel.grill) {
      var gp = RD.grillPrice(sel.grill, p), gd = RD.grillDesign(sel.grill.d), col = gd.only || sel.grill.c;
      total += gp; adds.push({ label: 'Fan grills, ' + gd.name + ', ' + (col === 'colour' ? 'multicolour' : col) + ', ' + sel.grill.n + '-pack', add: gp, free: gp === 0 });
    }
    return { total: total, ups: ups, adds: adds };
  };

  /* ---------- cart ---------- */
  var cart = RD.store.get('rd-ironside-cart', []);
  RD.gearItem = function (id) { for (var i = 0; i < D.gear.length; i++) if (D.gear[i].id === id) return D.gear[i]; return null; };
  RD.gearImg = function (g, w) { return D.cdn + g.img + '?width=' + (w || 400); };
  function valid(l) { return l && (l.cb ? true : l.pid ? RD.find(l.pid) : RD.gearItem(l.gid)); }
  cart = cart.filter(valid);
  function lineTotal(l) { if (l.cb) return l.cb.total / 100; if (l.gid) return RD.gearItem(l.gid).price * (l.qty || 1); return RD.price(RD.find(l.pid), l.sel).total; }
  function save() { RD.store.set('rd-ironside-cart', cart); RD.renderCart(); }
  RD.cart = {
    lines: function () { return cart; },
    get: function (id) { return cart.filter(function (l) { return l.id === id; })[0] || null; },
    add: function (pid, sel) { var l = { id: 'l' + Date.now().toString(36), pid: pid, sel: sel }; cart.push(l); save(); return l; },
    addCustom: function (cb, id) {
      if (id) { var ex = cart.filter(function (x) { return x.id === id; })[0]; if (ex) { ex.cb = cb; save(); return ex; } }
      var l = { id: 'l' + Date.now().toString(36), cb: cb }; cart.push(l); save(); return l;
    },
    addGear: function (gid, size) {
      var l = cart.filter(function (x) { return x.gid === gid && (x.size || '') === (size || ''); })[0];
      if (l) l.qty = (l.qty || 1) + 1; else { l = { id: 'l' + Date.now().toString(36), gid: gid, size: size || '', qty: 1 }; cart.push(l); }
      save(); return l;
    },
    update: function (id, sel) { cart.forEach(function (l) { if (l.id === id) l.sel = sel; }); save(); },
    remove: function (id) { cart = cart.filter(function (l) { return l.id !== id; }); save(); },
    count: function () { return cart.length; },
    total: function () { return cart.reduce(function (s, l) { return s + lineTotal(l); }, 0); }
  };

  /* ---------- icons ---------- */
  var SPRITE = '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' +
    '<symbol id="i-search" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20 20"/></symbol>' +
    '<symbol id="i-bag" viewBox="0 0 24 24"><path d="M3 4h2.5l2.2 10.5h10.6L20.5 7H6.4"/><circle cx="9" cy="19" r="1.3"/><circle cx="17" cy="19" r="1.3"/></symbol>' +
    '<symbol id="i-menu" viewBox="0 0 24 24"><path d="M3 9h18M3 15h18"/></symbol>' +
    '<symbol id="i-play" viewBox="0 0 12 12"><path d="M2 1.2v9.6L10.4 6Z"/></symbol>' +
    '<symbol id="i-close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></symbol>' +
    '<symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></symbol>' +
    '<symbol id="i-chev" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></symbol>' +
    '<symbol id="i-down" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></symbol>' +
    '<symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></symbol>' +
    '<symbol id="i-xh" viewBox="0 0 19 19"><path d="M9.5 0v6M9.5 13v6M0 9.5h6M13 9.5h6"/></symbol>' +
    '<symbol id="i-trophy" viewBox="0 0 24 24"><path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 13v4M9 20h6M10 17h4"/></symbol>' +
    '<symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></symbol>' +
    '<symbol id="i-gauge" viewBox="0 0 24 24"><path d="M4 16a8 8 0 1 1 16 0"/><path d="m12 16 4-5M4 19h16"/></symbol>' +
    '<symbol id="i-box" viewBox="0 0 24 24"><path d="M4 8 12 4l8 4v8l-8 4-8-4V8Z"/><path d="m4 8 8 4 8-4M12 12v8"/></symbol>' +
    '<symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11Z"/><circle cx="12" cy="10" r="2"/></symbol>' +
    '<symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></symbol>' +
    '<symbol id="i-fan" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="1.5"/><path d="M12 10.5c0-3 1-5 3.5-5M13.5 12c3 0 5 1 5 3.5M12 13.5c0 3-1 5-3.5 5M10.5 12c-3 0-5-1-5-3.5"/></symbol>' +
    '<symbol id="i-star" viewBox="0 0 24 24"><path d="m12 4 2.4 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6L12 4Z"/></symbol>' +
    '</svg>';
  RD.xh = '<span class="xh" aria-hidden="true"><svg viewBox="0 0 19 19"><use href="#i-xh"/></svg></span>';

  /* ---------- navigation data ---------- */
  var here = doc.body.getAttribute('data-nav') || '';
  if (/^gear-/.test(here)) here = 'gear';
  var C = D.cdn;
  RD.counts = {
    gaming: RD.gaming.length, ws: RD.workstations.length, themes: D.themes.length, gear: D.gear.length,
    rts: RD.gaming.filter(function (p) { return p.ship === 'rts'; }).length,
    build: 6 /* starting cases in assets/builder-data.js (B) */
  };
  function gearN(cat) { return D.gear.filter(function (g) { return g.cat === cat || (cat === 'headset' && g.cat === 'audio'); }).length; }
  function wsN(u) { return RD.workstations.filter(function (p) { return p.use === u; }).length; }
  /* [key, href, title, chip, sub, image, contain] */
  var CARDS = {
    rts: ['rts', 'gaming-pcs.html?ship=rts', 'Ready to ship', RD.counts.rts + ' models', 'Usually out next business day', C + '1_a0553772-45c2-46a6-8e4a-e99edfd3d7cb.jpg?width=600'],
    gaming: ['gaming', 'gaming-pcs.html', 'Gaming PCs', RD.counts.gaming + ' models', 'From ' + RD.fmt(RD.minPrice(RD.gaming)), 'img/sff-lit.webp'],
    themes: ['themes', 'gear.html?cat=themes', 'Theme packs', RD.counts.themes + ' themes', 'Sakura, Roman and Egypt', C + 'theme-pack-sakura.webp?width=600'],
    build: ['build', 'custom-pc-builder-radium-pcs.html', 'Build your own', '', 'Pick your parts', 'img/gpu-hands.webp'],
    ws: ['ws', 'workstations.html', 'Workstations', RD.counts.ws + ' models', 'CAD, AI and video', C + 'Fractal_North_0502ccb2-bdc2-42d3-9944-07c1137b6505.png?width=600'],
    gear: ['gear', 'gear.html', 'Gear', RD.counts.gear + ' products', 'Keyboards, mice, monitors', C + 'NuPhyWH80NovaWhiteTopf5f5f5.jpg?width=600', 1],
    deals: ['deals', 'deals.html', 'Sale', '', D.campaign.short, C + '6_Radium_Logo_black.png?width=600', 1]
  };
  var TABS = {
    shop: { t: 'Shop', all: ['index.html', 'Home'], cards: [CARDS.gaming, CARDS.rts, CARDS.ws, CARDS.gear, CARDS.build] },
    pcs: { t: 'Gaming PCs', all: ['gaming-pcs.html', 'Explore all PCs'], cards: [CARDS.rts, CARDS.gaming, CARDS.themes, CARDS.build, CARDS.deals] },
    ws: { t: 'Workstations', all: ['workstations.html', 'Explore all workstations'], cards: [
      ['ws', 'workstations.html#cad', 'CAD and engineering', wsN('cad') + ' models', D.uses.cad.apps, C + 'Oynx_7c2796e9-1b6c-402e-b781-6a6f1e799a76.png?width=600'],
      ['ws', 'workstations.html#ai', 'AI and data', wsN('ai') + ' models', D.uses.ai.apps, C + 'no_logo.png?width=600'],
      ['ws', 'workstations.html#video', 'Video and 3D', wsN('video') + ' models', D.uses.video.apps, C + 'Fractal_North_0502ccb2-bdc2-42d3-9944-07c1137b6505.png?width=600'],
      ['ws', 'workstations.html#quote', 'Quote 3 or more', '', 'For studios and offices', 'img/ws-wood.webp']] },
    gear: { t: 'Gear', all: ['gear.html', 'Explore all gear'], cards: [
      ['gear', 'gear.html?cat=kb', 'Keyboards', gearN('kb') + ' products', 'NuPhy, Keychron, Lofree', C + 'NuPhyWH80NovaWhiteTopf5f5f5.jpg?width=600', 1],
      ['gear', 'gear.html?cat=mouse', 'Mice', gearN('mouse') + ' products', 'Pulsar, WLMouse, Keychron', C + 'Zywoo-Gen3_Yellow_Medium_01.png?width=600', 1],
      ['gear', 'gear.html?cat=mon', 'Monitors', gearN('mon') + ' products', 'MSI, up to 49 inch', C + '1024_faSx9FG.png?width=600', 1],
      ['gear', 'gear.html?cat=laptop', 'Laptops', gearN('laptop') + ' products', 'GIGABYTE and Infinity', C + '2000_SAoelGE_4PUFmnG.webp?width=600', 1],
      ['gear', 'gear.html?cat=headset', 'Headsets and audio', gearN('headset') + ' products', 'MCHOSE, MAONO, MOONDROP', C + 'mchose-official-white-gold-mchose-v9-turbo-magnetic-wireless-gaming-headset-1214637908.png?width=600', 1],
      ['themes', 'gear.html?cat=radium', 'Radium-made', gearN('radium') + ' products', 'Grills, coolers, merch', C + '1792566127488.jpg?width=600', 1]] }
  };
  function card(c) {
    var cur = c[0] === here && /^(gaming-pcs\.html|workstations\.html|gear\.html|custom-pc-builder|deals)/.test(c[1]) && c[1].indexOf('#') < 0 ? ' aria-current="page"' : '';
    return '<a class="mc" href="' + c[1] + '"' + cur + (c[0] === 'deals' ? ' data-sale' : '') + '><span class="im' + (c[6] ? ' lt' : '') + '"><img src="' + c[5] + '" alt="" loading="lazy"></span>' +
      '<span><b>' + c[2] + '</b><span class="ms">' + RD.esc(c[4]) + '</span></span>' + (c[3] ? '<span class="mn">' + c[3] + '</span>' : '') + '</a>';
  }
  function panel(keys, id, title) {
    return '<div class="sheet menu ' + (id === 'menu' ? 'nav' : 'prod') + '" id="' + id + '" role="dialog" aria-modal="true" aria-label="' + title + '">' +
      '<div class="sheet-h"><p class="ttl" data-ttl>' + TABS[keys[0]].t + '</p><div class="mtabs" role="tablist">' + keys.map(function (k, i) {
        return '<button class="mtab" type="button" role="tab" data-tab="' + k + '" aria-selected="' + (i === 0) + '">' + TABS[k].t + '</button>';
      }).join('') + '</div><button class="ib" type="button" data-close aria-label="Close">' + RD.icon('close') + '</button></div>' +
      keys.map(function (k, i) {
        return '<div data-pane="' + k + '"' + (i ? ' hidden' : '') + '><a class="mall" href="' + TABS[k].all[0] + '">' + TABS[k].all[1] + '</a><div class="mpanel">' + TABS[k].cards.map(card).join('') + '</div></div>';
      }).join('') +
      (id === 'menu' ? '<nav class="mlinks" aria-label="Help"><a href="help.html"' + (here === 'help' ? ' aria-current="page"' : '') + '>Help centre</a><a href="track-order.html">Track order</a><a href="contact.html">Contact</a><a href="blog.html">Blog</a><a href="quiz.html">Find my PC</a><a href="deals.html" data-sale>Sale</a><a href="gear.html?cat=themes">Theme packs</a><a href="help.html">Warranty</a></nav>' +
        '<p class="maddr">207 Hyde St, Yarraville VIC 3013<br>Pick-up Mon to Fri, 9:30 am to 5:30 pm</p>' : '<div class="mdots" aria-hidden="true"></div>') +
      '</div>';
  }

  /* ---------- header, footer, sheets ---------- */
  var PROMO = [
    ['sale', D.campaign.text, 'deals.html'],
    ['', 'Free shipping on PCs over $1,000', 'help.html'],
    ['', 'Built and tested in Yarraville', 'contact.html'],
    ['', '3-year warranty, lifetime support', 'help.html'],
    ['', 'Ready-to-ship PCs usually out next business day', 'gaming-pcs.html?ship=rts']
  ];
  function promoItems() { return PROMO.map(function (x) { return '<span' + (x[0] ? ' data-sale' : '') + '><a href="' + x[2] + '" tabindex="-1">' + x[1] + '</a></span>'; }).join(''); }
  var MARK = '<a class="mark" href="index.html"><img src="img/brand/radium-lockup-dark-ink.png" srcset="img/brand/radium-lockup-dark-ink.png 2x, img/brand/radium-lockup-dark-ink@3x.png 3x" alt="Radium home" width="78" height="30"></a>';
  var PILL = '<svg viewBox="0 0 124 56" aria-hidden="true"><path d="M5 .5h114a4.5 4.5 0 0 1 4.5 4.5v33.4a4.5 4.5 0 0 1-3.5 4.4L63 55.3a4.6 4.6 0 0 1-2 0L4 42.8a4.5 4.5 0 0 1-3.5-4.4V5A4.5 4.5 0 0 1 5 .5Z"/></svg>';
  var promoOff = (function () { try { return sessionStorage.getItem('rd-promo') === '0'; } catch (e) { return false; } })();
  if (promoOff) root.classList.add('np');
  var HEADER = '<a class="skip" href="#main">Skip to content</a><div class="hd" id="top">' +
    '<div class="promo"><p class="sr">' + PROMO.slice(1).map(function (x) { return x[1]; }).join('. ') + '</p><div class="pv" aria-hidden="true"><div class="pt">' + promoItems() + promoItems() + '</div></div>' +
    '<button class="px" type="button" aria-label="Hide announcements">' + RD.icon('close') + '</button></div>' +
    '<header class="hdr">' + MARK + '<div class="hr">' +
    '<button class="pp" type="button" data-open="products" aria-haspopup="dialog">' + PILL + '<span data-scr>Products</span></button>' +
    '<button class="spl" type="button" data-open="search">' + RD.icon('search') + '<span>Search</span></button>' +
    '<button class="ib sic" type="button" data-open="search" aria-label="Search">' + RD.icon('search') + '</button>' +
    '<button class="ib cir" type="button" data-open="quest" aria-label="Achievements">' + RD.icon('trophy') + '<span class="qn" hidden>0</span></button>' +
    '<button class="ib" type="button" data-open="cart" aria-label="Cart">' + RD.icon('bag') + '<span class="cnt" hidden>0</span></button>' +
    '<button class="ib" type="button" data-open="menu" aria-label="Menu">' + RD.icon('menu') + '</button>' +
    '</div></header></div>';
  var GRILL = C + '6_Radium_Logo_black.png?width=700';
  var FOOTER = '<footer class="ftr"><div class="fg">' +
    '<nav class="fn" aria-label="Footer"><a href="gaming-pcs.html">Gaming PCs</a><a href="help.html">Help centre</a><a href="gaming-pcs.html?ship=rts">Ready to ship</a><a href="track-order.html">Track order</a>' +
    '<a href="workstations.html">Workstations</a><a href="contact.html">Contact</a><a href="custom-pc-builder-radium-pcs.html">Build your own</a><a href="blog.html">Blog</a>' +
    '<a href="gear.html">Gear</a><a href="quiz.html">Find my PC</a><a href="gear.html?cat=themes">Theme packs</a><a href="help.html">Warranty</a></nav>' +
    '<div class="plate"><i class="scr s1"></i><i class="scr s2"></i><i class="scr s3"></i><i class="scr s4"></i>' +
    '<button class="fan" type="button" aria-pressed="false" aria-label="Stop the fan"><img src="' + GRILL + '" alt="Radium logo fan grill, black" loading="lazy"></button><span class="ft">Radium fan grill, 120 mm</span></div>' +
    '<div class="nl"><p class="eyb">Newsletter</p><p class="h3">New builds, theme packs and restocks.</p>' +
    '<form data-nl novalidate><label class="sr" for="nl-e">Email</label><input class="inp" id="nl-e" type="email" placeholder="Your email" autocomplete="email"><button class="btn" type="submit">Subscribe</button></form></div>' +
    '</div><div class="fb2"><div class="legal"><span>207 Hyde St, Yarraville VIC 3013</span><a href="help.html">Shipping</a><a href="help.html">Returns</a><a href="help.html">Warranty</a></div>' +
    '<span class="mono">2026 &copy; Radium PCs. Design preview, orders off</span></div><div class="fdots" aria-hidden="true"></div></footer>';
  var QUESTS = [
    { k: 'lurk', n: 'Bench warmer', d: 'Stay on one page for 30 seconds.', ic: 'clock' },
    { k: 'fan', n: 'Quiet achiever', d: 'Stop the fan in the footer.', ic: 'fan' },
    { k: 'kit', n: 'Kitted out', d: 'Put a theme pack on a PC.', ic: 'star' }
  ];
  var SHEETS = '<div class="scrim" data-close></div>' +
    panel(['pcs', 'ws', 'gear'], 'products', 'Products') +
    panel(['shop', 'pcs', 'ws', 'gear'], 'menu', 'Menu') +
    '<div class="sheet search" id="search" role="dialog" aria-modal="true" aria-label="Search">' +
    '<form role="search" action="gaming-pcs.html"><label class="sr" for="q">Search PCs</label><input class="inp" id="q" name="q" type="search" placeholder="Search, like RTX 5070 Ti" autocomplete="off">' +
    '<button class="ib" type="button" data-close aria-label="Close search">' + RD.icon('close') + '</button></form><div class="sres" aria-live="polite"></div></div>' +
    '<aside class="sheet drawer" id="cart" role="dialog" aria-modal="true" aria-label="Cart"><div class="sheet-h"><h2>Cart</h2><button class="ib" type="button" data-close aria-label="Close cart">' + RD.icon('close') + '</button></div>' +
    '<div class="dlines"></div><div class="dfoot"></div></aside>' +
    '<div class="sheet quest" id="quest" role="dialog" aria-modal="true" aria-label="The quest"><i class="scr" style="left:14px;top:14px"></i><i class="scr" style="left:14px;bottom:14px"></i>' +
    '<button class="ib cir qx" type="button" data-close aria-label="Close">' + RD.icon('close') + '</button>' +
    '<p class="ttl">The<br>quest</p><div class="hexes" data-hexes></div><p class="qd">Three badges are hidden around the site. Just for fun.</p></div>' +
    '<div class="ach" role="status" aria-live="polite"></div><div class="toast" role="status" aria-live="polite"></div>';

  function mount(id, html) { var el = doc.getElementById(id); if (el) el.outerHTML = html; }
  doc.body.insertAdjacentHTML('afterbegin', SPRITE);
  mount('hdr', '<div id="hdr"></div>' + HEADER);
  mount('ftr', FOOTER);
  doc.body.insertAdjacentHTML('beforeend', SHEETS);

  /* ---------- sheets ---------- */
  var scrim = RD.$('.scrim'), openSheet = null, lastFocus = null, hd = RD.$('.hd');
  RD.open = function (id) {
    if (openSheet) RD.close(true);
    var el = doc.getElementById(id); if (!el) return;
    lastFocus = doc.activeElement; openSheet = el;
    el.classList.add('on'); scrim.classList.add('on'); doc.body.style.overflow = 'hidden'; hd.classList.remove('up');
    if (id === 'search') { searchRender(); setTimeout(function () { RD.$('#q').focus(); }, 80); }
    else if (id === 'quest') { renderQuest(); setTimeout(function () { el.querySelector('button').focus(); }, 80); }
    else setTimeout(function () { var f = el.querySelector('[aria-selected="true"],button,a,input'); f && f.focus(); }, 80);
  };
  RD.close = function (quiet) {
    if (!openSheet) return;
    openSheet.classList.remove('on'); scrim.classList.remove('on'); doc.body.style.overflow = '';
    openSheet = null; if (!quiet && lastFocus) lastFocus.focus();
  };
  RD.openCart = function () { RD.renderCart(); RD.open('cart'); };
  doc.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); o.getAttribute('data-open') === 'cart' ? RD.openCart() : RD.open(o.getAttribute('data-open')); return; }
    if (e.target.closest('[data-close]')) { e.preventDefault(); RD.close(); return; }
    if (e.target.closest('[data-sale-switch]')) { RD.setSale(!RD.sale()); RD.toast(RD.sale() ? 'Sales mode on' : 'Sales mode off'); }
    var t = e.target.closest('[data-tab]');
    if (t) {
      var sh = t.closest('.sheet'), k = t.getAttribute('data-tab');
      RD.$$('[data-tab]', sh).forEach(function (b) { b.setAttribute('aria-selected', b === t); });
      RD.$$('[data-pane]', sh).forEach(function (p) { p.hidden = p.getAttribute('data-pane') !== k; });
      RD.$('[data-ttl]', sh).textContent = TABS[k].t;
    }
    /* count chips open a list of what's inside */
    var cc = e.target.closest('button.cc');
    RD.$$('.ddm').forEach(function (m) { if (!cc || m.previousElementSibling !== cc) { m.hidden = true; if (m.previousElementSibling) m.previousElementSibling.setAttribute('aria-expanded', 'false'); } });
    if (cc) { e.preventDefault(); e.stopPropagation(); var m = cc.nextElementSibling; m.hidden = !m.hidden; cc.setAttribute('aria-expanded', String(!m.hidden)); }
    if (e.target.closest('.promo .px')) { root.classList.add('np'); try { sessionStorage.setItem('rd-promo', '0'); } catch (x) {} }
    var fan = e.target.closest('.fan');
    if (fan) { var off = fan.classList.toggle('off'); fan.setAttribute('aria-pressed', off); fan.setAttribute('aria-label', off ? 'Start the fan' : 'Stop the fan'); if (off) RD.unlock('fan'); }
  });
  doc.addEventListener('submit', function (e) { if (e.target.matches('[data-nl]')) { e.preventDefault(); RD.toast('Design preview: sign-up is off'); } });
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { RD.close(); RD.$$('.ddm').forEach(function (m) { m.hidden = true; }); }
    if (e.key === 'Tab' && openSheet) {
      var f = RD.$$('a[href],button:not([disabled]),input,select,textarea', openSheet).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return; var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && doc.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
  /* header hides on the way down, comes back on the way up */
  var lastY = window.scrollY;
  window.addEventListener('scroll', function () {
    var y = window.scrollY;
    if (!openSheet) hd.classList.toggle('up', y > lastY && y > 160);
    lastY = y;
  }, { passive: true });
  /* a dark banner at the top turns the logo white until you scroll past it */
  var hdk = RD.$('[data-hdk]');
  if (hdk) { var tf = function () { doc.body.classList.toggle('dk', window.scrollY < hdk.offsetHeight - 60); }; tf(); window.addEventListener('scroll', tf, { passive: true }); }

  /* letters scramble on hover, like a terminal redraw */
  var GL = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789#$%&';
  RD.scramble = function (el, txt, ms) {
    if (reduce || el._s) return; txt = txt || el.textContent; ms = ms || 360; el._s = 1;
    var t0 = performance.now();
    (function f(t) {
      var p = Math.min(1, (t - t0) / ms), n = Math.floor(p * txt.length);
      el.textContent = txt.slice(0, n) + txt.slice(n).replace(/[^ ]/g, function () { return GL[Math.floor(Math.random() * GL.length)]; });
      if (p < 1) requestAnimationFrame(f); else { el.textContent = txt; el._s = 0; }
    })(t0);
  };
  doc.addEventListener('mouseover', function (e) { var b = e.target.closest('.pp, .mtab, [data-scrh]'); if (b && !b.contains(e.relatedTarget)) { var s = b.querySelector('[data-scr]') || b; RD.scramble(s, s.getAttribute('data-txt') || (s.setAttribute('data-txt', s.textContent), s.textContent)); } });

  var toastT;
  RD.toast = function (msg, undo) {
    var t = RD.$('.toast'); t.innerHTML = '<span>' + RD.esc(msg) + '</span>' + (undo ? '<button type="button" class="undo">Undo</button>' : '');
    t.classList.toggle('top', !!openSheet); t.classList.add('on'); clearTimeout(toastT);
    if (undo) t.querySelector('.undo').onclick = function () { undo(); t.classList.remove('on'); };
    toastT = setTimeout(function () { t.classList.remove('on'); }, undo ? 5000 : 2600);
  };

  function syncSaleSwitch() {
    var on = RD.sale(); root.classList.toggle('sale', on);
    RD.$$('[data-sale-switch]').forEach(function (b) { b.setAttribute('aria-checked', on ? 'true' : 'false'); });
  }
  syncSaleSwitch();

  /* ---------- the quest: three badges ---------- */
  var got = RD.store.get('rd-quest', {});
  function renderQuest() {
    var n = QUESTS.filter(function (q) { return got[q.k]; }).length, b = RD.$('.qn');
    b.textContent = n; b.hidden = !n;
    RD.$('[data-open="quest"]').setAttribute('aria-label', 'Achievements, ' + n + ' of ' + QUESTS.length);
    RD.$('[data-hexes]').innerHTML = QUESTS.map(function (q) {
      return '<div class="hx' + (got[q.k] ? ' got' : '') + '"><i>' + RD.icon(q.ic, '') + '</i><b>' + q.n + '</b><span>' + q.d + '</span><span class="sr">' + (got[q.k] ? 'Unlocked' : 'Locked') + '</span></div>';
    }).join('');
  }
  var achT;
  RD.unlock = function (k) {
    if (got[k]) return; var q = QUESTS.filter(function (x) { return x.k === k; })[0]; if (!q) return;
    got[k] = Date.now(); RD.store.set('rd-quest', got); renderQuest();
    var a = RD.$('.ach'), sp = '';
    for (var i = 0; i < 10; i++) { var ang = i / 10 * Math.PI * 2, r = 150 + (i % 3) * 30; sp += '<em class="sp" style="--x:' + Math.round(Math.cos(ang) * r) + 'px;--y:' + Math.round(Math.sin(ang) * r) + 'px"></em>'; }
    a.innerHTML = sp + '<i>' + RD.icon(q.ic, '') + '</i><span class="mono">Achievement unlocked</span><b>' + q.n + '</b><span class="d">' + q.d + '</span>';
    a.classList.remove('on'); void a.offsetWidth; a.classList.add('on');
    clearTimeout(achT); achT = setTimeout(function () { a.classList.remove('on'); }, 4200);
  };
  RD.$('.ach').addEventListener('click', function () { this.classList.remove('on'); });
  renderQuest();
  var lurk = setTimeout(function () { RD.unlock('lurk'); }, 30000);
  doc.addEventListener('visibilitychange', function () { if (doc.hidden) clearTimeout(lurk); else if (!got.lurk) lurk = setTimeout(function () { RD.unlock('lurk'); }, 30000); });

  /* ---------- boot sequence: home page, once per browser session, click to skip, ?intro=0 turns it off ---------- */
  if (root.classList.contains('booting')) {
    var L = [
      '207301300013 // BUILD SYS    // RDM-YVL // 3013 VIC',
      '207301300014 // LOAD PARTS   // RDM-YVL // 3013 VIC',
      '207301300015 // LOAD BENCH   // RDM-YVL // 3013 VIC',
      '',
      'SYS >> CHECK',
      'GPU        $  = SEATED',
      'CPU        $  = PASTED',
      'CABLES     ALL  →  TIED',
      'THERMALS   100  →  STRESS TEST PASS',
      '>>>',
      'WARRANTY.INT  3Y PARTS + LABOUR',
      'SHIP.INT      FREE OVER $1,000',
      '>>>',
      'Boot complete'
    ];
    var bt = doc.createElement('div'); bt.className = 'boot'; bt.setAttribute('role', 'status'); bt.setAttribute('aria-label', 'Loading Radium');
    bt.innerHTML = '<pre aria-hidden="true"></pre><div class="bl"><div class="bar" aria-hidden="true">' + new Array(21).join('<i></i>') + '</div><span class="sk">Click to skip</span></div>';
    doc.body.appendChild(bt);
    var pre = bt.querySelector('pre'), bars = RD.$$('.bar i', bt), li = 0, done = false, timer;
    var finish = function () {
      if (done) return; done = true; clearTimeout(timer);
      try { sessionStorage.setItem('rd-boot', '1'); } catch (e) {}
      bt.classList.add('out'); root.classList.remove('booting');
      setTimeout(function () { bt.remove(); }, 500);
    };
    var line = function () {
      if (done) return;
      if (li >= L.length) { timer = setTimeout(finish, 420); return; }
      var txt = L[li], span = doc.createElement('div'); pre.appendChild(span); span.textContent = ' ';
      bars.forEach(function (b, i) { b.classList.toggle('on', i < Math.round((li + 1) / L.length * bars.length)); });
      li++;
      if (!txt) { timer = setTimeout(line, 120); return; }
      var t0 = performance.now(), dur = 170;
      (function f(t) {
        if (done) return;
        var p = Math.min(1, (t - t0) / dur), n = Math.floor(p * txt.length);
        span.textContent = txt.slice(0, n) + txt.slice(n, n + 6).replace(/[^ ]/g, function () { return GL[Math.floor(Math.random() * GL.length)]; });
        if (p < 1) requestAnimationFrame(f); else { span.textContent = txt; timer = setTimeout(line, 90); }
      })(t0);
    };
    bt.addEventListener('click', finish);
    doc.addEventListener('keydown', function k(e) { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { finish(); doc.removeEventListener('keydown', k); } });
    line();
  }

  /* ---------- search ---------- */
  var PAGES = [
    { t: 'Sale', u: 'deals.html', k: 'deals sale offer bundle fan grill theme pack ready to ship' },
    { t: 'Laptops', u: 'gear.html?cat=laptop', k: 'laptop laptops notebook gigabyte aero' },
    { t: 'Monitors', u: 'gear.html?cat=mon', k: 'monitor monitors screen display msi' },
    { t: 'Gear', u: 'gear.html', k: 'gear accessories peripherals keyboard mouse monitor headset fan grill cooler hoodie shirt merch' },
    { t: 'Custom PC builder', u: 'custom-pc-builder-radium-pcs.html', k: 'build your own custom pc builder configure configurator parts' },
    { t: 'Find my PC quiz', u: 'quiz.html', k: 'quiz find my pc what do you play' },
    { t: 'Workstations', u: 'workstations.html', k: 'workstation cad ai data video 3d quote business' },
    { t: 'How much fps do you need for 144 Hz?', u: 'help-fps-144hz.html', k: 'fps 144hz hz monitor refresh help guide' },
    { t: 'Help', u: 'help.html', k: 'help warranty shipping support faq knowledge' },
    { t: 'Track order', u: 'track-order.html', k: 'track order status delivery' },
    { t: 'Contact', u: 'contact.html', k: 'contact phone email address yarraville pickup' },
    { t: 'Blog', u: 'blog.html', k: 'blog build story video' }
  ];
  function norm(s) { return String(s).toLowerCase().replace(/[^a-z0-9]/g, ''); }
  RD.search = function (q) {
    var toks = String(q).toLowerCase().split(/\s+/).map(norm).filter(Boolean);
    if (!toks.length) return { products: [], gear: [], pages: [] };
    var hit = function (h) { h = norm(h); return toks.every(function (t) { var t2 = t.replace(/^(rtx|rx|ryzen|core)/, ''); return h.indexOf(t) > -1 || (t2.length > 1 && h.indexOf(t2) > -1); }); };
    return {
      products: D.products.filter(function (p) { return hit(p.name + ' ' + p.gpu + ' ' + p.cpu + ' ' + p.ram + 'gb ' + (p.type === 'w' ? 'workstation ' + D.uses[p.use].name : 'gaming pc')); }),
      gear: D.gear.filter(function (g) { return hit(g.name + ' ' + g.brand + ' ' + g.cat); }),
      pages: PAGES.filter(function (g) { return hit(g.t + ' ' + g.k); })
    };
  };
  function searchRender() {
    var q = RD.$('#q').value.trim(), box = RD.$('.sres');
    if (!q) {
      box.innerHTML = '<div class="quick"><a class="chip" href="gaming-pcs.html?budget=lt2">Under $2,000</a><a class="chip" href="gaming-pcs.html?ship=rts">Ready to ship</a><a class="chip" href="gaming-pcs.html?screen=1440">1440p</a><a class="chip" href="workstations.html">Workstations</a></div>';
      return;
    }
    var r = RD.search(q), h = '';
    r.products.slice(0, 8).forEach(function (p) {
      h += '<a href="' + RD.url(p) + '"><span class="still">' + RD.img(p.img, { alt: '' }) + '</span><span><b>' + RD.esc(p.name) + '</b><span>' + RD.esc(RD.specs(p)) + '</span></span><em>' + RD.fmt(p.price) + '</em></a>';
    });
    r.gear.slice(0, Math.max(2, 8 - r.products.length)).forEach(function (g) {
      h += '<a href="gear.html#g-' + g.id + '"><span class="still gi"><img src="' + RD.gearImg(g, 160) + '" alt="" loading="lazy"></span><span><b>' + RD.esc(g.name) + '</b><span>' + RD.esc(g.brand) + '</span></span><em>' + RD.fmt(g.price) + '</em></a>';
    });
    r.pages.slice(0, 4).forEach(function (g) { h += '<a href="' + g.u + '" style="grid-template-columns:1fr"><b>' + RD.esc(g.t) + '</b></a>'; });
    box.innerHTML = h || '<p class="none">No match for "' + RD.esc(q) + '"</p>';
  }
  RD.$('#q').addEventListener('input', searchRender);

  /* ---------- cart drawer ---------- */
  RD.renderCart = function () {
    var n = cart.length;
    RD.$$('.cnt').forEach(function (c) { c.textContent = n; c.hidden = !n; });
    RD.$$('[data-open="cart"]').forEach(function (b) { b.setAttribute('aria-label', 'Cart, ' + n + (n === 1 ? ' item' : ' items')); });
    var lines = RD.$('.dlines'), foot = RD.$('.dfoot');
    if (!lines) return;
    if (!n) {
      lines.innerHTML = '<div class="empty"><p class="h3">Your cart is empty</p><a class="btn" href="gaming-pcs.html">Shop gaming PCs</a></div>';
      foot.innerHTML = ''; foot.style.display = 'none'; return;
    }
    foot.style.display = '';
    var latest = null;
    var now = new Date(), gearShip = addBiz(now, 3), customShip = addBiz(now, 15), pcs = cart.filter(function (l) { return l.pid || l.cb; });
    lines.innerHTML = cart.map(function (l) {
      if (l.cb) {
        var c = l.cb;
        if (!latest || customShip > latest.date) latest = { date: customShip, short: 'Usually ships by ' + dstr(customShip) };
        return '<div class="line"><div class="top"><a class="still" href="' + c.url + '&edit=' + l.id + '" tabindex="-1"><img src="' + c.img + '" alt="" loading="lazy"></a>' +
          '<div><h3><a href="' + c.url + '&edit=' + l.id + '">' + RD.esc(c.name) + '</a></h3><p>' + RD.esc(c.spec) + '</p><b class="lp">' + RD.fmt(c.total / 100) + '</b></div></div>' +
          '<details class="bl"><summary>Full build, ' + c.parts.length + ' parts</summary><ul class="adds">' + c.parts.map(function (x) { return '<li><span>' + RD.esc(x[0]) + '</span><span>' + RD.esc(x[1]) + '</span></li>'; }).join('') + '</ul></details>' +
          '<div class="acts"><a class="tlink" href="' + c.url + '&edit=' + l.id + '" style="display:inline-flex;align-items:center">Edit build</a><button class="tlink muted" type="button" data-remove="' + l.id + '">Remove</button></div></div>';
      }
      if (l.gid) {
        var g = RD.gearItem(l.gid);
        if (!latest || gearShip > latest.date) latest = { date: gearShip, short: 'Usually ships by ' + dstr(gearShip) };
        return '<div class="line"><div class="top"><span class="still gi"><img src="' + RD.gearImg(g, 200) + '" alt="" loading="lazy"></span>' +
          '<div><h3>' + RD.esc(g.name) + '</h3><p>' + RD.esc(g.brand + (l.size ? ', size ' + l.size : '') + ((l.qty || 1) > 1 ? ', qty ' + l.qty : '')) + '</p>' +
          '<b class="lp">' + RD.fmt(lineTotal(l)) + '</b></div></div>' +
          '<div class="acts"><button class="tlink muted" type="button" data-remove="' + l.id + '">Remove</button></div></div>';
      }
      var p = RD.find(l.pid), pr = RD.price(p, l.sel), sh = RD.ship(p);
      if (!latest || sh.date > latest.date) latest = sh;
      var ups = pr.ups.filter(function (u) { return !/ (memory|SSD)$/.test(u.label); }).map(function (u) { return u.label; });
      var specs = RD.gpuShort(p) + ', ' + p.cpu + ', ' + l.sel.mem + ' GB, ' + l.sel.sto + ' TB';
      var adds = pr.adds.map(function (a) { return '<li><span>' + RD.esc(a.label) + '</span><span>' + (a.free ? 'Free' : '+' + RD.fmt(a.add)) + '</span></li>'; }).join('');
      return '<div class="line"><div class="top"><a class="still" href="' + RD.url(p) + '" tabindex="-1">' + RD.img(p.img, { alt: '' }) + '</a>' +
        '<div><h3><a href="' + RD.url(p) + '">' + RD.esc(p.name) + '</a></h3><p>' + RD.esc(specs + (ups.length ? ', ' + ups.join(', ') : '')) + '</p>' +
        '<b class="lp">' + RD.fmt(pr.total) + '</b></div></div>' +
        (adds ? '<ul class="adds">' + adds + '</ul>' : '') +
        '<div class="acts"><a class="tlink" href="' + RD.url(p) + '&edit=' + l.id + '" style="display:inline-flex;align-items:center">Edit build</a><button class="tlink muted" type="button" data-remove="' + l.id + '">Remove</button></div></div>';
    }).join('');
    var tot = RD.cart.total();
    var bigPc = pcs.some(function (l) { return lineTotal(l) > 1000; });
    foot.innerHTML = '<ul class="ticks">' +
      '<li>' + RD.icon('check') + (bigPc ? 'Free standard shipping' : 'Pick-up from Yarraville at checkout') + '</li>' +
      '<li>' + RD.icon('check') + RD.esc(latest.short) + '</li>' +
      '<li>' + RD.icon('check') + (pcs.length ? Math.max.apply(null, pcs.map(function (l) { return l.cb ? (+l.cb.war || 3) : (+l.sel.war || 3); })) + '-year warranty, parts and labour' : 'Lifetime tech support') + '</li></ul>' +
      '<div class="tot"><span>Total</span><b>' + RD.fmt(tot) + '</b></div>' +
      '<p class="gst">GST included (' + RD.fmt(tot / 11) + ')</p>' +
      '<button class="btn" type="button" data-checkout style="width:100%">Checkout</button><p class="note" hidden>Design preview: checkout is switched off.</p>';
  };
  RD.$('#cart').addEventListener('click', function (e) {
    var r = e.target.closest('[data-remove]');
    if (r) {
      var id = r.getAttribute('data-remove'), idx = cart.map(function (x) { return x.id; }).indexOf(id), l = cart[idx];
      RD.cart.remove(id);
      RD.toast((l ? (l.cb ? l.cb.name : l.pid ? RD.find(l.pid).name : RD.gearItem(l.gid).name) : 'Item') + ' removed', l ? function () { cart.splice(idx, 0, l); save(); } : null);
      var f = RD.$('#cart [data-remove], #cart .btn'); f && f.focus();
    }
    if (e.target.closest('[data-checkout]')) { var nt = RD.$('#cart .note'); nt.hidden = false; }
  });
  RD.renderCart();
  window.addEventListener('storage', function (e) { if (e.key === 'rd-ironside-cart') { cart = RD.store.get('rd-ironside-cart', []).filter(valid); RD.renderCart(); } });

  /* ---------- shared card markup (collections, home, deals, quiz) ---------- */
  RD.tile = function (p, o) {
    o = o || {};
    var res = o.res || (p.tier === 2160 ? 2160 : p.tier === 1440 ? 1440 : 1080), game = o.game || 'fn';
    var gname = D.games.filter(function (g) { return g.k === game; })[0].name;
    var fps = p.fps ? '<p class="mr fp">' + p.fps[game][RD.resIdx[res]] + ' fps ' + gname + ' ' + RD.resName[res] + ', est.</p>' : '';
    var chip = p.ship === 'rts' ? '<span class="badge">Ready to ship</span>' : p.tier ? '<span class="cc">' + RD.resName[p.tier] + '</span>' : '';
    return '<a class="tile" href="' + RD.url(p) + '"><span class="still">' + RD.img(p.img) + chip + '</span>' +
      '<h3>' + RD.esc(p.name) + '</h3><p class="mr">' + RD.esc(RD.gpuShort(p)) + '<span class="sx">, ' + RD.esc(p.cpu + ', ' + p.ram + ' GB') + '</span></p>' + fps +
      '<p class="mr pr">' + RD.fmt(p.price) + '</p></a>';
  };
  RD.row = function (p) {
    return '<a class="r" href="' + RD.url(p) + '"><span class="still">' + RD.img(p.img) + (p.video ? '<span class="play">' + RD.icon('play', '') + '</span>' : '') + '</span>' +
      '<span><h3>' + RD.esc(p.name) + '</h3><p>' + RD.esc(RD.specs(p)) + '</p><b>' + RD.fmt(p.price) + '</b></span></a>';
  };
  /* a count chip with a drop-down list of what's inside: items = [[href, label, right], ...] */
  RD.ccdd = function (label, items) {
    return '<button class="cc" type="button" aria-expanded="false">' + label + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>' +
      '<div class="ddm" hidden>' + items.map(function (x) { return '<a href="' + x[0] + '">' + RD.esc(x[1]) + (x[2] ? '<span>' + x[2] + '</span>' : '') + '</a>'; }).join('') + '</div>';
  };
})();
