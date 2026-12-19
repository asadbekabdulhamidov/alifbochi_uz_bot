// Ochiq Alifbo Telegram boti.
//
// Fayl hajmi haqida: bot API orqali faylni YUKLASH (upload) 50 MB bilan cheklangan,
// lekin Telegram serverida turgan faylni file_id orqali QAYTA YUBORISHDA bunday cheklov yo'q.
// Shuning uchun admin zip faylni o'z Telegram ilovasidan botga bir marta yuboradi
// (ilovadan 2 GB gacha mumkin), bot uning file_id sini saqlaydi va hammaga shu bilan jo'natadi.
import { Bot, GrammyError, HttpError, InlineKeyboard, Keyboard } from 'grammy';
import { Store } from './store.js';
import * as t from './texts.js';

// Node 20.12+: .env faylni o'qiydi. Fayl bo'lmasa (masalan serverda), muhit o'zgaruvchilari ishlatiladi.
try {
  process.loadEnvFile('.env');
} catch {}

const token = process.env.BOT_TOKEN?.trim();
if (!token) {
  console.error('BOT_TOKEN topilmadi. .env.example dan .env yarating va @BotFather tokenini yozing.');
  process.exit(1);
}

const adminIds = new Set(
  (process.env.ADMIN_IDS ?? '').split(',').map((s) => Number(s.trim())).filter(Boolean),
);
const downloadUrl = process.env.DOWNLOAD_URL?.trim() || '';
// Ixtiyoriy: yuklashdan oldin Instagram'ga obuna bo'lishni so'rash. Bo'sh bo'lsa, so'ralmaydi.
const instagramUrl = process.env.INSTAGRAM_URL?.trim() || '';
const store = await new Store(process.env.DATA_DIR?.trim() || 'data').load();

const isAdmin = (ctx) => adminIds.has(ctx.from?.id);
const HTML = { parse_mode: 'HTML' };
const mainKeyboard = new Keyboard().text(t.BTN_DOWNLOAD).text(t.BTN_GUIDE).resized().persistent();

const bot = new Bot(token);

// Faqat shaxsiy chatda ishlaymiz; foydalanuvchini hisobga olamiz.
bot.use(async (ctx, next) => {
  if (ctx.chat && ctx.chat.type !== 'private') return;
  store.touchUser(ctx.from);
  await next();
});

bot.command('start', async (ctx) => {
  await ctx.reply(t.welcome(ctx.from?.first_name ?? ''), { ...HTML, reply_markup: mainKeyboard });
  if (isAdmin(ctx)) await ctx.reply(t.HELP + t.ADMIN_HELP, HTML);
});

bot.command('help', (ctx) => ctx.reply(t.HELP + (isAdmin(ctx) ? t.ADMIN_HELP : ''), HTML));
bot.command('id', (ctx) => ctx.reply(`Telegram ID ingiz: <code>${ctx.from.id}</code>`, HTML));

async function sendApp(ctx) {
  const app = store.app;
  if (app) {
    await ctx.replyWithChatAction('upload_document');
    await ctx.replyWithDocument(app.fileId, { caption: t.fileCaption(app), ...HTML });
    store.countDownload();
  } else if (downloadUrl) {
    await ctx.reply(t.NO_FILE_LINK, {
      reply_markup: new InlineKeyboard().url(t.BTN_DOWNLOAD, downloadUrl),
    });
    store.countDownload();
  } else {
    return ctx.reply(t.NO_FILE_YET);
  }
  await ctx.reply(t.guide(app?.fileName), { ...HTML, reply_markup: mainKeyboard });
}

// Instagram obunasini Telegram tekshira olmaydi (ochiq API yo'q), shuning uchun foydalanuvchi
// so'ziga ishonamiz: "Obuna bo'ldim" bosilgach fayl yuboriladi va keyingi safar so'ralmaydi.
const FOLLOWED_CB = 'ig_followed';

async function requestDownload(ctx) {
  if (!instagramUrl || isAdmin(ctx) || store.hasFollowed(ctx.from.id)) return sendApp(ctx);
  await ctx.reply(t.INSTAGRAM_PROMPT, {
    ...HTML,
    reply_markup: new InlineKeyboard().url(t.BTN_INSTAGRAM, instagramUrl).row().text(t.BTN_FOLLOWED, FOLLOWED_CB),
  });
}

bot.callbackQuery(FOLLOWED_CB, async (ctx) => {
  await ctx.answerCallbackQuery(t.THANKS_FOLLOWED);
  const firstTime = !store.hasFollowed(ctx.from.id);
  await store.markFollowed(ctx.from.id);
  // Tugmalarni olib tashlaymiz, ikki marta bosilmasin.
  await ctx.editMessageReplyMarkup({ reply_markup: undefined }).catch(() => {});
  if (firstTime) await sendApp(ctx);
});

bot.command(['yuklab', 'download'], requestDownload);
bot.hears(t.BTN_DOWNLOAD, requestDownload);

const sendGuide = (ctx) => ctx.reply(t.guide(store.app?.fileName), { ...HTML, reply_markup: mainKeyboard });
bot.command(['yoriqnoma', 'guide'], sendGuide);
bot.hears(t.BTN_GUIDE, sendGuide);

bot.command('stat', (ctx) => (isAdmin(ctx) ? ctx.reply(t.stats(store.stats()), HTML) : undefined));

// Admin foydalanuvchi xabariga javob beradi (bot yuborgan xabarga "Reply" qilib).
bot.on('message', async (ctx, next) => {
  const replied = ctx.message.reply_to_message;
  const match = replied?.from?.id === ctx.me.id && /#id(\d+)/.exec(replied.text ?? '');
  if (!isAdmin(ctx) || !match) return next();
  try {
    await ctx.api.copyMessage(Number(match[1]), ctx.chat.id, ctx.message.message_id);
    await ctx.reply('✅ Javob yuborildi.');
  } catch (err) {
    await ctx.reply(`Yuborilmadi: ${err.description ?? err.message}`);
  }
});

// Admin yangi versiya faylini yuboradi.
bot.on('message:document', async (ctx) => {
  if (!isAdmin(ctx)) return forwardToAdmins(ctx);
  const doc = ctx.message.document;
  const name = doc.file_name ?? 'fayl';
  if (!/\.(zip|exe|rar|7z)$/i.test(name)) {
    return ctx.reply('Bu dastur fayliga o\'xshamaydi (.zip yoki .exe kutilgan). Saqlanmadi.');
  }
  await store.setApp({
    fileId: doc.file_id,
    fileName: name,
    fileSize: doc.file_size,
    note: ctx.message.caption?.trim(),
  });
  await ctx.reply(t.savedReply(store.app), HTML);
});

// Oddiy foydalanuvchi savol yozsa — adminlarga yetkazamiz.
async function forwardToAdmins(ctx) {
  if (adminIds.size === 0) return ctx.reply(t.HELP, { reply_markup: mainKeyboard });
  const u = ctx.from;
  const who = `${t.escapeHtml([u.first_name, u.last_name].filter(Boolean).join(' '))}` +
    (u.username ? ` @${u.username}` : '');
  for (const admin of adminIds) {
    try {
      await ctx.api.sendMessage(admin, `✉️ Xabar: ${who} #id${u.id}\n<i>Javob berish uchun shu xabarga Reply qiling.</i>`, HTML);
      await ctx.api.copyMessage(admin, ctx.chat.id, ctx.message.message_id);
    } catch (err) {
      console.error(`Admin ${admin} ga yuborilmadi:`, err.message);
    }
  }
  await ctx.reply('✅ Xabaringiz yuborildi, tez orada javob beramiz.', { reply_markup: mainKeyboard });
}

bot.on('message', (ctx) => {
  if (ctx.message.text?.startsWith('/')) return ctx.reply(t.HELP, { reply_markup: mainKeyboard });
  if (isAdmin(ctx)) return ctx.reply(t.HELP + t.ADMIN_HELP, HTML);
  return forwardToAdmins(ctx);
});

bot.catch(({ ctx, error }) => {
  const where = `update ${ctx.update.update_id}`;
  if (error instanceof GrammyError) console.error(`Telegram xatosi (${where}):`, error.description);
  else if (error instanceof HttpError) console.error(`Tarmoq xatosi (${where}):`, error.message);
  else console.error(`Xato (${where}):`, error);
});

await bot.api.setMyCommands([
  { command: 'yuklab', description: 'Dasturni yuklab olish' },
  { command: 'yoriqnoma', description: "Foydalanish yo'riqnomasi" },
  { command: 'start', description: 'Boshlash' },
]);

for (const sig of ['SIGINT', 'SIGTERM']) process.once(sig, () => bot.stop());

if (adminIds.size === 0) console.warn('ADMIN_IDS bo\'sh: hech kim fayl yuklay olmaydi. Botga /id yozing va ID ni .env ga qo\'shing.');
await bot.start({
  drop_pending_updates: false,
  onStart: (me) => console.log(`@${me.username} ishga tushdi. Joriy fayl: ${store.app?.fileName ?? 'yo\'q'}`),
});
