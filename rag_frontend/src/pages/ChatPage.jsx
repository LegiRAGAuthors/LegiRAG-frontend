import React, { useState, useEffect, useRef } from 'react';
import { Input, Button, message, Modal, Dropdown, Menu } from 'antd';
import { useLocation, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';

import {
    newChat,
    allHistory,
    getChatDetails,
    changeDiscription,
    deleteChat,
    streamMessage,
} from '../api/api';

import './ChatPage.css';

function ChatPage() {
    const location = useLocation();
    const { question, id, description } = location.state || {};
    const navigate = useNavigate();

    const [userInput, setUserInput] = useState(question || '');
    const [chatMessages, setChatMessages] = useState([]);
    const [historyMessages, setHistoryMessages] = useState([]);
    const [newDescription, setNewDescription] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [userName] = useState(localStorage.getItem('username'));

    const messagesEndRef = useRef(null);
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [chatMessages]);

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
                    key: '3',
                    label: '导出',
                    onClick: () => handleDownload(msg),
                },
            ]}
        />
    );

    useEffect(() => {
        const getHistoryChats = async () => {
            try {
                const response = await allHistory();
                setHistoryMessages(response.data);
            } catch (error) {
                const errorMsg = error.response?.data?.message || error.message;
                Modal.error({
                    title: '历史加载失败',
                    content: errorMsg || '服务器错误',
                });
            }
        };

        const getChatMessages = async () => {
            try {
                const response = await getChatDetails(id);
                const messages = response.data.map((item) => [
                    { sender: 'user', text: item.question },
                    { 
                        sender: 'bot', 
                        text: item.answer,
                        reference: item.reference, },
                    
                ]).flat();
                setChatMessages(messages);
            } catch (error) { }
        };

        setChatMessages([]);
        getHistoryChats();
        getChatMessages();
    }, [id]);

    const saveNewDescription = async (msg) => {
        try {
            await changeDiscription(msg.id, newDescription);
            setEditingId(null);
            const updated = historyMessages.map((item) =>
                item.id === msg.id ? { ...item, description: newDescription } : item
            );
            setHistoryMessages(updated);
        } catch {
            message.error('更新失败');
        }
    };

    const handleRename = (msg) => {
        setEditingId(msg.id);
        setNewDescription(msg.description);
    };

    const handleDelete = async (msg) => {
        try {
            await deleteChat(msg.id);
            const updated = historyMessages.filter((item) => item.id !== msg.id);
            setHistoryMessages(updated);
        } catch (error) {
            Modal.error({
                title: '删除失败',
                content: error.response?.data?.message || error.message,
            });
        }
    };

    const handleDownload = async (msg) => {
        try {
            const response = await getChatDetails(msg.id);
            const messages = response.data.map((item) => 
                ({ input: item.question, 
                  output:item.answer,
                  contexts:item.reference})
            );

            const csvContent = [
                ['input', 'output','contexts'],
                ...messages.map((m) => [m.input, m.output,m.contexts]),
            ]
                .map((row) => row.map((cell) => `"${cell}"`).join(','))
                .join('\n');

            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `chat_${msg.id}.csv`;
            link.click();
            URL.revokeObjectURL(url);
        } catch (error) {
            Modal.error({
                title: '导出失败',
                content: error.response?.data?.message || error.message,
            });
        }
    };

    const handleDescriptionClick = (msg) => {
        navigate(`/chat/${msg.id}`, { state: { question: userInput, id: msg.id, description: msg.description } });
    };

    const handleSendMessage = async () => {
        if (!userInput) return;

        const userMessage = { sender: 'user', text: userInput };
        setChatMessages((prev) => [...prev, userMessage]);

        const typingMsg = { sender: 'bot', text: '🤖 正在输入中...' };
        setChatMessages((prev) => [...prev, typingMsg]);

        try {
            await streamMessage(id, userInput, (chunk) => {
                setChatMessages((prev) => {
                    const updated = [...prev];
                    if (updated.length > 0 && updated[updated.length - 1].text === '🤖 正在输入中...') {
                        updated.pop();
                    }
                    if (updated.length === 0 || updated[updated.length - 1].sender !== 'bot') {
                        updated.push({ sender: 'bot', text: '' });
                    }
                    updated[updated.length - 1].text = chunk;
                    return [...updated];
                });
            });
        } catch (error) {
            Modal.error({
                title: '发送失败',
                content: error.response?.data?.message || error.message || '服务器错误',
            });
            setChatMessages((prev) => prev.filter(m => m.text !== '🤖 正在输入中...'));
        }

        setUserInput('');
    };

    const handleNewChat = async () => {
        try {
            const response = await newChat();
            navigate(`/chat/${response.data.id}`, { state: { question: '', id: response.data.id } });
        } catch (error) {
            Modal.error({
                title: '新对话创建失败',
                content: error.response?.data?.message || error.message,
            });
        }
    };

    return (
        <div className="chat-page">
            <div className="left-container">
                <h2 className="logo">Chat with Bot</h2>
                <Button className="new-chat" onClick={handleNewChat}>New Chat</Button>
                <div className="history-container">
                    <h3 style={{ marginBottom: 6 }}>历史对话</h3>
                    {historyMessages.map((msg) => (
                        <div key={msg.id} className="history-message">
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
                                <>
                                    <ReactMarkdown
                                        children={msg.text}
                                        remarkPlugins={[remarkGfm]}
                                        rehypePlugins={[rehypeHighlight]}
                                    />
                                    {msg.sender === 'bot' && msg.reference && (
                                        <div className="reference-container">
                                            <h4>参考资料：</h4>
                                            <ReactMarkdown
                                                children={msg.reference}
                                                remarkPlugins={[remarkGfm]}
                                                rehypePlugins={[rehypeHighlight]}
                                            />
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>
                <label className="chat-name">{description}</label>
                <div className="input-container">
                    {/* <Input
                        className="input"
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        onPressEnter={handleSendMessage}
                        placeholder="Type your message..."
                    /> */}
                    <Input.TextArea
                        className="input"
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSendMessage();
                            }
                        }}
                        placeholder="Type your message..."
                        rows={4}
                        style={{ resize: 'vertical', overflow: 'auto' }}
                    />

                    <Button className="send-button" onClick={handleSendMessage}>
                        Send
                    </Button>
                </div>
            </div>
        </div>
    );

}

export default ChatPage;