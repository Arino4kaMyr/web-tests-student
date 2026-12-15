import { test as base, expect } from '@playwright/test';
import { loadCredentials } from '../configs/environment.js';
import { applyAuthToLocalStorage, login } from '../helpers/auth.js';

export const test = base.extend({
  authedPage: async ({ request, page, baseURL }, use) => {
    const auth = await login(request, baseURL, loadCredentials());
    await applyAuthToLocalStorage(page, baseURL, auth);
    await use(page);
  },
});

export { expect };
