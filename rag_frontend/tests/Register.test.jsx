import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { act } from 'react-dom/test-utils';

import { server } from './mocks/server';
import { http, HttpResponse } from 'msw';

import React from 'react';

// 在import部分之后添加mock
const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => ({
  ...(await vi.importActual('react-router-dom')),
  useNavigate: () => mockNavigate, // 模拟返回的navigate函数
}));

import Register from '../src/pages/RegisterPage';

describe('注册页集成测试', () => {
  beforeEach(() => {
    mockNavigate.mockClear(); // 每次测试前清除 mock 调用记录
    localStorage.clear(); // 清除 localStorage
  });

  afterEach(() => {
    server.resetHandlers(); // 重置 mock 的 API 请求
  });

  it('应成功提交注册表单并跳转到登录页', async () => {
    render(
      <MemoryRouter initialEntries={['/register']}>
        <Register />
      </MemoryRouter>
    );

    // 填写表单
    await userEvent.type(screen.getByPlaceholderText('用户名'), 'testuser');
    await userEvent.type(screen.getByPlaceholderText('邮箱'), 'test@example.com');
    await userEvent.type(screen.getByPlaceholderText('密码'), 'password123');
    await userEvent.type(screen.getByPlaceholderText('确认密码'), 'password123');

    // 提交表单
    // await userEvent.click(screen.getByText('注 册'));
    await act(async () => {
      await userEvent.click(screen.getByText('注 册'));
    });

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/login');
    });

    });
  });

  it('应处理密码不一致的错误', async () => {
    render(
      <MemoryRouter initialEntries={['/register']}>
        <Register />
      </MemoryRouter>
    );

    // 填写不一致的密码
    await userEvent.type(screen.getByPlaceholderText('密码'), 'password123');
    await userEvent.type(screen.getByPlaceholderText('确认密码'), 'different');

    await userEvent.click(screen.getByText('注 册'));

    // 验证错误提示是否显示
    expect(await screen.findByText('两次输入的密码不一致')).toBeInTheDocument();
  });

  // it('应处理 API 错误响应', async () => {
  //   // 覆盖默认 Mock 返回错误
  //   server.use(
  //     http.post('http://localhost:8000/users/register', () => {
  //       return new HttpResponse(null, { status: 400 });
  //     })
  //   );
  //   console.log("after server use")

  //   render(
  //     <MemoryRouter initialEntries={['/register']}>
  //       <Register />
  //     </MemoryRouter>
  //   );

  //   await userEvent.click(screen.getByText('注 册'));
  //   // 验证注册失败的错误提示是否出现
  //   expect(await screen.findByText(/注册失败/)).toBeInTheDocument();
  // })
  // ;
// });
