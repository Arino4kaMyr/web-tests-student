import { test as base, expect } from './auth.fixture.js';
import { login } from '../helpers/auth.js';
import { loadCredentials } from '../configs/environment.js';
import { AdvertisementsApi, newAdvertisement } from '../helpers/advertisements.js';

export const test = base.extend({
  ads: async ({ request, baseURL }, use) => {
    const auth = await login(request, baseURL, loadCredentials());
    const api = new AdvertisementsApi(request, baseURL, auth);
    const ids = new Set();
    try {
      await use({
        data: newAdvertisement,
        register: id => { if (!id) throw new Error('В ответе создания нет ID'); ids.add(id); },
        create: async () => {
          const ad = await api.create(newAdvertisement());
          if (!ad.id) throw new Error('В ответе создания нет ID');
          ids.add(ad.id);
          return ad;
        },
      });
    } finally {
      const errors = [];
      for (const id of ids) { try { await api.removeOwned(id); } catch (error) { errors.push(error); } }
      if (errors.length) throw new AggregateError(errors, `Не удалось очистить объявления: ${errors.map(e => e.message).join('; ')}`);
    }
  },
});
export { expect };
