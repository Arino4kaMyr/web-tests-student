import { BasePage } from './basePage.js';

export class AdvertisementDetailPage extends BasePage {
  title(value) { return this.page.getByRole('heading', { name: value, exact: true, level: 1 }); }
  description(value) { return this.page.getByText(value, { exact: true }); }
  price(value) { return this.page.getByText(value, { exact: true }); }
  quantity(value) { return this.page.getByText(value, { exact: true }); }
  photo(title) { return this.page.getByRole('img', { name: `${title} - фото 1`, exact: true }); }
}
