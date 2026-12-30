import { type Locator, type Page } from '@playwright/test';

export class ShoppingCartPage {
  private readonly page: Page;

  // Locators
  private readonly cartHeading: Locator;

  /** Creates the shopping-cart page object.
   * @param page - Playwright page.
   */
  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.cartHeading = page.getByRole('heading', { name: /^Shopping Cart/ });
  }

  /** Checks that the shopping-cart page is displayed.
   * @returns Whether the cart heading is visible.
   */
  async isShoppingCartPageExists(): Promise<boolean> {
    return this.cartHeading.isVisible();
  }

  /** Waits for the shopping-cart page.
   */
  async waitForShoppingCartPage(): Promise<void> {
    await this.cartHeading.waitFor({ state: 'visible' });
  }

  /** Checks whether a product is present in the cart.
   * @param productName - Expected product name.
   * @returns Whether the product row is visible.
   */
  async isProductInCart(productName: string): Promise<boolean> {
    return this.productRow(productName).isVisible();
  }

  /** Reads the quantity for a cart product.
   * @param productName - Product name in the cart.
   * @returns The displayed quantity.
   */
  async getProductQuantity(productName: string): Promise<string> {
    return this.productRow(productName).getByRole('textbox').inputValue();
  }

  /** Reads the unit price for a cart product.
   * @param productName - Product name in the cart.
   * @returns The displayed unit price.
   */
  async getProductPrice(productName: string): Promise<string> {
    return this.productRow(productName).getByRole('cell').nth(3).innerText();
  }

  /** Reads the displayed cart total.
   * @returns The cart total text.
   */
  async getCartTotal(): Promise<string> {
    return this.page.getByRole('row', { name: /^Total / }).getByRole('cell').nth(1).innerText();
  }

  private productRow(productName: string): Locator {
    return this.page
      .getByRole('row')
      .filter({ has: this.page.getByRole('link', { name: productName, exact: true }) });
  }
}
