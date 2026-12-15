import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  email(expectedEmail) {
    return this.page.getByText(expectedEmail, { exact: true });
  }
}
