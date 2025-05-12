import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { act } from 'react-dom/test-utils';

import { server } from './mocks/server';

import React from 'react';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => ({
  ...(await vi.importActual('react-router-dom')),
  useNavigate: () => mockNavigate, // 模拟返回的navigate函数
}));

import ChatStartPage from '../src/pages/ChatStartPage';


describe('聊天主页集成测试', () => {
  beforeEach(() => {
    mockNavigate.mockClear(); // 每次测试前清除 mock 调用记录
    localStorage.setItem('username', 'testuser');
  });

  afterEach(() => {
    localStorage.clear();
    server.resetHandlers();
  });

  it('应加载历史对话列表', async () => {
    render(
      <MemoryRouter>
        <ChatStartPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('历史对话1')).toBeInTheDocument();
      expect(screen.getByText('历史对话2')).toBeInTheDocument();
    });
  });

  it('应创建新对话并跳转', async () => {
    // 删除手动传递的navigate属性
    // const navigateMock = vi.fn();
    render(
      <MemoryRouter>
        <ChatStartPage />
      </MemoryRouter>
    );

    // 新增输入操作
    await act(async () => {
      /* fire events that update state */
      await userEvent.type(
        screen.getByPlaceholderText('Type your message...'),
        '测试问题'
      );
    });
    
    await userEvent.click(screen.getByText('New Chat'));
    // await userEvent.click(screen.getByText('Send'))
    
    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith(
        '/chat/3',
        expect.objectContaining({
          state: expect.objectContaining({
            id: 3,
            description: '新对话',
            question: '测试问题',
          }),
        })
      );
    });
  });

  it('应显示用户名', () => {
    render(
      <MemoryRouter>
        <ChatStartPage />
      </MemoryRouter>
    );

    expect(screen.getByText('testuser')).toBeInTheDocument();
  });
});