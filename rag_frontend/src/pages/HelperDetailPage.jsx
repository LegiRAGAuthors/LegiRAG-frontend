//这个和chat的区别在于它会首先主动给用户发送，是他先
import React, { useState, useEffect, useRef } from 'react';
import { AppstoreOutlined, MailOutlined, SettingOutlined } from '@ant-design/icons';
import { Input, Button, message, Modal, Dropdown, Menu, Avatar, Flex, Space, Spin, Divider, Switch, theme } from 'antd';
import { useLocation, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useParams } from 'react-router-dom';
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
    CarryOutOutlined,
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
import eventBus from '../utils/eventBus';
import { createStyles } from 'antd-style';

import {
    getReminderChats,
    createReminderChat,
    addQaToReminderChat,
    streamReminderMessage,
    getReminderQaPairs,
    createReminder,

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
      height:100%;
      margin: 0 auto;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      padding: ${token.paddingLG}px;
      gap: 16px;
      align-items: center;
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
      overflow-y: auto;
      height:100%;
      width:100%;
      padding-right: 0px;
    `,

        loadingMessage: css`
      background-image: linear-gradient(90deg, #ff6b23 0%, #af3cb8 31%, #53b6ff 89%);
      background-size: 100% 2px;
      background-repeat: no-repeat;
      background-position: bottom;
    `,
        placeholder: css`
        padding-top: 0px;
        display: flex;
        flex-direction: column;
        align-items: center; /* 水平居中 */
        justify-content: center; /* 可选：垂直居中 */
        height: 100%; /* 如果你想让它在父容器内垂直居中 */
    `,
        // sender 样式
        sender: css`
    max-width:960px;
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
    width: 960px; 
    `,

        markdownWrapperForBot: css`
    display: flex;
    justify-content: flex-start; /* 内部内容靠左 */
    flex-direction: row;
    width: 100%;
    `,
        markdownWrapperForUser: css`
    width:100%;
    display: flex;
    justify-content: flex-end; /* 内部内容靠左 */
    flex-direction: row;
    `,
        bubbleForUser: css`
    max-width: 600px; /* 限制最长宽度 */
    width: fit-content; /* ✅ 让气泡根据内容自动缩放宽度 */
    background-color:#f0f0f0; /* 示例 */
    padding: 12px 16px;
    border-radius: 8px;
    word-break: break-word; /* ✅ 避免长词撑爆宽度 */
    `,
        bubbleForBot: css`
    width: 100%;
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


function HelperDetailPage() {
    const { styles } = useStyle();
    const location = useLocation();
    const { question, id, description } = location.state || {};
    const navigate = useNavigate();

    const [userInput, setUserInput] = useState('');
    const [chatMessages, setChatMessages] = useState([]);
    const [historyMessages, setHistoryMessages] = useState([]);
    const [newDescription, setNewDescription] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [curConversation, setCurConversation] = useState(null);
    const [userName] = useState(localStorage.getItem('username'));
    const [loading, setLoading] = useState(false);
    const [loadingTodo, setLoadingTodo] = useState(false);
    const { token } = theme.useToken();
    const { chatid } = useParams();

    const messagesEndRef = useRef(null);

    const handleGenerateSummary = async () => {
        if (!chatid) {
            message.error('聊天ID无效');
            return;
        }
        setLoadingTodo(true);
        try {
            const res = await createReminder(chatid);
            message.success('待办生成成功，可进入个人页面查看');
            console.log('待办内容:', res.data);
            eventBus.emit('todoUpdated');
            // 你可以在页面中渲染 summary
        } catch (error) {
            console.error('待办生成失败', error);
            message.error('待办生成失败，请重试');
        } finally {
            setLoadingTodo(false);
        }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };
    const iconStyle = {
        fontSize: 18,
        color: token.colorText,
    };

    useEffect(() => {
        scrollToBottom();
    }, [chatMessages]);

    useEffect(() => {
        const getHistoryChats = async () => {
            try {
                const response = await getReminderChats();
                setHistoryMessages(response.data);
                console.log(response.data)
            } catch (error) {
                const errorMsg = error.response?.data?.message || error.message;
                Modal.error({
                    title: '历史加载失败',
                    content: errorMsg || '服务器错误',
                });
            }
        };

        const getChatMessages = async () => {
            if (!chatid) {
                console.log('No ID provided, skipping API request.');
                return;  // 如果没有 id，就不发送请求
            }

            try {
                const response = await getReminderQaPairs(chatid);
                const messages = response.data.map((item) => [
                    { sender: 'user', text: item.question },
                    { sender: 'bot', text: item.answer, reference: item.reference },
                ]).flat();
                console.log(messages)
                setChatMessages(messages);
            } catch (error) {
                console.error('Error fetching chat details:', error);
            }
        };

        // 先清空聊天消息
        setChatMessages([]);

        // 获取历史聊天记录
        getHistoryChats();

        // 获取聊天消息
        getChatMessages();
    }, [chatid]); // 依赖 id 变化

    const MOCK_MODE = false; // 控制是否启用 mock 流式输出
    useEffect(() => {
        if (question && question.trim()) {
            // 自动发送跳转时传入的问题
            autoSendMessage(question);
        }
    }, [question]);

    const autoSendMessage = async (q) => {
        if (!q.trim()) return;
        const userMessage = { sender: 'user', text: q };
        setChatMessages((prev) => [...prev, userMessage]);

        const typingMsg = { sender: 'bot', text: '🤖 正在思考中...' };
        setChatMessages((prev) => [...prev, typingMsg]);

        try {
            await streamReminderMessage(chatid, q, (chunk) => {
                setChatMessages((prev) => {
                    const updated = [...prev];
                    if (updated.length > 0 && updated[updated.length - 1].text === '🤖 正在思考中...') {
                        updated.pop();
                    }
                    if (updated.length === 0) {
                        updated.push({ sender: 'user', text: q });
                    }
                    if (updated.length > 0 && updated[updated.length - 1].sender !== 'bot') {
                        updated.push({ sender: 'bot', text: '' });
                    }
                    updated[updated.length - 1].text += chunk;
                    return [...updated];
                });
            });
            setLoading(false);
        } catch (error) {
            Modal.error({
                title: '自动发送失败',
                content: error.response?.data?.message || error.message || '服务器错误',
            });
            setChatMessages((prev) => prev.filter((m) => m.text !== '🤖 正在思考中...'));
            setLoading(false);
        }


    };


    const handleSendMessage = async () => {
        if (!userInput?.trim()) return;

        const userMessage = { sender: 'user', text: userInput };
        setChatMessages((prev) => [...prev, userMessage]);

        const typingMsg = { sender: 'bot', text: '🤖 正在思考中...' };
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
                        if (updated.length > 0 && updated[updated.length - 1].text === '🤖 正在思考中...') {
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
                setUserInput(''); // 清空 input
                await streamReminderMessage(chatid, userInput, (chunk) => {
                    setChatMessages((prev) => {
                        const updated = [...prev];
                        if (updated.length > 0 && updated[updated.length - 1].text === '🤖 正在思考中...') {
                            updated.pop();
                        }
                        if (updated.length === 0 || updated[updated.length - 1].sender !== 'bot') {
                            updated.push({ sender: 'bot', text: '' });
                        }
                        updated[updated.length - 1].text += chunk;
                        return [...updated];
                    });
                });
                setLoading(false);
            } catch (error) {
                Modal.error({
                    title: '发送失败',
                    content: error.response?.data?.message || error.message || '服务器错误',
                });
                setChatMessages((prev) => prev.filter((m) => m.text !== '🤖 正在思考中...'));
                setLoading(false);
            }

        }

        setUserInput('');
    };



    return (
        <div className={styles.chat}>
            <label className={styles.chatName}>{description}</label>
            <div className={styles.chatList}>
                {chatMessages.length > 0 || loading == true ? (
                    <Bubble.List
                        items={chatMessages.map((msg, index) => {
                            const contentRef = React.createRef(); // 每条消息一个 ref

                            const handleCopy = () => {
                                const text = contentRef.current?.innerText || msg.text || '';
                                navigator.clipboard.writeText(text).then(() => {
                                    message.success('复制成功');
                                });
                            };

                            return {
                                content: (
                                    <div className={styles.markdownWrapper}>
                                        <div className={msg.sender === 'user' ? styles.markdownWrapperForUser : styles.markdownWrapperForBot}>
                                            <div
                                                className={msg.sender === 'user' ? styles.bubbleForUser : styles.bubbleForBot}
                                                ref={msg.sender === 'bot' ? contentRef : null} // ⬅️ 给 bot 内容挂 ref
                                            >
                                                <ReactMarkdown
                                                    children={msg.text}
                                                    remarkPlugins={[remarkGfm]}
                                                    rehypePlugins={[rehypeHighlight]}
                                                />
                                                {msg.reference && (
                                                    <div className={styles.referenceContainer}>
                                                        <ReactMarkdown
                                                            children={'\n\n---\n### 参考内容：\n'}
                                                            remarkPlugins={[remarkGfm]}
                                                            rehypePlugins={[rehypeHighlight]}
                                                        />
                                                        <div>
                                                            <ReactMarkdown
                                                                children={msg.reference}
                                                                remarkPlugins={[remarkGfm]}
                                                                rehypePlugins={[rehypeHighlight]}
                                                            />
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ),
                                type: msg.sender === 'user' ? 'user' : 'bot',
                                placement: msg.sender === 'user' ? 'end' : 'center',
                                typing: msg.text === '🤖 正在思考中...' ? { step: 5, interval: 20, suffix: <>💗</> } : false,
                                classNames: {
                                    content: msg.sender === 'user'
                                        ? styles.bubbleContent
                                        : msg.text === '🤖 正在思考中...'
                                            ? styles.loadingMessage
                                            : styles.bubbleContent,
                                },
                                footer:
                                    msg.sender === 'bot' ? (
                                        <div className={styles.botActions}>
                                            <Button
                                                type="text"
                                                size="small"
                                                icon={<CopyOutlined style={{ fontSize: '18px' }} />} // 图标变大
                                                onClick={handleCopy}
                                                style={{
                                                    marginLeft: '12px', // 向右对齐
                                                    fontSize: '16px', // 按钮字体也变大
                                                }}
                                            />

                                        </div>
                                    ) : undefined,
                                key: msg.id || index,
                            };
                        })}
                        style={{
                            width: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center', // 居中气泡容器
                            padding: '24px 0'
                        }}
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



            <Sender
                className={styles.sender}
                value={userInput}
                onChange={setUserInput}
                autoSize={{ minRows: 2, maxRows: 6 }}
                placeholder="Press Enter to send message"
                onSubmit={() => {
                    setLoading(true);
                    handleSendMessage();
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
                                <div></div>
                            </Flex>

                            {/* 🌟 右侧操作按钮 */}
                            <Flex align="center">
                                <Button type="text" style={iconStyle} icon={<CarryOutOutlined />} loading={loadingTodo}  // 这里绑定loading状态
                                    disabled={loadingTodo}
                                    onClick={handleGenerateSummary} />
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

    );

}

export default HelperDetailPage;
