import { test, expect } from '@playwright/test';
import Ajv from 'ajv';
import dotenv from 'dotenv';
import { resolve } from 'node:path';
import { Routes } from '../../api/endpoints/routes';
import { DataProvider } from '../../utils/DataReader';
import { RandomDataUtil } from '../../utils/dataGenerator';

dotenv.config();

test.describe('Users API Tests', () => {
  // ---------------------------------------------------------
  // Configuration
  // ---------------------------------------------------------

  const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
  const USER_ID = Number(process.env.USER_ID ?? 1);
  const LIMIT = Number(process.env.LIMIT ?? 3);
  const userSchema = DataProvider.readJson(
    resolve(process.cwd(), 'api', 'schemas', 'user_api_schema.json'),
  );
  const validateUser = new Ajv().compile(userSchema);

  // ---------------------------------------------------------
  // GET - Users
  // ---------------------------------------------------------

  test('GET - All Users @master @sanity @api', async ({ request }) => {
    const response = await request.get(`${BASE_URL}${Routes.GET_ALL_USERS}`);

    expect(response.status(), 'The users request should return status 200').toBe(200);

    const users = await response.json();

    expect(Array.isArray(users), 'The users response should be an array').toBeTruthy();
    expect(users.length, 'At least one user should be returned').toBeGreaterThan(0);
    expect(users[0]).toMatchObject({
      id: expect.any(Number),
      email: expect.any(String),
      username: expect.any(String),
      name: expect.any(Object),
    });
  });

  test('GET - User by ID @master @sanity @api', async ({ request }) => {
    const route = Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID));
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status(), 'The user request should return status 200').toBe(200);

    const user = await response.json();

    expect(user.id, 'The response ID should match the requested ID').toBe(USER_ID);
    expect(user.email).toEqual(expect.any(String));
    expect(user.username).toEqual(expect.any(String));
    expect(user.name).toMatchObject({
      firstname: expect.any(String),
      lastname: expect.any(String),
    });
  });

  test('GET - Users with Limit @master @sanity @api', async ({ request }) => {
    const route = Routes.GET_USERS_WITH_LIMIT.replace('{limit}', String(LIMIT));
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status(), 'The limited-users request should return status 200').toBe(200);

    const users = await response.json();

    expect(Array.isArray(users), 'The limited-users response should be an array').toBeTruthy();
    expect(users.length, 'The response should contain the requested number of users').toBe(LIMIT);
  });

  test('GET - Users Sorted Ascending @master @sanity @api', async ({ request }) => {
    const route = Routes.GET_USERS_SORTED.replace('{order}', 'asc');
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status(), 'The ascending-users request should return status 200').toBe(200);

    const users = await response.json();
    const ids = users.map((user: { id: number }) => user.id);

    expect(ids).toEqual([...ids].sort((firstId, secondId) => firstId - secondId));
  });

  test('GET - Users Sorted Descending @master @sanity @api', async ({ request }) => {
    const route = Routes.GET_USERS_SORTED.replace('{order}', 'desc');
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status(), 'The descending-users request should return status 200').toBe(200);

    const users = await response.json();
    const ids = users.map((user: { id: number }) => user.id);

    expect(ids).toEqual([...ids].sort((firstId, secondId) => secondId - firstId));
  });

  // ---------------------------------------------------------
  // POST - Create
  // ---------------------------------------------------------

  test('POST - Create User @master @regression @api', async ({ request }) => {
    const payload = RandomDataUtil.generateUserPayload();
    const response = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: payload });

    expect(response.status(), 'The user should be created with status 201').toBe(201);

    const createdUser = await response.json();
    const createdUserId = createdUser.id;

    expect(createdUserId, 'The create response should contain a user ID').toEqual(
      expect.any(Number),
    );
    expect(createdUser, 'The create response should return the generated user ID').toMatchObject({
      id: createdUserId,
    });

    const deleteRoute = Routes.DELETE_USER.replace('{id}', String(createdUserId));
    const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);

    expect(deleteResponse.status(), 'The created user should be cleaned up').toBe(200);
  });

  // ---------------------------------------------------------
  // PUT - Update
  // ---------------------------------------------------------

  test('PUT - Update User @master @regression @api', async ({ request }) => {
    const payload = RandomDataUtil.generateUserUpdatePayload();
    const route = Routes.UPDATE_USER.replace('{id}', String(USER_ID));
    const response = await request.put(`${BASE_URL}${route}`, { data: payload });

    expect(response.status(), 'The user update should return status 200').toBe(200);

    const updatedUser = await response.json();

    expect(updatedUser).toMatchObject(payload);
  });

  // ---------------------------------------------------------
  // DELETE - Remove
  // ---------------------------------------------------------

  test('DELETE - User @master @regression @api', async ({ request }) => {
    const route = Routes.DELETE_USER.replace('{id}', String(USER_ID));
    const response = await request.delete(`${BASE_URL}${route}`);

    expect(response.status(), 'The user delete should return status 200').toBe(200);

    const deletedUser = await response.json();

    expect(deletedUser.id, 'The delete response should identify the requested user').toBe(USER_ID);
  });

  // ---------------------------------------------------------
  // JSON Schema
  // ---------------------------------------------------------

  test('GET - User Response Schema @master @regression @api', async ({ request }) => {
    const route = Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID));
    const response = await request.get(`${BASE_URL}${route}`);

    expect(response.status(), 'The user request should return status 200').toBe(200);

    const user = await response.json();
    const isValid = validateUser(user);

    expect(
      isValid,
      `The user response should match its schema: ${JSON.stringify(validateUser.errors)}`,
    ).toBeTruthy();
  });

  // ---------------------------------------------------------
  // CRUD Workflow
  // ---------------------------------------------------------

  test.describe.serial('User CRUD Workflow', () => {
    test('POST, PUT, DELETE - User Workflow @master @regression @end-to-end @api', async ({
      request,
    }) => {
      const createPayload = RandomDataUtil.generateUserPayload();
      const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, {
        data: createPayload,
      });

      expect(createResponse.status(), 'User creation should return status 201').toBe(201);

      const createdUser = await createResponse.json();
      const userId = createdUser.id;

      expect(userId, 'The workflow should receive the created user ID').toEqual(
        expect.any(Number),
      );
      expect(createdUser, 'The create response should return the generated user ID').toMatchObject({
        id: userId,
      });

      const updatePayload = RandomDataUtil.generateUserUpdatePayload();
      const updateRoute = Routes.UPDATE_USER.replace('{id}', String(userId));
      const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, {
        data: updatePayload,
      });

      expect(updateResponse.status(), 'User update should return status 200').toBe(200);

      const updatedUser = await updateResponse.json();

      expect(updatedUser).toMatchObject(updatePayload);

      const deleteRoute = Routes.DELETE_USER.replace('{id}', String(userId));
      const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);

      expect(deleteResponse.status(), 'User deletion should return status 200').toBe(200);
    });
  });
});
