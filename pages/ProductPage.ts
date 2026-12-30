import { type Locator, type Page } from '@playwright/test';
import { ShoppingCartPage } from './ShoppingCartPage';

export class ProductPage {
  private readonly page: Page;

  // Locators
  private readonly productHeading: Locator;
  private readonly productPrice: Locator;
  private readonly quantityField: Locator;
  private readonly addToCartButton: Locator;
  private readonly addedToCartMessage: Locator;
  private readonly shoppingCartLink: Locator;

  /** Creates the product-details page object.
   * @param page - Playwright page.
   */
  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.productHeading = page.getByRole('heading', { level: 1 });
    this.productPrice = page.getByRole('heading', { level: 2 });
    this.quantityField = page.locator('#input-quantity');
    this.addToCartButton = page.getByRole('button', { name: 'Add to Cart', exact: true });
    this.addedToCartMessage = page.getByText('Success: You have added', { exact: false });
    this.shoppingCartLink = page.getByRole('link', { name: 'Shopping Cart', exact: true });
  }

  /** Checks that the product-details page displays the expected product.
   * @param productName - Expected product name.
   * @returns Whether the product heading matches.
   */
  async isProductDetailsPageExists(productName: string): Promise<boolean> {
    return this.productHeading.getByText(productName, { exact: true }).isVisible();
  }

  /** Waits for the product-details heading.
   */
  async waitForProductDetailsPage(): Promise<void> {
    await this.productHeading.waitFor({ state: 'visible' });
  }

  /** Reads the displayed product price.
   * @returns The product price text.
   */
  async getProductPrice(): Promise<string> {
    return this.productPrice.innerText();
  }

  /** Adds the requested quantity to the cart.
   * @param quantity - Quantity to add.
   */
  async addToCart(quantity: string): Promise<void> {
    try {
      await this.quantityField.fill(quantity);
      await this.addToCartButton.click();
      await this.addedToCartMessage.waitFor({ state: 'visible' });
    } catch (error) {
      console.log(`Error adding product to cart: ${error}`);
      throw error;
    }
  }

  /** Checks that the add-to-cart confirmation is displayed.
   * @returns Whether the success message is visible.
   */
  async isAddedToCart(): Promise<boolean> {
    return this.addedToCartMessage.isVisible();
  }

  /** Opens the shopping cart.
   * @returns The shopping-cart page object.
   */
  async openShoppingCart(): Promise<ShoppingCartPage> {
    await this.shoppingCartLink.click();
    const shoppingCartPage = new ShoppingCartPage(this.page);
    await shoppingCartPage.waitForShoppingCartPage();
    return shoppingCartPage;
  }
}
