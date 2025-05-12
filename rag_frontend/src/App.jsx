import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ChatPage from './pages/ChatPage';
import Navbar from './components/Navbar';
import ChatStartPage from './pages/ChatStartPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/chat" element={<ChatStartPage />} />
        <Route path="/chat/:id" element={<ChatPage />} />
        <Route path="/login" element={<LoginPage />} /> {/* 添加了 /login 路由配置 */}
      </Routes>
    </Router>
  );
}

export default App;

