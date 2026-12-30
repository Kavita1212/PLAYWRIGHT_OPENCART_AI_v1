import { test, expect } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import { resolve } from 'node:path';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

test.describe('Carts API Tests', () => {
  // ---------------------------------------------------------
  // Configuration
  // ---------------------------------------------------------

  const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
  const USER_ID = Number(process.env.USER_ID ?? 1);
  const CART_ID = Number(process.env.CART_ID ?? 1);
  const LIMIT = Number(process.env.LIMIT ?? 3);
  const START_DATE = process.env.START_DATE ?? '2019-12-10';
  const END_DATE = process.env.END_DATE ?? '2020-10-10';
  const cartSchema = DataProvider.readJson(
    resolve(process.cwd(), 'api', 'schemas', 'cart_api_schema.json'),
  );
  const validateCart = new Ajv().compile(cartSchema);

  // ---------------------------------------------------------
  // GET - Carts
  // ---------------------------------------------------------

  test('GET - All Carts @master @sanity @api', async ({ request }) => {
    const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CARTS}`);

    expect(response.status(), 'The carts request should return status 200').toBe(200);

    const carts = await response.json();

    expect(Array.isArray(carts), 'The carts response should be an array').toBeTruthy();
    expect(carts.length, 'At least one cart should be returned').toBeGreaterThan(0);
    expect(carts[0]).toMatchObject({
      id: expect.any(Number),
      userId: expect.any(Number),
      date: expect.any(String),
      products: expect.any(Array),
    });
  });

  test('GET - Cart by ID @master @sanity @api', async ({ request }) => {
    const route = Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID));
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status(), 'The cart request should return status 200').toBe(200);

    const cart = await response.json();

    expect(cart.id, 'The response ID should match the requested ID').toBe(CART_ID);
    expect(cart.userId).toEqual(expect.any(Number));
    expect(Array.isArray(cart.products)).toBeTruthy();
  });

  test('GET - Carts by Date Range @master @sanity @api', async ({ request }) => {
    const route = Routes.GET_CARTS_BY_DATE_RANGE
      .replace('{startdate}', encodeURIComponent(START_DATE))
      .replace('{enddate}', encodeURIComponent(END_DATE));
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status(), 'The date-range request should return status 200').toBe(200);

    const carts = await response.json();

    expect(Array.isArray(carts), 'The date-range response should be an array').toBeTruthy();
    expect(carts.length, 'The date range should return matching carts').toBeGreaterThan(0);

    const startTime = Date.parse(`${START_DATE}T00:00:00.000Z`);
    const endTime = Date.parse(`${END_DATE}T23:59:59.999Z`);

    for (const cart of carts) {
      const cartTime = Date.parse(cart.date);
      expect(Number.isNaN(cartTime), 'Each cart should contain a valid date').toBeFalsy();
      expect(cartTime).toBeGreaterThanOrEqual(startTime);
      expect(cartTime).toBeLessThanOrEqual(endTime);
    }
  });

  test('GET - Carts by User @master @sanity @api', async ({ request }) => {
    const route = Routes.GET_USER_CART.replace('{userId}', String(USER_ID));
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status(), 'The user-carts request should return status 200').toBe(200);

    const carts = await response.json();

    expect(Array.isArray(carts), 'The user-carts response should be an array').toBeTruthy();
    expect(carts.length, 'The user should have at least one cart').toBeGreaterThan(0);
    expect(
      carts.every((cart: { userId: number }) => cart.userId === USER_ID),
      'Every returned cart should belong to the requested user',
    ).toBeTruthy();
  });

  test('GET - Carts with Limit @master @sanity @api', async ({ request }) => {
    const route = Routes.GET_CARTS_WITH_LIMIT.replace('{limit}', String(LIMIT));
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status(), 'The limited-carts request should return status 200').toBe(200);

    const carts = await response.json();

    expect(Array.isArray(carts), 'The limited-carts response should be an array').toBeTruthy();
    expect(carts.length, 'The response should contain the requested number of carts').toBe(LIMIT);
  });

  test('GET - Carts Sorted Ascending @master @sanity @api', async ({ request }) => {
    const route = Routes.GET_CARTS_SORTED.replace('{order}', 'asc');
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status(), 'The ascending-carts request should return status 200').toBe(200);

    const carts = await response.json();
    const ids = carts.map((cart: { id: number }) => cart.id);

    expect(ids).toEqual([...ids].sort((firstId, secondId) => firstId - secondId));
  });

  test('GET - Carts Sorted Descending @master @sanity @api', async ({ request }) => {
    const route = Routes.GET_CARTS_SORTED.replace('{order}', 'desc');
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status(), 'The descending-carts request should return status 200').toBe(200);

    const carts = await response.json();
    const ids = carts.map((cart: { id: number }) => cart.id);

    expect(ids).toEqual([...ids].sort((firstId, secondId) => secondId - firstId));
  });

  // ---------------------------------------------------------
  // POST - Create
  // ---------------------------------------------------------

  test('POST - Create Cart @master @regression @api', async ({ request }) => {
    const payload = RandomDataUtil.generateCartPayload(USER_ID);
    const response = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, { data: payload });

    expect(response.status(), 'The cart should be created with status 201').toBe(201);

    const createdCart = await response.json();
    const createdCartId = createdCart.id;

    expect(createdCartId, 'The create response should contain a cart ID').toEqual(
      expect.any(Number),
    );
    expect(createdCart.userId).toBe(payload.userId);
    expect(createdCart.products).toMatchObject(payload.products);

    const deleteRoute = Routes.DELETE_CART.replace('{id}', String(createdCartId));
    const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);

    expect(deleteResponse.status(), 'The created cart should be cleaned up').toBe(200);
  });

  // ---------------------------------------------------------
  // PUT - Update
  // ---------------------------------------------------------

  test('PUT - Update Cart @master @regression @api', async ({ request }) => {
    const payload = RandomDataUtil.generateUpdatedCartPayload(USER_ID);
    const route = Routes.UPDATE_CART.replace('{id}', String(CART_ID));
    const response = await request.put(`${BASE_URL}${route}`, { data: payload });

    expect(response.status(), 'The cart update should return status 200').toBe(200);

    const updatedCart = await response.json();

    expect(updatedCart.id, 'The response ID should match the requested ID').toBe(CART_ID);
    expect(updatedCart.userId).toBe(payload.userId);
    expect(updatedCart.products).toMatchObject(payload.products);
  });

  // ---------------------------------------------------------
  // DELETE - Remove
  // ---------------------------------------------------------

  test('DELETE - Cart @master @regression @api', async ({ request }) => {
    const route = Routes.DELETE_CART.replace('{id}', String(CART_ID));
    const response = await request.delete(`${BASE_URL}${route}`);

    expect(response.status(), 'The cart delete should return status 200').toBe(200);

    const deletedCart = await response.json();

    expect(deletedCart.id, 'The delete response should identify the requested cart').toBe(CART_ID);
  });

  // ---------------------------------------------------------
  // JSON Schema
  // ---------------------------------------------------------

  test('GET - Cart Response Schema @master @regression @api', async ({ request }) => {
    const route = Routes.GET_CART_BY_ID.replace('{id}', String(CART_ID));
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status(), 'The cart request should return status 200').toBe(200);

    const cart = await response.json();
    const isValid = validateCart(cart);

    expect(
      isValid,
      `The cart response should match its schema: ${JSON.stringify(validateCart.errors)}`,
    ).toBeTruthy();
  });

  // ---------------------------------------------------------
  // CRUD Workflow
  // ---------------------------------------------------------

  test.describe.serial('Cart CRUD Workflow', () => {
    test('POST, PUT, DELETE - Cart Workflow @master @regression @end-to-end @api', async ({
      request,
    }) => {
      const createPayload = RandomDataUtil.generateCartPayload(USER_ID);
      const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_CART}`, {
        data: createPayload,
      });

      expect(createResponse.status(), 'Cart creation should return status 201').toBe(201);

      const createdCart = await createResponse.json();
      const cartId = createdCart.id;

      expect(cartId, 'The workflow should receive the created cart ID').toEqual(
        expect.any(Number),
      );
      expect(createdCart.userId).toBe(createPayload.userId);
      expect(createdCart.products).toMatchObject(createPayload.products);

      const generatedUpdatePayload = RandomDataUtil.generateUpdatedCartPayload(USER_ID);
      const updatePayload = {
        ...generatedUpdatePayload,
        userId: createPayload.userId,
        products: createPayload.products.map((product) => ({
          ...product,
          quantity: product.quantity + 1,
        })),
      };
      const updateRoute = Routes.UPDATE_CART.replace('{id}', String(cartId));
      const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, {
        data: updatePayload,
      });

      expect(updateResponse.status(), 'Cart update should return status 200').toBe(200);

      const updatedCart = await updateResponse.json();

      expect(updatedCart.id).toBe(cartId);
      expect(updatedCart.products[0].productId).toBe(createPayload.products[0].productId);
      expect(updatedCart.products[0].quantity).toBe(updatePayload.products[0].quantity);

      const deleteRoute = Routes.DELETE_CART.replace('{id}', String(cartId));
      const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);

      expect(deleteResponse.status(), 'Cart deletion should return status 200').toBe(200);
    });
  });
});
