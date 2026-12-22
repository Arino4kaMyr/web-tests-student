import { BasePage } from './basePage.js';

export class AdvertisementsPage extends BasePage {
  constructor(page) {
    super(page);
    this.search = page.getByPlaceholder('Что ищем?');
    this.cards = page.locator('[data-marker="advertisement-card"]');
  }
  card(id) { return this.cards.filter({ has: this.page.locator(`a[href="/advertisements/${id}"]`) }); }
  favorite(id) { return this.card(id).locator('[data-marker="favorite-button"]'); }
  cardTitle(id, title) { return this.card(id).getByText(title, { exact: true }); }
  async openCard(id) { await this.card(id).locator('a').click(); }
  async toggleFavorite(id) { await this.favorite(id).click(); }
  async find(title) { await this.open('/'); await this.search.fill(title); }
  async addFavorite(ad) { await this.find(ad.title); await this.toggleFavorite(ad.id); }
}
export class FavoritesPage extends AdvertisementsPage {
  constructor(page) {
    super(page);
    this.search = page.getByRole('searchbox');
    this.heading = page.getByRole('heading', { name: 'Избранное', exact: true });
    this.emptyMessage = page.getByText('В избранном пока пусто', { exact: true });
  }
  async open() { await super.open('/favorites'); }
  async searchFor(query) { await this.search.fill(query); }
  async clearSearch() { await this.search.clear(); }
}
