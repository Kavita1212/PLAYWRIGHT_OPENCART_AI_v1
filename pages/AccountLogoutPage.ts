import { type Locator, type Page } from '@playwright/test';
import { HomePage } from './HomePage';

export class AccountLogoutPage {
  private readonly page: Page;

  // Locators
  private readonly logoutHeading: Locator;
  private readonly continueLink: Locator;

  /** Creates the account-logout page object.
   * @param page - Playwright page.
   */
  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.logoutHeading = page.getByRole('heading', { name: 'Account Logout', level: 1 });
    this.continueLink = page.getByRole('link', { name: 'Continue', exact: true });
  }

  /** Checks that the logout confirmation is displayed.
   * @returns Whether the logout heading is visible.
   */
  async isLogoutSuccessful(): Promise<boolean> {
    return this.logoutHeading.isVisible();
  }

  /** Waits for the logout confirmation.
   */
  async waitForLogoutPage(): Promise<void> {
    await this.logoutHeading.waitFor({ state: 'visible' });
  }

  /** Returns to the store after logout.
   * @returns The home-page object.
   */
  async clickContinue(): Promise<HomePage> {
    await this.continueLink.click();
    const homePage = new HomePage(this.page);
    await this.page.getByRole('link', { name: 'Your Store' }).waitFor({ state: 'visible' });
    return homePage;
  }
}
