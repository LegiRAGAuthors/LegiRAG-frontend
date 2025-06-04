import { http, HttpResponse } from 'msw';

export const handlers = [
  // 注册接口 Mock
  http.post('http://localhost:8000/users/register', (req) => {
    console.log("Request body===:", req.body);  // 打印请求体
        // // 模拟成功响应
        return HttpResponse.json(
          { username: "testuser", message: "User created successfully" },
          { status: 200 }
        );
      
  }),

  
  // 登录接口 Mock
  http.post('http://localhost:8000/users/login', (req) => {
    return HttpResponse.json(
      { access_token: 'mocked_access_token' },
      { status: 200 }
    );
  }),

  // 获取历史记录 Mock
  http.get('http://localhost:8000/chats/me', (req) => {
    return HttpResponse.json([
      { id: 1, description: '历史对话1' },
      { id: 2, description: '历史对话2' }
    ]);
  }),

  // 新建对话 Mock
  http.post('http://localhost:8000/chats/new', (req) => {
    console.log("in MOCK chatsNew, Request body===:", req.body);  // 打印请求体
    return HttpResponse.json({
      
        id: 3,
        description: '新对话'
      
      
      });
  })
];

// npm test -- --run C:\Users\sunny\Desktop\大三下\软工3\迭代3\iterate3_frontend\rag_frontend\tests\Login.test.jsx --testNamePattern="应处理表单验证错误"
// npm test --testNamePattern="应成功登录并跳转到聊天页"

// npm test -- --run path/to/LoginPage.test.tsx --testNamePattern="应处理表单验证错误"

// npm test -- --run C:\Users\sunny\Desktop\大三下\软工3\迭代3\iterate3_frontend\rag_frontend\tests\chatStart.test.jsx