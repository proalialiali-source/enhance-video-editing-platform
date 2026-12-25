# النشر على Cloudflare

## الطريقة 1: رفع مباشر (الأسرع)
1. شغّل `npm install` ثم `npm run build`.
2. من dash.cloudflare.com افتح Workers & Pages ثم Create application.
3. اختار رفع ملفات ثابتة (Upload static files) وارفع فولدر `dist`.

## الطريقة 2: ربط GitHub (تحديث تلقائي مع كل push)
1. ارفع الملفات المعدّلة على الريبو.
2. Workers & Pages ثم Create application ثم Import a repository.
3. Build command: `npm run build`
4. Deploy command: `npx wrangler deploy`

## الطريقة 3: من الترمنال
```
npm run build
npx wrangler login
npx wrangler deploy
```
