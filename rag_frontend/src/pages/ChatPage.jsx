import React, { useState, useEffect, useRef } from 'react';
import { AppstoreOutlined, MailOutlined, SettingOutlined } from '@ant-design/icons';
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

const items = [
    {
        key: 'grp',
        label: '个性化',
        type: 'group',
        children: [
            { key: '13', label: '文书生成' },
            { key: '14', label: '法律助手' },
        ],
    },

];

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
      width: 280px;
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
      margin-top: 0px;
      padding: 10;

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
      width: 100%;
      max-width: 960px;
      height:100%;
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
        display: flex;
        flex-direction: column;
      flex: 1;
      overflow: auto;
      padding-right: 0px;
    `,
        loadingMessage: css`
      background-image: linear-gradient(90deg, #ff6b23 0%, #af3cb8 31%, #53b6ff 89%);
      background-size: 100% 2px;
      background-repeat: no-repeat;
      background-position: bottom;
    `,
        placeholder: css`
        padding-top: 32px;
        display: flex;
        flex-direction: column;
        align-items: center; /* 水平居中 */
        justify-content: center; /* 可选：垂直居中 */
        height: 100%; /* 如果你想让它在父容器内垂直居中 */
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
        markdownWrapper: css`
    font-size: 18px;
    
    word-break: break-word;
    white-space: pre-wrap; /*  支持 \n 显示换行 */
    `,

        /* 引用资料容器 */
        referenceContainer: css`
    `,

        /* 引用标题样式 */
        referenceTitle: css`
    margin-bottom: 8px;
    font-size: 14px;
    font-weight: 600;
    color: #555;
    `,
        bubbleContent: css`
    background-color: transparent !important;
    box-shadow: none !important;
    `,
        bubbleUser: css`
    background-color: rgba(0, 0, 0, 0.05) !important;
    border-radius: 18px !important;
    padding: 6px,6px !important;
    width:100% !important;
    max-width: 600px !important; // ✅ 加个 max-width 避免撑满整个右边
    `,

    };
});
const HOT_TOPICS = {
    key: '1',
    label: 'Hot Topics',
    children: [
        {
            key: '1-1',
            description: 'What has Ant Design X upgraded?',
            icon: <span style={{ color: '#f93a4a', fontWeight: 700 }}>1</span>,
        },
        {
            key: '1-2',
            description: 'New AGI Hybrid Interface',
            icon: <span style={{ color: '#ff6565', fontWeight: 700 }}>2</span>,
        },
        {
            key: '1-3',
            description: 'What components are in Ant Design X?',
            icon: <span style={{ color: '#ff8f1f', fontWeight: 700 }}>3</span>,
        },
        {
            key: '1-4',
            description: 'Come and discover the new design paradigm of the AI era.',
            icon: <span style={{ color: '#00000040', fontWeight: 700 }}>4</span>,
        },
        {
            key: '1-5',
            description: 'How to quickly install and import components?',
            icon: <span style={{ color: '#00000040', fontWeight: 700 }}>5</span>,
        },
    ],
};

const DESIGN_GUIDE = {
    key: '2',
    label: 'Design Guide',
    children: [
        {
            key: '2-1',
            icon: <HeartOutlined />,
            label: 'Intention',
            description: 'AI understands user needs and provides solutions.',
        },
        {
            key: '2-2',
            icon: <SmileOutlined />,
            label: 'Role',
            description: "AI's public persona and image",
        },
        {
            key: '2-3',
            icon: <CommentOutlined />,
            label: 'Chat',
            description: 'How AI Can Express Itself in a Way Users Understand',
        },
        {
            key: '2-4',
            icon: <PaperClipOutlined />,
            label: 'Interface',
            description: 'AI balances "chat" & "do" behaviors.',
        },
    ],
};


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
    // let scrollPending = false;

    // const scrollToBottom = () => {
    // if (!scrollPending) {
    //     scrollPending = true;
    //     requestAnimationFrame(() => {
    //     messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    //     scrollPending = false;
    //     });
    // }
    // };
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

    const MOCK_MODE = false; // 控制是否启用 mock 流式输出

    const handleSendMessage = async () => {
        if (!userInput?.trim()) return;

        const userMessage = { sender: 'user', text: userInput };
        setChatMessages((prev) => [...prev, userMessage]);

        const typingMsg = { sender: 'bot', text: '🤖 正在输入中...' };
        setChatMessages((prev) => [...prev, typingMsg]);

        if (MOCK_MODE) {
            // 模拟 markdown 回复内容
            const botText = `青少年早恋本质上是青春期情感发展的自然现象，但需要在法律与教育的框架下正确引导。  
从法律层面，早恋本身并不违法，但应注意以下几点：  
1. **保护未成年人权益**：依据《中华人民共和国未成年人保护法》第十六条，任何组织和个人不得侵害未成年人的人身、财产、人格等合法权益。  
2. **防范性侵风险**：对于未满14周岁的青少年，即使自愿发生性行为，法律仍视为强奸行为（参见《刑法》第236条及相关司法解释）。  
3. **学校责任**：学校应通过心理疏导和健康教育，引导学生树立正确的情感观念，而非一味打压或忽视。  
4. **家长沟通**：法律不禁止恋爱行为，但《家庭教育促进法》要求监护人积极引导子女行为，协助其树立责任意识和边界意识。  
5. **社会态度**：法律倡导尊重、理解、适度干预的原则，而非简单粗暴地一刀切。  

> 📌 综上，青少年早恋问题需要家庭、学校和社会共同协作，以法律为底线，以教育为手段，建立健康的青春期情感观。  
`;

            let i = 0;
            let current = '';

            const interval = setInterval(() => {
                if (i < botText.length) {
                    current += botText[i++];
                    setChatMessages((prev) => {
                        const updated = [...prev];
                        if (updated.length > 0 && updated[updated.length - 1].text === '🤖 正在输入中...') {
                            updated.pop();
                        }
                        if (updated.length === 0 || updated[updated.length - 1].sender !== 'bot') {
                            updated.push({ sender: 'bot', text: '' });
                        }
                        updated[updated.length - 1].text = current;
                        return [...updated];
                    });
                } else {
                    clearInterval(interval);
                    // 可选：补充 reference markdown 示例
                    setChatMessages((prev) => {
                        const updated = [...prev];
                        const lastBotMsg = updated[updated.length - 1];
                        if (lastBotMsg && lastBotMsg.sender === 'bot') {
                            lastBotMsg.reference = `- 《中华人民共和国未成年人保护法》第十六条
                                                    - 《中华人民共和国刑法》第236条
                                                    - 《关于依法惩治性侵害未成年人犯罪的意见》
                                                    - 《家庭教育促进法》第十条
                                                    - 《教育法》第四十二条`;
                        }
                        return [...updated];
                    });
                }
            }, 10);

        } else {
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
                        updated[updated.length - 1].text += chunk;
                        return [...updated];
                    });
                });
            } catch (error) {
                Modal.error({
                    title: '发送失败',
                    content: error.response?.data?.message || error.message || '服务器错误',
                });
                setChatMessages((prev) => prev.filter((m) => m.text !== '🤖 正在输入中...'));
            }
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
    const onClick = e => {
        console.log('click ', e);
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

                <Menu
                    onClick={onClick}
                    style={{ width: 256, backgroundColor: 'transparent' }}
                    defaultSelectedKeys={['13']}
                    mode="inline"
                    items={items}
                />

                <Button type="link" icon={<PlusOutlined />} className={styles.addBtn} onClick={handleNewChat} style={{
                    outline: 'none',
                    boxShadow: 'none',
                    margin: '0 12px', // 控制左右内边距，越小越窄
                }}>
                    New Chat
                </Button>

                <Conversations
                    items={historyMessages.map(msg => ({
                        key: msg.id,
                        group: '历史对话', // 加上这个字段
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
                                content: (
                                    <div className={styles.markdownWrapper}>
                                        <ReactMarkdown
                                            children={msg.text}
                                            remarkPlugins={[remarkGfm]}
                                            rehypePlugins={[rehypeHighlight]}
                                        />
                                        {/* 📚 引用资料 */}
                                        {/* <ReactMarkdown
                                        children={msg.reference}
                                        remarkPlugins={[remarkGfm]}
                                        rehypePlugins={[rehypeHighlight]}
                                    /> */}
                                        {msg.reference && (
                                            <div className={styles.referenceContainer}>
                                                {/* <h3 className={styles.referenceTitle}>参考内容：</h3> */}
                                                <ReactMarkdown
                                                    children={"\n\n---\n### 参考内容：\n"}
                                                    remarkPlugins={[remarkGfm]}
                                                    rehypePlugins={[rehypeHighlight]}
                                                />
                                                <ReactMarkdown
                                                    children={msg.reference}
                                                    remarkPlugins={[remarkGfm]}
                                                    rehypePlugins={[rehypeHighlight]}
                                                />
                                            </div>
                                        )}
                                    </div>
                                ),
                                type: msg.sender === 'user' ? 'user' : 'bot',
                                placement: msg.sender === 'user' ? 'end' : 'start',
                                typing: msg.text === '🤖 正在输入中...'
                                    ? { step: 5, interval: 20, suffix: <>💗</> }
                                    : false,
                                classNames: {
                                    content:
                                        msg.sender === 'user'
                                            ? ''
                                            : msg.text === '🤖 正在输入中...'
                                                ? styles.loadingMessage
                                                : styles.bubbleContent,
                                },
                                footer:
                                    msg.sender === 'bot' ? (
                                        <>
                                            {/* ✨ 机器人 footer 操作区 */}
                                            <div className={styles.botActions}>
                                                <Button type="text" size="small" icon={<ReloadOutlined />} />
                                                <Button type="text" size="small" icon={<CopyOutlined />} />
                                                <Button type="text" size="small" icon={<LikeOutlined />} />
                                                <Button type="text" size="small" icon={<DislikeOutlined />} />
                                            </div>
                                        </>
                                    ) : undefined,
                            }))}
                            style={{ height: '100%' }}
                            roles={{
                                user: { placement: 'end' },
                                bot: {
                                    placement: 'start',
                                    loadingRender: () => <Spin size="small" />,
                                },
                            }}
                        />
                    ) : (
                        <Space direction="vertical" size={16} className={styles.placeholder}>
                            <Welcome
                                variant="borderless"
                                icon="https://mdn.alipayobjects.com/huamei_iwk9zp/afts/img/A*s5sNRo5LjfQAAAAAAAAAAAAADgCCAQ/fmt.webp"
                                title="Hello, 欢迎使用您的“法宝”小助手"
                                description="Base on Ant Design, AGI product interface solution, create a better intelligent vision~"
                                extra={
                                    <Space>
                                        <Button icon={<ShareAltOutlined />} />
                                        <Button icon={<EllipsisOutlined />} />
                                    </Space>
                                }
                            />
                            <Flex gap={16}>
                                <Prompts
                                    items={[HOT_TOPICS]}
                                    styles={{
                                        list: { height: '100%' },
                                        item: {
                                            flex: 1,
                                            backgroundImage: 'linear-gradient(123deg, #e5f4ff 0%, #efe7ff 100%)',
                                            borderRadius: 12,
                                            border: 'none',
                                        },
                                        subItem: { padding: 0, background: 'transparent' },
                                    }}
                                    onItemClick={(info) => {
                                        // onSubmit(info.data.description as string);
                                    }}
                                    className={styles.chatPrompt}
                                />

                                <Prompts
                                    items={[DESIGN_GUIDE]}
                                    styles={{
                                        item: {
                                            flex: 1,
                                            backgroundImage: 'linear-gradient(123deg, #e5f4ff 0%, #efe7ff 100%)',
                                            borderRadius: 12,
                                            border: 'none',
                                        },
                                        subItem: { background: '#ffffffa6' },
                                    }}
                                    onItemClick={(info) => {
                                        // onSubmit(info.data.description as string);
                                    }}
                                    className={styles.chatPrompt}
                                />
                            </Flex>
                        </Space>
                    )}

                    <div ref={messagesEndRef} />
                </div>


                <label className={styles.chatName}>{description}</label>

                <Sender
                    className={styles.sender}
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