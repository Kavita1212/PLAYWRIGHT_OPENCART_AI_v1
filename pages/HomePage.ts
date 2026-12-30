import { type Locator, type Page } from '@playwright/test';
import { AccountLogoutPage } from './AccountLogoutPage';
import { LoginPage } from './LoginPage';
import { RegisterPage } from './RegisterPage';
import { SearchResultsPage } from './SearchResultsPage';

export class HomePage {
  private readonly page: Page;

  // Locators
  private readonly topNavigation: Locator;
  private readonly accountButton: Locator;
  private readonly searchBox: Locator;
  private readonly storeLink: Locator;

  /** Creates the home-page object.
   * @param page - Playwright page.
   */
  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.topNavigation = page.locator('#top');
    this.accountButton = this.topNavigation.getByRole('button', { name: 'My Account' });
    this.searchBox = page.getByRole('textbox', { name: 'Search' });
    this.storeLink = page.getByRole('link', { name: 'Your Store' });
  }

  /** Checks that the store home page is displayed.
   * @returns Whether the store link is visible.
   */
  async isHomePageExists(): Promise<boolean> {
    return this.storeLink.isVisible();
  }

  /** Opens the customer registration page.
   * @returns The registration page object.
   */
  async openRegisterPage(): Promise<RegisterPage> {
    try {
      await this.accountButton.click();
      await this.topNavigation.getByRole('link', { name: 'Register', exact: true }).click();
      const registerPage = new RegisterPage(this.page);
      await registerPage.waitForRegisterPage();
      return registerPage;
    } catch (error) {
      console.log(`Error opening registration page: ${error}`);
      throw error;
    }
  }

  /** Opens the customer login page.
   * @returns The login page object.
   */
  async openLoginPage(): Promise<LoginPage> {
    try {
      await this.accountButton.click();
      await this.topNavigation.getByRole('link', { name: 'Login', exact: true }).click();
      const loginPage = new LoginPage(this.page);
      await loginPage.waitForLoginPage();
      return loginPage;
    } catch (error) {
      console.log(`Error opening login page: ${error}`);
      throw error;
    }
  }

  /** Logs out the current customer.
   * @returns The logout confirmation page object.
   */
  async logout(): Promise<AccountLogoutPage> {
    try {
      await this.accountButton.click();
      await this.topNavigation.getByRole('link', { name: 'Logout', exact: true }).click();
      const accountLogoutPage = new AccountLogoutPage(this.page);
      await accountLogoutPage.waitForLogoutPage();
      return accountLogoutPage;
    } catch (error) {
      console.log(`Error logging out customer: ${error}`);
      throw error;
    }
  }

  /** Searches the store for a product.
   * @param productName - Product name to search for.
   * @returns The search-results page object.
   */
  async searchProduct(productName: string): Promise<SearchResultsPage> {
    try {
      await this.searchBox.fill(productName);
      await this.searchBox.press('Enter');
      const searchResultsPage = new SearchResultsPage(this.page);
      await searchResultsPage.waitForSearchResultsPage();
      return searchResultsPage;
    } catch (error) {
      console.log(`Error searching for product: ${error}`);
      throw error;
    }
  }

}
