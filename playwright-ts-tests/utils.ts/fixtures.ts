import { test as base } from '@playwright/test';
import { RequestHandler } from './request-handler';

type TestFixtures = {
  api: RequestHandler;
};

export const test = base.extend<TestFixtures>({
  api: async ({ request }, use) => {
    // Base API URL for the Betting Service
    const baseUrl = 'http://localhost:5000/api';

    const api = new RequestHandler(request, baseUrl);

    await use(api);
  },
});

export { expect } from '@playwright/test';
