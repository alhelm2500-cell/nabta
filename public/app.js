/* =========================================================
   نبته — متجر ملابس مواليد وأطفال
   المنتجات والطلبات والحسابات والمفضلة بتتحفظ على السيرفر،
   والسلة بتفضل على الجهاز لحد تأكيد الطلب.
   ========================================================= */
(function () {
  'use strict';

  var D = window.NABTA_DEFAULTS;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var LS = { cart: 'nabta-cart-v1' };
  var STATUS = { new: 'جديد', confirmed: 'تم التأكيد', shipped: 'في الطريق', done: 'تم التسليم', cancelled: 'ملغي' };
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var DEFAULT_SIZE_GUIDE = [
    ['حديثي الولادة', 'أول شهر', '50 – 56 سم'],
    ['0-3 شهور', '1 – 3 شهور', '56 – 62 سم'],
    ['3-6 شهور', '3 – 6 شهور', '62 – 68 سم'],
    ['6-12 شهر', '6 – 12 شهر', '68 – 80 سم'],
    ['12-18 شهر', 'سنة – سنة ونص', '80 – 86 سم'],
    ['2-3 سنين', 'سنتين – 3 سنين', '86 – 98 سم'],
    ['3-5 سنين', '3 – 5 سنين', '98 – 110 سم'],
    ['5-7 سنين', '5 – 7 سنين', '110 – 122 سم']
  ];
  var DEFAULT_HOME_CARDS = [
    { title: 'مواليد وبيبي', desc: 'أفرولات وأطقم وفستان ناعمة', tag: 'من 0 لـ 18 شهر', img: 'assets/p1.jpg', target: 'baby', q: '' },
    { title: 'أطفال', desc: 'تيشيرتات وأطقم مريحة', tag: 'من سنتين لـ 7 سنين', img: 'assets/p5.jpg', target: 'kids', q: '' },
    { title: 'أطقم كاملة', desc: 'طقم كامل بمقاس واحد', tag: 'جاهز للهدية', img: 'assets/p4.jpg', target: 'set', q: '' }
  ];

  var IC = {
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1L12 21.2l7.7-7.8 1.1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l1.2 13H4.8L6 7z"/><path d="M9 7V5.5a3 3 0 0 1 6 0V7"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51-.17-.01-.37-.01-.57-.01-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35zM12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.9-9.88 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.89 7c0 5.45-4.44 9.88-9.89 9.88zm8.42-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.14 1.59 5.95L.06 24l6.31-1.65a11.9 11.9 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.17-3.48-8.41z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M5 12h14"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="m13.5 6.5 4 4"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    fb: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V22h3.4z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
    heartBig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1L12 21.2l7.7-7.8 1.1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 4l16 16"/></svg>',
    soldout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.3" fill="currentColor"/></svg>'
  };

  /* ---------- helpers ---------- */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function readLS(k, fb) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch (e) { return fb; } }
  function writeLS(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast('مساحة التخزين اتملّت — جرّبي صورة أصغر'); return false; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(n) { return Number(n || 0).toLocaleString('en-US'); }
  function fmtDate(iso) { var d = new Date(iso); if (isNaN(d.getTime())) return ''; return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear(); }

  var toastTimer;
  function toast(msg) {
    var t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2800);
  }

  /* ---------- api ---------- */
  function api(method, path, body) {
    var opt = { method: method, credentials: 'same-origin', headers: {} };
    if (body !== undefined) { opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(body); }
    return fetch('/api' + path, opt).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok) { var e = new Error(data.error || 'حصلت مشكلة، جرّبي تاني'); e.status = res.status; e.field = data.field || ''; throw e; }
        return data;
      });
    }, function () { var e = new Error('مش قادرين نوصل للسيرفر. اتأكدي من النت وجرّبي تاني'); e.status = 0; throw e; });
  }

  /* ---------- state ---------- */
  var state = {
    products: [], cart: [], wish: [], orders: [], settings: null, user: null,
    admin: { needsSetup: false, emailProvider: null },
    adminOrders: [], adminStats: null, admins: null, adminCustomers: null, lastOrder: null, visits: null, recoveryLink: '', recoveryExists: false,
    shop: { q: '', cat: 'all', sort: 'new' },
    pdp: { size: '', qty: 1 },
    adminTab: 'products', setSub: 'store', editId: null, modalImg: '', recoverEmail: ''
  };

  function findProduct(id) { for (var i = 0; i < state.products.length; i++) if (state.products[i].id === id) return state.products[i]; return null; }
  function sizeGuideRows() {
    var raw = state.settings && state.settings.sizeGuide, rows = null;
    if (Array.isArray(raw)) rows = raw;
    else if (typeof raw === 'string' && raw) { try { rows = JSON.parse(raw); } catch (e) { rows = null; } }
    if (!Array.isArray(rows) || !rows.length) rows = DEFAULT_SIZE_GUIDE;
    return rows.filter(function (r) { return r && String(r[0] || '').trim(); }).map(function (r) { return [String(r[0] || ''), String(r[1] || ''), String(r[2] || '')]; });
  }
  function homeCards() {
    var raw = state.settings && state.settings.homeCards, list = null;
    if (Array.isArray(raw)) list = raw;
    else if (typeof raw === 'string' && raw) { try { list = JSON.parse(raw); } catch (e) { list = null; } }
    if (!Array.isArray(list) || !list.length) list = DEFAULT_HOME_CARDS;
    return list.filter(function (c) { return c && String(c.title || '').trim(); }).map(function (c) {
      return {
        title: String(c.title || ''), desc: String(c.desc || ''), tag: String(c.tag || ''), img: String(c.img || ''),
        target: ['all', 'baby', 'kids', 'set', 'search'].indexOf(c.target) > -1 ? c.target : 'all', q: String(c.q || '')
      };
    });
  }

  function applyBootstrap(data) {
    state.products = data.products || [];
    state.settings = Object.assign({}, D.settings, data.settings || {});
    if (data.categories) D.categories = data.categories;
    if (data.sizes) D.sizes = data.sizes;
    state.user = data.user || null;
    state.wish = Array.isArray(data.wishlist) ? data.wishlist : [];
    state.admin = data.admin || { needsSetup: false, emailProvider: null };
    var cart = readLS(LS.cart, []);
    state.cart = Array.isArray(cart) ? cart.filter(function (it) { var cp = findProduct(it.id); return cp && !cp.hidePrice; }) : [];
  }

  function refresh() {
    return api('GET', '/bootstrap').then(function (data) { applyBootstrap(data); applySettings(); updateCounts(); return data; });
  }
  function saveCart() { writeLS(LS.cart, state.cart); }
  function saveWish() {
    if (!state.user) return Promise.resolve();
    return api('PUT', '/wishlist', { ids: state.wish }).catch(function () {});
  }
  function loadOrders() {
    if (!state.user) { state.orders = []; return Promise.resolve([]); }
    return api('GET', '/orders').then(function (d) { state.orders = d.orders || []; return state.orders; });
  }

  function waTel() { return String(state.settings.wa || '').replace(/\D/g, ''); }
  function waUrl(text) { return 'https://wa.me/' + waTel() + '?text=' + encodeURIComponent(text); }
  function waAsk() { return waUrl('أهلًا نبته 🌿\nعايزة أسأل عن الملابس والمقاسات المتاحة.'); }
  function waDelivery() { return !!state.settings.deliveryQuote; }
  function waFinishUrl() { return waUrl('أهلًا نبته 🌿\nعايزة أتمم أوردر وأعرف سعر التوصيل.'); }
  function byContactDelivery() {
    var s = state.settings;
    if (waDelivery()) return true;
    return !(Number(s.delivery) > 0) && !(Number(s.freeOver) > 0);
  }
  function messengerUrl() {
    var fb = String(state.settings.fb || '').trim();
    var m = /^https?:\/\/(?:[\w-]+\.)*facebook\.com\/p\/[^\/?#]+-(\d+)/i.exec(fb);
    if (m) return 'https://m.me/' + m[1];
    m = /^https?:\/\/(?:[\w-]+\.)*facebook\.com\/profile\.php\?id=(\d+)/i.exec(fb);
    if (m) return 'https://m.me/' + m[1];
    m = /^https?:\/\/(?:[\w-]+\.)*(?:facebook\.com|fb\.com)\/([A-Za-z0-9._-]+)/i.exec(fb);
    if (!m || /^(profile\.php|people|groups|share|sharer|pages|watch|video|reel|p)$/i.test(m[1])) return '';
    return 'https://m.me/' + m[1];
  }
  function deliveryAskHtml() {
    var m = messengerUrl();
    return 'لمعرفة سعر التوصيل تواصل على <a href="' + esc(waFinishUrl()) + '" target="_blank" rel="noopener">الواتس</a> أو ' + (m ? '<a href="' + esc(m) + '" target="_blank" rel="noopener">الماسنجر</a>' : 'الماسنجر');
  }

  function applySettings() {
    var s = state.settings;
    $$('[data-bind="phone"]').forEach(function (el) { el.textContent = s.phone; });
    $$('[data-bind="ig"]').forEach(function (el) { el.textContent = '@' + String(s.ig).toUpperCase(); });
    $$('[data-bind="tel"]').forEach(function (el) { el.href = 'tel:' + s.phone; });
    $$('[data-bind="iglink"]').forEach(function (el) { el.href = 'https://instagram.com/' + s.ig; });
    var fb = String(s.fb || '').trim();
    $$('[data-bind="fblink"]').forEach(function (el) {
      var li = el.closest('li');
      el.style.display = fb ? '' : 'none';
      if (li) li.style.display = fb ? '' : 'none';
      if (fb) el.href = fb;
    });
    $$('[data-bind="authLink"]').forEach(function (el) {
      if (state.user && state.user.role === 'admin') { el.href = '#/admin'; }
      else { el.href = '#/account'; }
    });
    $$('[data-bind="authText"]').forEach(function (el) {
      el.textContent = (state.user && state.user.role === 'admin') ? 'لوحة المتجر' : (state.user ? 'حسابي' : 'تسجيل الدخول / حساب جديد');
    });
    $$('[data-bind="wa"]').forEach(function (el) { el.href = waAsk(); });
    $('#year').textContent = new Date().getFullYear();
  }

  function updateCounts() {
    var c = state.cart.reduce(function (a, it) { return a + it.qty; }, 0);
    var cc = $('#cartCnt'), wc = $('#wishCnt');
    cc.textContent = c; cc.style.display = c ? 'grid' : 'none';
    wc.textContent = state.wish.length; wc.style.display = state.wish.length ? 'grid' : 'none';
  }

  function catLabel(p) { return (D.categories[p.cat] || '') + (p.isSet ? ' · طقم كامل' : ''); }
  function sizesText(p) { if (!p.sizes || !p.sizes.length) return ''; return 'المقاسات: ' + p.sizes[0] + (p.sizes.length > 1 ? ' — ' + p.sizes[p.sizes.length - 1] : ''); }

  /* ---------- shared pieces ---------- */
  function setApp(html) { $('#app').innerHTML = '<div class="view-in">' + html + '</div>'; }

  function pageHead(eyebrow, title, sub) {
    return '<div class="page-head"><div class="wrap"><span class="eyebrow">' + esc(eyebrow) + '</span><h1>' + esc(title) + '</h1>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div></div>';
  }

  function emptyHtml(icon, title, text, btnHtml) {
    return '<div class="empty"><div class="empty-ico">' + icon + '</div><h3>' + esc(title) + '</h3><p>' + esc(text) + '</p>' + (btnHtml || '') + '</div>';
  }

  function cardHtml(p) {
    var inWish = state.wish.indexOf(p.id) > -1;
    return '<article class="card" data-id="' + p.id + '">' +
      '<div class="card-media">' +
        '<a href="#/product/' + p.id + '" aria-label="' + esc(p.name) + '"><img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" loading="lazy"></a>' +
        (p.soldOut ? '<span class="badge soldout">نفذ المخزون</span>' : (p.badge ? '<span class="badge ' + esc(p.badgeStyle || '') + '">' + esc(p.badge) + '</span>' : '')) +
        '<button class="wish-btn' + (inWish ? ' on' : '') + '" type="button" data-action="wish" data-id="' + p.id + '" aria-label="أضف للمفضلة" aria-pressed="' + inWish + '">' + IC.heart + '</button>' +
      '</div>' +
      '<div class="card-body">' +
        '<span class="card-cat">' + esc(catLabel(p)) + '</span>' +
        '<h3><a href="#/product/' + p.id + '">' + esc(p.name) + '</a></h3>' +
        '<span class="card-sizes">' + esc(sizesText(p)) + '</span>' +
        '<div class="card-foot">' +
          (p.hidePrice ? '<span class="price" style="font-size:.9rem;color:var(--muted)">السعر عند الطلب</span>' : '<span class="price">' + num(p.price) + ' <small>ج.م</small></span>') +
          (p.soldOut ? '<button class="btn-order" type="button" disabled>نفذ المخزون</button>' : (p.hidePrice ? '<a class="btn-order" href="' + esc(waUrl(productWaText(p, p.sizes[0], 1))) + '" target="_blank" rel="noopener">' + IC.wa + ' اطلب على واتساب</a>' : '<button class="btn-order" type="button" data-action="add" data-id="' + p.id + '">' + IC.bag + ' أضف للسلة</button>')) +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function gridHtml(list) { return '<div class="prod-grid">' + list.map(cardHtml).join('') + '</div>'; }

  function featuresHtml() {
    return '<div class="features"><div class="wrap features-grid">' +
      '<div class="feat"><div class="feat-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c-4 2-7 5.5-7 9.5A5.5 5.5 0 0 0 12 18a5.5 5.5 0 0 0 7-5.5C19 8.5 16 5 12 3z"/><path d="M12 18v3"/><path d="M9 21h6"/></svg></div><div><b>خامات ناعمة</b><small>قطن مريح على جلد البيبي</small></div></div>' +
      '<div class="feat"><div class="feat-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 12h18"/></svg></div><div><b>مقاسات لكل عمر</b><small>من أول يوم لحد أكبر مقاس</small></div></div>' +
      '<div class="feat"><div class="feat-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01M15 9h.01"/></svg></div><div><b>ألوان هادية</b><small>بيج ووردي وأخضر بسيطة وجميلة</small></div></div>' +
      '<div class="feat"><div class="feat-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8"/><path d="M12 8v12"/><path d="M12 8S9.5 8 8.5 7a2 2 0 0 1 3.5-2.5A2 2 0 0 1 15.5 7c-1 1-3.5 1-3.5 1z"/></svg></div><div><b>تغليف هدية</b><small>قوليلنا على الواتساب لو الطلب هدية</small></div></div>' +
    '</div></div>';
  }

  function aboutCardHtml() {
    return '<div class="wrap"><div class="about-card">' +
      '<div class="about-art"><div class="about-collage"><img src="assets/p2.jpg" alt="أفرول بيبي من نبته" loading="lazy"><img src="assets/p7.jpg" alt="فستان بيبي من نبته" loading="lazy"></div><img class="about-logo" src="assets/logo.jpg" alt="شعار نبته"></div>' +
      '<div><span class="eyebrow">عن نبته</span><h2>محل صغير… بحب كبير لهدوم الأطفال</h2>' +
      '<p>نبته بدأت بفكرة بسيطة: إن هدوم البيبي تبقى ناعمة ومريحة وشكلها جميل، من غير ما تحتاري في الاختيار. بنختار كل قطعة بإيدينا، وبنحب نساعد كل ماما تلاقي المقاس المناسب لطفلها.</p>' +
      '<ul class="about-list">' +
      '<li><span class="tick">' + IC.check + '</span> خامات مختارة بعناية تناسب جلد البيبي</li>' +
      '<li><span class="tick">' + IC.check + '</span> مقاسات لكل الأعمار</li>' +
      '<li><span class="tick">' + IC.check + '</span> نساعدك تختاري المقاس والمقاس الأكبر للطفل</li>' +
      '<li><span class="tick">' + IC.check + '</span> تغليف هدية لو الطلب لطفل حد غالي عليك</li>' +
      '</ul><a class="btn btn-brown" href="#/contact">تواصل معانا</a></div>' +
    '</div></div>';
  }

  function contactBandHtml() {
    var s = state.settings;
    return '<div class="wrap"><div class="contact-band">' +
      '<div><span class="eyebrow">تواصل معانا</span><h2>عايزة تطلب أو تسأل عن مقاس؟</h2>' +
      '<p>ابعتيلنا على الواتساب وهنرد عليك بسرعة، أو اتصلِ بنا مباشرة. هنقولك على المتاح والمقاسات والأسعار.</p>' +
      '<div class="contact-actions"><a class="btn btn-wa btn-lg" href="' + esc(waAsk()) + '" target="_blank" rel="noopener">' + IC.wa + ' اطلب على واتساب</a>' +
      '<a class="btn btn-ghost btn-lg" href="tel:' + esc(s.phone) + '">' + IC.phone + ' اتصلِ بينا</a></div></div>' +
      '<div class="contact-cards">' +
      '<a class="cc" href="tel:' + esc(s.phone) + '"><span class="cc-ico">' + IC.phone + '</span><span><small>اتصال</small><b>' + esc(s.phone) + '</b></span></a>' +
      '<a class="cc" href="' + esc(waAsk()) + '" target="_blank" rel="noopener"><span class="cc-ico">' + IC.wa + '</span><span><small>واتساب</small><b>' + esc(s.phone) + '</b></span></a>' +
      '<a class="cc" href="https://instagram.com/' + esc(s.ig) + '" target="_blank" rel="noopener"><span class="cc-ico">' + IC.ig + '</span><span><small>إنستجرام</small><b>@' + esc(s.ig.toUpperCase()) + '</b></span></a>' +
      (s.fb ? '<a class="cc" href="' + esc(s.fb) + '" target="_blank" rel="noopener"><span class="cc-ico">' + IC.fb + '</span><span><small>فيسبوك</small><b>صفحتنا على فيسبوك</b></span></a>' : '') +
      '</div></div></div>';
  }

  /* ---------- views ---------- */
  function homeView() {
    var feat = state.products.filter(function (p) { return p.badge; }).concat(state.products.filter(function (p) { return !p.badge; })).slice(0, 4);
    return '' +
    '<section class="hero" id="home"><div class="wrap hero-grid">' +
      '<div class="hero-text">' +
        '<span class="eyebrow">' + IC.leaf + ' ملابس مواليد وأطفال · خامات ناعمة</span>' +
        '<h1>هدوم نبته… <em>ناعمة على بيبي<svg viewBox="0 0 200 12" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"><path d="M4 8c34-6 64 4 96-2 32-6 66 4 96-2"/></svg></em> وبتفرّح القلب</h1>' +
        '<p class="lead">في نبته بنختار ملابس مواليد وأطفال بخامات قطنية مريحة وألوان هادية. مقاسات لكل الأعمار، وأطقم كاملة تجهّزي بيها بيبي من أول يوم.</p>' +
        '<div class="hero-actions"><a class="btn btn-wa btn-lg" href="' + esc(waAsk()) + '" target="_blank" rel="noopener">' + IC.wa + ' اطلب على واتساب</a><a class="btn btn-ghost btn-lg" href="#/shop">شوف المنتجات</a></div>' +
        '<div class="hero-tags"><span>' + IC.check + ' مقاسات من حديثي الولادة</span><span>' + IC.check + ' أطقم كاملة</span><span>' + IC.check + ' تغليف هدايا</span></div>' +
      '</div>' +
      '<div class="hero-visual"><div class="hero-blob"></div><div class="hero-blob two"></div>' +
        '<div class="hero-frame"><img src="assets/shop.jpg" alt="داخل محل نبته لملابس الأطفال والمواليد"></div>' +
        '<div class="float-card"><img src="assets/logo.jpg" alt=""><div><b>نبته للأطفال</b><small>ملابس مواليد · أطفال · مستلزمات</small></div></div>' +
      '</div>' +
    '</div></section>' +
    featuresHtml() +
    '<section class="cats" id="cats"><div class="wrap">' +
      '<div class="sec-head"><span class="eyebrow">الأقسام</span><h2>اختاري القسم اللي يناسبك</h2><p>من أول ليفة البيبي لحد لبس الأطفال… كله موجود في مكان واحد.</p></div>' +
      '<div class="cats-grid">' +
        homeCards().map(function (c) {
          return '<button class="cat-card" type="button" data-action="go-cat" data-cat="' + esc(c.target) + '" data-q="' + esc(c.q) + '" aria-label="' + esc(c.title) + '"><img src="' + esc(c.img || 'assets/p1.jpg') + '" alt="' + esc(c.title) + '" loading="lazy">' +
            (c.tag ? '<span class="cat-tag">' + esc(c.tag) + '</span>' : '') +
            '<span class="cat-body"><b>' + esc(c.title) + '</b>' + (c.desc ? '<span>' + esc(c.desc) + '</span>' : '') + '</span></button>';
        }).join('') +
      '</div>' +
    '</div></section>' +
    '<section class="products"><div class="wrap">' +
      '<div class="sec-head"><span class="eyebrow">منتجات مختارة</span><h2>حاجات بيحبوها البيبيات</h2><p>دي شوية حاجات من اللي في المحل. عندنا كمان أطقم تانية كتير.</p></div>' +
      gridHtml(feat) +
      '<p style="text-align:center;margin-top:32px"><a class="btn btn-ghost btn-lg" href="#/shop">شوف كل المنتجات</a></p>' +
    '</div></section>' +
    '<section class="about">' + aboutCardHtml() + '</section>' +
    '<section class="contact">' + contactBandHtml() + '</section>';
  }

  function renderShop() {
    var chips = [['all', 'الكل'], ['baby', 'مواليد وبيبي'], ['kids', 'أطفال'], ['set', 'أطقم كاملة']].map(function (c) {
      return '<button class="chip" type="button" data-action="shop-cat" data-cat="' + c[0] + '" aria-pressed="' + (state.shop.cat === c[0]) + '">' + c[1] + '</button>';
    }).join('');
    setApp(
      pageHead('المتجر', 'كل المنتجات', 'دوري على اللي عاجبك، اختاري المقاس، وضيفيه للسلة.') +
      '<section class="shop"><div class="wrap">' +
        '<div class="toolbar">' +
          '<label class="search-box">' + IC.search + '<input id="shopSearch" type="search" placeholder="ابحثي باسم المنتج…" value="' + esc(state.shop.q) + '" aria-label="بحث في المنتجات"></label>' +
          '<select id="shopSort" class="select" aria-label="ترتيب المنتجات">' +
            '<option value="new"' + (state.shop.sort === 'new' ? ' selected' : '') + '>الترتيب: الأحدث</option>' +
            '<option value="priceAsc"' + (state.shop.sort === 'priceAsc' ? ' selected' : '') + '>السعر: من الأقل للأعلى</option>' +
            '<option value="priceDesc"' + (state.shop.sort === 'priceDesc' ? ' selected' : '') + '>السعر: من الأعلى للأقل</option>' +
            '<option value="name"' + (state.shop.sort === 'name' ? ' selected' : '') + '>الاسم: أ — ي</option>' +
          '</select>' +
        '</div>' +
        '<div class="filters">' + chips + '</div>' +
        '<p class="result-count" id="shopCount"></p>' +
        '<div id="gridWrap"></div>' +
      '</div></section>'
    );
    renderShopGrid();
  }

  function renderShopGrid() {
    var q = state.shop.q.trim().toLowerCase();
    var cat = state.shop.cat;
    var list = state.products.filter(function (p) {
      var okCat = cat === 'all' || (cat === 'set' ? p.isSet : p.cat === cat);
      var hay = (p.name + ' ' + (p.desc || '') + ' ' + (D.categories[p.cat] || '')).toLowerCase();
      return okCat && (!q || hay.indexOf(q) > -1);
    });
    var sort = state.shop.sort;
    if (sort === 'priceAsc') list.sort(function (a, b) { return a.price - b.price; });
    else if (sort === 'priceDesc') list.sort(function (a, b) { return b.price - a.price; });
    else if (sort === 'name') list.sort(function (a, b) { return a.name.localeCompare(b.name, 'ar'); });

    var wrap = $('#gridWrap'); if (!wrap) return;
    $('#shopCount').textContent = list.length ? 'عدد المنتجات: ' + list.length : '';
    wrap.innerHTML = list.length ? gridHtml(list) :
      emptyHtml(IC.search, 'مفيش منتجات بالشكل ده', 'جرّبي كلمة تانية أو شوف كل المنتجات.', '<button class="btn btn-brown" type="button" data-action="shop-reset">شوف كل المنتجات</button>');
  }

  var currentPdpId = null;
  function renderProduct(id) {
    var p = findProduct(id);
    if (!p) {
      setApp(pageHead('مش موجود', 'المنتج ده مش موجود', 'يمكن يكون اتشال من المتجر.') + '<div class="wrap">' + emptyHtml(IC.bag, 'ندوّر لك على حاجة تانية؟', 'شوف كل المنتجات المتاحة.', '<a class="btn btn-brown" href="#/shop">شوف المنتجات</a>') + '</div>');
      return;
    }
    currentPdpId = p.id;
    if (p.sizes.indexOf(state.pdp.size) < 0) state.pdp.size = p.sizes[0];
    if (!(state.pdp.qty > 0)) state.pdp.qty = 1;
    var inWish = state.wish.indexOf(p.id) > -1;
    var rel = state.products.filter(function (x) { return x.id !== p.id && x.cat === p.cat; }).slice(0, 4);
    var s = state.settings;
    var freeText = byContactDelivery() ? 'لمعرفة سعر التوصيل تواصل على الواتس أو الماسنجر' : (Number(s.freeOver) > 0 ? 'توصيل ' + num(s.delivery) + ' ج.م — مجاني للطلبات فوق ' + num(s.freeOver) + ' ج.م' : 'رسوم التوصيل ' + num(s.delivery) + ' ج.م');

    setApp(
      '<section class="pdp"><div class="wrap">' +
        '<nav class="crumbs" aria-label="مسار الصفحة"><a href="#/">الرئيسية</a><span>‹</span><a href="#/shop">المنتجات</a><span>‹</span><a href="#/shop/' + p.cat + '">' + esc(D.categories[p.cat] || '') + '</a><span>‹</span><span>' + esc(p.name) + '</span></nav>' +
        '<div class="pdp-grid">' +
          '<div class="pdp-media">' +
            '<img src="' + esc(p.img) + '" alt="' + esc(p.name) + '">' +
            (p.soldOut ? '<span class="badge soldout">نفذ المخزون</span>' : (p.badge ? '<span class="badge ' + esc(p.badgeStyle || '') + '">' + esc(p.badge) + '</span>' : '')) +
            '<button class="wish-btn' + (inWish ? ' on' : '') + '" type="button" data-action="wish" data-id="' + p.id + '" aria-label="أضف للمفضلة" aria-pressed="' + inWish + '">' + IC.heart + '</button>' +
          '</div>' +
          '<div class="pdp-info">' +
            '<span class="card-cat">' + esc(catLabel(p)) + '</span>' +
            '<h1>' + esc(p.name) + '</h1>' +
            (p.hidePrice ? '<div class="pdp-price" style="font-size:1.15rem;color:var(--muted)">السعر عند الطلب</div>' : '<div class="pdp-price">' + num(p.price) + ' <small>ج.م</small></div>') +
            '<p class="pdp-desc">' + esc(p.desc || '') + '</p>' +
            '<div class="pdp-label"><span>اختاري المقاس</span><a href="#/about">دليل المقاسات</a></div>' +
            '<div class="size-chips" role="group" aria-label="المقاسات">' +
              p.sizes.map(function (sz) { return '<button class="size-chip" type="button" data-action="pdp-size" data-size="' + esc(sz) + '" aria-pressed="false">' + esc(sz) + '</button>'; }).join('') +
            '</div>' +
            (p.hidePrice ? '' : '<div class="pdp-row">' +
              '<span class="qty"><button type="button" data-action="pdp-qty" data-delta="-1" aria-label="تقليل الكمية">' + IC.minus + '</button><span id="pdpQty">1</span><button type="button" data-action="pdp-qty" data-delta="1" aria-label="زيادة الكمية">' + IC.plus + '</button></span>' +
            '</div>') +
            '<div class="pdp-actions">' +
              (p.soldOut ? '<button class="btn btn-brown" type="button" disabled>نفذ المخزون</button>' : (p.hidePrice ? '' : '<button class="btn btn-brown" type="button" data-action="pdp-add" data-id="' + p.id + '">' + IC.bag + ' أضف للسلة</button>')) +
              '<a class="btn btn-wa" id="pdpWa" href="#" target="_blank" rel="noopener">' + IC.wa + ' اطلب على واتساب</a>' +
            '</div>' +
            '<ul class="pdp-meta">' +
              '<li>' + IC.truck + ' ' + esc(freeText) + '</li>' +
              '<li>' + IC.check + ' بنأكد معاك المقاس واللون على الواتساب قبل الشحن</li>' +
              '<li>' + IC.check + ' تغليف هدية لو الطلب هدية</li>' +
            '</ul>' +
          '</div>' +
        '</div>' +
      '</div></section>' +
      (rel.length ? '<section class="related"><div class="wrap"><div class="sec-head"><span class="eyebrow">يمكن يعجبك كمان</span><h2>من نفس القسم</h2></div>' + gridHtml(rel) + '</div></section>' : '')
    );
    updPdp();
  }

  function productWaText(p, size, qty) {
    return 'أهلًا نبته 🌿\nعايزة أطلب: ' + p.name + (size ? ' — مقاس ' + size : '') + (p.hidePrice ? '' : ' × ' + qty) + '\n' + (p.hidePrice ? 'وعايزة أعرف السعر' : 'السعر: ' + num(p.price * qty) + ' ج.م') + '\nممكن تقولولي على التوصيل؟';
  }
  function updPdp() {
    var p = findProduct(currentPdpId); if (!p) return;
    $$('.size-chip').forEach(function (b) {
      var on = b.getAttribute('data-size') === state.pdp.size;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on));
    });
    var q = $('#pdpQty'); if (q) q.textContent = state.pdp.qty;
    var wa = $('#pdpWa'); if (wa) wa.href = waUrl(productWaText(p, state.pdp.size, state.pdp.qty));
  }

  /* ---------- cart ---------- */
  function addToCart(id, size, qty) {
    var p = findProduct(id); if (!p) return;
    if (p.hidePrice) { toast('السعر بيتحدد على واتساب'); return; }
    size = size || p.sizes[0]; qty = Math.max(1, Number(qty) || 1);
    var found = null;
    for (var i = 0; i < state.cart.length; i++) if (state.cart[i].id === id && state.cart[i].size === size) found = state.cart[i];
    if (found) found.qty = Math.min(20, found.qty + qty); else state.cart.push({ id: id, size: size, qty: Math.min(20, qty) });
    saveCart(); updateCounts();
  }

  function cartDetails() {
    var subtotal = 0, count = 0;
    state.cart.forEach(function (it) { var p = findProduct(it.id); if (p) { subtotal += p.price * it.qty; count += it.qty; } });
    var s = state.settings, delivery = 0, quote = byContactDelivery();
    if (!quote && subtotal > 0) delivery = (Number(s.freeOver) > 0 && subtotal >= Number(s.freeOver)) ? 0 : Math.max(0, Number(s.delivery) || 0);
    return { subtotal: subtotal, delivery: delivery, total: subtotal + (quote ? 0 : delivery), count: count, quote: quote };
  }

  function renderCart() {
    if (!state.cart.length) {
      setApp(pageHead('السلة', 'سلة المشتريات') + '<section class="cart"><div class="wrap">' +
        emptyHtml(IC.bag, 'السلة فاضية', 'اختاري اللي عاجبك من المنتجات وضيفيه للسلة.', '<a class="btn btn-brown" href="#/shop">شوف المنتجات</a>') + '</div></section>');
      return;
    }
    var d = cartDetails(), s = state.settings;
    var items = state.cart.map(function (it) {
      var p = findProduct(it.id); if (!p) return '';
      var sizes = p.sizes.slice(); if (sizes.indexOf(it.size) < 0) sizes.push(it.size);
      var opts = sizes.map(function (sz) { return '<option value="' + esc(sz) + '"' + (sz === it.size ? ' selected' : '') + '>' + esc(sz) + '</option>'; }).join('');
      return '<div class="cart-item">' +
        '<img class="ci-img" src="' + esc(p.img) + '" alt="' + esc(p.name) + '">' +
        '<div>' +
          '<div class="ci-name"><a href="#/product/' + p.id + '">' + esc(p.name) + '</a>' + (p.soldOut ? ' <small style="color:#B4645A">(نفذ المخزون — شيله من السلة)</small>' : '') + '</div>' +
          '<div class="ci-meta">' + num(p.price) + ' ج.م للقطعة</div>' +
          '<div class="ci-controls">' +
            '<label class="ci-meta" for="sz-' + p.id + '">المقاس:</label>' +
            '<select class="mini-select" id="sz-' + p.id + '" data-cart-size data-id="' + p.id + '" data-size="' + esc(it.size) + '" aria-label="المقاس">' + opts + '</select>' +
            '<span class="qty sm"><button type="button" data-action="cart-qty" data-id="' + p.id + '" data-size="' + esc(it.size) + '" data-delta="-1" aria-label="تقليل الكمية">' + IC.minus + '</button><span>' + it.qty + '</span><button type="button" data-action="cart-qty" data-id="' + p.id + '" data-size="' + esc(it.size) + '" data-delta="1" aria-label="زيادة الكمية">' + IC.plus + '</button></span>' +
          '</div>' +
        '</div>' +
        '<div class="ci-side">' +
          '<span class="ci-total">' + num(p.price * it.qty) + ' ج.م</span>' +
          '<button type="button" class="ci-remove" data-action="cart-remove" data-id="' + p.id + '" data-size="' + esc(it.size) + '">' + IC.trash + ' شيل من السلة</button>' +
        '</div>' +
      '</div>';
    }).join('');

    var freeNote = '';
    if (d.quote) freeNote = '';
    else if (d.delivery > 0 && Number(s.freeOver) > 0) freeNote = '<div class="free-note">' + IC.truck + ' فاضل ' + num(Number(s.freeOver) - d.subtotal) + ' ج.م وتوصيلك يبقى مجاني 🎉</div>';
    else if (d.delivery === 0 && d.subtotal > 0) freeNote = '<div class="free-note">' + IC.truck + ' التوصيل مجاني على الطلب ده 🎉</div>';

    setApp(
      pageHead('السلة', 'سلة المشتريات', 'راجعي طلبك، وغيّري المقاس أو الكمية لو حبيتي.') +
      '<section class="cart"><div class="wrap"><div class="cart-layout">' +
        '<div>' +
          '<div class="cart-list">' + items + '</div>' +
          (state.user ? '' : '<div class="auth-gate"><b>عايزة تأكدي الطلب؟</b><span>سجّلي دخولك أو اعمللي حساب بسرعة، والطلب هيتسجل في حسابك وتقدري تتابعيه.</span><a class="btn btn-brown" href="#/account?next=cart">دخول / حساب جديد</a></div>') +
          '<form class="checkout" id="checkoutForm" novalidate>' +
            '<h3>بيانات التوصيل</h3><p>اكتبي بياناتك علشان نقدر نأكد الطلب معاك.</p>' +
            '<div class="form-grid">' +
              '<div class="field"><label for="ckName">الاسم</label><input id="ckName" name="name" autocomplete="name" placeholder="مثال: مريم أحمد" value="' + esc(state.user ? state.user.name : '') + '"><span class="err"></span></div>' +
              '<div class="field"><label for="ckPhone">رقم الموبايل</label><input id="ckPhone" name="phone" inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx" dir="ltr" style="text-align:right" value="' + esc(state.user ? state.user.phone : '') + '"><span class="err"></span></div>' +
              '<div class="field full"><label for="ckAddr">العنوان بالتفصيل</label><input id="ckAddr" name="address" autocomplete="street-address" placeholder="المحافظة، المدينة، الشارع، رقم العمارة"><span class="err"></span></div>' +
              '<div class="field full"><label for="ckNotes">ملاحظات (اختياري)</label><textarea id="ckNotes" name="notes" placeholder="مثال: الطلب هدية، أو أفضل وقت للتوصيل"></textarea></div>' +
            '</div>' +
          '</form>' +
        '</div>' +
        '<aside class="summary">' +
          '<h3>ملخص الطلب</h3>' +
          '<div class="sum-row"><span>المجموع (' + d.count + ' قطعة)</span><span>' + num(d.subtotal) + ' ج.م</span></div>' +
          (d.quote ? '<div class="sum-row ask"><span>التوصيل</span><span>' + deliveryAskHtml() + '</span></div>' : '<div class="sum-row' + (d.delivery === 0 ? ' free' : '') + '"><span>التوصيل</span><span>' + (d.delivery === 0 ? 'مجاني' : num(d.delivery) + ' ج.م') + '</span></div>') +
          freeNote +
          '<div class="sum-total"><span>' + (d.quote ? 'الإجمالي (من غير التوصيل)' : 'الإجمالي') + '</span><span>' + num(d.total) + ' ج.م</span></div>' +
          '<button type="submit" form="checkoutForm" class="btn btn-brown btn-block">' + IC.check + ' تأكيد الطلب</button>' +
          '<p class="done-note">' + (d.quote ? 'أول ما تأكدي، الطلب بيتسجّل عند المحل، وبعدها نتمم الأوردر على واتساب علشان نحدد سعر التوصيل.' : 'أول ما تأكدي، الطلب بيتسجّل عند المحل على طول وهيوصله إشعار — من غير واتساب.') + '</p>' +
        '</aside>' +
      '</div></div></section>'
    );
  }

  function orderText(o) {
    var lines = o.items.map(function (it, i) {
      return (i + 1) + '. ' + it.name + (it.size ? ' — مقاس ' + it.size : '') + ' × ' + it.qty + ' = ' + num(it.price * it.qty) + ' ج.م';
    });
    return 'أهلًا نبته 🌿\nعايزة أأكد طلب رقم ' + o.no + ':\n' + lines.join('\n') +
      '\nالمجموع: ' + num(o.subtotal) + ' ج.م\nالتوصيل: ' + (o.delivery < 0 ? 'بيتحدد على واتساب' : (o.delivery ? num(o.delivery) + ' ج.م' : 'مجاني')) + '\nالإجمالي: ' + num(o.total) + ' ج.م' + (o.delivery < 0 ? ' (من غير التوصيل)' : '') +
      '\nالاسم: ' + o.name + '\nالهاتف: ' + o.phone + (o.address ? '\nالعنوان: ' + o.address : '') + (o.notes ? '\nملاحظات: ' + o.notes : '');
  }

  function placeOrder(form) {
    var F = form.elements;
    var name = F.name.value.trim();
    var phone = F.phone.value.replace(/[\s\-]/g, '');
    var address = F.address.value.trim();
    var notes = F.notes.value.trim();
    var bad = false;
    function mark(field, ok, msg) {
      var f = F[field].closest('.field');
      f.classList.toggle('bad', !ok);
      f.querySelector('.err').textContent = ok ? '' : msg;
      if (!ok) bad = true;
    }
    mark('name', name.length >= 3, 'اكتبي الاسم بالكامل');
    mark('phone', /^01[0125][0-9]{8}$/.test(phone), 'اكتبي رقم موبايل مصري صحيح (11 رقم)');
    mark('address', address.length >= 6, 'اكتبي العنوان بالتفصيل');
    if (bad) { toast('راجعي البيانات الناقصة'); return; }
    if (!state.cart.length) { toast('السلة فاضية'); return; }
    if (!state.user) { toast('سجّلي دخولك أو اعمللي حساب علشان نأكد الطلب'); location.hash = '#/account?next=cart'; return; }
    var items = state.cart.map(function (it) { return { id: it.id, size: it.size, qty: it.qty }; });
    var btn = document.querySelector('button[form="checkoutForm"]');
    if (btn) { btn.disabled = true; btn.textContent = 'جاري تأكيد الطلب…'; }
    api('POST', '/orders', { name: name, phone: phone, address: address, notes: notes, items: items }).then(function (d) {
      state.lastOrder = d.order;
      state.cart = []; saveCart(); updateCounts();
      toast('تم تسجيل طلبك ✓ وصل للمحل');
      location.hash = '#/order/' + encodeURIComponent(d.order.no);
    }).catch(function (e) {
      if (btn) { btn.disabled = false; btn.textContent = 'تأكيد الطلب'; }
      if (e.status === 401) { state.user = null; toast('سجّلي دخولك تاني'); location.hash = '#/account?next=cart'; return; }
      toast(e.message || 'الطلب ماسجّلش، جرّبي تاني');
    });
  }

  function paintOrderDone(o) {
    setApp('<section class="done"><div class="wrap"><div class="done-card">' +
      '<div class="done-ico">' + IC.check + '</div>' +
      '<h2>طلبك اتسجّل ووصل للمحل ✓</h2>' +
      '<div class="done-no">' + esc(o.no) + '</div>' +
      '<p>' + (o.delivery < 0 ? 'إجمالي المنتجات (من غير التوصيل): ' : 'الإجمالي: ') + '<b>' + num(o.total) + ' ج.م</b> · الحالة: <span class="status ' + o.status + '">' + (STATUS[o.status] || o.status) + '</span></p>' +
      '<div class="done-actions">' +
        (o.delivery < 0 ? '<a class="btn btn-wa btn-lg" href="' + esc(waUrl(orderText(o))) + '" target="_blank" rel="noopener">' + IC.wa + ' كمّلي الأوردر على واتساب</a>' : '') +
        '<a class="btn btn-brown btn-lg" href="#/orders">' + IC.bag + ' تابعي طلبك في «طلباتي»</a>' +
        '<a class="btn btn-ghost btn-lg" href="#/shop">كمّلي تسوق</a>' +
      '</div>' +
      '<div class="done-note">' + (o.delivery < 0
        ? 'الطلب محفوظ في حسابك، والمحل وصله إشعار بيه. سعر التوصيل بيختلف حسب المكان وعشان كده لازم نتمم الأوردر على واتساب علشان نحدد سعر التوصيل.'
        : 'الطلب محفوظ في حسابك، والمحل وصله إشعار بيه. هنكلمك على رقمك لتأكيد التوصيل. لو حبيتي، تقدري كمان تبعتي تفاصيل الطلب على واتساب: <a href="' + esc(waUrl(orderText(o))) + '" target="_blank" rel="noopener" style="color:var(--brown);font-weight:700">ابعتي على واتساب</a>.') + '</div>' +
    '</div></div></section>');
  }

  function renderOrderDone(no) {
    no = decodeURIComponent(no || '');
    var o = null;
    if (state.lastOrder && state.lastOrder.no === no) o = state.lastOrder;
    state.orders.forEach(function (x) { if (x.no === no) o = x; });
    if (o) { paintOrderDone(o); return; }
    if (!state.user) { location.hash = '#/account?next=orders'; return; }
    setApp('<div class="boot">جاري تحميل الطلب…</div>');
    loadOrders().then(function () {
      if (parseRoute()[0] !== 'order') return;
      var f = null; state.orders.forEach(function (x) { if (x.no === no) f = x; });
      if (f) paintOrderDone(f); else { location.hash = '#/orders'; }
    }).catch(function () { location.hash = '#/orders'; });
  }

  function orderCardHtml(o, admin) {
    var info = '<div class="order-info"><b>' + esc(o.name) + '</b> · <span dir="ltr">' + esc(o.phone) + '</span>' + (admin && o.customerEmail ? ' · <span dir="ltr">' + esc(o.customerEmail) + '</span>' : '') + '<br>' + esc(o.address || '') + (o.notes ? '<br>ملاحظات: ' + esc(o.notes) : '') + '</div>';
    var items = '<ul class="order-items">' + o.items.map(function (it) {
      return '<li><span>' + esc(it.name) + (it.size ? ' — ' + esc(it.size) : '') + ' × ' + it.qty + '</span><span>' + num(it.price * it.qty) + ' ج.م</span></li>';
    }).join('') + '</ul>';
    var sel = admin
      ? '<select class="mini-select" data-order-status data-no="' + esc(o.no) + '" aria-label="حالة الطلب">' + Object.keys(STATUS).map(function (k) { return '<option value="' + k + '"' + (o.status === k ? ' selected' : '') + '>' + STATUS[k] + '</option>'; }).join('') + '</select>'
      : '<span class="status ' + o.status + '">' + (STATUS[o.status] || o.status) + '</span>';
    var waHref = admin
      ? 'https://wa.me/2' + String(o.phone).replace(/\D/g, '') + '?text=' + encodeURIComponent('أهلًا ' + o.name + ' 🌿\nبخصوص طلبك رقم ' + o.no + ' من نبته:')
      : waUrl(orderText(o));
    var waBtn = '<a class="btn btn-wa" style="padding:9px 18px;font-size:.86rem" href="' + esc(waHref) + '" target="_blank" rel="noopener">' + IC.wa + ' ' + (admin ? 'واتساب العميل' : 'ابعتي الطلب على واتساب') + '</a>';
    var del = admin ? '<button class="icon-btn danger" type="button" data-action="order-del" data-no="' + esc(o.no) + '" data-tip="حذف الطلب" aria-label="حذف الطلب">' + IC.trash + '</button>' : '';
    var mailNote = '';
    if (admin) {
      var mt = { sent: 'الإشعار بالإيميل اتبعت ✓', failed: 'الإشعار بالإيميل مابعتش', disabled: 'الإشعارات بالإيميل مش مفعّلة — الطلب متسجل عادي', skipped: 'مفيش إيميل للمحل في الإعدادات' }[o.emailStatus || ''];
      if (mt) mailNote = '<div class="mail-note ' + esc(o.emailStatus || '') + '">' + mt + (o.emailStatus === 'sent' && o.emailTo ? ' · ' + esc(o.emailTo) : '') + '</div>';
    }
    return '<article class="order-card">' +
      '<div class="order-head"><div><span class="order-no">' + esc(o.no) + '</span><span class="order-date">' + fmtDate(o.date) + '</span></div>' + sel + '</div>' +
      info + items +
      (o.delivery < 0 ? '<div class="wa-note sm">' + IC.truck + ' التوصيل بيتحدد على واتساب' + (admin ? ' — اتفقي مع العميل على سعر التوصيل.' : ' — كمّلي الأوردر على واتساب.') + '</div>' : '') +
      '<div class="order-foot"><span class="order-total">' + (o.delivery < 0 ? 'إجمالي المنتجات (من غير التوصيل): ' : 'الإجمالي: ') + num(o.total) + ' ج.م</span><div class="adm-actions">' + waBtn + del + '</div></div>' +
      mailNote +
    '</article>';
  }

  function authRequiredHtml(text) {
    return '<div class="auth-gate big"><div class="empty-ico">' + IC.lock + '</div><h3>سجّلي دخولك الأول</h3><p>' + esc(text || '') + '</p><div class="gate-actions"><a class="btn btn-brown" href="#/account">تسجيل الدخول</a><a class="btn btn-ghost" href="#/account?mode=register">حساب جديد</a></div></div>';
  }
  function hashQuery(name) {
    var q = (location.hash.split('?')[1] || '');
    var m = new RegExp('(?:^|&)' + name + '=([^&]+)').exec(q);
    return m ? decodeURIComponent(m[1]) : '';
  }
  function afterAuth(next) {
    function go(h) { if (location.hash === h) onRoute(); else location.hash = h; }
    if (state.user && state.user.role === 'admin') { go('#/admin'); return; }
    if (next === 'cart') go('#/cart');
    else if (next === 'wishlist') go('#/wishlist');
    else if (next === 'orders') go('#/orders');
    else if (next === 'admin') go('#/');
    else go('#/account');
  }

  function renderOrders() {
    if (!state.user) {
      setApp(pageHead('طلباتي', 'طلباتي', 'سجّلي دخولك علشان تشوفي طلباتك.') + '<section class="orders"><div class="wrap">' + authRequiredHtml('طلباتك محفوظة في حسابك وتقدري تشوفيها من أي جهاز.') + '</div></section>');
      return;
    }
    setApp(pageHead('طلباتي', 'طلباتي', 'كل الطلبات اللي عملتيها من حسابك.') + '<section class="orders"><div class="wrap"><div class="boot">جاري تحميل الطلبات…</div></div></section>');
    loadOrders().then(function (orders) {
      if (parseRoute()[0] !== 'orders') return;
      var body = orders.length
        ? orders.map(function (o) { return orderCardHtml(o, false); }).join('')
        : emptyHtml(IC.bag, 'مفيش طلبات لسه', 'أي طلب تعمليه هيظهر هنا وفي حسابك.', '<a class="btn btn-brown" href="#/shop">ابدئي التسوق</a>');
      setApp(pageHead('طلباتي', 'طلباتي', 'كل الطلبات اللي عملتيها من حسابك.') + '<section class="orders"><div class="wrap">' + body + '</div></section>');
    }).catch(function (e) {
      if (e.status === 401) { state.user = null; renderOrders(); return; }
      setApp(pageHead('طلباتي', 'طلباتي', '') + '<section class="orders"><div class="wrap">' + emptyHtml(IC.bag, 'مش قادرين نجيب الطلبات', 'جرّبي تحديث الصفحة.', '') + '</div></section>');
    });
  }

  function renderWishlist() {
    if (!state.user) {
      setApp(pageHead('المفضلة', 'المفضلة', 'سجّلي دخولك علشان نحفظ المنتجات اللي عجبتك.') + '<section class="shop"><div class="wrap">' + authRequiredHtml('المفضلة بتتحفظ في حسابك وتلاقيها من أي جهاز.') + '</div></section>');
      return;
    }
    var list = state.wish.map(findProduct).filter(Boolean);
    var body = list.length
      ? gridHtml(list)
      : emptyHtml(IC.heartBig, 'المفضلة فاضية', 'دوسي على القلب في أي منتج يعجبك، وهتلاقيه هنا.', '<a class="btn btn-brown" href="#/shop">شوف المنتجات</a>');
    setApp(pageHead('المفضلة', 'المفضلة', 'المنتجات اللي عجبتك ومحفوظة في حسابك.') + '<section class="shop"><div class="wrap">' + body + '</div></section>');
  }

  /* ---------- account ---------- */
  function authFormsHtml(mode) {
    var setup = mode === 'setup';
    var login = !setup && mode !== 'register' && mode !== 'recover' && mode !== 'recover-code' && mode !== 'recover-link';
    var recover = mode === 'recover' || mode === 'recover-code' || mode === 'recover-link';
    return '<div class="auth-box">' +
      '<div class="auth-tabs"><button type="button" class="chip' + (login ? ' on' : '') + '" data-action="auth-tab" data-mode="login" aria-pressed="' + login + '">تسجيل الدخول</button><button type="button" class="chip' + (mode === 'register' ? ' on' : '') + '" data-action="auth-tab" data-mode="register" aria-pressed="' + (mode === 'register') + '">حساب جديد</button></div>' +
      (login ?
        '<form id="loginForm" novalidate>' +
          '<div class="field"><label for="lgEmail">الإيميل</label><input id="lgEmail" name="email" type="email" autocomplete="email" dir="ltr" style="text-align:right" placeholder="name@example.com"><span class="err"></span></div>' +
          '<div class="field"><label for="lgPass">كلمة السر</label><input id="lgPass" name="password" type="password" autocomplete="current-password"><span class="err"></span></div>' +
          '<p class="form-err" id="loginErr" style="display:none"></p>' +
          '<button class="btn btn-brown btn-block" type="submit">دخول</button>' +
        '</form>' +
        '<p style="margin-top:12px;text-align:center"><a href="#/account?mode=recover-code" style="color:var(--muted);font-size:.88rem;text-decoration:underline">نسيتي كلمة السر؟</a></p>'
      : setup ?
        '<form id="setupForm" novalidate>' +
          '<p style="color:var(--muted);font-size:.9rem;line-height:1.9;margin-bottom:12px">اكتبي كود التفعيل، وبعدين بيانات حسابك.</p>' +
          '<div class="field"><label for="stCode">كود التفعيل</label><input id="stCode" name="code" autocomplete="off" dir="ltr" style="text-align:right" placeholder="NABTA-XXXX-XXXX"><span class="err">اكتبي كود التفعيل</span></div>' +
          '<div class="field"><label for="stName">اسمك</label><input id="stName" name="name" autocomplete="name" placeholder="مثال: مريم أحمد"><span class="err">اكتبي اسمك</span></div>' +
          '<div class="field"><label for="stEmail">الإيميل (هتدخلي بيه)</label><input id="stEmail" name="email" type="email" autocomplete="email" dir="ltr" style="text-align:right" placeholder="name@example.com"><span class="err">اكتبي إيميل صحيح</span></div>' +
          '<div class="field"><label for="stPass">كلمة السر (6 على الأقل)</label><input id="stPass" name="password" type="password" autocomplete="new-password"><span class="err">كلمة السر لازم 6 على الأقل</span></div>' +
          '<div class="field"><label for="stPass2">أكدي كلمة السر</label><input id="stPass2" name="password2" type="password" autocomplete="new-password"><span class="err">كلمتا السر مش متطابقتين</span></div>' +
          '<p class="form-err" id="setupErr" style="display:none"></p>' +
          '<button class="btn btn-brown btn-block" type="submit">إنشاء حساب</button>' +
          '<p style="margin-top:12px;text-align:center"><a href="#/account?next=admin" style="color:var(--muted);font-size:.88rem;text-decoration:underline">رجوع لتسجيل الدخول</a></p>' +
        '</form>'
      : recover ?
        (mode === 'recover-link' ?
          '<form id="linkRecoverForm" novalidate>' +
            '<p style="color:var(--muted);font-size:.9rem;line-height:1.9;margin-bottom:12px">اكتبي كلمة السر الجديدة. بعد الحفظ هتقدري تدخلي بيها على طول.</p>' +
            '<div class="field"><label for="lrPass">كلمة السر الجديدة (6 على الأقل)</label><input id="lrPass" name="password" type="password" autocomplete="new-password"><span class="err">كلمة السر لازم 6 على الأقل</span></div>' +
            '<div class="field"><label for="lrPass2">أكدي كلمة السر الجديدة</label><input id="lrPass2" name="password2" type="password" autocomplete="new-password"><span class="err">كلمتا السر مش متطابقتين</span></div>' +
            '<p class="form-err" id="linkErr" style="display:none"></p>' +
            '<button class="btn btn-brown btn-block" type="submit">حفظ كلمة السر الجديدة</button>' +
            '<p style="margin-top:12px;text-align:center"><a href="#/account?next=admin" style="color:var(--muted);font-size:.88rem;text-decoration:underline">رجوع لتسجيل الدخول</a></p>' +
          '</form>'
        : mode === 'recover-code' ?
          '<form id="recoverForm" novalidate>' +
            '<p style="color:var(--muted);font-size:.9rem;line-height:1.9;margin-bottom:12px">اكتبي كود التفعيل اللي معاك، وبعدين اختاري كلمة سر جديدة.</p>' +
            '<div class="field"><label for="rcCode">كود التفعيل</label><input id="rcCode" name="code" autocomplete="off" dir="ltr" style="text-align:right" placeholder="NABTA-XXXX-XXXX"><span class="err">اكتبي كود التفعيل</span></div>' +
            '<div class="field"><label for="rcPass">كلمة السر الجديدة (6 على الأقل)</label><input id="rcPass" name="password" type="password" autocomplete="new-password"><span class="err">كلمة السر لازم 6 على الأقل</span></div>' +
            '<div class="field"><label for="rcPass2">أكدي كلمة السر الجديدة</label><input id="rcPass2" name="password2" type="password" autocomplete="new-password"><span class="err">كلمتا السر مش متطابقتين</span></div>' +
            '<p class="form-err" id="recoverErr" style="display:none"></p>' +
            '<button class="btn btn-brown btn-block" type="submit">تغيير كلمة السر</button>' +
            '<p style="margin-top:12px;text-align:center"><a href="#/account?mode=recover" style="color:var(--muted);font-size:.88rem;text-decoration:underline">استخدمي الكود اللي على الإيميل بدلًا منه</a></p>' +
            '<p style="margin-top:6px;text-align:center"><a href="#/account?next=admin" style="color:var(--muted);font-size:.88rem;text-decoration:underline">رجوع لتسجيل الدخول</a></p>' +
          '</form>'
        : state.recoverEmail ?
          '<form id="resetForm" novalidate>' +
            '<p style="color:var(--muted);font-size:.9rem;line-height:1.9;margin-bottom:12px">بعتنالك كود من 6 أرقام على <b dir="ltr">' + esc(state.recoverEmail) + '</b>. اكتبيه تحت واختاري كلمة سر جديدة.</p>' +
            '<div class="field"><label for="rsCode">الكود (6 أرقام)</label><input id="rsCode" name="code" inputmode="numeric" maxlength="6" autocomplete="one-time-code" dir="ltr" style="text-align:right" placeholder="123456"><span class="err">اكتبي الكود الـ 6 أرقام</span></div>' +
            '<div class="field"><label for="rsPass">كلمة السر الجديدة (6 على الأقل)</label><input id="rsPass" name="password" type="password" autocomplete="new-password"><span class="err">كلمة السر لازم 6 على الأقل</span></div>' +
            '<div class="field"><label for="rsPass2">أكدي كلمة السر الجديدة</label><input id="rsPass2" name="password2" type="password" autocomplete="new-password"><span class="err">كلمتا السر مش متطابقتين</span></div>' +
            '<p class="form-err" id="resetErr" style="display:none"></p>' +
            '<button class="btn btn-brown btn-block" type="submit">تغيير كلمة السر</button>' +
            '<p style="margin-top:12px;text-align:center"><button type="button" data-action="forgot-restart" style="background:none;border:none;color:var(--muted);font-size:.88rem;text-decoration:underline;cursor:pointer;font-family:inherit">ابعتلي كود جديد</button></p>' +
            '<p style="margin-top:6px;text-align:center"><a href="#/account?next=admin" style="color:var(--muted);font-size:.88rem;text-decoration:underline">رجوع لتسجيل الدخول</a></p>' +
          '</form>'
        :
          '<form id="forgotForm" novalidate>' +
            '<p style="color:var(--muted);font-size:.9rem;line-height:1.9;margin-bottom:12px">اكتبي إيميلك، وهنبعتلك كود من 6 أرقام على الإيميل. الكود صالح 15 دقيقة.</p>' +
            '<div class="field"><label for="fgEmail">الإيميل</label><input id="fgEmail" name="email" type="email" autocomplete="email" dir="ltr" style="text-align:right" placeholder="name@example.com"><span class="err">اكتبي إيميل صحيح</span></div>' +
            '<p class="form-err" id="forgotErr" style="display:none"></p>' +
            '<button class="btn btn-brown btn-block" type="submit" id="forgotBtn">ابعتلي الكود</button>' +
            '<p style="margin-top:12px;text-align:center"><a href="#/account?mode=recover-code" style="color:var(--muted);font-size:.88rem;text-decoration:underline">عندي كود التفعيل بدل الإيميل</a></p>' +
            '<p style="margin-top:6px;text-align:center"><a href="#/account?next=admin" style="color:var(--muted);font-size:.88rem;text-decoration:underline">رجوع لتسجيل الدخول</a></p>' +
          '</form>')
      :
        '<form id="registerForm" novalidate>' +
          '<div class="field"><label for="rgName">الاسم</label><input id="rgName" name="name" autocomplete="name" placeholder="مثال: مريم أحمد"><span class="err"></span></div>' +
          '<div class="field"><label for="rgEmail">الإيميل</label><input id="rgEmail" name="email" type="email" autocomplete="email" dir="ltr" style="text-align:right" placeholder="name@example.com"><span class="err"></span></div>' +
          '<div class="field"><label for="rgPhone">رقم الموبايل</label><input id="rgPhone" name="phone" inputmode="tel" autocomplete="tel" dir="ltr" style="text-align:right" placeholder="01xxxxxxxxx"><span class="err"></span></div>' +
          '<div class="field"><label for="rgPass">كلمة السر (6 على الأقل)</label><input id="rgPass" name="password" type="password" autocomplete="new-password"><span class="err"></span></div>' +
          '<p class="form-err" id="registerErr" style="display:none"></p>' +
          '<button class="btn btn-brown btn-block" type="submit">اعملي حساب</button>' +
          '<p class="done-note">بحسابك تقدري تطلبي وتحتفظي بالمفضلة وتتابعي طلباتك من أي جهاز.</p>' +
        '</form>') +
    '</div>';
  }

  function renderAccount() {
    if (state.user) {
      var u = state.user;
      setApp(pageHead('حسابي', 'أهلًا ' + u.name + ' 🌿', 'بياناتك وطلباتك في مكان واحد.') +
        '<section class="account"><div class="wrap"><div class="acc-grid">' +
          '<div class="acc-card"><h3>بيانات الحساب</h3><ul class="acc-info"><li><span>الاسم</span><b>' + esc(u.name) + '</b></li><li><span>الإيميل</span><b dir="ltr">' + esc(u.email) + '</b></li>' + (u.phone ? '<li><span>الموبايل</span><b dir="ltr">' + esc(u.phone) + '</b></li>' : '') + '</ul>' +
          '<button class="btn btn-ghost" type="button" data-action="logout">تسجيل الخروج</button></div>' +
          '<div class="acc-card"><h3>طلباتي</h3><p style="color:var(--muted);margin-bottom:14px">تابعي حالة طلباتك اللي عملتيها.</p><a class="btn btn-brown" href="#/orders">شوف طلباتي</a></div>' +
          '<div class="acc-card"><h3>المفضلة</h3><p style="color:var(--muted);margin-bottom:14px">المنتجات اللي عجبتك ومحفوظة في حسابك.</p><a class="btn btn-brown" href="#/wishlist">شوف المفضلة</a></div>' +
          (u.role === 'admin' ? '<div class="acc-card"><h3>لوحة المتجر</h3><p style="color:var(--muted);margin-bottom:14px">إدارة المنتجات والطلبات والإعدادات.</p><a class="btn btn-brown" href="#/admin">افتحي لوحة المتجر</a></div>' : '') +
        '</div>' +
        '<div style="margin-top:22px"><h3 style="font-family:\'El Messiri\',serif;color:var(--brown-dark);font-size:1.25rem;margin-bottom:12px">تعديل بياناتي</h3>' +
        '<form id="profileForm" novalidate><div class="form-grid" style="background:#fff;border:1px solid var(--line);border-radius:24px;padding:22px;box-shadow:var(--shadow)">' +
          '<div class="field"><label for="pfName">الاسم</label><input id="pfName" name="name" autocomplete="name" value="' + esc(u.name) + '"><span class="err">اكتبي اسمك</span></div>' +
          '<div class="field"><label for="pfPhone">رقم الموبايل</label><input id="pfPhone" name="phone" inputmode="tel" autocomplete="tel" dir="ltr" style="text-align:right" placeholder="01xxxxxxxxx" value="' + esc(u.phone || '') + '"><span class="err">اكتبي رقم موبايل مصري صحيح (11 رقم)</span></div>' +
          '<div class="field full"><label for="pfEmail">الإيميل (بتدخلي بيه الحساب)</label><input id="pfEmail" name="email" type="email" autocomplete="email" dir="ltr" style="text-align:right" value="' + esc(u.email) + '"><span class="err">اكتبي إيميل صحيح</span></div>' +
          '<div class="field"><label for="pfPass">كلمة السر الحالية (لو هتغيري الإيميل أو كلمة السر)</label><input id="pfPass" name="currentPassword" type="password" autocomplete="current-password"><span class="err">كلمة السر الحالية غلط</span></div>' +
          '<div class="field"><label for="pfNew">كلمة السر الجديدة (اختياري)</label><input id="pfNew" name="newPassword" type="password" autocomplete="new-password" placeholder="اتركيها فاضية لو مش عايزة تغيّريها"><span class="err">كلمة السر الجديدة لازم 6 حروف أو أرقام على الأقل</span></div>' +
        '</div><button class="btn btn-brown btn-block" type="submit" style="max-width:320px;margin:18px auto 0">حفظ التعديلات</button></form></div>' +
        '</div></section>');
      return;
    }
    var mode = hashQuery('mode');
    var isRec = mode === 'recover' || mode === 'recover-code' || mode === 'recover-link';
    setApp(pageHead('حسابي', mode === 'setup' ? 'إنشاء حساب' : (mode === 'recover-link' ? 'تعيين كلمة سر جديدة' : (isRec ? 'استرجاع كلمة السر' : 'تسجيل الدخول')), mode === 'setup' ? 'اكتبي كود التفعيل وبياناتك.' : (mode === 'recover-link' ? 'اكتبي كلمة السر الجديدة.' : (isRec ? 'استرجاع كلمة السر.' : 'ادخلي لحسابك أو اعملي حساب جديد في دقيقة.'))) +
      '<section class="account"><div class="wrap">' + authFormsHtml(mode) + '</div></section>');
  }

  function sizeGuideHtml() {
    var rows = sizeGuideRows().map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td dir="ltr" style="text-align:right">' + esc(r[2]) + '</td></tr>'; }).join('');
    return '<div class="wrap"><div class="size-guide"><h3>دليل المقاسات التقريبي</h3><p>الأرقام دي تقريبية وبنساعدك تختاري المقاس المناسب على الواتساب.</p>' +
      '<div class="table-wrap"><table class="adm" style="min-width:460px"><thead><tr><th>المقاس</th><th>السن التقريبي</th><th>الطول التقريبي</th></tr></thead><tbody>' + rows + '</tbody></table></div></div></div>';
  }

  function renderAbout() {
    setApp(pageHead('عن نبته', 'عن نبته', 'حكايتنا مع هدوم البيبي والأطفال.') +
      '<section class="about" style="padding-top:24px">' + aboutCardHtml() + sizeGuideHtml() + '</section>');
  }

  function renderContact() {
    setApp(pageHead('تواصل معانا', 'تواصل معانا', 'إحنا قريبين ومنسمعش غير كلامك.') + '<section class="contact" style="padding-top:24px">' + contactBandHtml() + '</section>');
  }

  /* ---------- admin ---------- */
  function isAdmin() { return !!(state.user && state.user.role === 'admin'); }

  function visitsHtml() {
    var v = state.visits || { today: 0, last7: 0, total: 0 };
    return '<div class="stat-grid">' +
      '<div class="stat-card"><small>زيارات النهارده</small><b>' + num(v.today) + '</b></div>' +
      '<div class="stat-card"><small>زيارات آخر 7 أيام</small><b>' + num(v.last7) + '</b></div>' +
      '<div class="stat-card"><small>إجمالي الزيارات</small><b>' + num(v.total) + '</b></div>' +
    '</div>';
  }

  function adminProductsHtml() {
    return '<h3 style="color:var(--brown-dark);font-family:\'El Messiri\',serif;font-size:1.2rem;margin-bottom:10px">زيارات الموقع</h3>' +
    '<div id="visitsBox">' + visitsHtml() + '</div>' +
    '<p style="color:var(--muted);font-size:.84rem;margin:-8px 0 20px;text-align:center">كل مرة حد يفتح الموقع بتتحسب زيارة. زياراتك وانتي داخلة بحساب صاحب المحل مش بتتحسب.</p>' +
    '<div class="stat-grid">' +
      '<div class="stat-card"><small>عدد المنتجات</small><b>' + state.products.length + '</b></div>' +
      '<div class="stat-card"><small>منتجات في مواليد وبيبي</small><b>' + state.products.filter(function (p) { return p.cat === 'baby'; }).length + '</b></div>' +
      '<div class="stat-card"><small>منتجات في أطفال</small><b>' + state.products.filter(function (p) { return p.cat === 'kids'; }).length + '</b></div>' +
    '</div>' +
    '<div class="adm-top"><h3 style="color:var(--brown-dark);font-family:\'El Messiri\',serif;font-size:1.3rem">كل المنتجات</h3><button class="btn btn-brown" type="button" data-action="prod-new">' + IC.plus + ' أضف منتج</button></div>' +
    '<div class="table-wrap"><table class="adm"><thead><tr><th>المنتج</th><th>القسم</th><th>السعر</th><th>المقاسات</th><th></th></tr></thead><tbody>' +
    state.products.map(function (p) {
      return '<tr' + (p.hidden ? ' style="opacity:.62"' : '') + '>' +
        '<td><div class="adm-prod"><img src="' + esc(p.img) + '" alt=""><div><b>' + esc(p.name) + '</b><small>' + (p.isSet ? 'طقم كامل' : 'قطعة واحدة') + (p.hidden ? ' · مخفي من الموقع' : '') + (p.hidePrice ? ' · السعر مخفي' : '') + (p.soldOut ? ' · نفذ المخزون' : '') + '</small></div></div></td>' +
        '<td>' + esc(D.categories[p.cat] || p.cat) + '</td>' +
        '<td>' + (p.hidePrice ? '<span style="color:var(--muted);font-size:.84rem">السعر عند الطلب</span>' : num(p.price) + ' ج.م') + '</td>' +
        '<td style="color:var(--muted);font-size:.82rem">' + esc((p.sizes || []).join('، ')) + '</td>' +
        '<td><div class="adm-actions">' +
          '<button class="icon-btn" type="button" data-action="prod-hide" data-id="' + p.id + '" aria-label="' + (p.hidden ? 'إظهار ' : 'إخفاء ') + esc(p.name) + '" data-tip="' + (p.hidden ? 'إظهار المنتج في الموقع' : 'إخفاء المنتج من الموقع') + '">' + (p.hidden ? IC.eyeOff : IC.eye) + '</button>' +
          '<button class="icon-btn' + (p.hidePrice ? ' danger' : '') + '" type="button" data-action="prod-hideprice" data-id="' + p.id + '" aria-label="' + (p.hidePrice ? 'إظهار سعر ' : 'إخفاء سعر ') + esc(p.name) + '" data-tip="' + (p.hidePrice ? 'إظهار السعر للعملاء' : 'إخفاء السعر (السعر عند الطلب)') + '">' + IC.tag + '</button>' +
          '<button class="icon-btn' + (p.soldOut ? ' danger' : '') + '" type="button" data-action="prod-soldout" data-id="' + p.id + '" aria-label="' + (p.soldOut ? 'رجّع متاح ' : 'نفذ المخزون ') + esc(p.name) + '" data-tip="' + (p.soldOut ? 'إرجاع المنتج متاح' : 'تحديد المنتج: نفذ المخزون') + '">' + IC.soldout + '</button>' +
          '<button class="icon-btn" type="button" data-action="prod-edit" data-id="' + p.id + '" aria-label="تعديل ' + esc(p.name) + '" data-tip="تعديل المنتج">' + IC.edit + '</button><button class="icon-btn danger" type="button" data-action="prod-del" data-id="' + p.id + '" aria-label="حذف ' + esc(p.name) + '" data-tip="حذف المنتج">' + IC.trash + '</button></div></td>' +
      '</tr>';
    }).join('') +
    '</tbody></table></div>' +
    '<p style="text-align:center;margin-top:16px"><button class="btn btn-ghost" type="button" data-action="prod-reset" style="font-size:.85rem;padding:9px 18px">رجّع المنتجات الافتراضية</button></p>';
  }

  function adminOrdersHtml() {
    if (!state.adminOrders.length) return emptyHtml(IC.bag, 'مفيش طلبات لسه', 'لما حد يعمل طلب من الموقع، هيظهر هنا، وهتوصلك رسالة على الإيميل.', '');
    var st = state.adminStats || { total: state.adminOrders.length, newCount: 0, sales: 0 };
    return '<div class="stat-grid">' +
      '<div class="stat-card"><small>عدد الطلبات</small><b>' + st.total + '</b></div>' +
      '<div class="stat-card"><small>طلبات جديدة</small><b>' + st.newCount + '</b></div>' +
      '<div class="stat-card"><small>إجمالي المبيعات (بدون الملغي)</small><b>' + num(st.sales) + ' ج.م</b></div>' +
    '</div><p style="color:var(--muted);font-size:.86rem;margin:0 0 14px;text-align:center">غيّري حالة الطلب من القائمة اللي جنب رقمه، والعميل هيشوفها على طول في «طلباتي».</p>' +
    state.adminOrders.map(function (o) { return orderCardHtml(o, true); }).join('');
  }

  function ownersBoxHtml() {
    var list = state.admins;
    var rows = list
      ? (list.length ? list.map(function (a) {
          return '<li><b>' + esc(a.name) + '</b><span dir="ltr">' + esc(a.email) + '</span>' + (state.user && a.id === state.user.id ? ' <small style="color:var(--muted)">(إنتِ)</small>' : '') + '</li>';
        }).join('') : '<li>مفيش حسابات</li>')
      : '<li>جاري التحميل…</li>';
    return '<h3 style="margin:34px 0 8px;font-size:1.15rem">حسابات أصحاب المحل</h3>' +
      '<p style="color:var(--muted);font-size:.92rem;margin-bottom:12px">دي الحسابات اللي تقدر تفتح لوحة المتجر. تقدري تضيفي حساب لشخص تاني معاك (شريك أو حد من العيلة)، وهيدخل من «تسجيل الدخول / حساب جديد» في الموقع واللوحة هتفتحله على طول.</p>' +
      '<ul class="acc-info" style="background:#fff;border:1px solid var(--line);border-radius:24px;padding:18px 22px;box-shadow:var(--shadow);margin-bottom:12px">' + rows + '</ul>' +
      '<form id="ownerForm" novalidate><div class="form-grid" style="background:#fff;border:1px solid var(--line);border-radius:24px;padding:22px;box-shadow:var(--shadow)">' +
        '<div class="field"><label for="owName">الاسم</label><input id="owName" name="name" autocomplete="off" placeholder="مثال: أحمد"><span class="err">اكتبي الاسم</span></div>' +
        '<div class="field"><label for="owEmail">الإيميل</label><input id="owEmail" name="email" type="email" dir="ltr" style="text-align:right" autocomplete="off" placeholder="name@example.com"><span class="err">اكتبي إيميل صحيح</span></div>' +
        '<div class="field full"><label for="owPass">كلمة السر (6 على الأقل)</label><input id="owPass" name="password" type="password" autocomplete="new-password"><span class="err">كلمة السر لازم 6 على الأقل</span></div>' +
      '</div><button class="btn btn-brown btn-block" type="submit" style="max-width:320px;margin:18px auto 0">إضافة حساب صاحب محل</button></form>';
  }

  function recoveryBoxHtml() {
    var link = state.recoveryLink;
    return '<h3 style="margin:34px 0 8px;font-size:1.15rem">استرجاع كلمة السر لو نسيتيها</h3>' +
      '<p style="color:var(--muted);font-size:.92rem;margin-bottom:12px;line-height:1.9">تقدري تعملي «رابط استرجاع» وتحفظيه عندك في الملاحظات أو تبعتي لنفسك على واتساب. لو نسيتي كلمة السر، افتحي الرابط واكتبي كلمة سر جديدة بس — من غير كود تفعيل ولا إيميل.</p>' +
      (link
        ? '<div style="background:#fff;border:1px solid var(--line);border-radius:24px;padding:18px 22px;box-shadow:var(--shadow);margin-bottom:12px"><label style="display:block;font-size:.86rem;color:var(--muted);margin-bottom:8px">الرابط بتاعك — انسخيه واحفظيه في مكان أمين</label><div style="display:flex;gap:8px;flex-wrap:wrap"><input id="recoveryLinkInput" readonly dir="ltr" value="' + esc(link) + '" style="flex:1;min-width:200px;border:1px solid var(--line);border-radius:12px;padding:10px 12px;font-family:inherit;font-size:.8rem;background:var(--cream)"><button class="btn btn-brown" type="button" data-action="recovery-copy">نسخ الرابط</button></div><span class="hint" style="display:block;margin-top:8px">الرابط ده ظاهر هنا بس دلوقتي. لو عملتي رابط جديد، الرابط القديم هيتوقف.</span></div>'
        : '<p style="color:var(--muted);font-size:.88rem;margin-bottom:10px">' + (state.recoveryExists ? 'فيه رابط استرجاع شغال. لو مش محتفظة بيه، اعملي واحد جديد.' : 'مفيش رابط استرجاع معمول لسه.') + '</p>') +
      '<button class="btn btn-ghost" type="button" data-action="recovery-new">' + (state.recoveryExists || link ? 'اعملي رابط استرجاع جديد' : 'اعملي رابط استرجاع') + '</button>';
  }

  function adminSettingsHtml() {
    var s = state.settings, provider = state.admin.emailProvider;
    var sub = state.setSub || 'store';
    if (['store', 'cards', 'sizes', 'account'].indexOf(sub) < 0) sub = 'store';
    function hide(p) { return sub === p ? '' : ' style="display:none"'; }
    var subs = [['store', 'بيانات المتجر والتوصيل'], ['cards', 'كروت الصفحة الرئيسية'], ['sizes', 'دليل المقاسات'], ['account', 'حسابي وصلاحياتي']];
    var tabs = '<div class="adm-tabs" id="setTabs" style="margin-bottom:18px">' + subs.map(function (t) {
      return '<button class="chip" type="button" data-action="set-sub" data-sub="' + t[0] + '" aria-pressed="' + (sub === t[0]) + '">' + t[1] + '</button>';
    }).join('') + '</div>';
    var mailNote = provider
      ? '<p class="mail-state ok">الإشعارات بالإيميل مفعّلة. اكتبي إيميل المحل تحت، وهتوصلك رسالة مع كل طلب جديد.</p>'
      : '<p class="mail-state off">الإشعارات بالإيميل لسه مش مفعّلة. الطلبات بتتسجل عادي في اللوحة، ولتفعيل الإيميل محتاجة مفتاح خدمة الإيميل (تشوفيه في «إيه اللي محتاجينه»).</p>';
    return tabs +
      '<form id="settingsForm" novalidate>' +
        '<div data-set-panel="store"' + hide('store') + '>' + mailNote +
          '<div class="form-grid" style="background:#fff;border:1px solid var(--line);border-radius:24px;padding:22px;box-shadow:var(--shadow)">' +
            '<div class="field"><label>رقم التليفون</label><input name="phone" value="' + esc(s.phone) + '" dir="ltr" style="text-align:right"><span class="err">اكتبي الرقم</span></div>' +
            '<div class="field"><label>رقم الواتساب (بكود الدولة بدون +)</label><input name="wa" value="' + esc(s.wa) + '" dir="ltr" style="text-align:right"><span class="err">اكتبي رقم الواتساب صح</span></div>' +
            '<div class="field"><label>حساب إنستجرام (بدون @)</label><input name="ig" value="' + esc(s.ig) + '" dir="ltr" style="text-align:right"></div>' +
            '<div class="field"><label>رابط صفحة الفيسبوك (اختياري)</label><input name="fb" value="' + esc(s.fb || '') + '" dir="ltr" style="text-align:right" placeholder="https://facebook.com/yourpage"><span class="err">اكتبي رابط صحيح زي https://facebook.com/اسم_الصفحة</span></div>' +
            '<div class="field"><label>إيميل المحل لاستقبال إشعارات الطلبات</label><input name="notifyEmail" type="email" value="' + esc(s.notifyEmail || '') + '" dir="ltr" style="text-align:right" placeholder="name@example.com"><span class="err">اكتبي إيميل صحيح</span></div>' +
            '<div class="field full"><label class="check-line"><input type="checkbox" name="deliveryQuote"' + (s.deliveryQuote ? ' checked' : '') + '> التوصيل بيتحدد على واتساب</label><span class="hint">لو فعّلتيها، بنخفي رسوم التوصيل وخانة «التوصيل مجاني»، وهنقول للعميل يتمم الأوردر على واتساب علشان نحدد سعر التوصيل.</span></div>' +
            '<div class="field" data-delivery-field' + (s.deliveryQuote ? ' style="display:none"' : '') + '><label>رسوم التوصيل (ج.م)</label><input name="delivery" type="number" min="0" value="' + (Number(s.delivery) || 0) + '"><span class="err">اكتبي رقم صحيح</span></div>' +
            '<div class="field" data-delivery-field' + (s.deliveryQuote ? ' style="display:none"' : '') + '><label>التوصيل مجاني للطلبات فوق (ج.م)</label><input name="freeOver" type="number" min="0" value="' + (Number(s.freeOver) || 0) + '"><span class="err">اكتبي رقم صحيح (0 لو مفيش توصيل مجاني)</span></div>' +
          '</div>' +
        '</div>' +
        '<div data-set-panel="cards"' + hide('cards') + '>' +
          '<div style="background:#fff;border:1px solid var(--line);border-radius:24px;padding:22px;box-shadow:var(--shadow)">' +
            '<h3 style="color:var(--brown-dark);font-family:\'El Messiri\',serif;font-size:1.15rem;margin:0 0 6px">كروت الأقسام اللي في الصفحة الرئيسية</h3>' +
            '<p class="hint" style="display:block;margin:0 0 14px">دي الكروت الكبيرة اللي تحت أول الصفحة الرئيسية. تقدري تغيّري الاسم والوصف والصورة، أو تزوّدي كروت جديدة، وكل كرت تختاري توديه فين.</p>' +
            '<div id="homeCards">' + homeCards().map(cardEditHtml).join('') + '</div>' +
            '<div><button class="btn btn-ghost" type="button" data-action="card-add" style="font-size:.86rem">' + IC.plus + ' أضف كرت جديد</button></div>' +
          '</div>' +
        '</div>' +
        '<div data-set-panel="sizes"' + hide('sizes') + '>' +
          '<div class="form-grid" style="background:#fff;border:1px solid var(--line);border-radius:24px;padding:22px;box-shadow:var(--shadow)">' +
            '<div class="field full"><label>دليل المقاسات (كل سطر: المقاس | السن | الطول)</label><textarea name="sizeGuide" rows="12" style="min-height:240px" placeholder="حديثي الولادة | أول شهر | 50 – 56 سم">' + esc(sizeGuideRows().map(function (r) { return r.join(' | '); }).join('\n')) + '</textarea><span class="hint">تقدري تعدّلي أي سطر، تزوّدي مقاسات جديدة، أو تشيلي سطر. استخدمي | بين الأجزاء.</span><span class="err">اكتبي صف واحد على الأقل</span></div>' +
          '</div>' +
        '</div>' +
        '<div id="settingsSave"' + hide('account') + '><button class="btn btn-brown btn-block" type="submit" style="max-width:320px;margin:20px auto 0">حفظ الإعدادات</button></div>' +
      '</form>' +
      '<div data-set-panel="account"' + hide('account') + '>' +
        '<h3 style="margin:0 0 8px;font-size:1.15rem">إيميل الدخول للوحة</h3>' +
        '<p style="color:var(--muted);font-size:.92rem;margin-bottom:12px">ده الإيميل اللي بتدخلي بيه لوحة المتجر. تقدر تغيّريه لأي إيميل تاني، وهتدخلي بالإيميل الجديد على طول.</p>' +
        '<form id="accountForm" novalidate><div class="form-grid" style="background:#fff;border:1px solid var(--line);border-radius:24px;padding:22px;box-shadow:var(--shadow)">' +
          '<div class="field"><label>إيميل الدخول الحالي</label><input value="' + esc(state.user ? state.user.email : '') + '" dir="ltr" style="text-align:right" disabled></div>' +
          '<div class="field"><label>إيميل الدخول الجديد</label><input name="email" type="email" dir="ltr" style="text-align:right" placeholder="name@example.com" autocomplete="off"><span class="err">اكتبي إيميل صحيح</span></div>' +
          '<div class="field full"><label>كلمة السر الحالية (للتأكيد)</label><input name="password" type="password" dir="ltr" style="text-align:right" autocomplete="current-password"><span class="err">كلمة السر الحالية غلط</span></div>' +
        '</div><button class="btn btn-brown btn-block" type="submit" style="max-width:320px;margin:18px auto 0">تغيير إيميل الدخول</button></form>' +
        '<div id="ownersBox">' + ownersBoxHtml() + '</div>' +
        '<div id="recoveryBox">' + recoveryBoxHtml() + '</div>' +
      '</div>';
  }

  function cardEditHtml(c) {
    c = c || {};
    var targets = [['all', 'كل المنتجات'], ['baby', 'مواليد وبيبي'], ['kids', 'أطفال'], ['set', 'أطقم كاملة'], ['search', 'بحث بكلمة في المنتجات']];
    var t = c.target || 'all';
    return '<div data-card style="border:1px solid var(--line);border-radius:18px;padding:14px;margin-bottom:12px;background:var(--cream)">' +
      '<div class="form-grid">' +
        '<div class="field"><label>اسم الكرت</label><input data-card-field="title" value="' + esc(c.title || '') + '" placeholder="مثال: مواليد وبيبي"></div>' +
        '<div class="field"><label>الكتابة الصغيرة اللي فوق (اختياري)</label><input data-card-field="tag" value="' + esc(c.tag || '') + '" placeholder="مثال: من 0 لـ 18 شهر"></div>' +
        '<div class="field full"><label>الوصف تحت الاسم</label><input data-card-field="desc" value="' + esc(c.desc || '') + '" placeholder="مثال: أفرولات وأطقم وفستان ناعمة"></div>' +
        '<div class="field full"><label>صورة الكرت</label><div class="img-pick">' +
          '<img data-card-prev src="' + esc(c.img || 'assets/p1.jpg') + '" alt="">' +
          '<label class="file-btn">ارفعي صورة<input type="file" data-card-file accept="image/jpeg,image/png,image/webp"></label>' +
          '<input data-card-url value="' + esc(c.img && c.img.indexOf('data:') !== 0 ? c.img : '') + '" dir="ltr" style="text-align:right;flex:1;min-width:140px" placeholder="أو اكتبي اسم الصورة: assets/p1.jpg">' +
          '<input type="hidden" data-card-field="img" value="' + esc(c.img || '') + '">' +
        '</div><span class="hint">أحسن مقاس للصورة بالطول (زي 4×5). متنسيش تضغطي «حفظ الإعدادات» بعد الرفع.</span></div>' +
        '<div class="field"><label>لما العميل يضغط عليها يروح فين؟</label><select data-card-field="target">' + targets.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === t ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>' +
        '<div class="field full"><label>كلمة البحث (لو اخترتي «بحث بكلمة»)</label><input data-card-field="q" value="' + esc(c.q || '') + '" placeholder="مثال: فستان"></div>' +
      '</div>' +
      '<p style="text-align:left;margin:8px 0 0"><button class="btn btn-ghost" type="button" data-action="card-del" style="font-size:.82rem;padding:7px 14px">' + IC.trash + ' شيل الكرت ده</button></p>' +
    '</div>';
  }

  function shrinkCardImage(f, done) {
    var reader = new FileReader();
    reader.onerror = function () { done(''); };
    reader.onload = function () {
      var img = new Image();
      img.onerror = function () { done(''); };
      img.onload = function () {
        var MAX = 900, s = Math.min(1, MAX / img.width, MAX / img.height);
        var w = Math.max(1, Math.round(img.width * s)), h = Math.max(1, Math.round(img.height * s));
        function draw(cw, ch) {
          var c = document.createElement('canvas'); c.width = cw; c.height = ch;
          var ctx = c.getContext('2d'); ctx.fillStyle = '#F5ECDF'; ctx.fillRect(0, 0, cw, ch);
          ctx.drawImage(img, 0, 0, cw, ch); return c;
        }
        var c = draw(w, h), q = 0.82, url = c.toDataURL('image/jpeg', q);
        while (url.length > 300000 && q > 0.45) { q -= 0.12; url = c.toDataURL('image/jpeg', q); }
        if (url.length > 300000) url = draw(Math.max(1, Math.round(w * 0.65)), Math.max(1, Math.round(h * 0.65))).toDataURL('image/jpeg', 0.7);
        done(url.length <= 350000 ? url : '');
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(f);
  }

  function findCustomer(id) { var l = state.adminCustomers || []; for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }

  function customersHtml() {
    var list = state.adminCustomers || [];
    if (!list.length) return emptyHtml(IC.lock, 'مفيش عملاء لسه', 'لما حد يعمل حساب على الموقع، هيظهر هنا.', '');
    return '<div class="stat-grid"><div class="stat-card"><small>عدد العملاء</small><b>' + list.length + '</b></div></div>' +
      '<div class="table-wrap"><table class="adm"><thead><tr><th>العميل</th><th>الموبايل</th><th>عدد الطلبات</th><th>إجمالي المشتريات</th><th></th></tr></thead><tbody>' +
      list.map(function (c) {
        return '<tr>' +
          '<td><div class="adm-prod"><div><b>' + esc(c.name) + '</b><small dir="ltr">' + esc(c.email) + '</small></div></div><small style="color:var(--muted);font-size:.76rem">معانا من ' + esc(fmtDate(c.createdAt)) + '</small></td>' +
          '<td dir="ltr" style="text-align:right">' + (c.phone ? esc(c.phone) : '—') + '</td>' +
          '<td>' + num(c.orders) + '</td>' +
          '<td>' + num(c.spent) + ' ج.م</td>' +
          '<td><div class="adm-actions">' +
            '<button class="icon-btn" type="button" data-action="cust-edit" data-id="' + esc(c.id) + '" aria-label="تعديل بيانات ' + esc(c.name) + '" data-tip="تعديل بيانات العميل">' + IC.edit + '</button>' +
            '<button class="icon-btn" type="button" data-action="cust-pass" data-id="' + esc(c.id) + '" aria-label="كلمة سر جديدة لـ ' + esc(c.name) + '" data-tip="تغيير كلمة سر العميل">' + IC.lock + '</button>' +
            '<button class="icon-btn danger" type="button" data-action="cust-del" data-id="' + esc(c.id) + '" aria-label="حذف حساب ' + esc(c.name) + '" data-tip="حذف حساب العميل">' + IC.trash + '</button>' +
          '</div></td></tr>';
      }).join('') +
      '</tbody></table></div>' +
      '<p style="color:var(--muted);font-size:.84rem;margin-top:12px;text-align:center">من الأزرار اللي جنب كل عميل تقدري تعدّلي بياناته أو تحطيه كلمة سر جديدة أو تحذفي حسابه. الطلبات القديمة بتفضل محفوظة في «الطلبات».</p>';
  }

  function openCustomerModal(id) {
    var c = findCustomer(id); if (!c) return;
    openModal(
      '<div class="modal-head"><h3>تعديل بيانات العميل</h3><button class="modal-close" type="button" data-action="modal-close" aria-label="إغلاق">' + IC.close + '</button></div>' +
      '<form id="customerForm" novalidate data-id="' + esc(c.id) + '"><div class="form-grid">' +
        '<div class="field full"><label>الاسم</label><input name="name" value="' + esc(c.name) + '"><span class="err">اكتبي الاسم</span></div>' +
        '<div class="field"><label>الإيميل</label><input name="email" type="email" dir="ltr" style="text-align:right" value="' + esc(c.email) + '"><span class="err">اكتبي إيميل صحيح</span></div>' +
        '<div class="field"><label>رقم الموبايل</label><input name="phone" inputmode="tel" dir="ltr" style="text-align:right" value="' + esc(c.phone || '') + '"><span class="err">اكتبي رقم موبايل مصري صحيح (11 رقم)</span></div>' +
      '</div><button class="btn btn-brown btn-block" type="submit">حفظ التعديلات</button></form>'
    );
  }

  function openCustomerPassModal(id) {
    var c = findCustomer(id); if (!c) return;
    openModal(
      '<div class="modal-head"><h3>كلمة سر جديدة</h3><button class="modal-close" type="button" data-action="modal-close" aria-label="إغلاق">' + IC.close + '</button></div>' +
      '<p style="color:var(--muted);font-size:.9rem;margin-bottom:12px;line-height:1.9">اكتبي كلمة سر جديدة لـ <b>' + esc(c.name) + '</b> (' + esc(c.email) + '). قوليها للعميل وهو يدخل بيها، وهيتسجل خروجه من أي جهاز تاني.</p>' +
      '<form id="customerPassForm" novalidate data-id="' + esc(c.id) + '"><div class="field"><label>كلمة السر الجديدة (6 على الأقل)</label><input name="password" type="password" autocomplete="new-password"><span class="err">كلمة السر لازم 6 على الأقل</span></div><button class="btn btn-brown btn-block" type="submit">تغيير كلمة السر</button></form>'
    );
  }

  function admTabsHtml(tab) {
    return [['products', 'المنتجات'], ['orders', 'الطلبات'], ['customers', 'العملاء'], ['settings', 'الإعدادات']].map(function (t) {
      var n = t[0] === 'orders' && state.adminStats && state.adminStats.newCount ? ' (' + state.adminStats.newCount + ')' : '';
      return '<button class="chip" type="button" data-action="admin-tab" data-tab="' + t[0] + '" aria-pressed="' + (tab === t[0]) + '">' + t[1] + n + '</button>';
    }).join('');
  }
  function setAdminBody(tab, body) {
    setApp(pageHead('خاص بصاحب المحل', 'لوحة المتجر', 'من هنا تضيفي منتجات وتعدّلي الأسعار وتتابعي الطلبات.') +
      '<section class="admin"><div class="wrap"><div class="adm-tabs" id="admTabs">' + admTabsHtml(tab) + '</div><div id="admBody">' + body + '</div>' +
      '<p style="margin-top:22px;text-align:center"><button class="btn btn-ghost" type="button" data-action="logout">خروج</button></p>' +
      '</div></section>');
  }
  function renderAdmin() {
    if (!isAdmin()) {
      if (state.user) {
        setApp(pageHead('', 'الصفحة دي مش متاحة', '') + '<section class="shop"><div class="wrap">' + emptyHtml(IC.lock, 'الصفحة دي مش متاحة', 'تقدري تتسوقي من المنتجات أو تتابعي طلباتك من حسابك.', '<a class="btn btn-brown" href="#/shop">شوف المنتجات</a>') + '</div></section>');
        return;
      }
      location.hash = '#/account?next=admin';
      return;
    }
    var tab = state.adminTab;
    if (tab === 'customers') {
      setAdminBody(tab, '<p style="text-align:center;color:var(--muted);padding:30px 0">جاري تحميل العملاء…</p>');
      api('GET', '/admin/customers').then(function (d) {
        state.adminCustomers = d.customers || [];
        if (state.adminTab === 'customers' && isAdmin()) setAdminBody('customers', customersHtml());
      }).catch(function (e) {
        if (e.status === 401 || e.status === 403) { state.user = null; refresh().then(renderAdmin, function () { renderAdmin(); }); return; }
        setAdminBody('customers', emptyHtml(IC.lock, 'مش قادرين نجيب العملاء', e.message || 'جرّبي تاني', ''));
      });
      return;
    }
    if (tab === 'orders') {
      setAdminBody(tab, '<p style="text-align:center;color:var(--muted);padding:30px 0">جاري تحميل الطلبات…</p>');
      api('GET', '/admin/orders').then(function (d) {
        state.adminOrders = d.orders || []; state.adminStats = d.stats || null;
        if (state.adminTab === 'orders' && isAdmin()) setAdminBody('orders', adminOrdersHtml());
      }).catch(function (e) {
        if (e.status === 401 || e.status === 403) { state.user = null; refresh().then(renderAdmin, function () { renderAdmin(); }); return; }
        setAdminBody('orders', emptyHtml(IC.bag, 'مش قادرين نجيب الطلبات', e.message || 'جرّبي تاني', ''));
      });
      return;
    }
    setAdminBody(tab, tab === 'settings' ? adminSettingsHtml() : adminProductsHtml());
    if (tab === 'products') {
      api('GET', '/admin/visits').then(function (d) {
        state.visits = d.visits || null;
        var vbox = document.getElementById('visitsBox');
        if (vbox && state.adminTab === 'products' && isAdmin()) vbox.innerHTML = visitsHtml();
      }).catch(function () {});
    }
    if (tab === 'settings') {
      api('GET', '/admin/admins').then(function (d) {
        state.admins = d.admins || [];
        var box = document.getElementById('ownersBox');
        if (box && state.adminTab === 'settings' && isAdmin()) box.innerHTML = ownersBoxHtml();
      }).catch(function () {});
      api('GET', '/admin/recovery-link').then(function (d) {
        state.recoveryExists = !!d.exists;
        var rbox = document.getElementById('recoveryBox');
        if (rbox && state.adminTab === 'settings' && isAdmin()) rbox.innerHTML = recoveryBoxHtml();
      }).catch(function () {});
    }
  }

  function saveSettingsForm(form) {
    var F = form.elements;
    var phone = F.phone.value.trim();
    var wa = F.wa.value.replace(/[^\d]/g, '');
    var ig = F.ig.value.trim().replace(/^@+/, '');
    var fb = F.fb.value.trim();
    var fbUrl = /^https?:\/\//i.test(fb) ? fb : (fb ? 'https://' + fb : '');
    var notifyEmail = F.notifyEmail.value.trim();
    var delivery = Number(F.delivery.value), freeOver = Number(F.freeOver.value);
    var deliveryQuote = !!(F.deliveryQuote && F.deliveryQuote.checked);
    var guideRows = String(F.sizeGuide.value || '').split(/\r?\n/).map(function (line) { return line.split('|').map(function (c) { return c.trim(); }); }).filter(function (r) { return r[0]; }).map(function (r) { return [r[0] || '', r[1] || '', r[2] || '']; });
    var hcRows = $$('#homeCards [data-card]').map(function (box) {
      function cv(f) { var el = box.querySelector('[data-card-field="' + f + '"]'); return el ? el.value.trim() : ''; }
      var urlEl = box.querySelector('[data-card-url]');
      var img = (urlEl ? urlEl.value.trim() : '') || cv('img');
      return { title: cv('title'), desc: cv('desc'), tag: cv('tag'), img: img, target: cv('target') || 'all', q: cv('q') };
    }).filter(function (c) { return c.title.length > 0; });
    if (JSON.stringify(hcRows).length > 1350000) { toast('صور الكروت كبيرة — جرّبي صور أصغر أو عدد كروت أقل'); return; }
    var bad = false;
    function mark(field, ok) { var f = F[field].closest('.field'); f.classList.toggle('bad', !ok); if (!ok) bad = true; }
    mark('phone', phone.length >= 7);
    mark('wa', wa.length >= 10);
    mark('sizeGuide', guideRows.length > 0);
    mark('fb', !fb || /^https?:\/\/([\w-]+\.)*(facebook\.com|fb\.com|fb\.me|fb\.watch)(\/\S*)?$/i.test(fbUrl));
    mark('notifyEmail', !notifyEmail || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(notifyEmail));
    mark('delivery', isFinite(delivery) && delivery >= 0);
    mark('freeOver', isFinite(freeOver) && freeOver >= 0);
    if (!hcRows.length) { toast('اكتبي اسم كرت واحد على الأقل'); return; }
    if (bad) { toast('راجعي الحقول الغلط'); return; }
    api('PUT', '/admin/settings', { phone: phone, wa: wa, ig: ig || 'nabtakids', fb: fbUrl, delivery: delivery, freeOver: freeOver, deliveryQuote: deliveryQuote, notifyEmail: notifyEmail, sizeGuide: guideRows, homeCards: hcRows }).then(function (d) {
      state.settings = Object.assign({}, D.settings, d.settings || {});
      applySettings();
      toast('تم حفظ الإعدادات — هتظهر لكل العملاء على طول');
      renderAdmin();
    }).catch(function (e) { toast(e.message || 'ماحفظش، جرّبي تاني'); });
  }

  function openProductModal(id) {
    var p = id ? findProduct(id) : null;
    state.editId = p ? p.id : null;
    state.modalImg = p ? p.img : '';
    var sizes = p ? p.sizes.join('، ') : D.sizes.baby.join('، ');
    openModal(
      '<div class="modal-head"><h3>' + (p ? 'تعديل منتج' : 'إضافة منتج جديد') + '</h3><button class="modal-close" type="button" data-action="modal-close" aria-label="إغلاق">' + IC.close + '</button></div>' +
      '<form id="productForm" novalidate><div class="form-grid">' +
        '<div class="field full"><label>اسم المنتج</label><input name="name" value="' + esc(p ? p.name : '') + '" placeholder="مثال: طقم بيبي أبيض"><span class="err">اكتبي اسم المنتج</span></div>' +
        '<div class="field"><label>القسم</label><select name="cat"><option value="baby"' + (!p || p.cat === 'baby' ? ' selected' : '') + '>مواليد وبيبي</option><option value="kids"' + (p && p.cat === 'kids' ? ' selected' : '') + '>أطفال</option></select></div>' +
        '<div class="field"><label>السعر (ج.م)</label><input name="price" type="number" min="1" step="1" value="' + (p ? p.price : '') + '" placeholder="350"><span class="err">اكتبي سعر صحيح</span></div>' +
        '<div class="field full"><label class="check-line" style="display:flex;align-items:center;gap:8px;font-weight:600;cursor:pointer"><input type="checkbox" name="hidePrice" style="width:auto"' + (p && p.hidePrice ? ' checked' : '') + '> إخفاء السعر (يظهر للعميل: السعر عند الطلب، والطلب يبقى على واتساب)</label><span class="hint">لو فعّلتيها، السعر مش هيظهر للعملاء، ومش هيدخلوا المنتج للسلة — هيطلبوه منك على الواتساب.</span></div>' +
        '<div class="field full"><label>المقاسات (افصلي بينهم بفاصلة)</label><input name="sizes" value="' + esc(sizes) + '"><span class="err">اكتبي مقاس واحد على الأقل</span></div>' +
        '<div class="field"><label>شارة على المنتج (اختياري)</label><input name="badge" value="' + esc(p ? (p.badge || '') : '') + '" placeholder="جديد"></div>' +
        '<div class="field"><label>لون الشارة</label><select name="badgeStyle"><option value="">بني</option><option value="sage"' + (p && p.badgeStyle === 'sage' ? ' selected' : '') + '>أخضر</option><option value="pink"' + (p && p.badgeStyle === 'pink' ? ' selected' : '') + '>وردي</option></select></div>' +
        '<div class="field full"><label>الوصف</label><textarea name="desc" placeholder="كلام بسيط عن الخامة والمقاس">' + esc(p ? (p.desc || '') : '') + '</textarea></div>' +
        '<div class="field full"><label>صورة المنتج</label><div class="img-pick">' +
          '<img id="prodImgPrev" src="' + esc(state.modalImg || 'assets/p3.jpg') + '" alt="">' +
          '<label class="file-btn">ارفعي صورة<input type="file" id="prodImgFile" accept="image/*"></label>' +
          '<input name="imgUrl" placeholder="أو اكتبي اسم الصورة" value="' + esc(p && !String(p.img || '').startsWith('data:') ? p.img : '') + '" style="flex:1;min-width:140px">' +
        '</div></div>' +
        '<div class="field full"><label style="display:flex;align-items:center;gap:8px;font-weight:600;cursor:pointer"><input type="checkbox" name="isSet" style="width:auto"' + (p && p.isSet ? ' checked' : '') + '> المنتج طقم كامل (قطعتين أو أكثر)</label></div>' +
      '</div><button class="btn btn-brown btn-block" type="submit">' + (p ? 'حفظ التعديلات' : 'إضافة المنتج') + '</button></form>'
    );
    var file = $('#prodImgFile');
    if (file) file.addEventListener('change', function () {
      var f = file.files && file.files[0]; if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          var W = 600, H = 750, c = document.createElement('canvas'); c.width = W; c.height = H;
          var ctx = c.getContext('2d'); ctx.fillStyle = '#F5ECDF'; ctx.fillRect(0, 0, W, H);
          var sc = Math.max(W / img.width, H / img.height), w = img.width * sc, h = img.height * sc;
          ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
          c.toBlob(function (blob) {
            if (!blob) { toast('الصورة كبيرة — جرّبي صورة أصغر'); return; }
            var prev = $('#prodImgPrev'); if (prev) prev.src = URL.createObjectURL(blob);
            toast('جاري رفع الصورة…');
            fetch('/api/admin/upload', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'image/jpeg' }, body: blob })
              .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || 'الصورة مارفعتش'); return d; }); })
              .then(function (d) {
                state.modalImg = d.url;
                var urlInput = $('#productForm [name="imgUrl"]'); if (urlInput) urlInput.value = '';
                var pv = $('#prodImgPrev'); if (pv) pv.src = d.url;
                toast('الصورة اترفعت ✓');
              })
              .catch(function (e) { toast(e.message || 'الصورة مارفعتش، جرّبي تاني'); });
          }, 'image/jpeg', 0.85);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(f);
    });
  }

  function saveProduct(form) {
    var F = form.elements;
    var name = F.name.value.trim();
    var price = Number(F.price.value);
    var hidePrice = !!F.hidePrice.checked;
    var cat = F.cat.value === 'kids' ? 'kids' : 'baby';
    var sizes = F.sizes.value.split(/[،,]/).map(function (s) { return s.trim(); }).filter(Boolean);
    var bad = false;
    function mark(field, ok) { var f = F[field].closest('.field'); f.classList.toggle('bad', !ok); if (!ok) bad = true; }
    mark('name', name.length >= 2);
    mark('price', hidePrice || (isFinite(price) && price > 0));
    mark('sizes', sizes.length > 0);
    if (bad) return;
    var url = F.imgUrl.value.trim();
    var img = url || state.modalImg || 'assets/p3.jpg';
    var data = {
      name: name, cat: cat, isSet: !!F.isSet.checked, hidePrice: hidePrice, price: hidePrice ? Math.max(0, Math.round(price) || 0) : Math.round(price), img: img,
      badge: F.badge.value.trim(), badgeStyle: F.badgeStyle.value, desc: F.desc.value.trim(), sizes: sizes
    };
    var wasEdit = !!state.editId, editId = state.editId;
    var req = wasEdit ? api('PUT', '/admin/products/' + encodeURIComponent(editId), data) : api('POST', '/admin/products', data);
    req.then(function (d) {
      state.products = d.products || state.products;
      state.cart = state.cart.filter(function (it) { var cp = findProduct(it.id); return cp && !cp.hidePrice; }); saveCart(); updateCounts();
      toast(wasEdit ? 'تم تعديل المنتج — هيظهر لكل العملاء على طول' : 'تمت إضافة المنتج — هيظهر لكل العملاء على طول');
      closeModal(); renderAdmin();
    }).catch(function (e) { toast(e.message || 'ماحفظش، جرّبي تاني'); });
  }

  function deleteProduct(id) {
    var p = findProduct(id); if (!p) return;
    if (!window.confirm('تحذفي المنتج «' + p.name + '»؟ هيختفي من المتجر لكل العملاء.')) return;
    api('DELETE', '/admin/products/' + encodeURIComponent(id)).then(function (d) {
      state.products = d.products || state.products;
      state.cart = state.cart.filter(function (it) { return it.id !== id; });
      state.wish = state.wish.filter(function (w) { return w !== id; });
      saveCart(); updateCounts();
      toast('تم حذف المنتج'); renderAdmin();
    }).catch(function (e) { toast(e.message || 'ماحذفش، جرّبي تاني'); });
  }

  /* ---------- modal ---------- */
  function openModal(html) {
    var m = $('#modal');
    m.innerHTML = '<div class="modal" role="dialog" aria-modal="true">' + html + '</div>';
    m.classList.add('open'); document.body.classList.add('has-modal');
  }
  function closeModal() {
    var m = $('#modal'); if (!m) return;
    m.classList.remove('open'); m.innerHTML = '';
    document.body.classList.remove('has-modal');
    state.modalImg = ''; state.editId = null;
  }

  /* ---------- wishlist ---------- */
  function toggleWish(id) {
    var p = findProduct(id); if (!p) return;
    if (!state.user) { toast('سجّلي دخولك الأول علشان نحفظ المفضلة في حسابك'); location.hash = '#/account?next=wishlist'; return; }
    var i = state.wish.indexOf(id), added;
    if (i > -1) { state.wish.splice(i, 1); added = false; } else { state.wish.push(id); added = true; }
    saveWish(); updateCounts();
    $$('[data-action="wish"][data-id="' + id + '"]').forEach(function (b) {
      b.classList.toggle('on', added); b.setAttribute('aria-pressed', String(added));
    });
    toast(added ? 'اتضاف «' + p.name + '» للمفضلة' : 'اتشال من المفضلة');
    if (parseRoute()[0] === 'wishlist') renderWishlist();
  }

  /* ---------- router ---------- */
  function parseRoute() {
    var h = location.hash.replace(/^#\/?/, '').split('?')[0];
    return h.split('/').filter(Boolean);
  }

  function highlightNav(view) {
    var key = view;
    if (['product', 'wishlist', 'cart', 'order', 'orders'].indexOf(view) > -1) key = (view === 'orders') ? '' : 'shop';
    if (view === 'home' || view === 'admin') key = view === 'home' ? 'home' : '';
    $$('[data-nav]').forEach(function (a) { a.classList.toggle('active', a.getAttribute('data-nav') === key); });
  }

  function closeMobile() {
    var mm = $('#mobileMenu'), b = $('#burger');
    if (mm) mm.classList.remove('open');
    if (b) { b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', 'فتح القائمة'); }
  }

  function onRoute() {
    var p = parseRoute();
    var view = p[0] || 'home';
    state.pdp = { size: '', qty: 1 };
    if (view === 'home') renderHome();
    else if (view === 'shop') {
      var c = p[1] || 'all';
      state.shop.cat = ['all', 'baby', 'kids', 'set'].indexOf(c) > -1 ? c : 'all';
      renderShop();
    }
    else if (view === 'product') renderProduct(p[1]);
    else if (view === 'cart') renderCart();
    else if (view === 'wishlist') renderWishlist();
    else if (view === 'orders') renderOrders();
    else if (view === 'order') renderOrderDone(p[1]);
    else if (view === 'about') renderAbout();
    else if (view === 'contact') renderContact();
    else if (view === 'account') renderAccount();
    else if (view === 'admin') renderAdmin();
    else renderHome();
    highlightNav(view);
    updateCounts();
    closeMobile();
    window.scrollTo(0, 0);
  }
  function renderHome() { setApp(homeView()); }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-action]');
    if (!el) return;
    var a = el.getAttribute('data-action');

    if (a === 'go-cat') {
      var gc = el.getAttribute('data-cat') || 'all', gq = el.getAttribute('data-q') || '';
      state.shop.q = gc === 'search' ? gq : '';
      state.shop.cat = ['baby', 'kids', 'set'].indexOf(gc) > -1 ? gc : 'all';
      var gTarget = gc === 'baby' || gc === 'kids' || gc === 'set' ? '#/shop/' + gc : '#/shop';
      if (location.hash === gTarget) renderShop(); else location.hash = gTarget;
    }
    else if (a === 'wish') { toggleWish(el.getAttribute('data-id')); }
    else if (a === 'add') {
      var p = findProduct(el.getAttribute('data-id')); if (!p) return;
      if (p.soldOut) { toast('المنتج ده نفذ المخزون'); return; }
      if (p.hidePrice) { toast('السعر بيتحدد على واتساب'); return; }
      addToCart(p.id, p.sizes[0], 1);
      toast('اتضاف «' + p.name + '» للسلة — تقدري تغيّري المقاس من السلة');
    }
    else if (a === 'shop-cat') { location.hash = '#/shop/' + el.getAttribute('data-cat'); }
    else if (a === 'shop-reset') {
      state.shop = { q: '', cat: 'all', sort: 'new' };
      if (location.hash === '#/shop' || location.hash === '#/shop/') renderShop(); else location.hash = '#/shop';
    }
    else if (a === 'pdp-size') { state.pdp.size = el.getAttribute('data-size'); updPdp(); }
    else if (a === 'pdp-qty') {
      state.pdp.qty = Math.min(20, Math.max(1, state.pdp.qty + Number(el.getAttribute('data-delta'))));
      updPdp();
    }
    else if (a === 'pdp-add') {
      var pd = findProduct(el.getAttribute('data-id')); if (!pd) return;
      if (pd.soldOut) { toast('المنتج ده نفذ المخزون'); return; }
      if (pd.hidePrice) { toast('السعر بيتحدد على واتساب'); return; }
      addToCart(pd.id, state.pdp.size || pd.sizes[0], state.pdp.qty);
      toast('اتضاف للسلة (' + state.pdp.qty + ') — ' + pd.name);
    }
    else if (a === 'cart-qty') {
      var id = el.getAttribute('data-id'), sz = el.getAttribute('data-size'), d = Number(el.getAttribute('data-delta'));
      for (var i = 0; i < state.cart.length; i++) {
        if (state.cart[i].id === id && state.cart[i].size === sz) {
          state.cart[i].qty = Math.min(20, state.cart[i].qty + d);
          if (state.cart[i].qty <= 0) state.cart.splice(i, 1);
          break;
        }
      }
      saveCart(); updateCounts(); renderCart();
    }
    else if (a === 'cart-remove') {
      var rid = el.getAttribute('data-id'), rsz = el.getAttribute('data-size');
      state.cart = state.cart.filter(function (it) { return !(it.id === rid && it.size === rsz); });
      saveCart(); updateCounts(); renderCart(); toast('اتشال من السلة');
    }
    else if (a === 'auth-tab') { location.hash = el.getAttribute('data-mode') === 'register' ? '#/account?mode=register' : '#/account'; }
    else if (a === 'admin-tab') { state.adminTab = el.getAttribute('data-tab'); renderAdmin(); }
    else if (a === 'set-sub') { state.setSub = el.getAttribute('data-sub'); renderAdmin(); }
    else if (a === 'card-add') {
      var cbox = $('#homeCards'); if (cbox) cbox.insertAdjacentHTML('beforeend', cardEditHtml({}));
    }
    else if (a === 'card-del') {
      var crow = el.closest('[data-card]'); if (crow && crow.parentNode) crow.parentNode.removeChild(crow);
    }
    else if (a === 'prod-new') { openProductModal(); }
    else if (a === 'prod-hide') {
      var hp = findProduct(el.getAttribute('data-id')); if (!hp) return;
      api('PUT', '/admin/products/' + encodeURIComponent(hp.id) + '/availability', { hidden: !hp.hidden }).then(function (d) {
        state.products = d.products || state.products;
        toast(hp.hidden ? 'المنتج بقى ظاهر للعملاء ✓' : 'المنتج اتخفى من الموقع ✓');
        renderAdmin();
      }).catch(function (e) { toast(e.message || 'ماحصلش، جرّبي تاني'); });
    }
    else if (a === 'prod-hideprice') {
      var hpp = findProduct(el.getAttribute('data-id')); if (!hpp) return;
      api('PUT', '/admin/products/' + encodeURIComponent(hpp.id) + '/availability', { hidePrice: !hpp.hidePrice }).then(function (d) {
        state.products = d.products || state.products;
        state.cart = state.cart.filter(function (it) { var cp = findProduct(it.id); return cp && !cp.hidePrice; }); saveCart(); updateCounts();
        toast(hpp.hidePrice ? 'السعر رجع يظهر للعملاء ✓' : 'السعر اتخفي — هيظهر «السعر عند الطلب» ✓');
        renderAdmin();
      }).catch(function (e) { toast(e.message || 'ماحصلش، جرّبي تاني'); });
    }
    else if (a === 'prod-soldout') {
      var sp = findProduct(el.getAttribute('data-id')); if (!sp) return;
      api('PUT', '/admin/products/' + encodeURIComponent(sp.id) + '/availability', { soldOut: !sp.soldOut }).then(function (d) {
        state.products = d.products || state.products;
        toast(sp.soldOut ? 'المنتج رجع متاح ✓' : 'اتكتب على المنتج: نفذ المخزون ✓');
        renderAdmin();
      }).catch(function (e) { toast(e.message || 'ماحصلش، جرّبي تاني'); });
    }
    else if (a === 'prod-edit') { openProductModal(el.getAttribute('data-id')); }
    else if (a === 'prod-del') { deleteProduct(el.getAttribute('data-id')); }
    else if (a === 'prod-reset') {
      if (!window.confirm('ترجّعي المنتجات للشكل الافتراضي؟ أي منتج ضفته أو عدّلته هيختفي لكل العملاء.')) return;
      api('POST', '/admin/products/reset').then(function (d) {
        state.products = d.products || [];
        state.cart = []; state.wish = [];
        saveCart(); updateCounts(); toast('رجعت المنتجات الافتراضية'); renderAdmin();
      }).catch(function (e) { toast(e.message || 'ماحصلش، جرّبي تاني'); });
    }
    else if (a === 'order-del') {
      var no = el.getAttribute('data-no');
      if (!window.confirm('تحذفي الطلب ' + no + '؟')) return;
      api('DELETE', '/admin/orders/' + encodeURIComponent(no)).then(function () { toast('تم حذف الطلب'); renderAdmin(); }).catch(function (e) { toast(e.message || 'ماحذفش، جرّبي تاني'); });
    }
    else if (a === 'logout') {
      api('POST', '/auth/logout').then(function () {
        state.user = null; state.adminOrders = []; state.adminStats = null; state.admins = null; state.adminCustomers = null;
        return refresh();
      }).then(function () {
        toast('خرجتي من الحساب');
        var rv = parseRoute()[0];
        if (rv === 'account') onRoute(); else location.hash = '#/';
      }).catch(function () { location.reload(); });
    }
    else if (a === 'recovery-new') {
      if ((state.recoveryExists || state.recoveryLink) && !window.confirm('لو عملتي رابط جديد، الرابط القديم هيتوقف. تحبي تكملي؟')) return;
      api('POST', '/admin/recovery-link').then(function (d) {
        state.recoveryLink = location.origin + '/#/account?mode=recover-link&key=' + encodeURIComponent(d.token);
        state.recoveryExists = true;
        var rbox = document.getElementById('recoveryBox');
        if (rbox) rbox.innerHTML = recoveryBoxHtml();
        toast('اتعمل رابط الاسترجاع ✓ انسخيه واحفظيه');
      }).catch(function (e) { toast(e.message || 'ماحصلش، جرّبي تاني'); });
    }
    else if (a === 'recovery-copy') {
      var rInp = $('#recoveryLinkInput');
      if (rInp) {
        rInp.select(); rInp.setSelectionRange(0, rInp.value.length);
        var done = false;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(rInp.value).then(function () { toast('اتنسخ الرابط ✓'); }, function () { try { done = document.execCommand('copy'); } catch (er) {} toast(done ? 'اتنسخ الرابط ✓' : 'انسخيه بإيدك من الخانة'); });
        } else {
          try { done = document.execCommand('copy'); } catch (er) {}
          toast(done ? 'اتنسخ الرابط ✓' : 'انسخيه بإيدك من الخانة');
        }
      }
    }
    else if (a === 'forgot-restart') { state.recoverEmail = ''; onRoute(); }
    else if (a === 'cust-edit') { openCustomerModal(el.getAttribute('data-id')); }
    else if (a === 'cust-pass') { openCustomerPassModal(el.getAttribute('data-id')); }
    else if (a === 'cust-del') {
      var cid = el.getAttribute('data-id'), cobj = findCustomer(cid);
      if (!window.confirm('تحذفي حساب ' + (cobj ? cobj.name : '') + '؟ الحساب هيتشال ومش هيقدر يدخل تاني، والطلبات القديمة هتفضل محفوظة في «الطلبات».')) return;
      api('DELETE', '/admin/customers/' + encodeURIComponent(cid)).then(function () {
        state.adminCustomers = (state.adminCustomers || []).filter(function (x) { return x.id !== cid; });
        toast('اتحذف حساب العميل');
        renderAdmin();
      }).catch(function (e) { toast(e.message || 'ماحذفش، جرّبي تاني'); });
    }
    else if (a === 'modal-close') { closeModal(); }
  });

  document.addEventListener('change', function (e) {
    var t = e.target;
    if (!t || !t.getAttribute) return;
    if (t.id === 'shopSort') { state.shop.sort = t.value; renderShopGrid(); }
    else if (t.hasAttribute('data-card-file')) {
      var cf = t.files && t.files[0]; if (!cf) return;
      var cbox = t.closest('[data-card]'); if (!cbox) return;
      if (cf.size > 15 * 1024 * 1024) { toast('الصورة كبيرة — جرّبي صورة أصغر من 15 ميجا'); t.value = ''; return; }
      toast('جاري تجهيز الصورة…');
      shrinkCardImage(cf, function (url) {
        t.value = '';
        if (!url) { toast('الصورة دي كبيرة أو مش واضحة — جرّبي صورة تانية'); return; }
        var hid = cbox.querySelector('[data-card-field="img"]'); if (hid) hid.value = url;
        var u = cbox.querySelector('[data-card-url]'); if (u) u.value = '';
        var pv = cbox.querySelector('[data-card-prev]'); if (pv) pv.src = url;
        toast('الصورة جاهزة ✓ متنسيش تضغطي «حفظ الإعدادات»');
      });
    }
    else if (t.name === 'deliveryQuote' && t.closest('#settingsForm')) {
      $$('[data-delivery-field]', t.closest('#settingsForm')).forEach(function (el) { el.style.display = t.checked ? 'none' : ''; });
    }
    else if (t.hasAttribute('data-cart-size')) {
      var id = t.getAttribute('data-id'), oldSize = t.getAttribute('data-size'), newSize = t.value;
      var item = null;
      for (var i = 0; i < state.cart.length; i++) if (state.cart[i].id === id && state.cart[i].size === oldSize) { item = state.cart[i]; break; }
      if (!item) return;
      var other = null;
      for (var j = 0; j < state.cart.length; j++) if (state.cart[j] !== item && state.cart[j].id === id && state.cart[j].size === newSize) { other = state.cart[j]; break; }
      if (other) { other.qty = Math.min(20, other.qty + item.qty); state.cart = state.cart.filter(function (x) { return x !== item; }); }
      else item.size = newSize;
      saveCart(); updateCounts(); renderCart();
    }
    else if (t.hasAttribute('data-order-status')) {
      var no = t.getAttribute('data-no'), st = t.value;
      api('PATCH', '/admin/orders/' + encodeURIComponent(no), { status: st }).then(function () {
        state.adminOrders.forEach(function (o) { if (o.no === no) o.status = st; });
        if (state.adminStats) {
          state.adminStats.newCount = state.adminOrders.filter(function (o) { return o.status === 'new'; }).length;
          state.adminStats.sales = state.adminOrders.filter(function (o) { return o.status !== 'cancelled'; }).reduce(function (a, o) { return a + Number(o.total || 0); }, 0);
        }
        toast('حالة الطلب بقت: ' + (STATUS[st] || st) + ' — هتظهر للعميلة');
        renderAdmin();
      }).catch(function (e) { toast(e.message || 'ماتغيرتش، جرّبي تاني'); renderAdmin(); });
    }
  });

  var searchTimer;
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t && t.id === 'shopSearch') {
      state.shop.q = t.value;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(function () {
        renderShopGrid();
        var inp = $('#shopSearch'); if (inp && document.activeElement !== inp) inp.value = state.shop.q;
      }, 140);
    }
    else if (t && t.hasAttribute && t.hasAttribute('data-card-url')) {
      var cbox2 = t.closest('[data-card]'); if (!cbox2) return;
      var hid2 = cbox2.querySelector('[data-card-field="img"]');
      if (hid2 && hid2.value.indexOf('data:') === 0) hid2.value = '';
      var pv2 = cbox2.querySelector('[data-card-prev]');
      if (pv2 && t.value.trim()) pv2.src = t.value.trim();
    }
  });

  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || !f.id) return;
    if (f.id === 'checkoutForm') { e.preventDefault(); placeOrder(f); }
    else if (f.id === 'setupForm') {
      e.preventDefault();
      var stF = f.elements, stErr = $('#setupErr'); stErr.style.display = 'none';
      var stBad = false;
      function stmk(field, ok, msg) { var el = stF[field].closest('.field'); el.classList.toggle('bad', !ok); el.querySelector('.err').textContent = ok ? '' : msg; if (!ok) stBad = true; }
      var stCode = stF.code.value.trim(), stName = stF.name.value.trim(), stEmail = stF.email.value.trim(), stPass = stF.password.value;
      stmk('code', stCode.length >= 4, 'اكتبي كود التفعيل');
      stmk('name', stName.length >= 2, 'اكتبي اسمك');
      stmk('email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(stEmail), 'اكتبي إيميل صحيح');
      stmk('password', stPass.length >= 6, 'كلمة السر لازم 6 على الأقل');
      stmk('password2', stPass.length >= 6 && stF.password2.value === stPass, 'كلمتا السر مش متطابقتين');
      if (stBad) { toast('راجعي الحقول الغلط'); return; }
      api('POST', '/admin/setup', { code: stCode, name: stName, email: stEmail, password: stPass }).then(function (d) {
        state.user = d.user;
        toast('اتعمل الحساب 🌿');
        return refresh();
      }).then(function () { afterAuth('admin'); })
        .catch(function (er) {
        var fl = er.field && stF[er.field] ? stF[er.field].closest('.field') : null;
        if (fl) { fl.classList.add('bad'); fl.querySelector('.err').textContent = er.message; }
        stErr.textContent = er.message || 'الحساب ماتعملش، جرّبي تاني'; stErr.style.display = 'block';
      });
    }
    else if (f.id === 'loginForm') {
      e.preventDefault();
      var errEl = $('#loginErr'); errEl.style.display = 'none';
      api('POST', '/auth/login', { email: f.elements.email.value.trim(), password: f.elements.password.value }).then(function (d) {
        state.user = d.user;
        toast('أهلًا بيكي ' + d.user.name + ' 🌿');
        return refresh();
      }).then(function () { afterAuth(hashQuery('next')); })
        .catch(function (er) { errEl.textContent = er.message || 'الدخول ماحصلش، جرّبي تاني'; errEl.style.display = 'block'; });
    }
    else if (f.id === 'forgotForm') {
      e.preventDefault();
      var fgF = f.elements, fgErr = $('#forgotErr'); fgErr.style.display = 'none';
      var fgEmail = fgF.email.value.trim(), fgField = fgF.email.closest('.field');
      fgField.classList.remove('bad');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fgEmail)) { fgField.classList.add('bad'); return; }
      var fgBtn = $('#forgotBtn'); if (fgBtn) { fgBtn.disabled = true; fgBtn.textContent = 'جاري الإرسال…'; }
      api('POST', '/auth/forgot', { email: fgEmail }).then(function () {
        state.recoverEmail = fgEmail;
        toast('بعتنالك الكود على الإيميل ✓');
        onRoute();
      }).catch(function (er) {
        if (fgBtn) { fgBtn.disabled = false; fgBtn.textContent = 'ابعتلي الكود'; }
        if (er.field === 'email') fgField.classList.add('bad');
        fgErr.textContent = er.message || 'مابعتش، جرّبي تاني'; fgErr.style.display = 'block';
      });
    }
    else if (f.id === 'resetForm') {
      e.preventDefault();
      var rsF = f.elements, rsErr = $('#resetErr'); rsErr.style.display = 'none';
      var rsBad = false;
      function rmk2(field, ok, msg) { var el = rsF[field].closest('.field'); el.classList.toggle('bad', !ok); el.querySelector('.err').textContent = ok ? '' : msg; if (!ok) rsBad = true; }
      rmk2('code', /^\d{6}$/.test(rsF.code.value.trim()), 'اكتبي الكود الـ 6 أرقام');
      rmk2('password', rsF.password.value.length >= 6, 'كلمة السر لازم 6 على الأقل');
      rmk2('password2', rsF.password.value.length >= 6 && rsF.password2.value === rsF.password.value, 'كلمتا السر مش متطابقتين');
      if (rsBad) { toast('راجعي الحقول الغلط'); return; }
      api('POST', '/auth/reset', { email: state.recoverEmail, code: rsF.code.value.trim(), password: rsF.password.value }).then(function () {
        state.recoverEmail = '';
        toast('اتغيرت كلمة السر ✓ ادخلي بيها دلوقتي');
        location.hash = '#/account?next=admin';
      }).catch(function (er) {
        if (er.field === 'code') { var cf = rsF.code.closest('.field'); cf.classList.add('bad'); cf.querySelector('.err').textContent = er.message; }
        rsErr.textContent = er.message || 'ماحصلش، جرّبي تاني'; rsErr.style.display = 'block';
      });
    }
    else if (f.id === 'linkRecoverForm') {
      e.preventDefault();
      var lrF = f.elements, lrErr = $('#linkErr'); lrErr.style.display = 'none';
      var lrBad = false;
      function lmk(field, ok, msg) { var el = lrF[field].closest('.field'); el.classList.toggle('bad', !ok); el.querySelector('.err').textContent = ok ? '' : msg; if (!ok) lrBad = true; }
      lmk('password', lrF.password.value.length >= 6, 'كلمة السر لازم 6 على الأقل');
      lmk('password2', lrF.password.value.length >= 6 && lrF.password2.value === lrF.password.value, 'كلمتا السر مش متطابقتين');
      if (lrBad) { toast('راجعي الحقول الغلط'); return; }
      api('POST', '/auth/recover-link', { key: hashQuery('key'), password: lrF.password.value }).then(function (d) {
        toast('اتغيرت كلمة السر ✓ ادخلي بإيميل ' + (d.email || '') + ' والكلمة الجديدة');
        location.hash = '#/account?next=admin';
      }).catch(function (er) {
        if (er.field === 'password') { var pf = lrF.password.closest('.field'); pf.classList.add('bad'); pf.querySelector('.err').textContent = er.message; }
        lrErr.textContent = er.message || 'ماحصلش، جرّبي تاني'; lrErr.style.display = 'block';
      });
    }
    else if (f.id === 'recoverForm') {
      e.preventDefault();
      var rF = f.elements, rErr = $('#recoverErr'); rErr.style.display = 'none';
      var rBad = false;
      function rmk(field, ok, msg) { var el = rF[field].closest('.field'); el.classList.toggle('bad', !ok); el.querySelector('.err').textContent = ok ? '' : msg; if (!ok) rBad = true; }
      rmk('code', rF.code.value.trim().length >= 4, 'اكتبي كود التفعيل');
      rmk('password', rF.password.value.length >= 6, 'كلمة السر لازم 6 على الأقل');
      rmk('password2', rF.password.value.length >= 6 && rF.password2.value === rF.password.value, 'كلمتا السر مش متطابقتين');
      if (rBad) { toast('راجعي الحقول الغلط'); return; }
      api('POST', '/admin/recover', { code: rF.code.value.trim(), password: rF.password.value }).then(function () {
        toast('اتغيرت كلمة السر ✓ ادخلي بيها دلوقتي');
        var nc = $('#rcCode'); if (nc) nc.value = '';
        rF.password.value = ''; rF.password2.value = '';
        location.hash = '#/account?next=admin';
      }).catch(function (er) {
        if (er.field === 'code') { var c = rF.code.closest('.field'); c.classList.add('bad'); c.querySelector('.err').textContent = er.message; }
        rErr.textContent = er.message || 'ماحصلش، جرّبي تاني'; rErr.style.display = 'block';
      });
    }
    else if (f.id === 'registerForm') {
      e.preventDefault();
      var F = f.elements, name = F.name.value.trim(), email = F.email.value.trim(), phone = F.phone.value.replace(/[\s\-]/g, ''), password = F.password.value;
      var bad = false;
      function rmark(field, ok, msg) { var el = F[field].closest('.field'); el.classList.toggle('bad', !ok); el.querySelector('.err').textContent = ok ? '' : msg; if (!ok) bad = true; }
      rmark('name', name.length >= 2, 'اكتبي اسمك');
      rmark('email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email), 'اكتبي إيميل صحيح');
      rmark('phone', /^01[0125][0-9]{8}$/.test(phone), 'اكتبي رقم موبايل مصري صحيح (11 رقم)');
      rmark('password', password.length >= 6, 'كلمة السر لازم 6 على الأقل');
      if (bad) { toast('راجعي البيانات الناقصة'); return; }
      var regErr = $('#registerErr'); regErr.style.display = 'none';
      api('POST', '/auth/register', { name: name, email: email, phone: phone, password: password }).then(function (d) {
        state.user = d.user;
        toast('اتعمل حسابك يا ' + d.user.name + ' 🌿');
        return refresh();
      }).then(function () { afterAuth(hashQuery('next')); })
        .catch(function (er) {
        if (er.status === 409) { rmark('email', false, 'الإيميل ده عليه حساب — سجّلي دخول'); return; }
        regErr.textContent = er.message || 'التسجيل ماحصلش، جرّبي تاني'; regErr.style.display = 'block';
      });
    }
    else if (f.id === 'productForm') { e.preventDefault(); saveProduct(f); }
    else if (f.id === 'settingsForm') { e.preventDefault(); saveSettingsForm(f); }
    else if (f.id === 'customerForm') {
      e.preventDefault();
      var cF = f.elements, cId = f.getAttribute('data-id');
      var cName = cF.name.value.trim(), cEmail = cF.email.value.trim(), cPhone = cF.phone.value.replace(/[\s\-]/g, '');
      var cBad = false;
      function cmark(field, ok) { var el = cF[field].closest('.field'); el.classList.toggle('bad', !ok); if (!ok) cBad = true; }
      $$('#customerForm .field').forEach(function (el) { el.classList.remove('bad'); });
      cmark('name', cName.length >= 2);
      cmark('email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cEmail));
      cmark('phone', !cPhone || /^01[0125][0-9]{8}$/.test(cPhone));
      if (cBad) { toast('راجعي الحقول الغلط'); return; }
      api('PUT', '/admin/customers/' + encodeURIComponent(cId), { name: cName, email: cEmail, phone: cPhone }).then(function (d) {
        var cu = d.customer;
        state.adminCustomers = (state.adminCustomers || []).map(function (x) { return x.id === cId ? Object.assign({}, x, cu) : x; });
        closeModal();
        toast('اتحفظت بيانات العميل ✓');
        renderAdmin();
      }).catch(function (er) {
        if (er.field && cF[er.field]) { var el = cF[er.field].closest('.field'); el.classList.add('bad'); el.querySelector('.err').textContent = er.message || 'راجعي القيمة دي'; }
        toast(er.message || 'ماحفظش، جرّبي تاني');
      });
    }
    else if (f.id === 'customerPassForm') {
      e.preventDefault();
      var pwF = f.elements, pwId = f.getAttribute('data-id'), pwVal = pwF.password.value;
      var pwField = pwF.password.closest('.field'); pwField.classList.remove('bad');
      if (pwVal.length < 6) { pwField.classList.add('bad'); toast('كلمة السر لازم 6 على الأقل'); return; }
      api('POST', '/admin/customers/' + encodeURIComponent(pwId) + '/password', { password: pwVal }).then(function () {
        closeModal();
        toast('اتغيرت كلمة السر ✓ العميل يدخل بيها من جديد');
      }).catch(function (er) {
        pwField.classList.add('bad'); pwField.querySelector('.err').textContent = er.message || 'ماحصلش، جرّبي تاني';
        toast(er.message || 'ماحصلش، جرّبي تاني');
      });
    }
    else if (f.id === 'ownerForm') {
      e.preventDefault();
      var oF = f.elements, oName = oF.name.value.trim(), oEmail = oF.email.value.trim(), oPass = oF.password.value;
      var oBad = false;
      function omark(field, ok) { var el = oF[field].closest('.field'); el.classList.toggle('bad', !ok); if (!ok) oBad = true; }
      $$('#ownerForm .field').forEach(function (el) { el.classList.remove('bad'); });
      omark('name', oName.length >= 2);
      omark('email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(oEmail));
      omark('password', oPass.length >= 6);
      if (oBad) { toast('راجعي الحقول الغلط'); return; }
      api('POST', '/admin/admins', { name: oName, email: oEmail, password: oPass }).then(function (d) {
        state.admins = d.admins || state.admins;
        var box = document.getElementById('ownersBox'); if (box) box.innerHTML = ownersBoxHtml();
        toast('اتضاف حساب صاحب المحل ✓');
      }).catch(function (er) {
        if (er.field && oF[er.field]) { var el = oF[er.field].closest('.field'); el.classList.add('bad'); el.querySelector('.err').textContent = er.message || 'راجعي القيمة دي'; }
        toast(er.message || 'ماحصلش، جرّبي تاني');
      });
    }
    else if (f.id === 'profileForm') {
      e.preventDefault();
      var pF = f.elements, pName = pF.name.value.trim(), pPhone = pF.phone.value.replace(/[\s\-]/g, '');
      var pEmail = pF.email.value.trim(), pCur = pF.currentPassword.value, pNew = pF.newPassword.value;
      var pBad = false;
      function pmark(field, ok) { var el = pF[field].closest('.field'); el.classList.toggle('bad', !ok); if (!ok) pBad = true; }
      $$('#profileForm .field').forEach(function (el) { el.classList.remove('bad'); });
      pmark('name', pName.length >= 2);
      pmark('phone', !pPhone || /^01[0125][0-9]{8}$/.test(pPhone));
      pmark('email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(pEmail));
      pmark('newPassword', !pNew || pNew.length >= 6);
      if (!pBad && (pEmail.toLowerCase() !== String(state.user.email || '').toLowerCase() || pNew) && !pCur) {
        pF.currentPassword.closest('.field').classList.add('bad');
        pF.currentPassword.closest('.field').querySelector('.err').textContent = 'اكتبي كلمة السر الحالية علشان تأكدي التعديل';
        pBad = true;
      }
      if (pBad) { toast('راجعي الحقول الغلط'); return; }
      api('PUT', '/account', { name: pName, phone: pPhone, email: pEmail, currentPassword: pCur, newPassword: pNew }).then(function (d) {
        state.user = d.user || state.user;
        toast('اتحفظت بياناتك ✓');
        return refresh();
      }).then(function () { renderAccount(); }).catch(function (er) {
        var fld = er.field;
        if (fld && pF[fld]) { var el = pF[fld].closest('.field'); el.classList.add('bad'); el.querySelector('.err').textContent = er.message || 'راجعي القيمة دي'; }
        toast(er.message || 'ماحفظش، جرّبي تاني');
      });
    }
    else if (f.id === 'accountForm') {
      e.preventDefault();
      var aF = f.elements, aEmail = aF.email.value.trim(), aPass = aF.password.value, aBad = false;
      function amark(field, ok) { var el = aF[field].closest('.field'); el.classList.toggle('bad', !ok); if (!ok) aBad = true; }
      amark('email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(aEmail));
      amark('password', aPass.length > 0);
      if (aBad) { toast('راجعي الحقول الغلط'); return; }
      api('PUT', '/admin/account', { email: aEmail, password: aPass }).then(function (d) {
        state.user = d.user || state.user;
        toast('اتغير إيميل الدخول ✓ هتدخلي بالإيميل الجديد من دلوقتي');
        renderAdmin();
      }).catch(function (er) {
        if (er.field === 'email') { amark('email', false); aF.email.closest('.field').querySelector('.err').textContent = er.message || 'اكتبي إيميل صحيح'; }
        else if (er.field === 'password') { amark('password', false); aF.password.closest('.field').querySelector('.err').textContent = er.message || 'كلمة السر الحالية غلط'; }
        toast(er.message || 'ماتغيرش، جرّبي تاني');
      });
    }
  });

  /* ---------- tooltips (function labels above icon buttons) ---------- */
  var tipEl = null, tipFor = null;
  function tipShow(target) {
    var text = target.getAttribute('data-tip'); if (!text) return;
    if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'tip-float'; tipEl.setAttribute('role', 'tooltip'); document.body.appendChild(tipEl); }
    tipFor = target; tipEl.textContent = text; tipEl.classList.add('show');
    var r = target.getBoundingClientRect(), t = tipEl.getBoundingClientRect(), gap = 8, pad = 8;
    var left = r.left + r.width / 2 - t.width / 2;
    if (left < pad) left = pad; if (left + t.width > window.innerWidth - pad) left = window.innerWidth - pad - t.width;
    var top = r.top - t.height - gap;
    if (top < pad) top = r.bottom + gap;
    tipEl.style.left = Math.round(left) + 'px'; tipEl.style.top = Math.round(top) + 'px';
  }
  function tipHide() { tipFor = null; if (tipEl) tipEl.classList.remove('show'); }
  document.addEventListener('mouseover', function (e) { var t = e.target.closest ? e.target.closest('[data-tip]') : null; if (t && t !== tipFor) tipShow(t); });
  document.addEventListener('mouseout', function (e) { var t = e.target.closest ? e.target.closest('[data-tip]') : null; if (t && t === tipFor && !(e.relatedTarget && t.contains(e.relatedTarget))) tipHide(); });
  document.addEventListener('focusin', function (e) { var t = e.target.closest ? e.target.closest('[data-tip]') : null; if (t) tipShow(t); });
  document.addEventListener('focusout', function (e) { var t = e.target.closest ? e.target.closest('[data-tip]') : null; if (t) tipHide(); });
  document.addEventListener('click', function () { tipHide(); });
  window.addEventListener('scroll', tipHide, true);
  window.addEventListener('resize', tipHide);

  /* ---------- init ---------- */
  function init() {
    var header = $('#siteHeader');
    var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    var burger = $('#burger'), mm = $('#mobileMenu');
    burger.addEventListener('click', function () {
      var open = mm.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    });
    mm.addEventListener('click', function (e) { if (e.target.closest('a')) closeMobile(); });

    var modal = $('#modal');
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('open')) closeModal(); });

    window.addEventListener('hashchange', onRoute);
    api('POST', '/visit').catch(function () {});
    setApp('<div class="boot">جاري تحميل المتجر…</div>');
    refresh().then(function () { onRoute(); }).catch(function () {
      state.settings = Object.assign({}, D.settings);
      state.products = clone(D.products);
      applySettings(); updateCounts();
      setApp('<div class="wrap">' + emptyHtml(IC.bag, 'مش قادرين نوصل للمتجر', 'اتأكدي من الاتصال بالنت وجرّبي تحديث الصفحة.', '<button class="btn btn-brown" type="button" onclick="location.reload()">تحديث الصفحة</button>') + '</div>');
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
