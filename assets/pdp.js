/* Product page (gaming and workstation PCs), laid out like Ironside's product page: photo left with the buy panel
   right (theme packs as the variant tiles), an About line, the name in wide display type, a full-bleed photo,
   estimated fps, upgrades as cards, theme packs and fan grills as text-and-image blocks, specs beside a dot panel,
   proof cards, step up or down, and a floating product bar. Radium's real upgrade and add-on logic is unchanged:
   upgrades with +$, theme packs, fan grills (free 3-pack in sales mode), fps by resolution, edit from cart. */
document.addEventListener('DOMContentLoaded', function () {
  var D = RD.D, $ = RD.$, $$ = RD.$$, esc = RD.esc;
  var box = $('#pdp');
  var p = RD.find(RD.param('id') || 'talos-prime');
  if (!p) {
    box.innerHTML = '<div class="miss wrap"><h1 class="h1">We couldn’t find that PC</h1><a class="btn" href="gaming-pcs.html">Shop gaming PCs</a></div>';
    return;
  }
  var ws = p.type === 'w';
  document.title = p.name + ' | Radium PCs, Ironside preview';
  if (ws) document.body.setAttribute('data-nav', 'ws');

  var editId = RD.param('edit'), editLine = editId && RD.cart.get(editId);
  var sel = editLine && editLine.pid === p.id ? JSON.parse(JSON.stringify(editLine.sel)) : RD.defaults(p);
  if (!editLine) editId = null;
  var res = p.tier || 1440;

  /* gallery: the real listing photos first; the build video is an extra thumbnail where this PC has one */
  var gal = p.photos.slice(0, 5).map(function (ph, i) { return { st: ph, label: 'Photo ' + (i + 1) }; });
  if (p.video) gal.push({ st: p.still, label: 'Build video', video: true });

  var groups = RD.groups(p);
  function addTxt(a) { return a ? '+' + RD.fmt(a) : 'Included'; }
  var arrow = '<svg viewBox="0 0 10 12" aria-hidden="true"><path d="M0 0h5.4l4.6 6-4.6 6H0l4.6-6Z"/></svg>';
  var fam = (ws ? RD.workstations : RD.gaming).slice().sort(function (a, b) { return a.price - b.price || (a.id < b.id ? -1 : 1); });
  var at = fam.indexOf(p), trio = [fam[at - 1], p, fam[at + 1]].filter(Boolean);
  var big = function (st, w) { return RD.big(st, w); };

  var h = '';
  /* hero: photo left, buy panel right */
  h += '<section class="hc2" aria-label="' + esc(p.name) + '"><div class="hg">' +
    '<div class="gm">' + RD.img(gal[0].st, { eager: true }) + '<button class="run" type="button" id="play"' + (gal[0].video ? '' : ' hidden') + '><i>' + RD.icon('play', '') + '</i>Build video, ' + p.min + ' min</button></div>' +
    '<div class="gth" role="group" aria-label="Photos">' + gal.map(function (g, i) {
      return '<button type="button" data-g="' + i + '" aria-pressed="' + (i === 0) + '" aria-label="' + g.label + '">' + RD.img(g.st, { alt: '' }).replace(' loading="lazy"', '') + (g.video ? '<span>' + RD.icon('play', '') + '</span>' : '') + '</button>';
    }).join('') + '</div></div>';
  h += '<div class="hp" id="buy"><div class="hpi"><ul class="hey"><li>' + (ws ? 'Workstation' : 'Gaming PC') + '</li><li data-ship></li></ul>' +
    '<h1 class="h1">' + esc(p.name) + '</h1>' +
    '<p class="pr2"><span data-total></span></p><p class="mono muted" data-paylater></p>';
  if (!ws) {
    h += '<p class="mono vl">Theme pack: <b data-thname></b></p><div class="vt" role="group" aria-label="Theme pack">' +
      '<button type="button" data-theme="" aria-pressed="false" aria-label="No theme pack">' + RD.img(p.img, { alt: '' }) + '</button>' +
      D.themes.map(function (t) { return '<button type="button" data-theme="' + t.id + '" aria-pressed="false" aria-label="' + t.name + ' theme pack, +' + RD.fmt(t.price) + '"><img src="' + D.cdn + t.img + '?width=200" alt="" loading="lazy"></button>'; }).join('') + '</div>';
  }
  h += '<p class="hdesc">' + esc(RD.gpuShort(p) + ' and ' + p.cpu + ', built and tested in Yarraville.') + '</p>' +
    '<div class="acts"><button class="btn pb" type="button" id="add"><span>' + (editId ? 'Update cart' : 'Add to cart') + '</span><span data-total></span></button>' +
    (ws ? '<a class="btn ghost" href="workstations.html?build=' + p.id + '&qty=3#quote">Quote 3 or more</a>' : '<a class="btn ghost" href="#ups">Upgrades</a>') + '</div>' +
    (ws ? '' : '<p class="mono gift" data-sale>' + esc(D.campaign.short) + ' included</p>') +
    '<p class="mono muted tr2">3-year warranty · Free shipping · Lifetime support</p></div></div></section>';
  /* about line, the name in display type, a full-bleed photo */
  h += '<section class="ab2 wrap" aria-labelledby="ab2-h"><p class="eyb" id="ab2-h">About</p><p class="st2">' +
    esc(ws ? 'Made for ' + D.uses[p.use].apps + '. ' + RD.gpuShort(p) + ', ' + p.cpu + ' and ' + p.ram + ' GB, tested on the bench before it leaves Yarraville.'
      : 'Built for ' + RD.resName[p.tier] + ' gaming. ' + RD.gpuShort(p) + ', ' + p.cpu + ' and ' + p.ram + ' GB of ' + p.ramType + ', tested on the bench before it leaves Yarraville.') + '</p></section>';
  h += '<div class="dn wrap" aria-hidden="true"><p class="dsp">/' + esc(p.name) + arrow + '</p></div>';
  var fsSt = gal[1] ? gal[1].st : p.still;
  h += '<section class="fsm" aria-label="Photo"><div class="still flush"><img src="' + big(fsSt, 1800) + '" alt="' + esc(fsSt.alt || p.name) + '" loading="lazy" style="object-position:' + (fsSt.p || '50% 50%') + '"></div>' + (p.video ? '<button class="run" type="button" data-vid><i>' + RD.icon('play', '') + '</i>Build video, ' + p.min + ' min</button>' : '') + '</section>';
  /* performance */
  if (ws) {
    h += '<section class="ti wrap" aria-labelledby="mf-h"><div class="tim still"><img src="' + big(p.photos[2] || p.photos[0], 1200) + '" alt="" loading="lazy"></div><div class="tit"><h2 class="h2" id="mf-h">Made for</h2><p class="h5">' + esc(D.uses[p.use].apps) + '</p></div></section>';
  } else {
    h += '<section class="ti wrap" id="fps" aria-labelledby="fps-h"><div class="tim still"><img src="' + big(p.photos[2] || p.still, 1200) + '" alt="" loading="lazy"></div><div class="tit"><h2 class="h2" id="fps-h">Estimated fps</h2>' +
      '<div class="seg" role="group" aria-label="Screen">' + [1080, 1440, 2160].map(function (r) { return '<button type="button" data-res="' + r + '" aria-pressed="false">' + RD.resName[r] + '</button>'; }).join('') + '</div>' +
      '<div class="fpsg" data-fps></div><p class="mono muted">High settings. Estimates, not measured on this exact PC.</p></div></section>';
  }
  /* upgrades, like Ironside's "choose your starting point" cards */
  h += '<section class="opt wrap" id="ups" aria-labelledby="ups-h"><h2 class="h1 ctr" id="ups-h">Make it yours</h2><div class="ugs">' + groups.map(function (g) {
    return '<div class="ug"><div class="ugh"><b>' + g.label + '</b><span data-sum="' + g.k + '"></span></div><div class="opts one" role="group" aria-label="' + g.label + '">' + g.opts.map(function (o) {
      return '<button class="o" type="button" data-k="' + g.k + '" data-v="' + o.v + '" aria-pressed="false">' + esc(o.label) + '<span>' + addTxt(o.add) + '</span></button>';
    }).join('') + '</div></div>';
  }).join('') + '</div></section>';
  if (!ws) {
    /* theme packs and fan grills as text-and-image blocks */
    h += '<section class="ti wrap" id="addons" aria-labelledby="tp-h"><div class="tim still"><img data-thimg alt="" loading="lazy"></div><div class="tit"><h2 class="h2" id="tp-h">Theme packs</h2><p class="h5">Grills for all ' + p.fans + ' fans, charms in the box.</p>' +
      '<div class="packs" role="group" aria-label="Theme pack"><button class="o" type="button" data-theme="" aria-pressed="false">None<span>Included</span></button>' +
      D.themes.map(function (t) { return '<button class="o" type="button" data-theme="' + t.id + '" aria-pressed="false">' + t.name + '<span>+' + RD.fmt(t.price) + '</span></button>'; }).join('') + '</div></div></section>';
    h += '<section class="ti wrap rev" id="grills" aria-labelledby="fg-h"><div class="tim still lt"><img data-grimg alt="" loading="lazy"></div><div class="tit"><h2 class="h2" id="fg-h">Fan grills</h2>' +
      '<p class="mono vl">Design: <b data-gname></b></p><div class="gd" role="group" aria-label="Grill design">' + D.grills.designs.map(function (d) {
        return '<button type="button" data-gd="' + d.id + '" aria-label="' + esc(d.name) + '" aria-pressed="false"><img data-gimg="' + d.id + '" alt="" loading="lazy"></button>';
      }).join('') + '</div>' +
      '<p class="mono vl">Colour</p><div class="seg" role="group" aria-label="Grill colour">' + D.grills.colours.map(function (c) { return '<button type="button" data-gc="' + c.v + '" aria-pressed="false">' + c.label + '</button>'; }).join('') + '</div>' +
      '<p class="mono vl">Pack</p><div class="opts" role="group" aria-label="Grill pack" data-packs></div></div></section>';
  }
  /* specs beside a dot panel, then delivery and warranty */
  h += '<section class="dims wrap" id="specs" aria-labelledby="sp-h"><div><h2 class="h3" id="sp-h">Specs</h2><dl class="spec" data-specs></dl>' +
    '<details class="acc"><summary>Delivery and pick-up' + RD.icon('down') + '</summary><p>' + (p.ship === 'rts' ? 'Ready to ship: usually out the next business day (12 pm Melbourne cut-off).' : 'Usually ships in 5 to 8 business days.') + ' Free standard shipping on PCs over $1,000. Or pick it up from 207 Hyde St, Yarraville, Mon to Fri, 9:30 am to 5:30 pm.</p></details>' +
    '<details class="acc"><summary>Warranty and support' + RD.icon('down') + '</summary><p>3 years, parts and labour, return-to-base, and Radium pays shipping both ways. Extend to 4 years for $149 or 5 years for $249. Lifetime tech support.</p></details></div>' +
    '<div class="dpan"><img src="' + big(p.photos[0], 900) + '" alt="" loading="lazy"></div></section>';
  h += '<section class="pcs wrap" aria-label="Why Radium">' + [
    ['gauge', 'Built and tested', 'By hand at 207 Hyde St, stress-tested before it ships.'],
    ['shield', 'Three-year warranty', 'Parts and labour. We pay shipping both ways.'],
    ['box', 'Free shipping', 'On PCs over $1,000, anywhere in Australia.'],
    ['pin', 'Pick up in Yarraville', 'Mon to Fri, 9:30 am to 5:30 pm.']
  ].map(function (c) { return '<div class="pc"><i>' + RD.icon(c[0], '') + '</i><h3>' + c[1] + '</h3><p>' + c[2] + '</p></div>'; }).join('') + '</section>';
  h += '<section class="cmp2 wrap" id="cmp" aria-labelledby="cmp-h"><h2 class="h1 ctr" id="cmp-h">Step up or down</h2><div class="tiers n' + trio.length + '">' + trio.map(function (q) {
    var me = q === p;
    return '<div class="tier' + (me ? ' me' : '') + '"><div class="tih"><span class="tth">' + RD.img(q.img, { alt: '' }) + '</span><h3>' + esc(q.name) + '</h3>' + (me ? '<span class="tag">This PC</span>' : '') + '</div>' +
      '<p class="tpr">' + RD.fmt(q.price) + '</p><p class="mono muted">Or 4 payments of ' + RD.fmt(q.price / 4) + '</p>' +
      '<ul class="tsp"><li>' + esc(q.gpu) + '</li><li>' + esc(q.cpu) + '</li><li>' + q.ram + ' GB ' + esc(q.ramType) + '</li><li>' + q.sto + ' TB NVMe SSD</li>' + (q.fps ? '<li data-cmpfps="' + q.id + '"></li>' : '<li>' + esc(D.uses[q.use].name) + '</li>') + '</ul>' +
      (me ? '<a class="btn ghost" href="#buy">You are here</a>' : '<a class="btn ink" href="' + RD.url(q) + '">View</a>') + '</div>';
  }).join('') + '</div></section>';
  box.innerHTML = h;

  /* floating product bar */
  var dock = $('#dock');
  var JUMP = [['buy', 'Overview']].concat(ws ? [] : [['fps', 'Performance']]).concat([['ups', 'Upgrades']]).concat(ws ? [] : [['addons', 'Theme packs'], ['grills', 'Fan grills']]).concat([['specs', 'Specs'], ['cmp', 'Compare']]);
  dock.innerHTML = '<span class="dth">' + RD.img(p.img, { alt: '' }) + '</span><span class="dnm">' + esc(p.name) + '</span>' +
    '<label class="sr" for="jump">Jump to</label><select class="inp dsel" id="jump">' + JUMP.map(function (j) { return '<option value="' + j[0] + '">' + j[1] + '</option>'; }).join('') + '</select>' +
    '<button class="btn" type="button" data-add><span class="dl">' + (editId ? 'Update' : 'Add to cart') + '</span><b data-total></b></button>';

  /* ---------- render state ---------- */
  function optLabel(k) { var g = groups.filter(function (x) { return x.k === k; })[0]; var o = g.opts.filter(function (x) { return String(x.v) === String(sel[k]); })[0] || g.opts[0]; return o.label; }
  function render() {
    var pr = RD.price(p, sel), sh = RD.ship(p);
    $$('[data-total]').forEach(function (e) { e.innerHTML = RD.fmt(pr.total); });
    var q4 = pr.total / 4;
    $('[data-paylater]').textContent = 'Or 4 payments of $' + q4.toLocaleString('en-AU', { minimumFractionDigits: q4 % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' with Afterpay';
    groups.forEach(function (g) { var o = g.opts.filter(function (x) { return String(x.v) === String(sel[g.k]); })[0] || g.opts[0]; $('[data-sum="' + g.k + '"]').innerHTML = esc(o.label) + (o.add ? ' <i>+' + RD.fmt(o.add) + '</i>' : ''); });
    $$('[data-cmpfps]').forEach(function (e) { var q = RD.find(e.dataset.cmpfps); e.textContent = q.fps.fn[RD.resIdx[res]] + ' fps Fortnite ' + RD.resName[res] + ', est.'; });
    $('[data-ship]').textContent = sh.short;
    $$('[data-k]').forEach(function (b) { b.setAttribute('aria-pressed', String(sel[b.dataset.k]) === b.dataset.v); });
    if (!ws) {
      var th = sel.theme && RD.theme(sel.theme);
      $$('[data-theme]').forEach(function (b) { b.setAttribute('aria-pressed', (sel.theme || '') === b.dataset.theme); });
      $('[data-thname]').textContent = th ? th.name + ', +' + RD.fmt(th.price) : 'None';
      var ti = $('[data-thimg]'), tsrc = th ? D.cdn + th.img + '?width=1000' : big(p.photos[0], 1000);
      if (ti.getAttribute('src') !== tsrc) { ti.setAttribute('src', tsrc); ti.alt = th ? th.alt : p.name; }
      var g = sel.grill, gd = RD.grillDesign(g ? g.d : 'logo'), col = g ? g.c : 'black';
      $('[data-gname]').textContent = gd.name;
      var gi = $('[data-grimg]'), gsrc = D.grillImg(gd, col, 900);
      if (gi.getAttribute('src') !== gsrc) { gi.setAttribute('src', gsrc); gi.alt = gd.name + ' fan grill, ' + (gd.only || col); }
      $$('[data-gd]').forEach(function (b) {
        var d = RD.grillDesign(b.dataset.gd);
        b.setAttribute('aria-pressed', !!g && g.d === d.id);
        var im = b.querySelector('img'), src = D.grillImg(d, col, 200);
        if (im.getAttribute('src') !== src) im.setAttribute('src', src);
      });
      $$('[data-gc]').forEach(function (b) {
        b.disabled = !!gd.only && gd.only !== b.dataset.gc;
        b.setAttribute('aria-pressed', (gd.only || col) === b.dataset.gc);
      });
      var packs = [{ v: 0, label: 'None' }].concat(D.grills.packs.map(function (k) { return { v: k.v, label: k.v + '-pack' }; }));
      $('[data-packs]').innerHTML = packs.map(function (k) {
        var on = k.v === 0 ? !g : !!g && g.n === k.v, price;
        if (k.v) { var gp = RD.grillPrice({ d: gd.id, c: gd.only || col, n: k.v }, p); price = gp === 0 ? 'Free' : '+' + RD.fmt(gp); }
        return '<button class="o" type="button" data-pack="' + k.v + '" aria-pressed="' + on + '">' + k.label + (k.v ? '<span>' + price + '</span>' : '<span>No grills</span>') + '</button>';
      }).join('');
      $$('[data-res]').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.res === res); });
      $('[data-fps]').innerHTML = D.games.map(function (gm) { return '<div><b>' + p.fps[gm.k][RD.resIdx[res]] + '</b><span>' + gm.name + '</span></div>'; }).join('');
    }
    var rows = [['Graphics', p.gpu], ['Processor', p.cpu], ['Memory', optLabel('mem') + ' ' + p.ramType], ['Storage', optLabel('sto') + ' NVMe SSD'], ['Case', p.cs], ['Cooler', sel.cool === 'stock' ? 'Included cooler' : optLabel('cool')], ['Fans', p.fans + ' × 120 mm'], ['Windows', sel.win === 'none' ? 'Not included' : optLabel('win')], ['Warranty', optLabel('war') + ', parts and labour']];
    if (!ws && sel.theme) rows.push(['Theme pack', RD.theme(sel.theme).name]);
    $('[data-specs]').innerHTML = rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('');
  }
  render();

  /* ---------- events ---------- */
  box.addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-k]'))) { var v = b.dataset.v; sel[b.dataset.k] = isNaN(+v) ? v : +v; render(); return; }
    if ((b = e.target.closest('[data-theme]'))) { sel.theme = b.dataset.theme || null; render(); if (sel.theme && RD.unlock) RD.unlock('kit'); return; }
    if ((b = e.target.closest('[data-gd]'))) { var d = RD.grillDesign(b.dataset.gd); sel.grill = { d: d.id, c: d.only || (sel.grill ? sel.grill.c : 'black'), n: sel.grill ? sel.grill.n : 3 }; render(); return; }
    if ((b = e.target.closest('[data-gc]'))) { if (b.disabled) return; if (!sel.grill) sel.grill = { d: 'logo', c: 'black', n: 3 }; sel.grill.c = b.dataset.gc; render(); return; }
    if ((b = e.target.closest('[data-pack]'))) { var n = +b.dataset.pack; if (!n) sel.grill = null; else { var gd = RD.grillDesign(sel.grill ? sel.grill.d : 'logo'); sel.grill = { d: gd.id, c: gd.only || (sel.grill ? sel.grill.c : 'black'), n: n }; } render(); return; }
    if ((b = e.target.closest('[data-res]'))) { res = +b.dataset.res; render(); return; }
    if ((b = e.target.closest('[data-g]'))) {
      var i = +b.dataset.g, main = $('.gm'), im = main.querySelector('img');
      im.outerHTML = RD.img(gal[i].st, { eager: true });
      $('#play').hidden = !gal[i].video;
      $$('[data-g]').forEach(function (t) { t.setAttribute('aria-pressed', t === b); });
      return;
    }
    if (e.target.closest('#play,[data-vid]')) { RD.toast('Build videos play here on the live site'); return; }
    if (e.target.closest('#add')) addToCart();
  });
  dock.addEventListener('click', function (e) { if (e.target.closest('[data-add]')) addToCart(); });
  $('#jump').addEventListener('change', function (e) { var t = document.getElementById(e.target.value); if (t) t.scrollIntoView({ behavior: RD.reduce ? 'auto' : 'smooth' }); });
  function addToCart() {
    var s = JSON.parse(JSON.stringify(sel));
    if (editId && RD.cart.get(editId)) { RD.cart.update(editId, s); }
    else { RD.cart.add(p.id, s); }
    RD.openCart();
  }
  document.addEventListener('rd:sale', function () { render(); });

  /* the floating bar shows once the buy button scrolls away; its menu follows the section you're in */
  var addBtn = $('#add');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      var on = !en[0].isIntersecting && en[0].boundingClientRect.top < 0;
      dock.classList.toggle('on', on); dock.setAttribute('aria-hidden', !on);
    }).observe(addBtn);
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) $('#jump').value = x.target.id; });
    }, { rootMargin: '-45% 0px -50% 0px' });
    JUMP.forEach(function (j) { var s = document.getElementById(j[0]); if (s) io.observe(s); });
  }
  if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(function () { t.scrollIntoView(); }, 50); }
});
