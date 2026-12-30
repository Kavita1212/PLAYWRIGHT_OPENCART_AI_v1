import { test, expect } from '@playwright/test';
import dotenv from 'dotenv';
import { Routes } from '../../api/endpoints/routes';
import { RandomDataUtil } from '../../utils/dataGenerator';

const dotenvConfig = dotenv.config();

test.describe('Authentication API Tests', () => {
  // ---------------------------------------------------------
  // Configuration
  // ---------------------------------------------------------

  const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
  const VALID_USERNAME = dotenvConfig.parsed?.USERNAME ?? process.env.USERNAME ?? '';
  const VALID_PASSWORD = dotenvConfig.parsed?.PASSWORD ?? process.env.PASSWORD ?? '';

  // ---------------------------------------------------------
  // POST - Login
  // ---------------------------------------------------------

  test('POST - Successful Login @master @sanity @api', async ({ request }) => {
    expect(VALID_USERNAME, 'USERNAME must be set in .env').not.toBe('');
    expect(VALID_PASSWORD, 'PASSWORD must be set in .env').not.toBe('');

    const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
      data: {
        username: VALID_USERNAME,
        password: VALID_PASSWORD,
      },
    });

    expect(response.status(), 'Valid credentials should return status 201').toBe(201);

    const responseBody = await response.json();

    expect(responseBody.token, 'The login response should contain a token').toEqual(
      expect.any(String),
    );
    expect(responseBody.token.trim().length, 'The token should not be empty').toBeGreaterThan(0);
  });

  test('POST - Invalid Login @master @regression @api', async ({ request }) => {
    const invalidPayload = RandomDataUtil.generateInvalidLoginPayload();
    invalidPayload.username = `invalid-${invalidPayload.username}`;

    const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
      data: invalidPayload,
    });

    expect(response.status(), 'Invalid credentials should return status 401').toBe(401);

    const responseBody = await response.text();

    expect(responseBody, 'The API should return its invalid-login message').toBe(
      'username or password is incorrect',
    );
  });
});
