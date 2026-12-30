import { type Locator, type Page } from '@playwright/test';

export class AccountSuccessPage {
  // Locators
  private readonly accountCreatedHeading: Locator;

  /** Creates the account-success page object.
   * @param page - Playwright page.
   */
  constructor(page: Page) {
    // Initialize locators with CSS selectors
    this.accountCreatedHeading = page.getByRole('heading', {
      name: 'Your Account Has Been Created!',
      level: 1,
    });
  }

  /** Checks that the account-created confirmation is displayed.
   * @returns Whether the confirmation heading is visible.
   */
  async isAccountCreated(): Promise<boolean> {
    return this.accountCreatedHeading.isVisible();
  }

  /** Waits for the account-created confirmation.
   */
  async waitForAccountCreated(): Promise<void> {
    await this.accountCreatedHeading.waitFor({ state: 'visible' });
  }
}
