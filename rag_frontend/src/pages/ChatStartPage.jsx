import React, { useState, useEffect } from 'react';
import { Input, Button } from 'antd';
import { newChat, allHistory, changeDiscription, deleteChat, getChatDetails } from '../api/api';
import { message, Modal, Dropdown, Menu } from 'antd';
import { useNavigate } from 'react-router-dom';


import './ChatPage.css';
import { use } from 'react';

function ChatStartPage() {
  const [userInput, setUserInput] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  const [historyMessages, setHistoryMessages] = useState([]);
  const navigate = useNavigate();

  const [editingId, setEditingId] = useState(null);
  const [newDescription, setNewDescription] = useState('');

  const [userName, setUserName] = useState(localStorage.getItem('username'));



  useEffect(() => {

    const getHistoryChats = async () => {

      try {

        const response = await allHistory();
        setHistoryMessages(response.data);

      } catch (error) {
        const errorMsg = error.response?.data?.message || error.message;
        Modal.error({
          title: '发送失败',
          content: errorMsg || '服务器错误',
        });

      }
    };

    getHistoryChats();


  }, []);

  const menu = (msg) => (
    <Menu
      items={[
        {
          key: '1',
          label: '重命名',
          onClick: () => handleRename(msg),
        },
        {
          key: '2',
          label: '删除',
          onClick: () => handleDelete(msg),
        },
        {
          key: '2',
          label: '导出',
          onClick: () => handleDownload(msg),
        },
      ]}
    />
  );

  const saveNewDescription = async (msg) => {
    try {
      await changeDiscription(msg.id, newDescription);
      setEditingId(null);
      const updatedHistory = historyMessages.map((item) =>
        item.id === msg.id ? { ...item, description: newDescription } : item
      );
      setHistoryMessages(updatedHistory);
    } catch (error) {
      message.error('更新失败');
    }
  };

  const handleRename = async (msg) => {
    setEditingId(msg.id);
    setNewDescription(msg.description);

  };


  const handleDelete = async (msg) => {
    try {

      await deleteChat(msg.id);
      const updatedHistory = historyMessages.filter((item) => item.id !== msg.id);
      setHistoryMessages(updatedHistory);

    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message;
      Modal.error({
        title: '删除失败',
        content: errorMsg || '服务器错误',
      });
    }
  };
  const handleDownload = async (msg) => {
    try {
      const response = await getChatDetails(msg.id);
      const messages = response.data.map((item) => [
        { sender: 'user', text: item.question },
        { sender: 'bot', text: item.answer },
      ]).flat();
      const csvContent = [
        ['Sender', 'Message'], // CSV 表头
        ...messages.map((message) => [message.sender, message.text]),
      ]
        .map((row) => row.map((cell) => `"${cell}"`).join(','))
        .join('\n');


      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `chat_${msg.id}.csv`; // 文件名
      link.click();
      URL.revokeObjectURL(url);

    } catch (error) {

      const errorMsg = error.response?.data?.message || error.message;
      Modal.error({
        title: '导出失败',
        content: errorMsg || '服务器错误',
      });
    }
  }

  const handleDescriptionClick = (msg) => {
    navigate(`/chat/${msg.id}`, { state: { question: userInput, id: msg.id, description: msg.description } });


  };

  const handleSendMessage = async () => {
    if (!userInput) return;
    console.log("userInput:" + userInput)
    try {
      const response = await newChat();
      console.log("newChat response:" + response)
      navigate(`/chat/${response.data.id}`, { state: { question: userInput, id: response.data.id, description: response.data.description } });
      Modal.success({
        title: '新对话创建成功',
        content: response.data.id
      });

    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message;
      // Modal.error({
      //     title: '新对话创建失败',
      //     content: errorMsg || '服务器错误',
      // });
    }

  };
  const handleNewChat = async () => {
    try {
      const response = await newChat();
      console.log("success, newChat response:" ,response)
      navigate(`/chat/${response.data.id}`, { state: { question: userInput, id: response.data.id, description: response.data.description } });
      console.log("navigate to /chat/" + response.data.id)

    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message;
      console.log("fail, newChat response:" + response)
      Modal.error({
        title: '新对话创建失败',
        content: errorMsg || '服务器错误',
      });
    }
    console.log("end of handleNewCHat")

  }

  return (
    <div className="chat-page">
      <div className="left-container">
        <h2 className="logo">Chat with Bot</h2>
        <Button className="new-chat" onClick={handleNewChat}>
          New Chat
        </Button>

        <div className="history-container">
          <h3>历史对话</h3>
          {historyMessages.map((msg, index) => (
            <div key={index} className="history-message">
              {editingId === msg.id ? (
                <Input
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  onPressEnter={() => saveNewDescription(msg)}
                  onBlur={() => saveNewDescription(msg)}
                  autoFocus
                />
              ) : (
                <>
                  <span onClick={() => handleDescriptionClick(msg)}>
                    {msg.description}
                  </span>
                  <Dropdown overlay={menu(msg)} trigger={['click']}>
                    <label className="history-label">···</label>
                  </Dropdown>
                </>
              )}
            </div>
          ))}
        </div>

        <label className="user-name">{userName}</label>
      </div>

      <div className="right-container">
        <div className="chat-container">
          {chatMessages.map((msg, index) => (
            <div key={index} className={`chat-message ${msg.sender}`}>
              <strong>{msg.sender === 'user' ? '🧑‍💻 我' : '🤖 AI'}：</strong>
              {msg.text === '🤖 正在输入中...' ? (
                <div className="typing-indicator">
                  <span />
                  <span />
                  <span />
                </div>
              ) : (
                msg.text
              )}
            </div>
          ))}
        </div>

        <label className="chat-name">
          {`Welcome to the chat, ` + userName + `!`}
        </label>

        <div className="input-container">
          <Input
            className="input"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onPressEnter={handleSendMessage}
            placeholder="Type your message..."
          />
          <Button className="send-button" type="primary" onClick={handleSendMessage}>
            Send
          </Button>
        </div>
      </div>
    </div>
  );

};

export default ChatStartPage;
