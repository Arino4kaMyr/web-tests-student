import { BasePage } from './basePage.js';

export class LoginPopupPage extends BasePage {
  constructor(page) {
    super(page);
    this.submitButton = page.locator('[data-marker="login-submit-button"]');
    this.emailInput = page.locator('input[type="email"]');
    this.emailError = page.locator('[data-marker="email-error"]');
    this.passwordError = page.locator('[data-marker="password-error"]');
    this.registrationLink = page.getByRole('link', { name: 'Зарегистрироваться' });
  }

  async submit() {
    await this.submitButton.click();
  }

  async fillEmail(email) {
    await this.emailInput.fill(email);
  }

  async openRegistration() {
    await this.registrationLink.click();
  }
}
