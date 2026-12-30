# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: api\auth-api.spec.ts >> Authentication API Tests >> POST - Invalid Login @master @regression @api
- Location: tests\api\auth-api.spec.ts:42:3

# Error details

```
SyntaxError: Unexpected token 'u', "username o"... is not valid JSON
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import dotenv from 'dotenv';
  3  | import { Routes } from '../../api/endpoints/routes';
  4  | import { RandomDataUtil } from '../../utils/dataGenerator';
  5  | 
  6  | const dotenvConfig = dotenv.config();
  7  | 
  8  | test.describe('Authentication API Tests', () => {
  9  |   // ---------------------------------------------------------
  10 |   // Configuration
  11 |   // ---------------------------------------------------------
  12 | 
  13 |   const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
  14 |   const VALID_USERNAME = dotenvConfig.parsed?.USERNAME ?? process.env.USERNAME ?? '';
  15 |   const VALID_PASSWORD = dotenvConfig.parsed?.PASSWORD ?? process.env.PASSWORD ?? '';
  16 | 
  17 |   // ---------------------------------------------------------
  18 |   // POST - Login
  19 |   // ---------------------------------------------------------
  20 | 
  21 |   test('POST - Successful Login @master @sanity @api', async ({ request }) => {
  22 |     expect(VALID_USERNAME, 'USERNAME must be set in .env').not.toBe('');
  23 |     expect(VALID_PASSWORD, 'PASSWORD must be set in .env').not.toBe('');
  24 | 
  25 |     const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
  26 |       data: {
  27 |         username: VALID_USERNAME,
  28 |         password: VALID_PASSWORD,
  29 |       },
  30 |     });
  31 | 
  32 |     expect(response.status(), 'Valid credentials should return status 201').toBe(201);
  33 | 
  34 |     const responseBody = await response.json();
  35 | 
  36 |     expect(responseBody.token, 'The login response should contain a token').toEqual(
  37 |       expect.any(String),
  38 |     );
  39 |     expect(responseBody.token.trim().length, 'The token should not be empty').toBeGreaterThan(0);
  40 |   });
  41 | 
  42 |   test('POST - Invalid Login @master @regression @api', async ({ request }) => {
  43 |     const invalidPayload = RandomDataUtil.generateInvalidLoginPayload();
  44 |     invalidPayload.username = `invalid-${invalidPayload.username}`;
  45 | 
  46 |     const response = await request.post(`${BASE_URL}${Routes.AUTH_LOGIN}`, {
  47 |       data: invalidPayload,
  48 |     });
  49 | 
  50 |     expect(response.status(), 'Invalid credentials should return status 401').toBe(401);
  51 | 
> 52 |     const responseBody = await response.json();
     |                          ^ SyntaxError: Unexpected token 'u', "username o"... is not valid JSON
  53 | 
  54 |     expect(responseBody.message, 'The API should return its invalid-login message').toBe(
  55 |       'username or password is incorrect',
  56 |     );
  57 |   });
  58 | });
  59 | 
```