import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ChatPage from './pages/ChatPage';
import HelperPage from './pages/HelperPage';
import HelperDetailPage from './pages/HelperDetailPage';
import ToolPage from './pages/ToolPage';
import ToolDetailPage from './pages/ToolDetailPage';
import TestToolDetailPage from './pages/testtoolPage';
import TodoPage from './pages/TodoPage';
import KnowledgeChoosePage from './pages/KnowledgeChoosePage';
import KnowledgeManagementPage from './pages/KnowledgeManagementPage';
import Navbar from './components/Navbar';
import ChatStartPage from './pages/ChatStartPage';
// App.jsx 或 router.jsx
import SidebarLayout from './components/SideBarLayout';

function App() {
  return (
    <Router>
      <Routes>
        {/* 登录/注册页面，不需要侧边栏 */}
        <Route path="/" element={<LoginPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* 所有聊天相关页面共用一个带侧边栏的布局 */}
        <Route element={<SidebarLayout />}>
          <Route path="/chat" element={<ChatStartPage />} />
          <Route path="/chat/:chatid" element={<ChatPage />} />
          <Route path="/helper" element={<HelperPage />} />
          <Route path="/helper/:chatid" element={<HelperDetailPage />} />
          <Route path="/tool" element={<ToolPage />} />
          <Route path="/tool/:typeid" element={<ToolDetailPage />} />
          <Route path="/testtool/:typeid" element={<TestToolDetailPage />} />
          <Route path="/todos" element={<TodoPage />} />
          <Route path="/knowledge" element={<KnowledgeChoosePage />} />
          <Route path="/knowledge/:typeid" element={<KnowledgeManagementPage />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;

