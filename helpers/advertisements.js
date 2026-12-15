import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';

export const photoPath = 'assets/test-photo.png';
export function newAdvertisement() {
  return { title: `Автотест ${randomUUID()}`, description: 'Описание тестового объявления', price: 1234, quantity: 2 };
}

export class AdvertisementsApi {
  constructor(request, baseURL, auth) { this.request = request; this.baseURL = baseURL; this.auth = auth; }
  url(id) { const url = new URL('/api/v1/advertisement', this.baseURL); if (id) url.searchParams.set('id', id); return url.href; }
  headers() { return { Authorization: `Bearer ${this.auth.token}` }; }
  async create(ad) {
    const response = await this.request.post(this.url(), { headers: this.headers(), multipart: {
      title: ad.title, description: ad.description, price: String(ad.price), quantity: String(ad.quantity),
      photos: { name: 'test-photo.png', mimeType: 'image/png', buffer: await readFile(photoPath) },
    } });
    if (response.status() !== 201) throw new Error(`Создание объявления: HTTP ${response.status()} ${await response.text()}`);
    return response.json();
  }
  async removeOwned(id) {
    const response = await this.request.get(this.url(id));
    if (response.status() === 404) return;
    if (!response.ok()) throw new Error(`Проверка владельца ${id}: HTTP ${response.status()}`);
    const ad = await response.json();
    if (!this.auth.user.id || ad.user_id !== this.auth.user.id) throw new Error(`Отказ от удаления ${id}: владелец не совпадает`);
    const deletion = await this.request.delete(this.url(id), { headers: this.headers() });
    if (deletion.status() !== 204) throw new Error(`Удаление ${id}: HTTP ${deletion.status()}`);
  }
}
