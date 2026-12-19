// Oddiy JSON ombor: joriy fayl (file_id) va foydalanuvchilar soni.
// Ma'lumotlar bazasi shart emas — bot kichik.
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';

export class Store {
  constructor(dir) {
    this.file = path.join(dir, 'state.json');
    this.dir = dir;
    this.state = { app: null, users: {}, downloads: 0 };
    this.saving = Promise.resolve();
  }

  async load() {
    await mkdir(this.dir, { recursive: true });
    try {
      const data = JSON.parse(await readFile(this.file, 'utf8'));
      this.state = { app: data.app ?? null, users: data.users ?? {}, downloads: data.downloads ?? 0 };
    } catch (err) {
      if (err.code !== 'ENOENT') console.error('state.json o\'qilmadi, yangidan boshlanadi:', err.message);
    }
    return this;
  }

  // Yozuvlar navbat bilan, vaqtinchalik fayl orqali (buzilmasligi uchun).
  save() {
    this.saving = this.saving.then(async () => {
      const tmp = `${this.file}.tmp`;
      await writeFile(tmp, JSON.stringify(this.state, null, 2));
      await rename(tmp, this.file);
    }).catch((err) => console.error('Saqlashda xato:', err.message));
    return this.saving;
  }

  get app() {
    return this.state.app;
  }

  setApp({ fileId, fileName, fileSize, note }) {
    this.state.app = { fileId, fileName, fileSize, note: note || '', updatedAt: new Date().toISOString() };
    return this.save();
  }

  touchUser(user) {
    if (!user || this.state.users[user.id]) return;
    this.state.users[user.id] = { firstSeen: new Date().toISOString() };
    return this.save();
  }

  // Instagram'ga obuna bo'ldim tugmasini bosganlar qayta so'ralmaydi.
  hasFollowed(userId) {
    return Boolean(this.state.users[userId]?.followedAt);
  }

  markFollowed(userId) {
    const u = (this.state.users[userId] ??= { firstSeen: new Date().toISOString() });
    if (u.followedAt) return this.saving;
    u.followedAt = new Date().toISOString();
    return this.save();
  }

  countDownload() {
    this.state.downloads += 1;
    return this.save();
  }

  stats() {
    return { users: Object.keys(this.state.users).length, downloads: this.state.downloads, app: this.state.app };
  }
}
