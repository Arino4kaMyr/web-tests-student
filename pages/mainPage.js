import { BasePage } from './basePage.js';

export class MainPage extends BasePage {
  constructor(page) {
    super(page);
    this.loginButton = page.locator('[data-marker="login-button-desktop"]');
    this.userMenuButton = page.locator('[data-marker="user-menu-button"]');
    this.profileLink = page.locator('[data-marker="profile-link"]');
    this.myAdsLink = page.locator('[data-marker="my-ads-dropdown-link"]');
  }

  async openLogin() {
    await this.loginButton.click();
  }

  async openProfile() {
    await this.userMenuButton.click();
    await this.profileLink.click();
  }

  async openMyAdvertisements() {
    await this.userMenuButton.click();
    await this.myAdsLink.click();
  }

  advertisementTitle(title) {
    return this.page.getByText(title, { exact: true });
  }
}
