// =====================================================================
// Nabta (نبته) store backend — Cloudflare Worker on Freebuff Sites
// Serves the static storefront (env.ASSETS) plus a small JSON API:
//   customers: register / login / my orders / wishlist
//   orders:    saved in D1, shop gets an email notification
//   admin:     dashboard login, products, orders, settings, image upload (R2)
// =====================================================================

const CATEGORIES = { baby: 'مواليد وبيبي', kids: 'أطفال' };
const SIZES = {
  baby: ['0-3 شهور', '3-6 شهور', '6-12 شهر', '12-18 شهر'],
  kids: ['2-3 سنين', '3-4 سنين', '4-5 سنين', '5-6 سنين', '6-7 سنين']
};
const DEFAULT_SIZE_GUIDE = [
  ['حديثي الولادة', 'أول شهر', '50 – 56 سم'],
  ['0-3 شهور', '1 – 3 شهور', '56 – 62 سم'],
  ['3-6 شهور', '3 – 6 شهور', '62 – 68 سم'],
  ['6-12 شهر', '6 – 12 شهر', '68 – 80 سم'],
  ['12-18 شهر', 'سنة – سنة ونص', '80 – 86 سم'],
  ['2-3 سنين', 'سنتين – 3 سنين', '86 – 98 سم'],
  ['3-5 سنين', '3 – 5 سنين', '98 – 110 سم'],
  ['5-7 سنين', '5 – 7 سنين', '110 – 122 سم']
];
const DEFAULT_HOME_CARDS = [
  { title: 'مواليد وبيبي', desc: 'أفرولات وأطقم وفستان ناعمة', tag: 'من 0 لـ 18 شهر', img: 'assets/p1.jpg', target: 'baby', q: '' },
  { title: 'أطفال', desc: 'تيشيرتات وأطقم مريحة', tag: 'من سنتين لـ 7 سنين', img: 'assets/p5.jpg', target: 'kids', q: '' },
  { title: 'أطقم كاملة', desc: 'طقم كامل بمقاس واحد', tag: 'جاهز للهدية', img: 'assets/p4.jpg', target: 'set', q: '' }
];
const DEFAULT_SETTINGS = {
  phone: '01093542346', wa: '201093542346', ig: 'nabtakids',
  delivery: '50', freeOver: '1000', deliveryQuote: '', fb: '', notifyEmail: '', recoverHash: '',
  sizeGuide: JSON.stringify(DEFAULT_SIZE_GUIDE),
  homeCards: JSON.stringify(DEFAULT_HOME_CARDS)
};
function cleanHomeCards(v) {
  let list = v;
  if (typeof v === 'string') { try { list = JSON.parse(v); } catch (e) { list = null; } }
  if (!Array.isArray(list)) return null;
  const targets = ['all', 'baby', 'kids', 'set', 'search'];
  return list.map(c => {
    c = c && typeof c === 'object' ? c : {};
    const s = (x, n) => String(x == null ? '' : x).trim().slice(0, n);
    const rawImg = String(c.img == null ? '' : c.img).trim();
    const img = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(rawImg)
      ? (rawImg.length <= 360000 ? rawImg : '')
      : rawImg.slice(0, 200);
    return {
      title: s(c.title, 40), desc: s(c.desc, 70), tag: s(c.tag, 24), img: img,
      target: targets.indexOf(c.target) > -1 ? c.target : 'all', q: s(c.q, 40)
    };
  }).filter(c => c.title).slice(0, 12);
}
function cleanSizeGuide(v) {
  let rows = v;
  if (typeof v === 'string') { try { rows = JSON.parse(v); } catch (e) { rows = null; } }
  if (!Array.isArray(rows)) return null;
  const out = rows.map(r => {
    const a = Array.isArray(r) ? r : [r];
    return [0, 1, 2].map(i => String(a[i] == null ? '' : a[i]).trim().slice(0, 40));
  }).filter(r => r[0]);
  return out.slice(0, 30);
}
const DEFAULT_PRODUCTS = [
  { id: 'p1', name: 'طقم بنوتة وردي', cat: 'baby', isSet: 1, price: 420, oldPrice: 0, img: 'assets/p1.jpg', badge: 'الأكثر طلبًا', badgeStyle: '', desc: 'طقم قطعتين مضلّع بخامة قطن ناعمة: بلوزة بأزرار وبنطلون واسع. دافي ومريح ومناسب للبيت والخروج.', sizes: ['0-3 شهور', '3-6 شهور', '6-12 شهر', '12-18 شهر'] },
  { id: 'p2', name: 'أفرول بيبي بيج', cat: 'baby', isSet: 0, price: 380, oldPrice: 0, img: 'assets/p2.jpg', badge: 'جديد', badgeStyle: 'sage', desc: 'أفرول قطعة واحدة بأزرار من تحت وسوستة قدام، برسمة دبدوب لطيفة. مقفول ومريح للبيبي في اللعب والنوم.', sizes: ['0-3 شهور', '3-6 شهور', '6-12 شهر', '12-18 شهر'] },
  { id: 'p3', name: 'فستان بيبي أبيض', cat: 'baby', isSet: 0, price: 450, oldPrice: 0, img: 'assets/p3.jpg', badge: '', badgeStyle: '', desc: 'فستان أبيض بأكمام واسعة وتفصيلة من تحت. شكله بسيط وراقي ومناسب للمناسبات والخروج العائلي.', sizes: ['3-6 شهور', '6-12 شهر', '12-18 شهر'] },
  { id: 'p4', name: 'طقم بيبي أزرق', cat: 'baby', isSet: 1, price: 390, oldPrice: 0, img: 'assets/p4.jpg', badge: '', badgeStyle: '', desc: 'طقم قطعتين بلون أزرق هادي: تيشيرت نص كم وبنطلون مطابق. خامة قطن خفيفة تناسب الصيف والجو المعتدل.', sizes: ['0-3 شهور', '3-6 شهور', '6-12 شهر', '12-18 شهر'] },
  { id: 'p7', name: 'فستان بيبي مطرز', cat: 'baby', isSet: 0, price: 470, oldPrice: 0, img: 'assets/p7.jpg', badge: '', badgeStyle: '', desc: 'فستان أبيض بقصّة واسعة وتفاصيل مطرزة ناعمة. قطعة مميزة للزيارات والصور.', sizes: ['3-6 شهور', '6-12 شهر', '12-18 شهر'] },
  { id: 'p5', name: 'طقم أطفال قطن', cat: 'kids', isSet: 1, price: 340, oldPrice: 0, img: 'assets/p5.jpg', badge: 'بيتطلب كتير', badgeStyle: 'pink', desc: 'تيشيرت أبيض بخطوط خفيفة وبنطلون أخضر فاتح بنفس الخامة. مناسب للبيت والنادي والمدرسة.', sizes: ['2-3 سنين', '3-4 سنين', '4-5 سنين', '5-6 سنين'] },
  { id: 'p6', name: 'طقم أطفال أصفر', cat: 'kids', isSet: 1, price: 330, oldPrice: 0, img: 'assets/p6.jpg', badge: '', badgeStyle: '', desc: 'طقم أصفر هادي بأزرار قدام وبنطلون مطابق. لون مبهج وخامة مريحة طوال اليوم.', sizes: ['2-3 سنين', '3-4 سنين', '4-5 سنين'] },
  { id: 'p8', name: 'طقم أطفال أبيض × أخضر', cat: 'kids', isSet: 1, price: 350, oldPrice: 0, img: 'assets/p8.jpg', badge: '', badgeStyle: '', desc: 'تيشيرت أبيض منقّط وبنطلون أخضر فاتح بنفس الخامة. طقم عملي وسهل التنسيق.', sizes: ['3-4 سنين', '4-5 سنين', '5-6 سنين', '6-7 سنين'] }
];
const STATUSES = ['new', 'confirmed', 'shipped', 'done', 'cancelled'];
const COOKIE = 'nabta_sid';
const SESSION_DAYS = 30;

/* ------------------------------ helpers ------------------------------ */
const enc = new TextEncoder();
const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), {
  status, headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, headers)
});
const err = (message, status = 400, extra = {}) => json(Object.assign({ error: message }, extra), status);
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
const money = n => Number(n || 0).toLocaleString('en-US');
const nowIso = () => new Date().toISOString();
function b64url(bytes) {
  let s = ''; const a = new Uint8Array(bytes);
  for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
function unhex(h) { const a = new Uint8Array(h.length / 2); for (let i = 0; i < a.length; i++) a[i] = parseInt(h.substr(i * 2, 2), 16); return a; }
async function sha256(s) { return hex(await crypto.subtle.digest('SHA-256', enc.encode(s))); }
async function hashPassword(pw) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256);
  return 'pbkdf2$100000$' + hex(salt) + '$' + hex(bits);
}
async function verifyPassword(pw, stored) {
  const parts = String(stored).split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;
  const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: unhex(parts[2]), iterations: Number(parts[1]), hash: 'SHA-256' }, key, 256);
  const a = new Uint8Array(bits), b = unhex(parts[3]);
  if (a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i];
  return d === 0;
}
async function readJson(request) {
  try { const b = await request.json(); return (b && typeof b === 'object') ? b : {}; } catch (e) { return {}; }
}
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^01[0125][0-9]{8}$/;

/* ------------------------------ database ------------------------------ */
let schemaPromise = null;
function ensureSchema(env) {
  if (!schemaPromise) schemaPromise = initDb(env).catch(e => { schemaPromise = null; throw e; });
  return schemaPromise;
}
async function initDb(env) {
  const db = env.DB;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, phone TEXT NOT NULL DEFAULT \'\', pass_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT \'customer\', created_at TEXT NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL, expires_at INTEGER NOT NULL, created_at TEXT NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS products (id TEXT PRIMARY KEY, name TEXT NOT NULL, cat TEXT NOT NULL, is_set INTEGER NOT NULL DEFAULT 0, price INTEGER NOT NULL, old_price INTEGER NOT NULL DEFAULT 0, img TEXT NOT NULL, badge TEXT NOT NULL DEFAULT \'\', badge_style TEXT NOT NULL DEFAULT \'\', desc TEXT NOT NULL DEFAULT \'\', sizes TEXT NOT NULL, sort INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, hidden INTEGER NOT NULL DEFAULT 0, sold_out INTEGER NOT NULL DEFAULT 0)'),
    db.prepare('CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, no TEXT NOT NULL UNIQUE, user_id TEXT NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL, address TEXT NOT NULL, notes TEXT NOT NULL DEFAULT \'\', subtotal INTEGER NOT NULL, delivery INTEGER NOT NULL, total INTEGER NOT NULL, status TEXT NOT NULL DEFAULT \'new\', email_status TEXT NOT NULL DEFAULT \'\', email_to TEXT NOT NULL DEFAULT \'\', created_at TEXT NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS order_items (order_id TEXT NOT NULL, product_id TEXT NOT NULL, name TEXT NOT NULL, price INTEGER NOT NULL, size TEXT NOT NULL, qty INTEGER NOT NULL, img TEXT NOT NULL, pos INTEGER NOT NULL DEFAULT 0)'),
    db.prepare('CREATE TABLE IF NOT EXISTS wishlist (user_id TEXT NOT NULL, product_id TEXT NOT NULL, PRIMARY KEY (user_id, product_id))'),
    db.prepare('CREATE TABLE IF NOT EXISTS settings (k TEXT PRIMARY KEY, v TEXT NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS counters (k TEXT PRIMARY KEY, v INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS password_resets (user_id TEXT PRIMARY KEY, code_hash TEXT NOT NULL, expires_at INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS visits (day TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0)')
  ]);
  for (const [col, def] of [['hidden', 'INTEGER NOT NULL DEFAULT 0'], ['sold_out', 'INTEGER NOT NULL DEFAULT 0'], ['hide_price', 'INTEGER NOT NULL DEFAULT 0']]) {
    try { await db.prepare('ALTER TABLE products ADD COLUMN ' + col + ' ' + def).run(); } catch (e) {}
  }
  await db.batch(Object.entries(DEFAULT_SETTINGS).map(([k, v]) =>
    db.prepare('INSERT OR IGNORE INTO settings (k, v) VALUES (?, ?)').bind(k, String(v))));
  const cnt = await db.prepare('SELECT COUNT(*) AS n FROM products').first();
  if (!cnt || !cnt.n) await insertDefaultProducts(env);
}
async function insertDefaultProducts(env) {
  const db = env.DB, now = nowIso();
  await db.batch(DEFAULT_PRODUCTS.map((p, i) => db.prepare(
    'INSERT INTO products (id, name, cat, is_set, price, old_price, img, badge, badge_style, desc, sizes, sort, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)'
  ).bind(p.id, p.name, p.cat, p.isSet, p.price, p.oldPrice, p.img, p.badge, p.badgeStyle, p.desc, JSON.stringify(p.sizes), i, now)));
}
function productFromRow(r) {
  let sizes = []; try { sizes = JSON.parse(r.sizes || '[]'); } catch (e) {}
  return { id: r.id, name: r.name, cat: r.cat, isSet: !!r.is_set, price: r.price, oldPrice: r.old_price, img: r.img, badge: r.badge, badgeStyle: r.badge_style, desc: r.desc, sizes, hidden: !!r.hidden, soldOut: !!r.sold_out, hidePrice: !!r.hide_price };
}
async function listProducts(env) {
  const { results } = await env.DB.prepare('SELECT * FROM products ORDER BY sort ASC, created_at ASC').all();
  return results.map(productFromRow);
}
async function allSettings(env) {
  const { results } = await env.DB.prepare('SELECT k, v FROM settings').all();
  const out = Object.assign({}, DEFAULT_SETTINGS);
  for (const r of results) out[r.k] = r.v;
  return out;
}
function publicSettings(s) {
  return { phone: s.phone, wa: s.wa, ig: s.ig, fb: s.fb || '', delivery: Number(s.delivery) || 0, freeOver: Number(s.freeOver) || 0, deliveryQuote: s.deliveryQuote === '1', sizeGuide: s.sizeGuide || '', homeCards: s.homeCards || '' };
}
function adminSettings(s) {
  return Object.assign(publicSettings(s), { notifyEmail: s.notifyEmail || '' });
}
function orderOut(o, items) {
  return { no: o.no, date: o.created_at, name: o.name, phone: o.phone, address: o.address, notes: o.notes, subtotal: o.subtotal, delivery: o.delivery, total: o.total, status: o.status, emailStatus: o.email_status || '', items };
}

/* ------------------------------ sessions ------------------------------ */
function cookieFrom(request, name) {
  const h = request.headers.get('Cookie') || '';
  for (const part of h.split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    if (part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return '';
}
async function createSession(env, userId) {
  const token = b64url(crypto.getRandomValues(new Uint8Array(32)));
  const exp = Date.now() + SESSION_DAYS * 864e5;
  await env.DB.prepare('INSERT INTO sessions (token_hash, user_id, expires_at, created_at) VALUES (?,?,?,?)')
    .bind(await sha256(token), userId, exp, nowIso()).run();
  return COOKIE + '=' + token + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=' + (SESSION_DAYS * 86400);
}
const clearCookie = COOKIE + '=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0';
async function currentUser(request, env) {
  const t = cookieFrom(request, COOKIE);
  if (!t) return null;
  const h = await sha256(t);
  const row = await env.DB.prepare('SELECT u.id, u.email, u.name, u.phone, u.role, s.expires_at FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?').bind(h).first();
  if (!row) return null;
  if (row.expires_at < Date.now()) { await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(h).run(); return null; }
  return { id: row.id, email: row.email, name: row.name, phone: row.phone, role: row.role };
}
const publicUser = u => ({ id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role });

/* simple in-memory login throttle: max 12 failures per email per 10 minutes */
const fails = new Map();
function throttled(key) {
  const r = fails.get(key);
  if (!r) return false;
  if (r.until < Date.now()) { fails.delete(key); return false; }
  return r.count >= 12;
}
function noteFail(key) {
  const r = fails.get(key) || { count: 0, until: Date.now() + 10 * 60 * 1000 };
  r.count++; fails.set(key, r);
}
function clearFails(key) { fails.delete(key); }

/* ------------------------------ email ------------------------------ */
async function sendOrderEmail(env, settings, order, customerEmail, origin) {
  const to = String(settings.notifyEmail || '').trim();
  if (!to) return { status: 'skipped', to: '' };
  let provider = null;
  if (env.RESEND_API_KEY) provider = 'resend';
  else if (env.BREVO_API_KEY) provider = 'brevo';
  if (!provider) return { status: 'disabled', to };
  const subject = 'طلب جديد ' + order.no + ' — ' + money(order.total) + ' ج.م';
  const rows = order.items.map((it, i) =>
    '<tr><td style="padding:6px 8px;border-bottom:1px solid #eee">' + (i + 1) + '</td>' +
    '<td style="padding:6px 8px;border-bottom:1px solid #eee">' + esc(it.name) + (it.size ? ' — ' + esc(it.size) : '') + '</td>' +
    '<td style="padding:6px 8px;border-bottom:1px solid #eee">' + it.qty + '</td>' +
    '<td style="padding:6px 8px;border-bottom:1px solid #eee;white-space:nowrap">' + money(it.price * it.qty) + ' ج.م</td></tr>').join('');
  const html =
    '<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;color:#3b2a20;max-width:600px;margin:auto;border:1px solid #eee;border-radius:12px;padding:20px">' +
    '<h2 style="margin:0 0 4px;color:#7A4E32">طلب جديد من موقع نبته 🌿</h2>' +
    '<p style="margin:0 0 14px;font-size:15px">رقم الطلب: <b>' + esc(order.no) + '</b></p>' +
    '<table style="width:100%;border-collapse:collapse;font-size:14px"><thead><tr style="background:#F5ECDF">' +
    '<th style="padding:6px 8px;text-align:right">#</th><th style="padding:6px 8px;text-align:right">المنتج</th>' +
    '<th style="padding:6px 8px;text-align:right">الكمية</th><th style="padding:6px 8px;text-align:right">السعر</th></tr></thead>' +
    '<tbody>' + rows + '</tbody></table>' +
    '<p style="font-size:14px;line-height:1.9;margin:14px 0 0">المجموع: ' + money(order.subtotal) + ' ج.م<br>التوصيل: ' + (order.delivery < 0 ? 'بيتحدد على واتساب' : (order.delivery ? money(order.delivery) + ' ج.م' : 'مجاني')) + '<br><b>الإجمالي: ' + money(order.total) + ' ج.م' + (order.delivery < 0 ? ' (من غير التوصيل)' : '') + '</b></p>' +
    '<hr style="border:none;border-top:1px solid #eee;margin:14px 0">' +
    '<p style="font-size:14px;line-height:1.9;margin:0"><b>' + esc(order.name) + '</b><br>الهاتف: <span dir="ltr">' + esc(order.phone) + '</span>' +
    (customerEmail ? '<br>الإيميل: ' + esc(customerEmail) : '') + '<br>العنوان: ' + esc(order.address) +
    (order.notes ? '<br>ملاحظات: ' + esc(order.notes) : '') + '</p>' +
    '<p style="margin:16px 0 0"><a href="' + esc(origin) + '/#/admin" style="background:#7A4E32;color:#fff;text-decoration:none;padding:9px 18px;border-radius:8px;display:inline-block">افتحي لوحة المتجر</a></p></div>';
  try {
    if (provider === 'resend') {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: env.MAIL_FROM || 'Nabta <onboarding@resend.dev>', to: [to], subject, html, reply_to: customerEmail || undefined })
      });
      if (!res.ok) return { status: 'failed', to };
      return { status: 'sent', to };
    }
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'api-key': env.BREVO_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ sender: { name: 'Nabta', email: env.MAIL_FROM_EMAIL || 'no-reply@nabta.shop' }, to: [{ email: to }], replyTo: customerEmail ? { email: customerEmail } : undefined, subject, htmlContent: html })
    });
    if (!res.ok) return { status: 'failed', to };
    return { status: 'sent', to };
  } catch (e) {
    return { status: 'failed', to };
  }
}

async function sendResetEmail(env, to, code) {
  const subject = 'كود استرجاع كلمة السر — نبته';
  const html =
    '<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;color:#3b2a20;max-width:520px;margin:auto;border:1px solid #eee;border-radius:12px;padding:20px">' +
    '<h2 style="margin:0 0 8px;color:#7A4E32">كود استرجاع كلمة السر</h2>' +
    '<p style="font-size:15px;line-height:1.9;margin:0 0 12px">اكتبي الكود ده في صفحة استرجاع كلمة السر على الموقع:</p>' +
    '<p style="font-size:32px;letter-spacing:8px;font-weight:bold;text-align:center;margin:14px 0;background:#F5ECDF;border-radius:10px;padding:12px" dir="ltr">' + esc(code) + '</p>' +
    '<p style="font-size:13px;color:#8a6a55;line-height:1.8;margin:0">الكود صالح لمدة 15 دقيقة. لو مش انتي اللي طلبتي الكود، تجاهلي الرسالة.</p></div>';
  try {
    if (env.RESEND_API_KEY) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: env.MAIL_FROM || 'Nabta <onboarding@resend.dev>', to: [to], subject, html })
      });
      return { status: res.ok ? 'sent' : 'failed', to };
    }
    if (env.BREVO_API_KEY) {
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: { 'api-key': env.BREVO_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ sender: { name: 'Nabta', email: env.MAIL_FROM_EMAIL || 'no-reply@nabta.shop' }, to: [{ email: to }], subject, htmlContent: html })
      });
      return { status: res.ok ? 'sent' : 'failed', to };
    }
    return { status: 'disabled', to };
  } catch (e) {
    return { status: 'failed', to };
  }
}

/* ------------------------------ orders ------------------------------ */
async function itemsForOrders(env, orderIds) {
  const map = new Map();
  if (!orderIds.length) return map;
  for (let i = 0; i < orderIds.length; i += 60) {
    const chunk = orderIds.slice(i, i + 60);
    const { results } = await env.DB.prepare('SELECT * FROM order_items WHERE order_id IN (' + chunk.map(() => '?').join(',') + ') ORDER BY pos ASC').bind(...chunk).all();
    for (const r of results) {
      if (!map.has(r.order_id)) map.set(r.order_id, []);
      map.get(r.order_id).push({ id: r.product_id, name: r.name, price: r.price, size: r.size, qty: r.qty, img: r.img });
    }
  }
  return map;
}
async function ordersForUser(env, userId) {
  const { results } = await env.DB.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC').bind(userId).all();
  const map = await itemsForOrders(env, results.map(o => o.id));
  return results.map(o => orderOut(o, map.get(o.id) || []));
}

async function createOrder(request, env, user, origin) {
  const body = await readJson(request);
  const name = String(body.name || '').trim().slice(0, 80);
  const phone = String(body.phone || '').replace(/[\s\-]/g, '');
  const address = String(body.address || '').trim().slice(0, 300);
  const notes = String(body.notes || '').trim().slice(0, 500);
  if (name.length < 3) return err('اكتبي الاسم بالكامل', 400);
  if (!PHONE_RE.test(phone)) return err('اكتبي رقم موبايل مصري صحيح (11 رقم)', 400);
  if (address.length < 6) return err('اكتبي العنوان بالتفصيل', 400);
  const raw = Array.isArray(body.items) ? body.items.slice(0, 40) : [];
  const ids = [...new Set(raw.map(it => String(it && it.id || '')))].filter(Boolean);
  if (!ids.length) return err('السلة فاضية', 400);
  const { results } = await env.DB.prepare('SELECT * FROM products WHERE id IN (' + ids.map(() => '?').join(',') + ')').bind(...ids).all();
  const pmap = new Map(results.map(r => [r.id, productFromRow(r)]));
  const items = [];
  for (const it of raw) {
    const p = pmap.get(String(it && it.id || ''));
    if (!p) return err('فيه منتج في السلة مش موجود دلوقتي. راجعي السلة.', 409);
    if (p.hidden) return err('منتج «' + p.name + '» مش متاح دلوقتي. شيله من السلة وجرّبي تاني.', 409);
    if (p.soldOut) return err('منتج «' + p.name + '» نفذ المخزون حالياً. شيله من السلة وجرّبي تاني.', 409);
    const size = String(it.size || (p.sizes[0] || '')).trim();
    if (p.sizes.length && p.sizes.indexOf(size) < 0) return err('المقاس المختار مش متاح لـ «' + p.name + '»', 409);
    const qty = Math.max(1, Math.min(20, Math.floor(Number(it.qty) || 1)));
    items.push({ id: p.id, name: p.name, price: p.price, size, qty, img: p.img });
  }
  const settings = await allSettings(env);
  const subtotal = items.reduce((a, it) => a + it.price * it.qty, 0);
  const quote = settings.deliveryQuote === '1' || (!(Number(settings.delivery) > 0) && !(Number(settings.freeOver) > 0));
  const delivery = quote ? -1 : ((Number(settings.freeOver) > 0 && subtotal >= Number(settings.freeOver)) ? 0 : Math.max(0, Number(settings.delivery) || 0));
  const total = subtotal + (quote ? 0 : delivery);
  const y = new Date().getFullYear();
  const c = await env.DB.prepare('INSERT INTO counters (k, v) VALUES (?, 1) ON CONFLICT(k) DO UPDATE SET v = v + 1 RETURNING v').bind('order-' + y).first();
  const no = 'NB-' + y + '-' + String(c.v).padStart(3, '0');
  const id = crypto.randomUUID();
  const now = nowIso();
  const stmts = [env.DB.prepare('INSERT INTO orders (id, no, user_id, name, phone, address, notes, subtotal, delivery, total, status, email_status, email_to, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
    .bind(id, no, user.id, name, phone, address, notes, subtotal, delivery, total, 'new', '', '', now)];
  items.forEach((it, i) => stmts.push(env.DB.prepare('INSERT INTO order_items (order_id, product_id, name, price, size, qty, img, pos) VALUES (?,?,?,?,?,?,?,?)')
    .bind(id, it.id, it.name, it.price, it.size, it.qty, it.img, i)));
  await env.DB.batch(stmts);
  const order = { no, date: now, name, phone, address, notes, items, subtotal, delivery, total, status: 'new', emailStatus: '' };
  let mail;
  try { mail = await sendOrderEmail(env, settings, order, user.email, origin); }
  catch (e) { mail = { status: 'failed', to: settings.notifyEmail || '' }; }
  await env.DB.prepare('UPDATE orders SET email_status = ?, email_to = ? WHERE id = ?').bind(mail.status, mail.to || '', id).run();
  order.emailStatus = mail.status;
  return json({ order }, 201);
}

/* ------------------------------ validation ------------------------------ */
function cleanProductInput(b) {
  const name = String(b.name || '').trim().slice(0, 80);
  const hidePrice = b.hidePrice ? 1 : 0;
  let price = Math.round(Number(b.price));
  if (hidePrice && (!isFinite(price) || price < 0 || price > 100000)) price = 0;
  const cat = b.cat === 'kids' ? 'kids' : 'baby';
  const sizes = (Array.isArray(b.sizes) ? b.sizes : []).map(s => String(s).trim()).filter(Boolean).slice(0, 12);
  const img = String(b.img || '').trim();
  const badge = String(b.badge || '').trim().slice(0, 24);
  const badgeStyle = ['', 'sage', 'pink'].indexOf(b.badgeStyle) > -1 ? b.badgeStyle : '';
  const desc = String(b.desc || '').trim().slice(0, 800);
  if (name.length < 2) return { error: 'اكتبي اسم المنتج' };
  if (!hidePrice && (!isFinite(price) || price < 1 || price > 100000)) return { error: 'السعر مش صحيح' };
  if (!sizes.length) return { error: 'اكتبي مقاس واحد على الأقل' };
  if (!img) return { error: 'اختاري صورة للمنتج' };
  if (img.length > 500) return { error: 'رابط الصورة طويل' };
  return { data: { name, cat, isSet: b.isSet ? 1 : 0, price, hidePrice, img, badge, badgeStyle, desc, sizes } };
}

/* ------------------------------ admin ------------------------------ */
async function adminOrders(env) {
  const { results } = await env.DB.prepare('SELECT o.*, u.email AS customer_email FROM orders o LEFT JOIN users u ON u.id = o.user_id ORDER BY o.created_at DESC').all();
  const map = await itemsForOrders(env, results.map(o => o.id));
  const orders = results.map(o => Object.assign(orderOut(o, map.get(o.id) || []), { customerEmail: o.customer_email || '' }));
  const active = orders.filter(o => o.status !== 'cancelled');
  const stats = {
    total: orders.length,
    newCount: orders.filter(o => o.status === 'new').length,
    sales: active.reduce((a, o) => a + Number(o.total || 0), 0)
  };
  return { orders, stats };
}

/* ------------------------------ API router ------------------------------ */
async function api(request, env, url, ctx) {
  const db = env.DB;
  const method = request.method.toUpperCase();
  const path = url.pathname.replace(/\/+$/, '') || '/api';
  const secure = method === 'GET' || method === 'HEAD';

  // CSRF guard for writes: same-origin only
  if (!secure) {
    const origin = request.headers.get('Origin');
    if (origin && origin !== url.origin) return err('طلب مرفوض', 403);
  }

  await ensureSchema(env);
  const user = await currentUser(request, env);

  /* ---------- public ---------- */
  if (method === 'GET' && path === '/api/bootstrap') {
    const [allProducts, settings, adminRow, wish] = await Promise.all([
      listProducts(env),
      allSettings(env),
      db.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'admin'").first(),
      user ? db.prepare('SELECT product_id FROM wishlist WHERE user_id = ?').bind(user.id).all() : Promise.resolve({ results: [] })
    ]);
    const products = (user && user.role === 'admin') ? allProducts : allProducts.filter(p => !p.hidden);
    return json({
      products,
      categories: CATEGORIES,
      sizes: SIZES,
      settings: user && user.role === 'admin' ? adminSettings(settings) : publicSettings(settings),
      user: user ? publicUser(user) : null,
      wishlist: wish.results.map(r => r.product_id),
      admin: {
        needsSetup: !(adminRow && adminRow.n),
        emailProvider: env.RESEND_API_KEY ? 'resend' : (env.BREVO_API_KEY ? 'brevo' : null)
      }
    });
  }

  /* ---------- visit counter (admin views are not counted) ---------- */
  if (method === 'POST' && path === '/api/visit') {
    if (user && user.role === 'admin') return json({ ok: true, counted: false });
    const day = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
    await db.prepare('INSERT INTO visits (day, n) VALUES (?, 1) ON CONFLICT(day) DO UPDATE SET n = n + 1').bind(day).run();
    return json({ ok: true, counted: true });
  }

  /* ---------- auth ---------- */
  if (method === 'POST' && path === '/api/auth/register') {
    const b = await readJson(request);
    const name = String(b.name || '').trim().slice(0, 80);
    const email = String(b.email || '').trim().toLowerCase();
    const phone = String(b.phone || '').replace(/[\s\-]/g, '');
    const password = String(b.password || '');
    if (name.length < 2) return err('اكتبي اسمك', 400, { field: 'name' });
    if (!EMAIL_RE.test(email)) return err('اكتبي إيميل صحيح', 400, { field: 'email' });
    if (!PHONE_RE.test(phone)) return err('اكتبي رقم موبايل مصري صحيح (11 رقم)', 400, { field: 'phone' });
    if (password.length < 6) return err('كلمة السر لازم 6 حروف أو أرقام على الأقل', 400, { field: 'password' });
    const exists = await db.prepare('SELECT id FROM users WHERE email = ?').bind(email).first();
    if (exists) return err('فيه حساب مسجّل بالإيميل ده. جرّبي تسجّلي دخول.', 409, { field: 'email' });
    const id = crypto.randomUUID();
    const passHash = await hashPassword(password);
    try {
      await db.prepare('INSERT INTO users (id, email, name, phone, pass_hash, role, created_at) VALUES (?,?,?,?,?,?,?)')
        .bind(id, email, name, phone, passHash, 'customer', nowIso()).run();
    } catch (e) { return err('فيه حساب مسجّل بالإيميل ده. جرّبي تسجّلي دخول.', 409, { field: 'email' }); }
    const cookie = await createSession(env, id);
    return json({ user: { id, name, email, phone, role: 'customer' } }, 201, { 'Set-Cookie': cookie });
  }

  if (method === 'POST' && path === '/api/auth/login') {
    const b = await readJson(request);
    const email = String(b.email || '').trim().toLowerCase();
    const password = String(b.password || '');
    if (!email || !password) return err('اكتبي الإيميل وكلمة السر', 400);
    if (throttled(email)) return err('محاولات كتير غلط. استني شوية وجرّبي تاني.', 429);
    const row = await db.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();
    if (!row || !(await verifyPassword(password, row.pass_hash))) {
      noteFail(email);
      return err('الإيميل أو كلمة السر غلط', 401);
    }
    clearFails(email);
    const cookie = await createSession(env, row.id);
    return json({ user: publicUser(row) }, 200, { 'Set-Cookie': cookie });
  }

  if (method === 'POST' && path === '/api/auth/logout') {
    const t = cookieFrom(request, COOKIE);
    if (t) await db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(t)).run();
    return json({ ok: true }, 200, { 'Set-Cookie': clearCookie });
  }

  /* ---------- customer ---------- */
  if (method === 'GET' && path === '/api/orders') {
    if (!user) return err('سجّلي دخولك الأول', 401);
    return json({ orders: await ordersForUser(env, user.id) });
  }

  if (method === 'POST' && path === '/api/orders') {
    if (!user) return err('سجّلي دخولك أو اعمللي حساب علشان نأكد الطلب', 401);
    return createOrder(request, env, user, url.origin);
  }

  if (method === 'PUT' && path === '/api/account') {
    if (!user) return err('سجّلي دخولك الأول', 401);
    const row = await db.prepare('SELECT * FROM users WHERE id = ?').bind(user.id).first();
    if (!row) return err('الحساب مش موجود', 404);
    const b = await readJson(request);
    const name = String(b.name || '').trim().slice(0, 80);
    const phone = String(b.phone || '').replace(/[\s\-]/g, '');
    const email = String(b.email || '').trim().toLowerCase() || String(row.email || '').toLowerCase();
    const currentPassword = String(b.currentPassword || '');
    const newPassword = String(b.newPassword || '');
    if (name.length < 2) return err('اكتبي اسمك', 400, { field: 'name' });
    if (phone && !PHONE_RE.test(phone)) return err('اكتبي رقم موبايل مصري صحيح (11 رقم)', 400, { field: 'phone' });
    if (!EMAIL_RE.test(email)) return err('اكتبي إيميل صحيح', 400, { field: 'email' });
    if (newPassword && newPassword.length < 6) return err('كلمة السر الجديدة لازم 6 حروف أو أرقام على الأقل', 400, { field: 'newPassword' });
    const emailChanged = email !== String(row.email || '').toLowerCase();
    if (emailChanged || newPassword) {
      if (!currentPassword) return err('اكتبي كلمة السر الحالية علشان تأكدي التعديل', 400, { field: 'currentPassword' });
      if (!(await verifyPassword(currentPassword, row.pass_hash))) return err('كلمة السر الحالية غلط', 401, { field: 'currentPassword' });
    }
    if (emailChanged) {
      const taken = await db.prepare('SELECT id FROM users WHERE email = ? AND id != ?').bind(email, user.id).first();
      if (taken) return err('الإيميل ده عليه حساب تاني', 409, { field: 'email' });
    }
    const passHash = newPassword ? await hashPassword(newPassword) : row.pass_hash;
    await db.prepare('UPDATE users SET name = ?, phone = ?, email = ?, pass_hash = ? WHERE id = ?')
      .bind(name, phone, email, passHash, user.id).run();
    return json({ user: publicUser(Object.assign({}, row, { name, phone, email })) });
  }

  if (method === 'PUT' && path === '/api/wishlist') {
    if (!user) return err('سجّلي دخولك الأول', 401);
    const b = await readJson(request);
    const ids = (Array.isArray(b.ids) ? b.ids : []).map(String).slice(0, 100);
    const valid = ids.length ? (await db.prepare('SELECT id FROM products WHERE id IN (' + ids.map(() => '?').join(',') + ')').bind(...ids).all()).results.map(r => r.id) : [];
    const stmts = [db.prepare('DELETE FROM wishlist WHERE user_id = ?').bind(user.id)];
    valid.forEach(pid => stmts.push(db.prepare('INSERT OR IGNORE INTO wishlist (user_id, product_id) VALUES (?, ?)').bind(user.id, pid)));
    await db.batch(stmts);
    return json({ wishlist: valid });
  }

  /* ---------- password reset by saved recovery link (admin account) ---------- */
  if (method === 'POST' && path === '/api/auth/recover-link') {
    const b = await readJson(request);
    const key = String(b.key || '').trim();
    const password = String(b.password || '');
    if (password.length < 6) return err('كلمة السر لازم 6 حروف أو أرقام على الأقل', 400, { field: 'password' });
    const s = await allSettings(env);
    if (!s.recoverHash) return err('مفيش رابط استرجاع شغال. اعملي رابط جديد من لوحة المتجر ← الإعدادات.', 400, { field: 'key' });
    if (throttled('rlink')) return err('محاولات كتير غلط. استني شوية وجرّبي تاني.', 429);
    const kh = key ? await sha256(key) : '';
    if (!key || kh !== s.recoverHash) { noteFail('rlink'); return err('رابط الاسترجاع غلط أو اتغير. اعملي رابط جديد من لوحة المتجر ← الإعدادات.', 400, { field: 'key' }); }
    const row = await db.prepare("SELECT id, email FROM users WHERE role = 'admin' ORDER BY created_at ASC LIMIT 1").first();
    if (!row) return err('مفيش حساب صاحب محل معمول.', 404);
    await db.batch([
      db.prepare('UPDATE users SET pass_hash = ? WHERE id = ?').bind(await hashPassword(password), row.id),
      db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(row.id)
    ]);
    return json({ ok: true, email: row.email });
  }

  /* ---------- password reset by email code (admin accounts) ---------- */
  if (method === 'POST' && path === '/api/auth/forgot') {
    const b = await readJson(request);
    const email = String(b.email || '').trim().toLowerCase();
    if (!EMAIL_RE.test(email)) return err('اكتبي إيميل صحيح', 400, { field: 'email' });
    if (!env.RESEND_API_KEY && !env.BREVO_API_KEY) return err('إرسال الإيميل مش متفعّل على الموقع لسه. اطلبي من مساعدك يفعّله.', 503);
    if (throttled('forgot:' + email)) return err('طلبتي كود كتير. استني شوية وجرّبي تاني.', 429);
    const row = await db.prepare("SELECT id, email FROM users WHERE email = ? AND role = 'admin'").bind(email).first();
    if (!row) { noteFail('forgot:' + email); return err('مفيش حساب صاحب محل بالإيميل ده', 404, { field: 'email' }); }
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');
    const codeHash = await sha256(code + ':' + row.id + ':' + (env.ADMIN_SETUP_CODE || 'nabta'));
    await db.prepare('INSERT INTO password_resets (user_id, code_hash, expires_at, attempts, created_at) VALUES (?,?,?,0,?) ON CONFLICT(user_id) DO UPDATE SET code_hash = excluded.code_hash, expires_at = excluded.expires_at, attempts = 0, created_at = excluded.created_at')
      .bind(row.id, codeHash, Date.now() + 15 * 60 * 1000, nowIso()).run();
    const mail = await sendResetEmail(env, row.email, code);
    if (mail.status !== 'sent') return err('الإيميل ماروحش. اتأكدي إن إيميل حساب Resend هو نفسه الإيميل ده، وجرّبي تاني.', 502);
    return json({ ok: true, email: row.email });
  }

  if (method === 'POST' && path === '/api/auth/reset') {
    const b = await readJson(request);
    const email = String(b.email || '').trim().toLowerCase();
    const code = String(b.code || '').trim();
    const password = String(b.password || '');
    if (!EMAIL_RE.test(email)) return err('اكتبي إيميل صحيح', 400, { field: 'email' });
    if (!/^\d{6}$/.test(code)) return err('اكتبي الكود الـ 6 أرقام اللي جالك على الإيميل', 400, { field: 'code' });
    if (password.length < 6) return err('كلمة السر لازم 6 حروف أو أرقام على الأقل', 400, { field: 'password' });
    const row = await db.prepare("SELECT id FROM users WHERE email = ? AND role = 'admin'").bind(email).first();
    if (!row) return err('مفيش حساب صاحب محل بالإيميل ده', 404, { field: 'email' });
    const rr = await db.prepare('SELECT * FROM password_resets WHERE user_id = ?').bind(row.id).first();
    if (!rr || rr.expires_at < Date.now()) return err('الكود انتهت صلاحيته. اطلبي كود جديد.', 400, { field: 'code' });
    if (rr.attempts >= 5) return err('الكود اتكتب غلط كتير. اطلبي كود جديد.', 400, { field: 'code' });
    const codeHash = await sha256(code + ':' + row.id + ':' + (env.ADMIN_SETUP_CODE || 'nabta'));
    if (codeHash !== rr.code_hash) {
      await db.prepare('UPDATE password_resets SET attempts = attempts + 1 WHERE user_id = ?').bind(row.id).run();
      return err('الكود غلط', 400, { field: 'code' });
    }
    await db.batch([
      db.prepare('UPDATE users SET pass_hash = ? WHERE id = ?').bind(await hashPassword(password), row.id),
      db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(row.id),
      db.prepare('DELETE FROM password_resets WHERE user_id = ?').bind(row.id)
    ]);
    return json({ ok: true, email });
  }

  /* ---------- admin recovery (with setup code) ---------- */
  if (method === 'POST' && path === '/api/admin/recover') {
    if (!env.ADMIN_SETUP_CODE) return err('استرجاع حساب صاحب المحل مش مفعّل.', 403);
    const b = await readJson(request);
    const code = String(b.code || '').trim();
    if (code !== env.ADMIN_SETUP_CODE) return err('كود التفعيل غلط', 403, { field: 'code' });
    const password = String(b.password || '');
    if (password.length < 6) return err('كلمة السر لازم 6 حروف أو أرقام على الأقل', 400, { field: 'password' });
    const row = await db.prepare("SELECT * FROM users WHERE role = 'admin' ORDER BY created_at ASC LIMIT 1").first();
    if (!row) return err('مفيش حساب صاحب محل معمول.', 404);
    let email = String(row.email || '').toLowerCase();
    if (b.email && String(b.email).trim()) {
      email = String(b.email).trim().toLowerCase();
      if (!EMAIL_RE.test(email)) return err('اكتبي إيميل صحيح', 400, { field: 'email' });
      const taken = await db.prepare('SELECT id FROM users WHERE email = ? AND id != ?').bind(email, row.id).first();
      if (taken) return err('الإيميل ده عليه حساب تاني', 409, { field: 'email' });
    }
    await db.batch([
      db.prepare('UPDATE users SET email = ?, pass_hash = ? WHERE id = ?').bind(email, await hashPassword(password), row.id),
      db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(row.id)
    ]);
    return json({ ok: true, email: email, name: row.name });
  }

  /* ---------- admin setup (first time only) ---------- */
  if (method === 'POST' && path === '/api/admin/setup') {
    const adminRow = await db.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'admin'").first();
    if (adminRow && adminRow.n) return err('حساب المدير معمول بالفعل. سجّلي دخول من لوحة المتجر.', 409);
    if (!env.ADMIN_SETUP_CODE) return err('إعداد لوحة المتجر مش مفعّل. محتاج كود التفعيل من مسؤول الموقع.', 403);
    const b = await readJson(request);
    const code = String(b.code || '').trim();
    const name = String(b.name || '').trim().slice(0, 80) || 'صاحبة المحل';
    const email = String(b.email || '').trim().toLowerCase();
    const password = String(b.password || '');
    if (code !== env.ADMIN_SETUP_CODE) return err('كود التفعيل غلط', 403, { field: 'code' });
    if (!EMAIL_RE.test(email)) return err('اكتبي إيميل صحيح', 400, { field: 'email' });
    if (password.length < 6) return err('كلمة السر لازم 6 حروف أو أرقام على الأقل', 400, { field: 'password' });
    const exists = await db.prepare('SELECT id FROM users WHERE email = ?').bind(email).first();
    if (exists) return err('فيه حساب مسجّل بالإيميل ده', 409, { field: 'email' });
    const id = crypto.randomUUID();
    await db.prepare('INSERT INTO users (id, email, name, phone, pass_hash, role, created_at) VALUES (?,?,?,?,?,?,?)')
      .bind(id, email, name, '', await hashPassword(password), 'admin', nowIso()).run();
    const cookie = await createSession(env, id);
    return json({ user: { id, name, email, phone: '', role: 'admin' } }, 201, { 'Set-Cookie': cookie });
  }

  /* ---------- admin (login required) ---------- */
  if (path.startsWith('/api/admin/')) {
    if (!user) return err('سجّلي دخولك الأول', 401);
    if (user.role !== 'admin') return err('الصفحة دي لصاحبة المحل بس', 403);

    if (method === 'GET' && path === '/api/admin/orders') {
      return json(await adminOrders(env));
    }
    if (method === 'GET' && path === '/api/admin/recovery-link') {
      const s = await allSettings(env);
      return json({ exists: !!s.recoverHash });
    }
    if (method === 'POST' && path === '/api/admin/recovery-link') {
      const token = b64url(crypto.getRandomValues(new Uint8Array(24)));
      await db.prepare('INSERT INTO settings (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').bind('recoverHash', await sha256(token)).run();
      return json({ token });
    }
    if (method === 'GET' && path === '/api/admin/visits') {
      const day = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
      const weekAgo = new Date(Date.now() - 6 * 86400000).toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
      const [t, w, a] = await Promise.all([
        db.prepare('SELECT n FROM visits WHERE day = ?').bind(day).first(),
        db.prepare('SELECT COALESCE(SUM(n), 0) AS n FROM visits WHERE day >= ?').bind(weekAgo).first(),
        db.prepare('SELECT COALESCE(SUM(n), 0) AS n FROM visits').first()
      ]);
      return json({ visits: { today: t ? t.n : 0, last7: w ? w.n : 0, total: a ? a.n : 0 } });
    }
    async function listAdmins() {
      const { results } = await db.prepare("SELECT id, name, email, created_at FROM users WHERE role = 'admin' ORDER BY created_at ASC").all();
      return results.map(r => ({ id: r.id, name: r.name, email: r.email, createdAt: r.created_at }));
    }
    if (method === 'GET' && path === '/api/admin/admins') {
      return json({ admins: await listAdmins() });
    }
    if (method === 'POST' && path === '/api/admin/admins') {
      const b = await readJson(request);
      const name = String(b.name || '').trim().slice(0, 80);
      const email = String(b.email || '').trim().toLowerCase();
      const password = String(b.password || '');
      if (name.length < 2) return err('اكتبي الاسم', 400, { field: 'name' });
      if (!EMAIL_RE.test(email)) return err('اكتبي إيميل صحيح', 400, { field: 'email' });
      if (password.length < 6) return err('كلمة السر لازم 6 حروف أو أرقام على الأقل', 400, { field: 'password' });
      const exists = await db.prepare('SELECT id FROM users WHERE email = ?').bind(email).first();
      if (exists) return err('فيه حساب مسجّل بالإيميل ده بالفعل', 409, { field: 'email' });
      await db.prepare('INSERT INTO users (id, email, name, phone, pass_hash, role, created_at) VALUES (?,?,?,?,?,?,?)')
        .bind(crypto.randomUUID(), email, name, '', await hashPassword(password), 'admin', nowIso()).run();
      return json({ admins: await listAdmins() }, 201);
    }
    if (method === 'GET' && path === '/api/admin/customers') {
      const { results } = await db.prepare("SELECT u.id, u.name, u.email, u.phone, u.created_at, (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS orders_count, (SELECT COALESCE(SUM(o.total), 0) FROM orders o WHERE o.user_id = u.id AND o.status != 'cancelled') AS spent FROM users u WHERE u.role = 'customer' ORDER BY u.created_at DESC").all();
      return json({ customers: results.map(r => ({ id: r.id, name: r.name, email: r.email, phone: r.phone || '', createdAt: r.created_at, orders: r.orders_count || 0, spent: r.spent || 0 })) });
    }
    const cpw = /^\/api\/admin\/customers\/([^/]+)\/password$/.exec(path);
    if (cpw && method === 'POST') {
      const id = decodeURIComponent(cpw[1]);
      const row = await db.prepare("SELECT id FROM users WHERE id = ? AND role = 'customer'").bind(id).first();
      if (!row) return err('الحساب مش موجود', 404);
      const b = await readJson(request);
      const password = String(b.password || '');
      if (password.length < 6) return err('كلمة السر لازم 6 حروف أو أرقام على الأقل', 400, { field: 'password' });
      await db.batch([
        db.prepare('UPDATE users SET pass_hash = ? WHERE id = ?').bind(await hashPassword(password), id),
        db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(id)
      ]);
      return json({ ok: true });
    }
    const cm = /^\/api\/admin\/customers\/([^/]+)$/.exec(path);
    if (cm && method === 'PUT') {
      const id = decodeURIComponent(cm[1]);
      const row = await db.prepare("SELECT * FROM users WHERE id = ? AND role = 'customer'").bind(id).first();
      if (!row) return err('الحساب مش موجود', 404);
      const b = await readJson(request);
      const name = String(b.name || '').trim().slice(0, 80);
      const phone = String(b.phone || '').replace(/[\s\-]/g, '');
      const email = String(b.email || '').trim().toLowerCase();
      if (name.length < 2) return err('اكتبي الاسم', 400, { field: 'name' });
      if (phone && !PHONE_RE.test(phone)) return err('اكتبي رقم موبايل مصري صحيح (11 رقم)', 400, { field: 'phone' });
      if (!EMAIL_RE.test(email)) return err('اكتبي إيميل صحيح', 400, { field: 'email' });
      const taken = await db.prepare('SELECT id FROM users WHERE email = ? AND id != ?').bind(email, id).first();
      if (taken) return err('الإيميل ده عليه حساب تاني', 409, { field: 'email' });
      await db.prepare('UPDATE users SET name = ?, phone = ?, email = ? WHERE id = ?').bind(name, phone, email, id).run();
      return json({ customer: { id, name, email, phone, createdAt: row.created_at } });
    }
    if (cm && method === 'DELETE') {
      const id = decodeURIComponent(cm[1]);
      const row = await db.prepare("SELECT id FROM users WHERE id = ? AND role = 'customer'").bind(id).first();
      if (!row) return err('الحساب مش موجود', 404);
      await db.batch([
        db.prepare('DELETE FROM sessions WHERE user_id = ?').bind(id),
        db.prepare('DELETE FROM wishlist WHERE user_id = ?').bind(id),
        db.prepare('DELETE FROM users WHERE id = ?').bind(id)
      ]);
      return json({ ok: true });
    }
    const om = /^\/api\/admin\/orders\/([^/]+)$/.exec(path);
    if (om && method === 'PATCH') {
      const no = decodeURIComponent(om[1]);
      const b = await readJson(request);
      const status = String(b.status || '');
      if (STATUSES.indexOf(status) < 0) return err('حالة غير معروفة', 400);
      const r = await db.prepare('UPDATE orders SET status = ? WHERE no = ?').bind(status, no).run();
      if (!r.meta || !r.meta.changes) return err('الطلب مش موجود', 404);
      return json({ ok: true, status });
    }
    if (om && method === 'DELETE') {
      const no = decodeURIComponent(om[1]);
      const row = await db.prepare('SELECT id FROM orders WHERE no = ?').bind(no).first();
      if (!row) return err('الطلب مش موجود', 404);
      await db.batch([
        db.prepare('DELETE FROM order_items WHERE order_id = ?').bind(row.id),
        db.prepare('DELETE FROM orders WHERE id = ?').bind(row.id)
      ]);
      return json({ ok: true });
    }

    if (method === 'POST' && path === '/api/admin/products') {
      const b = await readJson(request);
      const c = cleanProductInput(b);
      if (c.error) return err(c.error, 400);
      const d = c.data;
      const id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      const minSort = await db.prepare('SELECT MIN(sort) AS m FROM products').first();
      const sort = (minSort && minSort.m != null) ? minSort.m - 1 : 0;
      await db.prepare('INSERT INTO products (id, name, cat, is_set, price, hide_price, old_price, img, badge, badge_style, desc, sizes, sort, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
        .bind(id, d.name, d.cat, d.isSet, d.price, d.hidePrice, 0, d.img, d.badge, d.badgeStyle, d.desc, JSON.stringify(d.sizes), sort, nowIso()).run();
      return json({ product: { id, name: d.name, cat: d.cat, isSet: !!d.isSet, price: d.price, hidePrice: !!d.hidePrice, oldPrice: 0, img: d.img, badge: d.badge, badgeStyle: d.badgeStyle, desc: d.desc, sizes: d.sizes }, products: await listProducts(env) }, 201);
    }
    const pav = /^\/api\/admin\/products\/([^/]+)\/availability$/.exec(path);
    if (pav && method === 'PUT') {
      const id = decodeURIComponent(pav[1]);
      const old = await db.prepare('SELECT * FROM products WHERE id = ?').bind(id).first();
      if (!old) return err('المنتج مش موجود', 404);
      const b = await readJson(request);
      const hidden = b.hidden === undefined ? (old.hidden ? 1 : 0) : (b.hidden ? 1 : 0);
      const soldOut = b.soldOut === undefined ? (old.sold_out ? 1 : 0) : (b.soldOut ? 1 : 0);
      const hidePrice = b.hidePrice === undefined ? (old.hide_price ? 1 : 0) : (b.hidePrice ? 1 : 0);
      await db.prepare('UPDATE products SET hidden = ?, sold_out = ?, hide_price = ? WHERE id = ?').bind(hidden, soldOut, hidePrice, id).run();
      return json({ products: await listProducts(env) });
    }
    const pm = /^\/api\/admin\/products\/([^/]+)$/.exec(path);
    if (pm && method === 'PUT') {
      const id = decodeURIComponent(pm[1]);
      const old = await db.prepare('SELECT * FROM products WHERE id = ?').bind(id).first();
      if (!old) return err('المنتج مش موجود', 404);
      const c = cleanProductInput(await readJson(request));
      if (c.error) return err(c.error, 400);
      const d = c.data;
      await db.prepare('UPDATE products SET name=?, cat=?, is_set=?, price=?, hide_price=?, img=?, badge=?, badge_style=?, desc=?, sizes=? WHERE id=?')
        .bind(d.name, d.cat, d.isSet, d.price, d.hidePrice, d.img, d.badge, d.badgeStyle, d.desc, JSON.stringify(d.sizes), id).run();
      return json({ products: await listProducts(env) });
    }
    if (pm && method === 'DELETE') {
      const id = decodeURIComponent(pm[1]);
      await db.batch([
        db.prepare('DELETE FROM products WHERE id = ?').bind(id),
        db.prepare('DELETE FROM wishlist WHERE product_id = ?').bind(id)
      ]);
      return json({ products: await listProducts(env) });
    }
    if (method === 'POST' && path === '/api/admin/products/reset') {
      await db.batch([
        db.prepare('DELETE FROM products'),
        db.prepare('DELETE FROM wishlist')
      ]);
      await insertDefaultProducts(env);
      return json({ products: await listProducts(env) });
    }

    if (method === 'PUT' && path === '/api/admin/account') {
      const b = await readJson(request);
      const email = String(b.email || '').trim().toLowerCase();
      const password = String(b.password || '');
      if (!EMAIL_RE.test(email)) return err('اكتبي إيميل صحيح', 400, { field: 'email' });
      if (!password) return err('اكتبي كلمة السر الحالية', 400, { field: 'password' });
      const row = await db.prepare('SELECT * FROM users WHERE id = ?').bind(user.id).first();
      if (!row || !(await verifyPassword(password, row.pass_hash))) return err('كلمة السر الحالية غلط', 401, { field: 'password' });
      if (email !== row.email) {
        const taken = await db.prepare('SELECT id FROM users WHERE email = ? AND id != ?').bind(email, user.id).first();
        if (taken) return err('الإيميل ده عليه حساب تاني', 409, { field: 'email' });
        await db.prepare('UPDATE users SET email = ? WHERE id = ?').bind(email, user.id).run();
      }
      return json({ user: publicUser(Object.assign({}, row, { email })) });
    }

    if (method === 'PUT' && path === '/api/admin/settings') {
      const b = await readJson(request);
      const phone = String(b.phone || '').trim().slice(0, 20);
      const wa = String(b.wa || '').replace(/[^\d]/g, '').slice(0, 20);
      const ig = String(b.ig || '').trim().replace(/^@+/, '').slice(0, 60) || 'nabtakids';
      const delivery = Number(b.delivery), freeOver = Number(b.freeOver);
      const notifyEmail = String(b.notifyEmail || '').trim().toLowerCase();
      let fb = String(b.fb || '').trim().slice(0, 300);
      if (fb && !/^https?:\/\//i.test(fb)) fb = 'https://' + fb;
      if (fb && !/^https?:\/\/([\w-]+\.)*(facebook\.com|fb\.com|fb\.me|fb\.watch)(\/\S*)?$/i.test(fb)) return err('رابط الفيسبوك مش صحيح. اكتبيه بالشكل ده: https://facebook.com/اسم_الصفحة', 400, { field: 'fb' });
      if (phone.length < 7) return err('اكتبي رقم التليفون', 400, { field: 'phone' });
      if (wa.length < 10) return err('اكتبي رقم الواتساب صح', 400, { field: 'wa' });
      if (!isFinite(delivery) || delivery < 0 || delivery > 100000) return err('رسوم التوصيل مش صحيحة', 400, { field: 'delivery' });
      if (!isFinite(freeOver) || freeOver < 0 || freeOver > 1000000) return err('قيمة التوصيل المجاني مش صحيحة', 400, { field: 'freeOver' });
      if (notifyEmail && !EMAIL_RE.test(notifyEmail)) return err('إيميل الإشعارات مش صحيح', 400, { field: 'notifyEmail' });
      const deliveryQuote = b.deliveryQuote ? '1' : '';
      const vals = { phone, wa, ig, delivery: String(Math.round(delivery)), freeOver: String(Math.round(freeOver)), deliveryQuote, fb, notifyEmail };
      if (b.sizeGuide !== undefined) {
        const guide = cleanSizeGuide(b.sizeGuide);
        if (!guide || !guide.length) return err('اكتبي صف واحد على الأقل في دليل المقاسات', 400, { field: 'sizeGuide' });
        vals.sizeGuide = JSON.stringify(guide);
      }
      if (b.homeCards !== undefined) {
        const cards = cleanHomeCards(b.homeCards);
        if (!cards || !cards.length) return err('اكتبي اسم كرت واحد على الأقل', 400, { field: 'homeCards' });
        if (JSON.stringify(cards).length > 1400000) return err('صور الكروت كبيرة — جرّبي صور أصغر أو عدد كروت أقل', 400, { field: 'homeCards' });
        vals.homeCards = JSON.stringify(cards);
      }
      await db.batch(Object.entries(vals).map(([k, v]) => db.prepare('INSERT INTO settings (k, v) VALUES (?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v').bind(k, v)));
      const s = await allSettings(env);
      return json({ settings: adminSettings(s) });
    }

    if (method === 'POST' && path === '/api/admin/upload') {
      const ct = (request.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase();
      const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[ct];
      if (!ext) return err('الصورة لازم تكون JPG أو PNG أو WebP', 400);
      const buf = await request.arrayBuffer();
      if (buf.byteLength > 2 * 1024 * 1024) return err('الصورة كبيرة — جرّبي صورة أصغر من 2 ميجا', 413);
      if (!buf.byteLength) return err('الصورة فاضية', 400);
      if (!env.FILES) return err('مخزن الصور مش متاح', 500);
      const key = 'products/' + crypto.randomUUID() + '.' + ext;
      await env.FILES.put(key, buf, { httpMetadata: { contentType: ct, cacheControl: 'public, max-age=31536000, immutable' } });
      return json({ url: '/img/' + key }, 201);
    }
  }

  return err('الرابط مش موجود', 404);
}

/* ------------------------------ worker entry ------------------------------ */
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    try {
      if (path === '/google5973b714a7b24fd5.html') return new Response('google-site-verification: google5973b714a7b24fd5.html\n', { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      if (path === '/api' || path.startsWith('/api/')) return await api(request, env, url, ctx);
      if (path.startsWith('/img/') && request.method === 'GET') {
        const key = decodeURIComponent(path.slice(5));
        if (!/^products\/[a-zA-Z0-9._-]+$/.test(key) || !env.FILES) return new Response('Not found', { status: 404 });
        const obj = await env.FILES.get(key);
        if (!obj) return new Response('Not found', { status: 404 });
        const headers = { 'Content-Type': (obj.httpMetadata && obj.httpMetadata.contentType) || 'application/octet-stream', 'Cache-Control': 'public, max-age=31536000, immutable' };
        return new Response(obj.body, { headers });
      }
      return env.ASSETS.fetch(request);
    } catch (e) {
      console.error('worker error', e && e.stack || e);
      if (path.startsWith('/api/')) return err('حصلت مشكلة في السيرفر. جرّبي تاني.', 500);
      return new Response('Server error', { status: 500 });
    }
  }
};
