import { type Locator, type Page } from '@playwright/test';
import { MyAccountPage } from './MyAccountPage';

export class LoginPage {
  private readonly page: Page;

  // Locators
  private readonly emailField: Locator;
  private readonly passwordField: Locator;
  private readonly loginButton: Locator;
  private readonly loginHeading: Locator;

  /** Creates the login page object.
   * @param page - Playwright page.
   */
  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.emailField = page.getByRole('textbox', { name: 'E-Mail Address' });
    this.passwordField = page.getByRole('textbox', { name: 'Password' });
    this.loginButton = page.getByRole('button', { name: 'Login', exact: true });
    this.loginHeading = page.getByRole('heading', { name: 'Returning Customer', level: 2 });
  }

  /** Checks that the login form is displayed.
   * @returns Whether the login heading is visible.
   */
  async isLoginPageExists(): Promise<boolean> {
    return this.loginHeading.isVisible();
  }

  /** Waits for the login form.
   */
  async waitForLoginPage(): Promise<void> {
    await this.loginHeading.waitFor({ state: 'visible' });
  }

  /** Logs in with customer credentials.
   * @param email - Registered customer email.
   * @param password - Registered customer password.
   * @returns The authenticated account page object.
   */
  async login(email: string, password: string): Promise<MyAccountPage> {
    try {
      await this.emailField.fill(email);
      await this.passwordField.fill(password);
      await this.loginButton.click();
      const myAccountPage = new MyAccountPage(this.page);
      await myAccountPage.waitForMyAccountPage();
      return myAccountPage;
    } catch (error) {
      console.log(`Error logging in customer: ${error}`);
      throw error;
    }
  }
}
