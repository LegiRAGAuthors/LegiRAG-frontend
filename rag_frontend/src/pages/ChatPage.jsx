
// import React, { useState, useEffect } from 'react';
// import { Input, Button } from 'antd';
// import { newChat, allHistory, changeDiscription, deleteChat, getChatDetails } from '../api/api';
// import { message, Modal, Dropdown, Menu } from 'antd';
// import { useNavigate } from 'react-router-dom';


// import { use } from 'react';

// function ChatStartPage() {
//   const [userInput, setUserInput] = useState('');
//   const [chatMessages, setChatMessages] = useState([]);
//   const [historyMessages, setHistoryMessages] = useState([]);
//   const navigate = useNavigate();

//   const [editingId, setEditingId] = useState(null);
//   const [newDescription, setNewDescription] = useState('');

//   const [userName, setUserName] = useState(localStorage.getItem('username'));



//   useEffect(() => {

//     const getHistoryChats = async () => {

//       try {

//         const response = await allHistory();
//         setHistoryMessages(response.data);

//       } catch (error) {
//         const errorMsg = error.response?.data?.message || error.message;
//         Modal.error({
//           title: '发送失败',
//           content: errorMsg || '服务器错误',
//         });

//       }
//     };

//     getHistoryChats();


//   }, []);

//   const menu = (msg) => (
//     <Menu
//       items={[
//         {
//           key: '1',
//           label: '重命名',
//           onClick: () => handleRename(msg),
//         },
//         {
//           key: '2',
//           label: '删除',
//           onClick: () => handleDelete(msg),
//         },
//         {
//           key: '2',
//           label: '导出',
//           onClick: () => handleDownload(msg),
//         },
//       ]}
//     />
//   );

//   const saveNewDescription = async (msg) => {
//     try {
//       await changeDiscription(msg.id, newDescription);
//       setEditingId(null);
//       const updatedHistory = historyMessages.map((item) =>
//         item.id === msg.id ? { ...item, description: newDescription } : item
//       );
//       setHistoryMessages(updatedHistory);
//     } catch (error) {
//       message.error('更新失败');
//     }
//   };

//   const handleRename = async (msg) => {
//     setEditingId(msg.id);
//     setNewDescription(msg.description);

//   };


//   const handleDelete = async (msg) => {
//     try {

//       await deleteChat(msg.id);
//       const updatedHistory = historyMessages.filter((item) => item.id !== msg.id);
//       setHistoryMessages(updatedHistory);

//     } catch (error) {
//       const errorMsg = error.response?.data?.message || error.message;
//       Modal.error({
//         title: '删除失败',
//         content: errorMsg || '服务器错误',
//       });
//     }
//   };
//   const handleDownload = async (msg) => {
//     try {
//       const response = await getChatDetails(msg.id);
//       const messages = response.data.map((item) => [
//         { sender: 'user', text: item.question },
//         { sender: 'bot', text: item.answer },
//       ]).flat();
//       const csvContent = [
//         ['Sender', 'Message'], // CSV 表头
//         ...messages.map((message) => [message.sender, message.text]),
//       ]
//         .map((row) => row.map((cell) => `"${cell}"`).join(','))
//         .join('\n');


//       const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
//       const url = URL.createObjectURL(blob);
//       const link = document.createElement('a');
//       link.href = url;
//       link.download = `chat_${msg.id}.csv`; // 文件名
//       link.click();
//       URL.revokeObjectURL(url);

//     } catch (error) {

//       const errorMsg = error.response?.data?.message || error.message;
//       Modal.error({
//         title: '导出失败',
//         content: errorMsg || '服务器错误',
//       });
//     }
//   }

//   const handleDescriptionClick = (msg) => {
//     navigate(`/chat/${msg.id}`, { state: { question: userInput, id: msg.id, description: msg.description } });


//   };

//   const handleSendMessage = async () => {
//     if (!userInput) return;
//     console.log("userInput:" + userInput)
//     try {
//       const response = await newChat();
//       console.log("newChat response:" + response)
//       navigate(`/chat/${response.data.id}`, { state: { question: userInput, id: response.data.id, description: response.data.description } });
//       Modal.success({
//         title: '新对话创建成功',
//         content: response.data.id
//       });

//     } catch (error) {
//       const errorMsg = error.response?.data?.message || error.message;
//       // Modal.error({
//       //     title: '新对话创建失败',
//       //     content: errorMsg || '服务器错误',
//       // });
//     }

//   };
//   const handleNewChat = async () => {
//     try {
//       const response = await newChat();
//       console.log("success, newChat response:", response)
//       navigate(`/chat/${response.data.id}`, { state: { question: userInput, id: response.data.id, description: response.data.description } });
//       console.log("navigate to /chat/" + response.data.id)

//     } catch (error) {
//       const errorMsg = error.response?.data?.message || error.message;
//       console.log("fail, newChat response:" + response)
//       Modal.error({
//         title: '新对话创建失败',
//         content: errorMsg || '服务器错误',
//       });
//     }
//     console.log("end of handleNewCHat")

//   }

//   return (
//     <div className="chat-page">
//       <div className="left-container">
//         <h2 className="logo">Chat with Bot</h2>
//         <Button className="new-chat" onClick={handleNewChat}>
//           New Chat
//         </Button>

//         <div className="history-container">
//           <h3>历史对话</h3>
//           {historyMessages.map((msg, index) => (
//             <div key={index} className="history-message">
//               {editingId === msg.id ? (
//                 <Input
//                   value={newDescription}
//                   onChange={(e) => setNewDescription(e.target.value)}
//                   onPressEnter={() => saveNewDescription(msg)}
//                   onBlur={() => saveNewDescription(msg)}
//                   autoFocus
//                 />
//               ) : (
//                 <>
//                   <span onClick={() => handleDescriptionClick(msg)}>
//                     {msg.description}
//                   </span>
//                   <Dropdown overlay={menu(msg)} trigger={['click']}>
//                     <label className="history-label">···</label>
//                   </Dropdown>
//                 </>
//               )}
//             </div>
//           ))}
//         </div>

//         <label className="user-name">{userName}</label>
//       </div>

//       <div className="right-container">
//         <div className="chat-container">
//           {chatMessages.map((msg, index) => (
//             <div key={index} className={`chat-message ${msg.sender}`}>
//               <strong>{msg.sender === 'user' ? '🧑‍💻 我' : '🤖 AI'}：</strong>
//               {msg.text === '🤖 正在输入中...' ? (
//                 <div className="typing-indicator">
//                   <span />
//                   <span />
//                   <span />
//                 </div>
//               ) : (
//                 msg.text
//               )}
//             </div>
//           ))}
//         </div>

//         <label className="chat-name">
//           {`Welcome to the chat, ` + userName + `!`}
//         </label>

//         <div className="input-container">
//           <Input
//             className="input"
//             value={userInput}
//             onChange={(e) => setUserInput(e.target.value)}
//             onPressEnter={handleSendMessage}
//             placeholder="Type your message..."
//           />
//           <Button className="send-button" type="primary" onClick={handleSendMessage}>
//             Send
//           </Button>
//         </div>
//       </div>
//     </div>
//   );

// };



import React, { useState, useEffect, useRef } from 'react';
import { Input, Button, message, Modal, Dropdown, Menu, Avatar, Flex, Space, Spin, Divider, Switch, theme } from 'antd';
import { useLocation, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { ApiOutlined, LinkOutlined, SearchOutlined } from '@ant-design/icons';
import {
    AppstoreAddOutlined,
    CloudUploadOutlined,
    CloudDownloadOutlined,
    CommentOutlined,
    CopyOutlined,
    DeleteOutlined,
    DislikeOutlined,
    EditOutlined,
    EllipsisOutlined,
    FileSearchOutlined,
    HeartOutlined,
    LikeOutlined,
    PaperClipOutlined,
    PlusOutlined,
    ProductOutlined,
    QuestionCircleOutlined,
    ReloadOutlined,
    ScheduleOutlined,
    ShareAltOutlined,
    SmileOutlined,
    StopOutlined,
} from '@ant-design/icons';
import {
    Attachments,
    Bubble,
    Conversations,
    Prompts,
    Sender,
    Welcome,
    useXAgent,
    useXChat,
} from '@ant-design/x';

import { createStyles } from 'antd-style';
import dayjs from 'dayjs';

import {
    newChat,
    allHistory,
    getChatDetails,
    changeDiscription,
    deleteChat,
    streamMessage,
} from '../api/api';


const useStyle = createStyles(({ token, css }) => {
    return {
        layout: css`
      width: 100%;
      min-width: 1000px;
      height: 100vh;
      display: flex;
      background: ${token.colorBgContainer};
      font-family: AlibabaPuHuiTi, ${token.fontFamily}, sans-serif;
    `,
        // sider 样式
        sider: css`
      background: ${token.colorBgLayout}80;
      width: 320px;
      height: 100%;
      display: flex;
      flex-direction: column;
      padding: 0 12px;
      box-sizing: border-box;
    `,
        logo: css`
      display: flex;
      align-items: center;
      justify-content: start;
      padding: 0 24px;
      box-sizing: border-box;
      gap: 8px;
      margin: 24px 0;

      span {
        font-weight: bold;
        color: ${token.colorText};
        font-size: 16px;
      }
    `,
        addBtn: css`
      background: #1677ff0f;
      border: 1px solid #1677ff34;
      height: 40px;
    `,
        conversations: css`
      flex: 1;
      overflow-y: auto;
      margin-top: 12px;
      padding: 0;

      .ant-conversations-list {
        padding-inline-start: 0;
      }
    `,
        siderFooter: css`
      border-top: 1px solid ${token.colorBorderSecondary};
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    `,
        // chat list 样式
        chat: css`
      height: 100%;
      width: 100%;
      margin: 0 auto;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      padding: ${token.paddingLG}px;
      gap: 16px;
    `,
        chatPrompt: css`
      .ant-prompts-label {
        color: #000000e0 !important;
      }
      .ant-prompts-desc {
        color: #000000a6 !important;
        width: 100%;
      }
      .ant-prompts-icon {
        color: #000000a6 !important;
      }
    `,
        chatList: css`
      flex: 1;
      overflow: auto;
      padding-right: 10px;
    `,
        loadingMessage: css`
      background-image: linear-gradient(90deg, #ff6b23 0%, #af3cb8 31%, #53b6ff 89%);
      background-size: 100% 2px;
      background-repeat: no-repeat;
      background-position: bottom;
    `,
        placeholder: css`
      padding-top: 32px;
    `,
        // sender 样式
        sender: css`
      box-shadow: ${token.boxShadow};
      color: ${token.colorText};
    `,
        speechButton: css`
      font-size: 18px;
      color: ${token.colorText} !important;
    `,
        senderPrompt: css`
      color: ${token.colorText};
    `,
    };
});



function ChatPage() {
    const { styles } = useStyle();
    const location = useLocation();
    const { question, id, description } = location.state || {};
    const navigate = useNavigate();

    const [userInput, setUserInput] = useState(question || '');
    const [chatMessages, setChatMessages] = useState([]);
    const [historyMessages, setHistoryMessages] = useState([]);
    const [newDescription, setNewDescription] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [curConversation, setCurConversation] = useState(null);
    const [userName] = useState(localStorage.getItem('username'));
    const [loading, setLoading] = useState(false);
    const { token } = theme.useToken();

    const messagesEndRef = useRef(null);
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };
    const iconStyle = {
        fontSize: 18,
        color: token.colorText,
    };
    React.useEffect(() => {
        if (loading) {
            const timer = setTimeout(() => {
                setLoading(false);
                setValue('');
                console.log('Send message successfully!');
            }, 2000);
            return () => {
                clearTimeout(timer);
            };
        }
    }, [loading]);

    useEffect(() => {
        scrollToBottom();
    }, [chatMessages]);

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
                        reference: item.reference,
                    },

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
            ({
                input: item.question,
                output: item.answer,
                contexts: item.reference
            })
            );

            const csvContent = [
                ['input', 'output', 'contexts'],
                ...messages.map((m) => [m.input, m.output, m.contexts]),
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
        <div className={styles.layout}>
            {/* 🌟 chatSider */}
            <div className={styles.sider}>
                <div className={styles.logo}>
                    <img
                        src="https://mdn.alipayobjects.com/huamei_iwk9zp/afts/img/A*eco6RrQhxbMAAAAAAAAAAAAADgCCAQ/original"
                        draggable={false}
                        alt="logo"
                        width={24}
                        height={24}
                    />
                    <span>Chat with Bot</span>
                </div>

                <Button type="link" icon={<PlusOutlined />} className={styles.addBtn} onClick={handleNewChat}>
                    New Chat
                </Button>

                <Conversations
                    items={historyMessages.map(msg => ({
                        key: msg.id,
                        label:
                            editingId === msg.id ? (
                                <Input
                                    value={newDescription}
                                    onChange={(e) => setNewDescription(e.target.value)}
                                    onPressEnter={() => saveNewDescription(msg)}
                                    onBlur={() => saveNewDescription(msg)}
                                    autoFocus
                                    size="small"
                                />
                            ) : (
                                <span onClick={() => handleDescriptionClick(msg)}>{msg.description}</span>
                            ),
                        msg, // 附加原始数据
                    }))}
                    className={styles.conversations}
                    activeKey={id}
                    onActiveChange={val =>
                        __awaiter(void 0, void 0, void 0, function* () {
                            var _a;
                            (_a = abortController.current) === null || _a === void 0 ? void 0 : _a.abort();
                            const clickedMsg = historyMessages.find(m => m.id === val);
                            if (clickedMsg) {
                                handleDescriptionClick(clickedMsg);
                            }

                            setTimeout(() => {
                                setCurConversation(val);
                                setMessages(
                                    (messageHistory === null || messageHistory === void 0
                                        ? void 0
                                        : messageHistory[val]) || [],
                                );
                            }, 100);
                        })
                    }
                    groupable
                    styles={{ item: { padding: '0 8px' } }}
                    menu={item => ({
                        items: [
                            {
                                key: '1',
                                label: '重命名',
                                icon: <EditOutlined />,
                                onClick: () => handleRename(item.msg),
                            },
                            {
                                key: '2',
                                label: '删除',
                                icon: <DeleteOutlined />,
                                danger: true,
                                onClick: () => handleDelete(item.msg),
                            },
                            {
                                key: '3',
                                label: '导出',
                                icon: <CloudDownloadOutlined />,
                                onClick: () => handleDownload(item.msg),
                            },
                        ],
                    })}
                />

                <label className={styles.siderFooter}>{userName}</label>
            </div>

            {/* 🌟 chatList + chatSender */}
            <div className={styles.chat}>
                <div className={styles.chatList}>
                    {chatMessages.length > 0 ? (
                        <Bubble.List
                            items={chatMessages.map((msg) => ({
                                content: msg.text,
                                type: msg.sender === 'user' ? 'user' : 'assistant',
                                typing: msg.text === '🤖 正在输入中...'
                                    ? { step: 5, interval: 100, suffix: <>💬</> }
                                    : false,
                                classNames: {
                                    content: msg.text === '🤖 正在输入中...' ? styles.loadingMessage : '',
                                },
                                footer:
                                    msg.sender === 'bot' && msg.reference ? (
                                        <div className={styles.referenceContainer}>
                                            <h4>参考资料：</h4>
                                            <ReactMarkdown
                                                children={msg.reference}
                                                remarkPlugins={[remarkGfm]}
                                                rehypePlugins={[rehypeHighlight]}
                                            />
                                        </div>
                                    ) : undefined,
                            }))}
                            style={{ height: '100%' }}
                            roles={{
                                user: { placement: 'end' },
                                assistant: {
                                    placement: 'start',
                                    loadingRender: () => <Spin size="small" />,
                                },
                            }}
                        />
                    ) : (
                        <div className={styles.placeholder}>欢迎使用您的“法宝”小助手</div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                <label className={styles.chatName}>{description}</label>

                <Sender
                    value={userInput}
                    onChange={setUserInput}
                    autoSize={{ minRows: 2, maxRows: 6 }}
                    placeholder="Press Enter to send message"
                    onSubmit={() => {
                        handleSendMessage();
                        setLoading(true);
                    }}
                    onCancel={() => {
                        setLoading(false);
                    }}
                    actions={false} // 不使用默认 actions，完全自定义 footer
                    footer={({ components }) => {
                        const { SendButton, LoadingButton, SpeechButton } = components;
                        return (
                            <Flex justify="space-between" align="center">
                                {/* 🌟 左侧按钮组 */}
                                <Flex gap="small" align="center">
                                    <Button style={iconStyle} type="text" icon={<LinkOutlined />} />
                                    <Divider type="vertical" />
                                    Deep Thinking
                                    <Switch size="small" />
                                    <Divider type="vertical" />
                                    <Button icon={<SearchOutlined />}>Global Search</Button>
                                </Flex>

                                {/* 🌟 右侧操作按钮 */}
                                <Flex align="center">
                                    <Button type="text" style={iconStyle} icon={<ApiOutlined />} />
                                    <Divider type="vertical" />
                                    <SpeechButton style={iconStyle} />
                                    <Divider type="vertical" />
                                    {loading ? (
                                        <LoadingButton type="default" />
                                    ) : (
                                        <SendButton type="primary" disabled={!userInput?.trim()} />
                                    )}
                                </Flex>
                            </Flex>
                        );
                    }}
                />

            </div>
        </div>
    );

}

export default ChatPage;