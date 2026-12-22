import { BasePage } from './basePage.js';
import { photoPath } from '../helpers/advertisements.js';

export class CreateAdvertisementPage extends BasePage {
  constructor(page) {
    super(page);
    this.title = page.getByLabel(/название/i);
    this.description = page.getByLabel(/описание/i);
    this.price = page.getByLabel(/цена/i);
    this.quantity = page.locator('[data-marker="quantity-section"] input');
    this.multiple = page.locator('[data-marker="quantity-toggle"]');
    this.photo = page.locator('input[type="file"]');
    this.submitButton = page.getByRole('button', { name: /опубликовать|разместить объявление/i }).last();
    this.photoPreview = page.getByRole('img', { name: 'New preview 1' });
    this.loginHeading = page.getByRole('heading', { name: 'Вход в аккаунт' });
  }
  error(message) { return this.page.getByText(message, { exact: true }); }
  async submit() { await this.submitButton.click(); }
  async open() { await super.open('/advertisements/create'); }
  async fill(ad) {
    await this.title.fill(ad.title);
    await this.description.fill(ad.description);
    await this.price.fill(String(ad.price));
    await this.multiple.click();
    await this.quantity.fill(String(ad.quantity));
    await this.photo.setInputFiles(photoPath);
  }
}
