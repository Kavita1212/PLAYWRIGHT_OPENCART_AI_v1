# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: api\users-api.spec.ts >> Users API Tests >> POST - Create User @master @regression @api
- Location: tests\api\users-api.spec.ts:102:3

# Error details

```
Error: expect(received).toMatchObject(expected)

- Expected  - 18
+ Received  +  1

  Object {
-   "address": Object {
-     "city": "West Kendrick",
-     "geolocation": Object {
-       "lat": "75.4998",
-       "long": "26.1591",
-     },
-     "number": 760,
-     "street": "Ridge Road",
-     "zipcode": "59279-5766",
-   },
-   "email": "Kristopher.Brown82@gmail.com",
-   "name": Object {
-     "firstname": "Francis",
-     "lastname": "Bruen",
-   },
-   "password": "cLOBZcxFOD",
-   "phone": "812-761-2869",
-   "username": "Yadira_Farrell",
+   "id": 11,
  }
```

# Test source

```ts
  14  |   // ---------------------------------------------------------
  15  | 
  16  |   const BASE_URL = process.env.API_BASE_URL || Routes.BASE_URL;
  17  |   const USER_ID = Number(process.env.USER_ID ?? 1);
  18  |   const LIMIT = Number(process.env.LIMIT ?? 3);
  19  |   const userSchema = DataProvider.readJson(
  20  |     resolve(process.cwd(), 'api', 'schemas', 'user_api_schema.json'),
  21  |   );
  22  |   const validateUser = new Ajv().compile(userSchema);
  23  | 
  24  |   // ---------------------------------------------------------
  25  |   // GET - Users
  26  |   // ---------------------------------------------------------
  27  | 
  28  |   test('GET - All Users @master @sanity @api', async ({ request }) => {
  29  |     const response = await request.get(`${BASE_URL}${Routes.GET_ALL_USERS}`);
  30  | 
  31  |     expect(response.status(), 'The users request should return status 200').toBe(200);
  32  | 
  33  |     const users = await response.json();
  34  | 
  35  |     expect(Array.isArray(users), 'The users response should be an array').toBeTruthy();
  36  |     expect(users.length, 'At least one user should be returned').toBeGreaterThan(0);
  37  |     expect(users[0]).toMatchObject({
  38  |       id: expect.any(Number),
  39  |       email: expect.any(String),
  40  |       username: expect.any(String),
  41  |       name: expect.any(Object),
  42  |     });
  43  |   });
  44  | 
  45  |   test('GET - User by ID @master @sanity @api', async ({ request }) => {
  46  |     const route = Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID));
  47  |     const response = await request.get(`${BASE_URL}${route}`);
  48  | 
  49  |     expect(response.status(), 'The user request should return status 200').toBe(200);
  50  | 
  51  |     const user = await response.json();
  52  | 
  53  |     expect(user.id, 'The response ID should match the requested ID').toBe(USER_ID);
  54  |     expect(user.email).toEqual(expect.any(String));
  55  |     expect(user.username).toEqual(expect.any(String));
  56  |     expect(user.name).toMatchObject({
  57  |       firstname: expect.any(String),
  58  |       lastname: expect.any(String),
  59  |     });
  60  |   });
  61  | 
  62  |   test('GET - Users with Limit @master @sanity @api', async ({ request }) => {
  63  |     const route = Routes.GET_USERS_WITH_LIMIT.replace('{limit}', String(LIMIT));
  64  |     const response = await request.get(`${BASE_URL}${route}`);
  65  | 
  66  |     expect(response.status(), 'The limited-users request should return status 200').toBe(200);
  67  | 
  68  |     const users = await response.json();
  69  | 
  70  |     expect(Array.isArray(users), 'The limited-users response should be an array').toBeTruthy();
  71  |     expect(users.length, 'The response should contain the requested number of users').toBe(LIMIT);
  72  |   });
  73  | 
  74  |   test('GET - Users Sorted Ascending @master @sanity @api', async ({ request }) => {
  75  |     const route = Routes.GET_USERS_SORTED.replace('{order}', 'asc');
  76  |     const response = await request.get(`${BASE_URL}${route}`);
  77  | 
  78  |     expect(response.status(), 'The ascending-users request should return status 200').toBe(200);
  79  | 
  80  |     const users = await response.json();
  81  |     const ids = users.map((user: { id: number }) => user.id);
  82  | 
  83  |     expect(ids).toEqual([...ids].sort((firstId, secondId) => firstId - secondId));
  84  |   });
  85  | 
  86  |   test('GET - Users Sorted Descending @master @sanity @api', async ({ request }) => {
  87  |     const route = Routes.GET_USERS_SORTED.replace('{order}', 'desc');
  88  |     const response = await request.get(`${BASE_URL}${route}`);
  89  | 
  90  |     expect(response.status(), 'The descending-users request should return status 200').toBe(200);
  91  | 
  92  |     const users = await response.json();
  93  |     const ids = users.map((user: { id: number }) => user.id);
  94  | 
  95  |     expect(ids).toEqual([...ids].sort((firstId, secondId) => secondId - firstId));
  96  |   });
  97  | 
  98  |   // ---------------------------------------------------------
  99  |   // POST - Create
  100 |   // ---------------------------------------------------------
  101 | 
  102 |   test('POST - Create User @master @regression @api', async ({ request }) => {
  103 |     const payload = RandomDataUtil.generateUserPayload();
  104 |     const response = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, { data: payload });
  105 | 
  106 |     expect(response.status(), 'The user should be created with status 201').toBe(201);
  107 | 
  108 |     const createdUser = await response.json();
  109 |     const createdUserId = createdUser.id;
  110 | 
  111 |     expect(createdUserId, 'The create response should contain a user ID').toEqual(
  112 |       expect.any(Number),
  113 |     );
> 114 |     expect(createdUser).toMatchObject(payload);
      |                         ^ Error: expect(received).toMatchObject(expected)
  115 | 
  116 |     const deleteRoute = Routes.DELETE_USER.replace('{id}', String(createdUserId));
  117 |     const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
  118 | 
  119 |     expect(deleteResponse.status(), 'The created user should be cleaned up').toBe(200);
  120 |   });
  121 | 
  122 |   // ---------------------------------------------------------
  123 |   // PUT - Update
  124 |   // ---------------------------------------------------------
  125 | 
  126 |   test('PUT - Update User @master @regression @api', async ({ request }) => {
  127 |     const payload = RandomDataUtil.generateUserUpdatePayload();
  128 |     const route = Routes.UPDATE_USER.replace('{id}', String(USER_ID));
  129 |     const response = await request.put(`${BASE_URL}${route}`, { data: payload });
  130 | 
  131 |     expect(response.status(), 'The user update should return status 200').toBe(200);
  132 | 
  133 |     const updatedUser = await response.json();
  134 | 
  135 |     expect(updatedUser.id, 'The response ID should match the requested ID').toBe(USER_ID);
  136 |     expect(updatedUser).toMatchObject(payload);
  137 |   });
  138 | 
  139 |   // ---------------------------------------------------------
  140 |   // DELETE - Remove
  141 |   // ---------------------------------------------------------
  142 | 
  143 |   test('DELETE - User @master @regression @api', async ({ request }) => {
  144 |     const route = Routes.DELETE_USER.replace('{id}', String(USER_ID));
  145 |     const response = await request.delete(`${BASE_URL}${route}`);
  146 | 
  147 |     expect(response.status(), 'The user delete should return status 200').toBe(200);
  148 | 
  149 |     const deletedUser = await response.json();
  150 | 
  151 |     expect(deletedUser.id, 'The delete response should identify the requested user').toBe(USER_ID);
  152 |   });
  153 | 
  154 |   // ---------------------------------------------------------
  155 |   // JSON Schema
  156 |   // ---------------------------------------------------------
  157 | 
  158 |   test('GET - User Response Schema @master @regression @api', async ({ request }) => {
  159 |     const route = Routes.GET_USER_BY_ID.replace('{id}', String(USER_ID));
  160 |     const response = await request.get(`${BASE_URL}${route}`);
  161 | 
  162 |     expect(response.status(), 'The user request should return status 200').toBe(200);
  163 | 
  164 |     const user = await response.json();
  165 |     const isValid = validateUser(user);
  166 | 
  167 |     expect(
  168 |       isValid,
  169 |       `The user response should match its schema: ${JSON.stringify(validateUser.errors)}`,
  170 |     ).toBeTruthy();
  171 |   });
  172 | 
  173 |   // ---------------------------------------------------------
  174 |   // CRUD Workflow
  175 |   // ---------------------------------------------------------
  176 | 
  177 |   test.describe.serial('User CRUD Workflow', () => {
  178 |     test('POST, PUT, DELETE - User Workflow @master @regression @end-to-end @api', async ({
  179 |       request,
  180 |     }) => {
  181 |       const createPayload = RandomDataUtil.generateUserPayload();
  182 |       const createResponse = await request.post(`${BASE_URL}${Routes.CREATE_USER}`, {
  183 |         data: createPayload,
  184 |       });
  185 | 
  186 |       expect(createResponse.status(), 'User creation should return status 201').toBe(201);
  187 | 
  188 |       const createdUser = await createResponse.json();
  189 |       const userId = createdUser.id;
  190 | 
  191 |       expect(userId, 'The workflow should receive the created user ID').toEqual(
  192 |         expect.any(Number),
  193 |       );
  194 |       expect(createdUser).toMatchObject(createPayload);
  195 | 
  196 |       const updatePayload = RandomDataUtil.generateUserUpdatePayload();
  197 |       const updateRoute = Routes.UPDATE_USER.replace('{id}', String(userId));
  198 |       const updateResponse = await request.put(`${BASE_URL}${updateRoute}`, {
  199 |         data: updatePayload,
  200 |       });
  201 | 
  202 |       expect(updateResponse.status(), 'User update should return status 200').toBe(200);
  203 | 
  204 |       const updatedUser = await updateResponse.json();
  205 | 
  206 |       expect(updatedUser.id).toBe(userId);
  207 |       expect(updatedUser).toMatchObject(updatePayload);
  208 | 
  209 |       const deleteRoute = Routes.DELETE_USER.replace('{id}', String(userId));
  210 |       const deleteResponse = await request.delete(`${BASE_URL}${deleteRoute}`);
  211 | 
  212 |       expect(deleteResponse.status(), 'User deletion should return status 200').toBe(200);
  213 |     });
  214 |   });
```