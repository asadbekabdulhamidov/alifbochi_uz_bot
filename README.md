# Alifbo bot — Ochiq Alifbo'ni Telegram orqali tarqatish

Foydalanuvchi botga kiradi → **📥 Dasturni yuklab olish** tugmasini bosadi → bot
`OchiqAlifbo.zip` faylini va uning ostidan **yo'riqnoma**ni yuboradi.
Foydalanuvchi botga savol yozsa, xabar adminga boradi; admin unga Reply qilib javob beradi.

## 63 MB fayl 50 MB cheklovdan qanday o'tadi?

Bot API orqali faylni *yuklash* 50 MB bilan cheklangan. Ammo Telegram serverida
allaqachon turgan faylni `file_id` bilan qayta yuborishda bu cheklov yo'q.
Shuning uchun:

1. Admin zip faylni **o'z Telegram ilovasidan** botga bir marta yuboradi (ilovadan 2 GB gacha mumkin).
2. Bot faylning `file_id`sini `data/state.json` ga saqlaydi.
3. Hamma foydalanuvchiga shu `file_id` bilan jo'natiladi — tez, serverga yuk yo'q.

Yangi versiya chiqqanda shunchaki yangi zip'ni botga yuboring (izohiga masalan
`Versiya 0.2` deb yozing). Zaxira sifatida `.env` da `DOWNLOAD_URL` (masalan GitHub Releases havolasi) berish mumkin.

### Instagram'ga obuna (ixtiyoriy)

`INSTAGRAM_URL` berilsa (masalan `https://instagram.com/sahifangiz`), foydalanuvchi
«📥 Dasturni yuklab olish» ni bosganda bot avval Instagram havolasini va
«✅ Obuna bo'ldim» tugmasini ko'rsatadi; fayl shu tugma bosilgandan keyin yuboriladi.
Instagram obunani tekshirishga ochiq API bermaydi, shuning uchun bu foydalanuvchi
so'ziga ishonadi. Tugmani bosganlar `data/state.json` da eslab qolinadi va qayta so'ralmaydi.
Adminlardan so'ralmaydi. `INSTAGRAM_URL` bo'sh bo'lsa, fayl darhol yuboriladi.

## 1. Bot yaratish (@BotFather)

1. Telegram'da **@BotFather** ni oching → `/newbot`.
2. Bot nomini yozing (masalan `Ochiq Alifbo`), so'ng username (oxiri `bot` bilan tugasin, masalan `ochiq_alifbo_bot`).
3. BotFather bergan **token**ni nusxalang (`123456789:AA...`). Uni hech kimga bermang.
4. Ixtiyoriy: `/setuserpic` (rasm), `/setdescription` (bot haqida matn).

## 2. Ishga tushirish (Windows, o'z kompyuteringizda)

Node.js 20.12+ kerak (`node -v`). Shu papkada:

```bat
copy .env.example .env
notepad .env          :: BOT_TOKEN= ga tokenni yozing
npm install
npm start
```

So'ng botga `/id` yozing — Telegram ID ingizni ko'rsatadi. Uni `.env` dagi
`ADMIN_IDS=` ga yozing va botni qayta ishga tushiring (Ctrl+C, `npm start`).
Keyin `OchiqAlifbo.zip` ni botga yuboring — «✅ Saqlandi» chiqadi. Tayyor.

> Kompyuter o'chsa bot ham to'xtaydi. Doimiy ishlashi uchun serverga qo'ying.

## 3. Serverda (Coolify / Docker)

Dockerfile tayyor. Environment Variables: `BOT_TOKEN`, `ADMIN_IDS` (ixtiyoriy `DOWNLOAD_URL`, `INSTAGRAM_URL`).
`/app/data` papkasini **doimiy hajm (volume)** qilib ulang, aks holda qayta deploy'da
fayl ma'lumoti o'chib ketadi va zip'ni botga qayta yuborishga to'g'ri keladi.
Bot long polling bilan ishlaydi: domen yoki port kerak emas. Bir vaqtda faqat
bitta nusxa ishlasin (aks holda Telegram 409 xatosini beradi): serverda ishga tushirishdan
oldin kompyuterdagi botni to'xtating.

Serverda `data/` bo'sh boshlanadi, shuning uchun deploy'dan keyin dastur faylini botga
yana bir marta yuboring.

## Buyruqlar

| Buyruq | Kim uchun | Nima qiladi |
|---|---|---|
| `/start` | hamma | Salomlashish va tugmalar |
| `/yuklab` | hamma | Dastur fayli + yo'riqnoma |
| `/yoriqnoma` | hamma | Faqat yo'riqnoma |
| `/id` | hamma | Telegram ID |
| `/stat` | admin | Foydalanuvchilar va yuklab olishlar soni |
| zip yuborish | admin | Yangi versiyani saqlash |

Matnlarni o'zgartirish: `src/texts.js`. Testlar: `npm test`.
