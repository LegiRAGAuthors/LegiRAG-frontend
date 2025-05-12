import React, { useState } from 'react';
import { Form, Input, Button, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import './RegisterPage.css';

const RegisterForm = () => {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    // console.log('navigate is', navigate); 

    const onFinish = async (values) => {
        setLoading(true);
        try {
            const requestBody = {
                username: values.username,
                email: values.email,
                password: values.password
            };
            const response = await fetch("http://localhost:8000/users/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(requestBody)
            });

            console.log("register response is", response);

            if (response.ok) {
                const data = await response.json();
                message.success('注册成功');
                if (data.token) {
                    localStorage.setItem('token', data.token);
                }
                console.log("注册成功，即将跳转！")
                navigate('/login');
                console.log("跳转命令 【navigate('/login');】已发出");
            } else {

                const errorData = await response.json();
                const errorMessage = errorData.detail || '注册失败';
                message.error(errorMessage);
                console.log("注册失败，没跳转！")
            }
        } catch (error) {
            message.error(`注册失败: ${error.message}`);
            console.log(`注册失败: ${error.message}`)
        }
        setLoading(false);
    };

    return (
        <Form onFinish={onFinish} className="register">
            <div className="register__field">
                <i className="login__icon fas fa-user"></i>
                <Form.Item name="username" rules={[{ required: true, message: '请输入用户名' }]}>
                    <Input className="register__input" placeholder="用户名" />
                </Form.Item>
            </div>
            <div className="register__field">
                <i className="register__icon fas fa-envelope"></i>
                <Form.Item name="email" rules={[{ required: true, message: '请输入邮箱' }]}>
                    <Input className="register__input" placeholder="邮箱" />
                </Form.Item>
            </div>
            <div className="register__field">
                <i className="register__icon fas fa-lock"></i>
                <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }]}>
                    <Input.Password className="register__input" placeholder="密码" />
                </Form.Item>
            </div>
            <div className="register__field">
                <i className="register__icon fas fa-lock"></i>
                <Form.Item
                    name="confirmPassword"
                    rules={[
                        { required: true, message: '请再次输入密码' },
                        ({ getFieldValue }) => ({
                            validator(rule, value) {
                                if (!value || getFieldValue('password') === value) {
                                    return Promise.resolve();
                                }
                                return Promise.reject('两次输入的密码不一致');
                            },
                        }),
                    ]}
                >
                    <Input.Password className="register__input" placeholder="确认密码" />
                </Form.Item>
            </div>
            <Form.Item>
                <Button
                    type="primary"
                    htmlType="submit"
                    className="button register__submit"
                    loading={loading}
                >
                    <span className="button__text">注 册</span>
                    <i className="button__icon fas fa-user-plus"></i>
                </Button>
            </Form.Item>
        </Form>
    );
};

const Register = () => {
    const navigate = useNavigate();

    return (
        <div className="container">
            <div className="screen">
                <div className="screen__content">
                    <RegisterForm />
                    <div className="social-login">
                        <h3>已有账号？</h3>
                        <Button
                            type="link"
                            onClick={() => navigate('/login')}
                            className="register-button"
                            style={{ color: '#000', fontWeight: 'bold' }}
                        >
                            去登录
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

export default Register;
