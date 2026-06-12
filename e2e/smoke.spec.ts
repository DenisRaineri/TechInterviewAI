import { test, expect } from '@playwright/test';

test.describe('Health check', () => {
  test('API health responde com sucesso', async ({ request }) => {
    const response = await request.get('/api/health');
    expect(response.ok()).toBeTruthy();

    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.data.status).toMatch(/healthy|degraded/);
  });
});

test.describe('Autenticação', () => {
  test('redireciona dashboard não autenticado para login', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login/);
  });

  test('página de login renderiza formulário', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByRole('heading', { name: 'Entrar' })).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Senha')).toBeVisible();
  });

  test('página de registro renderiza formulário', async ({ page }) => {
    await page.goto('/register');
    await expect(page.getByRole('heading', { name: 'Criar conta' })).toBeVisible();
  });
});

test.describe('Navegação pública', () => {
  test('home redireciona para login', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe('Páginas protegidas', () => {
  test('study-plan requer autenticação', async ({ page }) => {
    await page.goto('/dashboard/study-plan');
    await expect(page).toHaveURL(/\/login/);
  });

  test('interview new requer autenticação', async ({ page }) => {
    await page.goto('/dashboard/interview/new');
    await expect(page).toHaveURL(/\/login/);
  });
});
