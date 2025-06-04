import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter ,Route} from 'react-router-dom';
import { server } from './mocks/server';
import React from 'react';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => ({
  ...(await vi.importActual('react-router-dom')),
  useNavigate: () => mockNavigate, // 模拟返回的navigate函数
}));

import Login from '../src/pages/LoginPage';

describe('登录页集成测试', () => {
  beforeEach(() => {
    mockNavigate.mockClear(); // 每次测试前清除 mock 调用记录
    localStorage.clear(); // 清除 localStorage
  });

  afterEach(() => {
    // localStorage.clear();
    server.resetHandlers();
  });

  it('应成功登录并跳转到聊天页', async () => {
    render(
      <MemoryRouter>
      <Login />
    </MemoryRouter>
    );

    await userEvent.type(screen.getByPlaceholderText('用户名'), 'testuser');
    await userEvent.type(screen.getByPlaceholderText('密码'), 'password');
    // await userEvent.click(screen.getByText('登录'));
    // screen.getByRole('button', { name: '登 录' })
    await userEvent.click(screen.getByRole('button', { name: '登 录' }));

    await waitFor(() => {
      expect(localStorage.getItem('token')).toBe('mocked_access_token');
      // console.log('window.location.pathname is', window.location.pathname)
      // expect(window.location.pathname).toBe('/chat');
      console.log('mockNavigate is', mockNavigate)
      expect(mockNavigate).toHaveBeenCalledWith('/chat')
    });
  });

  it('应处理表单验证错误', async () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    await userEvent.click(screen.getByRole('button', { name: '登 录' }));
    expect(await screen.findAllByText('请输入用户名')).toHaveLength(1);
  });
});