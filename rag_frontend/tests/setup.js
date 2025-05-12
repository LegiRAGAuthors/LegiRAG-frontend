import '@testing-library/jest-dom/vitest';
import { server } from './mocks/server'; // 直接使用已创建的server实例

// 模拟matchMedia
Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
  
// 保留生命周期配置
beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());