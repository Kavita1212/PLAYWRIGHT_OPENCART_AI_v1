import { test, expect } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import { resolve } from 'node:path';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

test.describe('Products API Tests', () => {
  // ---------------------------------------------------------
  // Configuration
  // ---------------------------------------------------------

  const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
  const PRODUCT_ID = Number(process.env.PRODUCT_ID ?? 1);
  const LIMIT = Number(process.env.LIMIT ?? 3);
  const productSchema = DataProvider.readJson(
    resolve(process.cwd(), 'api', 'schemas', 'product_api_schema.json'),
  );
  const validateProduct = new Ajv().compile(productSchema);

  // ---------------------------------------------------------
  // GET - Products
  // ---------------------------------------------------------

  test('GET - All Products @master @sanity @api', async ({ request }) => {
    const response = await request.get(`${BASE_URL}${Routes.GET_ALL_PRODUCTS}`);

    expect(response.status(), 'The products request should return status 200').toBe(200);

    const products = await response.json();

    expect(Array.isArray(products), 'The products response should be an array').toBeTruthy();
    expect(products.length, 'At least one product should be returned').toBeGreaterThan(0);
    expect(products[0]).toMatchObject({
      id: expect.any(Number),
      title: expect.any(String),
      price: expect.any(Number),
      category: expect.any(String),
      image: expect.any(String),
    });
  });

  test('GET - Product by ID @master @sanity @api', async ({ request }) => {
    const route = Routes.GET_PRODUCT_BY_ID.replace('{id}', String(PRODUCT_ID));
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status(), 'The product request should return status 200').toBe(200);

    const product = await response.json();

    expect(product.id, 'The response ID should match the requested ID').toBe(PRODUCT_ID);
    expect(product).toMatchObject({
      title: expect.any(String),
      price: expect.any(Number),
      description: expect.any(String),
      category: expect.any(String),
      image: expect.any(String),
    });
  });

  test('GET - Products with Limit @master @sanity @api', async ({ request }) => {
    const route = Routes.GET_PRODUCTS_WITH_LIMIT.replace('{limit}', String(LIMIT));
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status(), 'The limited-products request should return status 200').toBe(200);

    const products = await response.json();

    expect(Array.isArray(products), 'The limited-products response should be an array').toBeTruthy();
    expect(products.length, 'The response should contain the requested number of products').toBe(
      LIMIT,
    );
  });

  test('GET - Products Sorted Ascending @master @sanity @api', async ({ request }) => {
    const route = Routes.GET_PRODUCTS_SORTED.replace('{order}', 'asc');
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status(), 'The ascending-products request should return status 200').toBe(200);

    const products = await response.json();
    const ids = products.map((product: { id: number }) => product.id);

    expect(ids).toEqual([...ids].sort((firstId, secondId) => firstId - secondId));
  });

  test('GET - Products Sorted Descending @master @sanity @api', async ({ request }) => {
    const route = Routes.GET_PRODUCTS_SORTED.replace('{order}', 'desc');
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status(), 'The descending-products request should return status 200').toBe(200);

    const products = await response.json();
    const ids = products.map((product: { id: number }) => product.id);

    expect(ids).toEqual([...ids].sort((firstId, secondId) => secondId - firstId));
  });

  test('GET - All Product Categories @master @sanity @api', async ({ request }) => {
    const response = await request.get(`${BASE_URL}${Routes.GET_ALL_CATEGORIES}`);

    expect(response.status(), 'The categories request should return status 200').toBe(200);

    const categories = await response.json();

    expect(Array.isArray(categories), 'The categories response should be an array').toBeTruthy();
    expect(categories.length, 'At least one category should be returned').toBeGreaterThan(0);
    expect(categories.every((category: unknown) => typeof category === 'string')).toBeTruthy();
  });

  test('GET - Products by Category @master @sanity @api', async ({ request }) => {
    const category = 'electronics';
    const route = Routes.GET_PRODUCTS_BY_CATEGORY.replace(
      '{category}',
      encodeURIComponent(category),
    );
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status(), 'The category-products request should return status 200').toBe(200);

    const products = await response.json();

    expect(Array.isArray(products), 'The category-products response should be an array').toBeTruthy();
    expect(products.length, 'The category should contain products').toBeGreaterThan(0);
    expect(
      products.every((product: { category: string }) => product.category === category),
      'Every returned product should belong to the requested category',
    ).toBeTruthy();
  });

  // ---------------------------------------------------------
  // POST - Create
  // ---------------------------------------------------------

  test('POST - Create Product @master @regression @api', async ({ request }) => {
    const payload = RandomDataUtil.generateProductPayload();
    const response = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, { data: payload });

    expect(response.status(), 'The product should be created with status 201').toBe(201);

    const createdProduct = await response.json();
    const createdProductId = createdProduct.id;

    expect(createdProductId, 'The create response should contain a product ID').toEqual(
      expect.any(Number),
    );
    expect(createdProduct).toMatchObject(payload);

    const deleteRoute = Routes.DELETE_PRODUCT.replace('{id}', String(createdProductId));
    const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);

    expect(deleteResponse.status(), 'The created product should be cleaned up').toBe(200);
  });

  // ---------------------------------------------------------
  // PUT - Update
  // ---------------------------------------------------------

  test('PUT - Update Product @master @regression @api', async ({ request }) => {
    const payload = RandomDataUtil.generateUpdatedProductPayload();
    const route = Routes.UPDATE_PRODUCT.replace('{id}', String(PRODUCT_ID));
    const response = await request.put(`${BASE_URL}${route}`, { data: payload });

    expect(response.status(), 'The product update should return status 200').toBe(200);

    const updatedProduct = await response.json();

    expect(updatedProduct.id, 'The response ID should match the requested ID').toBe(PRODUCT_ID);
    expect(updatedProduct).toMatchObject(payload);
  });

  // ---------------------------------------------------------
  // DELETE - Remove
  // ---------------------------------------------------------

  test('DELETE - Product @master @regression @api', async ({ request }) => {
    const route = Routes.DELETE_PRODUCT.replace('{id}', String(PRODUCT_ID));
    const response = await request.delete(`${BASE_URL}${route}`);

    expect(response.status(), 'The product delete should return status 200').toBe(200);

    const deletedProduct = await response.json();

    expect(deletedProduct.id, 'The delete response should identify the requested product').toBe(
      PRODUCT_ID,
    );
  });

  // ---------------------------------------------------------
  // JSON Schema
  // ---------------------------------------------------------

  test('GET - Product Response Schema @master @regression @api', async ({ request }) => {
    const route = Routes.GET_PRODUCT_BY_ID.replace('{id}', String(PRODUCT_ID));
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status(), 'The product request should return status 200').toBe(200);

    const product = await response.json();
    const isValid = validateProduct(product);

    expect(
      isValid,
      `The product response should match its schema: ${JSON.stringify(validateProduct.errors)}`,
    ).toBeTruthy();
  });

  // ---------------------------------------------------------
  // CRUD Workflow
  // ---------------------------------------------------------

  test.describe.serial('Product CRUD Workflow', () => {
    test('POST, PUT, DELETE - Product Workflow @master @regression @end-to-end @api', async ({
      request,
    }) => {
      const createPayload = RandomDataUtil.generateProductPayload();
      const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_PRODUCT}`, {
        data: createPayload,
      });

      expect(createResponse.status(), 'Product creation should return status 201').toBe(201);

      const createdProduct = await createResponse.json();
      const productId = createdProduct.id;

      expect(productId, 'The workflow should receive the created product ID').toEqual(
        expect.any(Number),
      );
      expect(createdProduct).toMatchObject(createPayload);

      const updatePayload = RandomDataUtil.generateUpdatedProductPayload();
      const updateRoute = Routes.UPDATE_PRODUCT.replace('{id}', String(productId));
      const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, {
        data: updatePayload,
      });

      expect(updateResponse.status(), 'Product update should return status 200').toBe(200);

      const updatedProduct = await updateResponse.json();

      expect(updatedProduct.id).toBe(productId);
      expect(updatedProduct).toMatchObject(updatePayload);

      const deleteRoute = Routes.DELETE_PRODUCT.replace('{id}', String(productId));
      const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);

      expect(deleteResponse.status(), 'Product deletion should return status 200').toBe(200);
    });
  });
});
