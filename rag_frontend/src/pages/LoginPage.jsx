import React, { useState } from 'react';
import { Form, Input, Button, message } from 'antd';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './AuthPage.css';

const inputStyle = {
  height: 'var(--input-height)',
  fontSize: 'var(--input-font-size)'
};

const LoginForm = ({ onSuccess }) => {
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const formData = new URLSearchParams();
      formData.append('grant_type', 'password');
      formData.append('username', values.username);
      formData.append('password', values.password);
      formData.append('scope', '');
      formData.append('client_id', '');
      formData.append('client_secret', '');

      // const response = await axios.post('http://localhost:8000/users/login', formData.toString(), {
      //   headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      // });

      // test==========================================================

      localStorage.setItem('token', 'test_token');
      localStorage.setItem('username', 'test_user');
      message.success('test_user 登录成功');
      onSuccess();



      // ==============================================================

      if (response.data.access_token) {
        localStorage.setItem('token', response.data.access_token);
        localStorage.setItem('username', values.username);
        message.success(values.username + ' 登录成功');
        onSuccess();
      }
    } catch (error) {
      const errorMessage = error.response?.data?.detail
        || error.response?.data?.message || error.detail
        || '登录失败，请检查网络连接';
      message.error(errorMessage);
    }
    setLoading(false);
  };

  return (
    <Form onFinish={onFinish} className="login">
      <Form.Item name="username" rules={[{ required: true, message: '请输入用户名' }]} style={{ marginBottom: '24px' }}>
        <Input placeholder="用户名" style={inputStyle} />
      </Form.Item>
      <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }]} style={{ marginBottom: '24px' }}>
        <Input.Password placeholder="密码" style={inputStyle} />
      </Form.Item>
      <Form.Item>
        <Button
          type="primary"
          htmlType="submit"
          loading={loading}
          style={{ ...inputStyle, width: '100%' }}
        >
          登录
        </Button>
      </Form.Item>
    </Form>
  );
};

const Login = () => {
  const navigate = useNavigate();
  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <span className="platform-title">LegiRAG</span>
        </div>
        <img src="/logo2.png" alt="Platform Logo" className="auth-logo" />
        <h2 className="auth-title">欢迎登录</h2>
        <LoginForm onSuccess={() => navigate('/chat')} />
        <div className="auth-footer">
          还没有账号？
          <Button type="link" onClick={() => navigate('/register')} className="auth-footer-link">
            去注册
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Login;
