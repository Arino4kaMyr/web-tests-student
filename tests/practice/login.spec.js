import { test, expect } from '../../fixtures/auth.fixture.js';
import { loadCredentials } from '../../configs/environment.js';
import { MainPage } from '../../pages/mainPage.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { ProfilePage } from '../../pages/profilePage.js';
import { studentEmail } from '../../helpers/studentEmail.js';

// Не сохраняем артефакты, которые могут содержать данные учебного аккаунта.
test.use({ trace: 'off', screenshot: 'off', video: 'off' });

test('пустая форма показывает ошибки email и пароля', async ({ page }) => {
  const mainPage = new MainPage(page);
  const loginPopup = new LoginPopupPage(page);

  await mainPage.open();
  await mainPage.openLogin();
  await loginPopup.submit();

  await expect(loginPopup.emailError).toHaveText('Email обязателен');
  await expect(loginPopup.passwordError).toHaveText('Пароль обязателен');
});

test('поле email сохраняет введённое значение', async ({ page }) => {
  const mainPage = new MainPage(page);
  const loginPopup = new LoginPopupPage(page);
  const email = studentEmail();

  await mainPage.open();
  await mainPage.openLogin();
  await loginPopup.fillEmail(email);

  await expect(loginPopup.emailInput).toHaveValue(email);
});

test('из формы входа можно перейти к регистрации', async ({ page }) => {
  const mainPage = new MainPage(page);
  const loginPopup = new LoginPopupPage(page);

  await mainPage.open();
  await mainPage.openLogin();
  await loginPopup.openRegistration();

  await expect(page).toHaveURL(/\/auth\/register\/?$/);
  await expect(page.getByRole('heading', { name: 'Регистрация' })).toBeVisible();
});

test('профиль показывает email после входа через API', async ({ authedPage }) => {
  const { email } = loadCredentials();
  const mainPage = new MainPage(authedPage);
  const profilePage = new ProfilePage(authedPage);

  await mainPage.open();
  await mainPage.openProfile();

  await expect(authedPage).toHaveURL(/\/my\/profile\/?$/);
  await expect(profilePage.email(email)).toBeVisible();
});
