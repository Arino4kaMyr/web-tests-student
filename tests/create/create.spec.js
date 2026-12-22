import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { CreateAdvertisementPage } from '../../pages/createAdvertisementPage.js';
import { AdvertisementsPage } from '../../pages/advertisementsPage.js';
import { AdvertisementDetailPage } from '../../pages/advertisementDetailPage.js';
import { MainPage } from '../../pages/mainPage.js';

test('публикация объявления и проверка в профиле, каталоге и карточке', async ({ authedPage: page, ads }) => {
  const form = new CreateAdvertisementPage(page);
  const catalog = new AdvertisementsPage(page);
  const mainPage = new MainPage(page);
  const detail = new AdvertisementDetailPage(page);
  const ad = ads.data();
  await form.open();
  await form.fill(ad);
  // Регистрируем ID сразу после ответа, до любых проверок интерфейса.
  const created = page.waitForResponse(response => response.url().includes('/api/v1/advertisement') && response.request().method() === 'POST');
  await form.submit();
  const response = await created;
  expect(response.status(), 'Объявление должно быть создано').toBe(201);
  const saved = await response.json();
  ads.register(saved.id);
  await mainPage.openMyAdvertisements();
  await expect(mainPage.advertisementTitle(ad.title)).toBeVisible();
  await catalog.find(ad.title);
  await expect(catalog.cardTitle(saved.id, ad.title)).toBeVisible();
  await catalog.openCard(saved.id);
  await expect(page).toHaveURL(new RegExp(`/advertisements/${saved.id}/?$`));
  await expect(detail.title(ad.title)).toBeVisible();
  await expect(detail.description(ad.description)).toBeVisible();
  await expect(detail.price(`${ad.price.toLocaleString('ru-RU')} ₽`)).toBeVisible();
  await expect(detail.quantity(`В наличии ${ad.quantity} шт.`)).toBeVisible();
  await expect(detail.photo(ad.title)).toBeVisible();
});

test('пустая форма показывает обязательные поля', async ({ authedPage: page }) => {
  const form = new CreateAdvertisementPage(page);
  await form.open();
  await form.submit();
  for (const message of ['Введите название объявления', 'Добавьте описание', 'Загрузите хотя бы одну фотографию']) await expect(form.error(message)).toBeVisible();
  await expect(page).toHaveURL(/\/advertisements\/create\/?$/);
});

for (const [field, value, message] of [
  ['price', 1000001, 'Цена не должна превышать 1 000 000 ₽'],
  ['quantity', 101, 'Количество не должно превышать 100'],
]) {
  test(`форма отклоняет ${field} выше максимума`, async ({ authedPage: page }) => {
    const form = new CreateAdvertisementPage(page);
    const ad = { title: `Проверка ${field} ${Date.now()}`, description: 'Тестовое описание', price: 1234, quantity: 2, [field]: value };
    await form.open();
    await form.fill(ad);
    const requests = [];
    page.on('request', request => { if (request.method() === 'POST' && new URL(request.url()).pathname === '/api/v1/advertisement') requests.push(request); });
    await form.submit();
    await expect(form.error(message)).toBeVisible();
    await expect(page).toHaveURL(/\/advertisements\/create\/?$/);
    await expect(form.title).toHaveValue(ad.title);
    await expect(form.description).toHaveValue(ad.description);
    await expect(form.price).toHaveValue(String(ad.price));
    await expect(form.quantity).toHaveValue(String(ad.quantity));
    await expect(form.photoPreview).toBeVisible();
    expect(requests, 'Запрос создания не должен отправляться').toHaveLength(0);
  });
}

test('гость перенаправляется на страницу входа', async ({ page }) => {
  const form = new CreateAdvertisementPage(page);
  await form.open();
  await expect(page).toHaveURL(/\/auth\/login\/?$/);
  await expect(form.loginHeading).toBeVisible();
});
