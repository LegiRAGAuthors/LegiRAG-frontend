import { setupServer } from 'msw/node';
import { handlers } from './handlers'; // 加载你的handlers.js

export const server = setupServer(...handlers);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());