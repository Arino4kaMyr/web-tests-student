import { test, expect } from '../../fixtures/advertisements.fixture.js';
import { AdvertisementsPage, FavoritesPage } from '../../pages/advertisementsPage.js';

async function addFromCatalog(page, ad) {
  const catalog = new AdvertisementsPage(page);
  await catalog.addFavorite(ad);
  await expect(catalog.favorite(ad.id)).toHaveAttribute('aria-pressed', 'true');
}
async function expectAd(favorites, ad) {
  await expect(favorites.card(ad.id)).toBeVisible();
  await expect(favorites.cardTitle(ad.id, ad.title)).toBeVisible();
  await expect(favorites.favorite(ad.id)).toHaveAttribute('aria-pressed', 'true');
}

test('гостевое избранное изначально пусто', async ({ page }) => {
  const favorites = new FavoritesPage(page);
  await favorites.open();
  await expect(favorites.heading).toBeVisible();
  await expect(favorites.emptyMessage).toBeVisible();
  await expect(favorites.cards).toHaveCount(0);
});

test('добавление объявления из каталога в избранное', async ({ page, ads }) => {
  const ad = await ads.create();
  await addFromCatalog(page, ad);
  const favorites = new FavoritesPage(page);
  await favorites.open();
  await expectAd(favorites, ad);
});

test('избранное сохраняется после обновления', async ({ page, ads }) => {
  const ad = await ads.create();
  await addFromCatalog(page, ad);
  const favorites = new FavoritesPage(page);
  await favorites.open();
  await expectAd(favorites, ad);
  await page.reload();
  await expectAd(favorites, ad);
});

test('удаление объявления из избранного', async ({ page, ads }) => {
  const ad = await ads.create();
  await addFromCatalog(page, ad);
  const favorites = new FavoritesPage(page);
  await favorites.open();
  await expectAd(favorites, ad);
  await favorites.toggleFavorite(ad.id);
  await expect(favorites.card(ad.id)).toHaveCount(0);
  await expect(favorites.emptyMessage).toBeVisible();
  const catalog = new AdvertisementsPage(page);
  await catalog.find(ad.title);
  await expect(catalog.favorite(ad.id)).toHaveAttribute('aria-pressed', 'false');
});

test('поиск без совпадений не удаляет избранное', async ({ page, ads }) => {
  const first = await ads.create();
  const second = await ads.create();
  await addFromCatalog(page, first);
  await addFromCatalog(page, second);
  const favorites = new FavoritesPage(page);
  await favorites.open();
  await expectAd(favorites, first);
  await expectAd(favorites, second);
  await favorites.search.fill(`нет совпадений ${Date.now()}`);
  await expect(favorites.cards).toHaveCount(0);
  await expect(favorites.emptyMessage).toBeVisible();
  await favorites.search.clear();
  await expectAd(favorites, first);
  await expectAd(favorites, second);
});
