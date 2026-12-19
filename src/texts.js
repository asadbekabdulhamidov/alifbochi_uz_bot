// Botdagi barcha matnlar (HTML formatida). Tahrirlash uchun faqat shu faylni o'zgartiring.

export function escapeHtml(s) {
  return String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

export function formatSize(bytes) {
  if (!bytes) return '';
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export const BTN_DOWNLOAD = "📥 Dasturni yuklab olish";
export const BTN_GUIDE = "📖 Yo'riqnoma";

export function welcome(name) {
  return (
    `Assalomu alaykum, <b>${escapeHtml(name)}</b>! 👋\n\n` +
    `Bu bot orqali <b>Ochiq Alifbo</b> dasturini bepul yuklab olasiz.\n\n` +
    `✍️ Windows'da istalgan dasturda (Word, Telegram, brauzer…) yozganingiz ` +
    `o'zi <b>yangi o'zbek alifbosiga</b> o'tadi: <i>o'zbek → özbek, shahar → şahar, choy → çoy</i>.\n\n` +
    `🆓 Obunasiz, to'lovsiz, internet kerak emas.\n\n` +
    `Pastdagi tugmani bosing 👇`
  );
}

export function fileCaption(app) {
  const parts = ['<b>Ochiq Alifbo</b> — Windows 10/11 uchun'];
  if (app.note) parts.push(escapeHtml(app.note));
  if (app.fileSize) parts.push(`Hajmi: ${formatSize(app.fileSize)}`);
  parts.push("Yo'riqnoma pastda 👇");
  return parts.join('\n');
}

const INSTALL_ZIP =
  `<b>1️⃣ O'rnatish</b>\n` +
  `• Yuqoridagi <b>zip</b> faylini yuklab oling.\n` +
  `• Faylni o'ng tugma bilan bosing → <b>«Извлечь все» / «Extract All»</b> → papkaga chiqaring.\n` +
  `• <b>OchiqAlifbo.exe</b> ni ikki marta bosing. O'rnatish shart emas.\n\n`;

const INSTALL_EXE =
  `<b>1️⃣ O'rnatish</b>\n` +
  `• Yuqoridagi <b>OchiqAlifbo.exe</b> faylini yuklab oling.\n` +
  `• Uni qulay joyga (masalan Ish stoliga) ko'chiring va ikki marta bosing. O'rnatish shart emas.\n` +
  `• Birinchi ishga tushish bir necha soniya olishi mumkin.\n\n`;

// Yo'riqnoma: fayl turiga qarab (zip yoki exe) birinchi bo'lim o'zgaradi.
export function guide(fileName = '') {
  return (
    `📖 <b>Ochiq Alifbo — yo'riqnoma</b>\n\n` +
    (/\.exe$/i.test(fileName) ? INSTALL_EXE : INSTALL_ZIP) +
    GUIDE_REST
  );
}

const GUIDE_REST =
  `<b>2️⃣ «Windows защитил ваш компьютер» oynasi chiqsa</b>\n` +
  `Dastur yangi va raqamli imzosiz bo'lgani uchun Windows ogohlantiradi. Bu xavfli emas:\n` +
  `• <b>«Подробнее» / «More info»</b> yozuvini bosing;\n` +
  `• <b>«Выполнить в любом случае» / «Run anyway»</b> tugmasini bosing.\n\n` +

  `<b>3️⃣ Ishlatish</b>\n` +
  `• Dastur ekranning pastki o'ng burchagida (soat yonida, ˄ belgisi ichida) fonda ishlaydi.\n` +
  `• Istalgan joyda yozing — so'z tugashi bilan (probel, tinish belgisi yoki Enter) yangi alifboga o'tadi.\n` +
  `• Almashgan so'zni qaytarish: darhol <b>Backspace</b> bosing — so'z asl holiga qaytadi va keyin o'girilmaydi.\n` +
  `• Tayyor matnni o'girish: matnni belgilang va <b>Ctrl+Shift+Y</b> bosing ` +
  `(bu birikma band bo'lsa — <b>Ctrl+Alt+Y</b> yoki <b>Alt+Shift+Y</b>; dastur oynasida qaysi biri ishlashi yoziladi).\n` +
  `• Yo'nalishni tanlash: yangi lotin / eski lotin / kirill — dastur oynasida.\n\n` +

  `<b>4️⃣ Bilib qo'ying</b>\n` +
  `• Inglizcha so'zlar, havolalar, e-pochta, @username, #teglar o'zgarmaydi.\n` +
  `• Parol maydonlarida, Bloknot, VS Code va terminalda ishlamaydi (Sozlamalar'da o'zgartirsa bo'ladi).\n` +
  `• Kompyuter yonganda o'zi ishga tushsin desangiz: <b>Sozlamalar → «Windows bilan birga ishga tushsin»</b>.\n` +
  `• Yozganingiz hech qayerga yuborilmaydi va saqlanmaydi. Internet kerak emas.\n` +
  `• O'chirish: treydagi belgini o'ng tugma bilan bosing → <b>Chiqish</b>.\n\n` +

  `Savol yoki xato topsangiz, shu botga yozing ✉️`;

export const BTN_INSTAGRAM = "📸 Instagram sahifasi";
export const BTN_FOLLOWED = "✅ Obuna bo'ldim";

export const INSTAGRAM_PROMPT =
  `📸 Dasturni yuklab olishdan oldin <b>Instagram sahifamizga obuna bo'ling</b> — ` +
  `yangi versiyalar va foydali maslahatlar o'sha yerda chiqadi.\n\n` +
  `1️⃣ «${BTN_INSTAGRAM}» tugmasini bosib, obuna bo'ling.\n` +
  `2️⃣ Keyin «${BTN_FOLLOWED}» tugmasini bosing — dastur darhol yuboriladi.`;

export const THANKS_FOLLOWED = "Rahmat! Dastur yuborilmoqda…";

export const NO_FILE_YET =
  "⏳ Dastur fayli hali botga yuklanmagan. Birozdan keyin qayta urinib ko'ring.";

export const NO_FILE_LINK = "Dasturni quyidagi havoladan yuklab oling 👇";

export const HELP =
  `/start — boshlash\n` +
  `/yuklab — dasturni yuklab olish\n` +
  `/yoriqnoma — foydalanish yo'riqnomasi\n` +
  `/id — Telegram ID ingiz`;

export const ADMIN_HELP =
  `\n\n<b>Admin:</b>\n` +
  `• Botga <b>.zip</b> (yoki .exe) faylni yuboring — u yangi versiya sifatida saqlanadi. ` +
  `Faylga yozilgan izoh (caption) foydalanuvchilarga ham ko'rsatiladi, masalan «Versiya 0.2».\n` +
  `• /stat — statistika`;

export function savedReply(app) {
  return (
    `✅ Saqlandi: <b>${escapeHtml(app.fileName)}</b> (${formatSize(app.fileSize)})\n` +
    (app.note ? `Izoh: ${escapeHtml(app.note)}\n` : '') +
    `Endi foydalanuvchilar shu faylni oladi. Tekshirish uchun /yuklab bosing.`
  );
}

export function stats(s) {
  return (
    `📊 <b>Statistika</b>\n` +
    `Foydalanuvchilar: <b>${s.users}</b>\n` +
    `Yuklab olishlar: <b>${s.downloads}</b>\n` +
    `Joriy fayl: ${s.app ? `${escapeHtml(s.app.fileName)} (${formatSize(s.app.fileSize)}), ${s.app.updatedAt.slice(0, 10)}` : 'yo\'q'}`
  );
}
