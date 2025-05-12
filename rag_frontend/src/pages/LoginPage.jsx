import React, { useState } from 'react';
import { Form, Input, Button, message } from 'antd';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './LoginPage.css'; // 假设你已经将 HTML 对应 CSS 抽离成 Login.css

const LoginForm = ({ onSuccess }) => {
    // const navigate = useNavigate();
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

            const response = await axios.post('http://localhost:8000/users/login', formData.toString(), {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            });
            console.log(response)
            if (response.data.access_token) {
                localStorage.setItem('token', response.data.access_token);
                localStorage.setItem('username', values.username);
                message.success(values.username + ' 登录成功');
                onSuccess(); // 通过props回调触发路由跳转
                // navigate('/chat');
            }
        } catch (error) {

            //处理登录失败的逻辑
            const errorMessage = error.response?.data?.detail 
                || error.response?.data?.message || error.detail
                || '登录失败，请检查网络连接';
            message.error(errorMessage);
            // const errorData = await response.json();
            // const errorMessage = errorData.detail || '登录失败';
            // message.error(errorMessage);

            // message.error('登录失败');
        }
        setLoading(false);
    };

    return (
        <Form onFinish={onFinish} className="login">
            <div className="login__field">
                <i className="login__icon fas fa-user"></i>
                <Form.Item name="username" rules={[{ required: true, message: '请输入用户名' }]}>
                    <Input className="login__input" placeholder="用户名" />
                </Form.Item>
            </div>
            <div className="login__field">
                <i className="login__icon fas fa-lock"></i>
                <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }]}>
                    <Input.Password className="login__input" placeholder="密码" />
                </Form.Item>
            </div>
            <Form.Item>
                <Button
                    type="primary"
                    htmlType="submit"
                    className="button login__submit"
                    loading={loading}
                    data-testid="login-submit"
                    // for TEST
                >
                    <span className="button__text">Log In Now</span>
                    <i className="button__icon fas fa-chevron-right"></i>
                </Button>
            </Form.Item>
        </Form>
    );
};

const Login = () => {
    const navigate = useNavigate();
    console.log("进入注册页面！");
    return (
        <div className="container">
            <div className="screen">
                <div className="screen__content">
                    <LoginForm onSuccess={() => navigate('/chat')} />
                    <div className="social-login">
                        <Button
                            type="link"
                            onClick={() => navigate('/register')}
                            style={{ marginTop: 16, color: '#000', fontWeight: 'bold' }}
                        >
                            注册
                        </Button>
                    </div>
                </div>
                <div className="screen__background">
                    <span className="screen__background__shape screen__background__shape4"></span>
                    <span className="screen__background__shape screen__background__shape3"></span>
                    <span className="screen__background__shape screen__background__shape2"></span>
                    <span className="screen__background__shape screen__background__shape1"></span>
                </div>
            </div>
        </div>
    );
};

export default Login;
