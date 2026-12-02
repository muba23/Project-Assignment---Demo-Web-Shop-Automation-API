class BasePage {
  constructor(page) {
    this.page = page;
    this.registerLink = page.locator('.header-links a.ico-register');
    this.loginLink = page.locator('.header-links a.ico-login');
    this.logoutLink = page.locator('.header-links a.ico-logout');
    this.accountEmailLink = page.locator('.header-links a.account');
    this.cartLink = page.locator('#topcartlink a.ico-cart');
    this.cartQtyLabel = page.locator('#topcartlink .cart-qty');
    this.searchInput = page.locator('#small-searchterms');
    this.searchButton = page.locator('input.search-box-button');
    this.notificationBar = page.locator('#bar-notification');
  }

  async gotoHome() {
    await this.page.goto('/');
  }

  async openLogin() {
    await this.loginLink.click();
  }

  async openRegister() {
    await this.registerLink.click();
  }

  async logout() {
    await this.logoutLink.click();
    await this.loginLink.waitFor({ state: 'visible' });
  }

  async openCart() {
    await this.cartLink.click();
  }

  async openCategory(categoryName) {
    await this.page.locator('.top-menu > li > a', { hasText: categoryName }).first().click();
  }

  async searchProduct(keyword) {
    await this.searchInput.fill(keyword);
    await this.searchButton.click();
  }

  async closeNotificationIfVisible() {
    const closeBtn = this.notificationBar.locator('.close');
    if (await closeBtn.isVisible()) {
      await closeBtn.click();
    }
  }
}

module.exports = { BasePage };
