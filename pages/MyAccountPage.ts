import { type Locator, type Page } from '@playwright/test';

export class MyAccountPage {
  // Locators
  private readonly accountHeading: Locator;

  /** Creates the authenticated account page object.
   * @param page - Playwright page.
   */
  constructor(page: Page) {
    // Initialize locators with CSS selectors
    this.accountHeading = page.getByRole('heading', { name: 'My Account', level: 1 });
  }

  /** Checks that the authenticated account dashboard is displayed.
   * @returns Whether the account heading is visible.
   */
  async isMyAccountPageExists(): Promise<boolean> {
    return this.accountHeading.isVisible();
  }

  /** Waits for the authenticated account dashboard.
   */
  async waitForMyAccountPage(): Promise<void> {
    await this.accountHeading.waitFor({ state: 'visible' });
  }
}
