import { type Locator, type Page } from '@playwright/test';
import { ProductPage } from './ProductPage';

export class SearchResultsPage {
  private readonly page: Page;

  // Locators
  private readonly resultsHeading: Locator;

  /** Creates the product-search results page object.
   * @param page - Playwright page.
   */
  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.resultsHeading = page.getByRole('heading', {
      name: 'Products meeting the search criteria',
      level: 2,
    });
  }

  /** Checks that the product search results are displayed.
   * @returns Whether the results heading is visible.
   */
  async isSearchResultsPageExists(): Promise<boolean> {
    return this.resultsHeading.isVisible();
  }

  /** Waits for the product search results.
   */
  async waitForSearchResultsPage(): Promise<void> {
    await this.resultsHeading.waitFor({ state: 'visible' });
  }

  /** Checks whether a product appears in search results.
   * @param productName - Expected product name.
   * @returns Whether the product link is visible.
   */
  async isProductVisible(productName: string): Promise<boolean> {
    return this.page.getByText(productName, { exact: true }).isVisible();
  }

  /** Opens a product from the search results.
   * @param productName - Product name to open.
   * @returns The product-details page object.
   */
  async openProduct(productName: string): Promise<ProductPage> {
    await this.page.getByText(productName, { exact: true }).click();
    const productPage = new ProductPage(this.page);
    await productPage.waitForProductDetailsPage();
    return productPage;
  }
}
