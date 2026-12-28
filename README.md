# نبته — نسخة Cloudflare (GitHub + Cloudflare Workers)

ده المتجر كامل جاهز يشتغل على حساب Cloudflare بتاعك، من غير Freebuff.

## اللي جوه الفولدر

- `public/` — صفحة الموقع (index.html و app.js و styles.css و data.js والصور)
- `src/site-worker.js` — برنامج الموقع (الطلبات، الحسابات، لوحة المتجر)
- `wrangler.toml` — إعدادات التشغيل: قاعدة البيانات (DB)، مخزن الصور (FILES)، وملفات الموقع (ASSETS)
- `.dev.vars.example` — أسماء الإعدادات السرية المطلوبة

## الخطوات

1. **GitHub**: اعمل حساب على github.com، وبعدين Repository جديد اسمه `nabta` (Public).
2. في صفحة الريبو الفاضية اختاري "uploading an existing file" وارفعي: `wrangler.toml` + فولدر `src` + فولدر `public` + `README.md`، وبعدين Commit.
3. **Cloudflare**: من Workers & Pages → Create → اختاري الريبو `nabta` واعملي Deploy.
   - Cloudflare هيقرا `wrangler.toml` ويعمل قاعدة بيانات D1 اسمها `nabta` ومخزن صور R2 اسمه `nabta-files` تلقائي.
   - لو الداتابيز أو الـ R2 اتعملوا يدوي، حطّي الـ database_id في `wrangler.toml`.
4. بعد أول Deploy: من إعدادات الـ Worker → Variables and Secrets → ضيفي Secret اسمه `ADMIN_SETUP_CODE` وقيمته هي اللي في ملف `admin-setup-code.txt`.
   - اختياري: `RESEND_API_KEY` لو عايزة تفعّلي إرسال الإيميلات.
5. الجداول بتتعمل لوحدها أول ما الموقع يفتح. نقل بيانات المتجر القديم (منتجات، طلبات، عملاء) خطوة منفصلة.

## ملاحظات

- لو حصل تعديل في أي ملف على GitHub، Cloudflare بيعمل Deploy جديد لوحده.
- كلمة `ADMIN_SETUP_CODE` متحطيهاش في الريبو، خليها Secret في Cloudflare بس.
