import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ChatPage from '../src/pages/ChatPage';
import * as api from '../src/api/api';

beforeAll(() => {
    global.URL.createObjectURL = vi.fn(() => 'blob:http://10.54.11.157/fake-blob-url');
    global.URL.revokeObjectURL = vi.fn();
  });
  
  afterAll(() => {
    delete global.URL.createObjectURL;
    delete global.URL.revokeObjectURL;
  });

// mock api 调用
vi.mock('../src/api/api', () => ({
  ...vi.importActual('../src/api/api'),
  allHistory: vi.fn(),
  getChatDetails: vi.fn(),
  newChat: vi.fn(),
  changeDiscription: vi.fn(),
  deleteChat: vi.fn(),
  streamMessage: vi.fn(),
}));

// mock antd Button 和 Modal.error
vi.mock('antd', async (importOriginal) => {
  const antd = await importOriginal();
  return {
    ...antd,
    Button: vi.fn().mockImplementation((props) => <button {...props} />),
    Modal: {
      ...antd.Modal,
      error: vi.fn(),
    },
  };
});

// 使用 Object.defineProperty 来模拟 scrollIntoView 方法
Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
  value: vi.fn(),
  writable: true,
});

describe('ChatPage', () => {
  beforeEach(() => {
    localStorage.setItem('username', 'testuser');
    localStorage.setItem('token', 'testtoken');
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  const renderChatPage = (initialState = {}) => {
    render(
      <MemoryRouter initialEntries={[{ pathname: '/chat/1', state: initialState }]}>
        <Routes>
          <Route path="/chat/:id" element={<ChatPage />} />
        </Routes>
      </MemoryRouter>
    );
  };

  it('renders chat page with user name', async () => {
    api.allHistory.mockResolvedValue({ data: [] });
    api.getChatDetails.mockResolvedValue({ data: [] });

    renderChatPage();

    expect(await screen.findByText('Chat with Bot')).toBeInTheDocument();
    expect(await screen.findByText('testuser')).toBeInTheDocument();
  });

  it('loads and displays history messages', async () => {
    api.allHistory.mockResolvedValue({
      data: [
        { id: 1, description: 'First Chat' },
        { id: 2, description: 'Second Chat' },
      ],
    });
    api.getChatDetails.mockResolvedValue({ data: [] });

    renderChatPage();

    expect(await screen.findByText('First Chat')).toBeInTheDocument();
    expect(await screen.findByText('Second Chat')).toBeInTheDocument();
  });

  it('can delete a chat from history', async () => {
    api.allHistory.mockResolvedValue({
      data: [{ id: 1, description: 'Chat to delete' }],
    });
    api.getChatDetails.mockResolvedValue({ data: [] });
    api.deleteChat.mockResolvedValue({});

    renderChatPage();

    const moreButton = await screen.findByText('···');
    fireEvent.click(moreButton);

    const deleteButton = await screen.findByText('删除');
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(api.deleteChat).toHaveBeenCalledWith(1);
    });
  });

  
});
