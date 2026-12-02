const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { createInvalidCredentials } = require('../utils/testData');
const { attachScreenshot } = require('../utils/reportHelper');

test.describe('Q1 - Invalid Login', () => {
  test('displays error message and keeps user logged out on invalid credentials', async ({ page }, testInfo) => {
    const loginPage = new LoginPage(page);
    const invalidCreds = createInvalidCredentials();

    await loginPage.goto();
    await loginPage.login(invalidCreds.email, invalidCreds.password);

    await expect(loginPage.validationErrorSummary).toBeVisible();
    await expect(loginPage.validationErrorSummary).toContainText(
      'Login was unsuccessful. Please correct the errors and try again.',
    );
    await expect(loginPage.validationErrorSummary).toContainText('No customer account found');

    await expect(loginPage.loginLink).toBeVisible();
    await expect(loginPage.logoutLink).toBeHidden();
    await expect(page).toHaveURL(/\/login/);

    await attachScreenshot(page, testInfo, 'Q1 - Invalid Login Error');
  });
});
