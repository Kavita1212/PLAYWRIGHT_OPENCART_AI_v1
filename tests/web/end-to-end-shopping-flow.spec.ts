import { test, expect } from '../../fixtures/pageFixtures';
import { Helper } from '../../utils/helper';
import { RandomDataUtil } from '../../utils/dataGenerator';

test('Complete customer shopping journey @master @sanity @regression @web @end-to-end', async ({
  page,
  homePage,
}) => {
  const productDetails = Helper.getProductDetails();
  const customer = {
    firstName: RandomDataUtil.getFirstName(),
    lastName: RandomDataUtil.getLastName(),
    email: `opencart.${Date.now()}.${RandomDataUtil.getNumber()}@example.com`,
    password: RandomDataUtil.getPassword(16),
  };
  const pageErrors: string[] = [];

  page.on('pageerror', (error) => pageErrors.push(error.message));

  await test.step('1) Open the store and register a new customer', async () => {
    expect(await homePage.isHomePageExists()).toBeTruthy();

    const registerPage = await homePage.openRegisterPage();
    expect(await registerPage.isRegisterPageExists()).toBeTruthy();

    const accountSuccessPage = await registerPage.completeRegistration(customer);
    expect(await accountSuccessPage.isAccountCreated()).toBeTruthy();
  });

  await test.step('2) Log out the new customer', async () => {
    const logoutPage = await homePage.logout();
    expect(await logoutPage.isLogoutSuccessful()).toBeTruthy();
    await logoutPage.clickContinue();
  });

  await test.step('3) Log in with the new customer credentials', async () => {
    const loginPage = await homePage.openLoginPage();
    expect(await loginPage.isLoginPageExists()).toBeTruthy();

    const myAccountPage = await loginPage.login(customer.email, customer.password);
    expect(await myAccountPage.isMyAccountPageExists()).toBeTruthy();
  });

  const searchResultsPage = await test.step('4) Search for the known MacBook product', async () => {
    const searchResultsPage = await homePage.searchProduct(productDetails.productName);
    expect(await searchResultsPage.isSearchResultsPageExists()).toBeTruthy();
    expect(await searchResultsPage.isProductVisible(productDetails.productName)).toBeTruthy();
    return searchResultsPage;
  });

  const productPage = await test.step('5) Open product details and verify the product price', async () => {
    const productPage = await searchResultsPage.openProduct(productDetails.productName);

    expect(await productPage.isProductDetailsPageExists(productDetails.productName)).toBeTruthy();
    expect(await productPage.getProductPrice()).toBe(productDetails.totalPrice);
    return productPage;
  });

  await test.step('6) Add the product to the cart', async () => {
    await productPage.addToCart(productDetails.productQuantity);
    expect(await productPage.isAddedToCart()).toBeTruthy();
  });

  await test.step('7) Verify cart product, quantity, price, and total', async () => {
    const shoppingCartPage = await productPage.openShoppingCart();

    expect(await shoppingCartPage.isShoppingCartPageExists()).toBeTruthy();
    expect(await shoppingCartPage.isProductInCart(productDetails.productName)).toBeTruthy();
    expect(await shoppingCartPage.getProductQuantity(productDetails.productName)).toBe(
      productDetails.productQuantity,
    );
    expect(await shoppingCartPage.getProductPrice(productDetails.productName)).toBe(
      productDetails.totalPrice,
    );
    expect(await shoppingCartPage.getCartTotal()).toBe(productDetails.totalPrice);
  });

  await test.step('8) Confirm the journey had no uncaught browser errors', async () => {
    expect(pageErrors).toEqual([]);
  });

  console.log('✅ ✔️ Completed customer shopping journey successfully!');
});
