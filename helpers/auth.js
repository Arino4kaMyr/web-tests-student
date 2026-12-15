export async function login(request, baseURL, credentials) {
  const response = await request.post(new URL('/api/v1/auth/login', baseURL).href, {
    data: credentials,
    maxRedirects: 0,
  });
  if (!response.ok()) {
    throw new Error(`Ошибка входа через API: HTTP ${response.status()}`);
  }
  return response.json();
}

export async function applyAuthToLocalStorage(page, baseURL, { token, user }) {
  if (!token || !user) {
    throw new Error('В ответе API входа нет токена или данных пользователя');
  }

  // Testboard хранит сессию в localStorage, а не в cookies.
  await page.addInitScript(({ origin, token, user }) => {
    if (window !== window.top || window.location.origin !== origin) return;

    localStorage.setItem('auth_token', token);
    localStorage.setItem('auth_user', JSON.stringify(user));
    localStorage.setItem('auth-storage', JSON.stringify({ state: { user, token }, version: 0 }));
  }, { origin: new URL(baseURL).origin, token, user });
}
