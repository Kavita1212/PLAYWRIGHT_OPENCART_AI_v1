import { type Locator, type Page } from '@playwright/test';
import { AccountSuccessPage } from './AccountSuccessPage';

export class RegisterPage {
  private readonly page: Page;

  // Locators
  private readonly firstNameField: Locator;
  private readonly lastNameField: Locator;
  private readonly emailField: Locator;
  private readonly passwordField: Locator;
  private readonly privacyPolicyCheckbox: Locator;
  private readonly continueButton: Locator;
  private readonly registerHeading: Locator;

  /** Creates the registration page object.
   * @param page - Playwright page.
   */
  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.firstNameField = page.getByRole('textbox', { name: '* First Name' });
    this.lastNameField = page.getByRole('textbox', { name: '* Last Name' });
    this.emailField = page.getByRole('textbox', { name: '* E-Mail' });
    this.passwordField = page.getByRole('textbox', { name: '* Password' });
    this.privacyPolicyCheckbox = page.locator('input[name="agree"]');
    this.continueButton = page.getByRole('button', { name: 'Continue', exact: true });
    this.registerHeading = page.getByRole('heading', { name: 'Register Account', level: 1 });
  }

  /** Checks that the registration form is displayed.
   * @returns Whether the registration heading is visible.
   */
  async isRegisterPageExists(): Promise<boolean> {
    return this.registerHeading.isVisible();
  }

  /** Waits for the registration form.
   */
  async waitForRegisterPage(): Promise<void> {
    await this.registerHeading.waitFor({ state: 'visible' });
  }

  /** Submits valid customer details.
   * @param customer - New customer's registration data.
   * @returns The account-created confirmation page object.
   */
  async completeRegistration(customer: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }): Promise<AccountSuccessPage> {
    try {
      await this.firstNameField.fill(customer.firstName);
      await this.lastNameField.fill(customer.lastName);
      await this.emailField.fill(customer.email);
      await this.passwordField.fill(customer.password);
      await this.privacyPolicyCheckbox.check();
      await this.continueButton.click();
      const accountSuccessPage = new AccountSuccessPage(this.page);
      await accountSuccessPage.waitForAccountCreated();
      return accountSuccessPage;
    } catch (error) {
      console.log(`Error registering customer: ${error}`);
      throw error;
    }
  }
}
