import React, { useState } from 'react';
import { Form, Input, Button, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import './AuthPage.css';

const inputStyle = {
  height: 'var(--input-height)',
  fontSize: 'var(--input-font-size)'
};

const RegisterForm = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const response = await fetch("http://10.54.11.157:8000/users/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: values.username,
          email: values.email,
          password: values.password
        })
      });

      if (response.ok) {
        const data = await response.json();
        message.success('注册成功');
        if (data.token) localStorage.setItem('token', data.token);
        navigate('/login');
      } else {
        const errorData = await response.json();
        const errorMessage = errorData.detail || '注册失败';
        message.error(errorMessage);
      }
    } catch (error) {
      message.error(`注册失败: ${error.message}`);
    }
    setLoading(false);
  };

  return (
    <Form onFinish={onFinish} className="register">
      <Form.Item name="username" rules={[{ required: true, message: '请输入用户名' }]} style={{ marginBottom: '24px' }}>
        <Input placeholder="用户名" style={inputStyle} />
      </Form.Item>
      <Form.Item name="email" rules={[{ required: true, message: '请输入邮箱' }]} style={{ marginBottom: '24px' }}>
        <Input placeholder="邮箱" style={inputStyle} />
      </Form.Item>
      <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }]} style={{ marginBottom: '24px' }}>
        <Input.Password placeholder="密码" style={inputStyle} />
      </Form.Item>
      <Form.Item name="confirmPassword"
        rules={[
          { required: true, message: '请确认密码' },
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (!value || getFieldValue('password') === value) return Promise.resolve();
              return Promise.reject('两次输入的密码不一致');
            },
          }),
        ]}
        style={{ marginBottom: '24px' }}
      >
        <Input.Password placeholder="确认密码" style={inputStyle} />
      </Form.Item>
      <Form.Item>
        <Button type="primary" htmlType="submit" loading={loading} style={{ ...inputStyle, width: '100%' }}>
          注册
        </Button>
      </Form.Item>
    </Form>
  );
};

const Register = () => {
  const navigate = useNavigate();

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <span className="platform-title">LegiRAG</span>
        </div>
        <img src="/logo2.png" alt="Platform Logo" className="auth-logo" />
        <h2 className="auth-title">创建账户</h2>
        <RegisterForm />
        <div className="auth-footer">
          已有账号？
          <Button type="link" onClick={() => navigate('/login')} className="auth-footer-link">
            去登录
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Register;
