var __rest =
    (this && this.__rest) ||
    function (s, e) {
        var t = {};
        for (var p in s)
            if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0) t[p] = s[p];
        if (s != null && typeof Object.getOwnPropertySymbols === 'function')
            for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
                if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                    t[p[i]] = s[p[i]];
            }
        return t;
    };

import { useParams } from 'react-router-dom';
import axios from 'axios';
import { Input, Button, message, Modal, Dropdown, Menu, Avatar, Flex, List, Space, Spin, Divider, Switch, theme, Typography, Splitter, Card, Radio, Form, Progress, Select } from 'antd';
import VirtualList from 'rc-virtual-list';
import React, { useState, useEffect, useRef } from 'react';
import { AppstoreOutlined, MailOutlined, SettingOutlined } from '@ant-design/icons';
import { useLocation, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { ApiOutlined, LinkOutlined, SearchOutlined } from '@ant-design/icons';
import {

    CopyOutlined,
    DeleteOutlined,
    DislikeOutlined,
    LikeOutlined,
    ReloadOutlined,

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

import {
    newChat,
    allHistory,
    getChatDetails,
    changeDiscription,
    deleteChat,
    streamMessage,
    createReport,
    createReportFromChat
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
const { Title, Paragraph } = Typography;

const Desc = props => (
    <Flex justify="center" align="center" style={{ height: '100%' }}>
        <Typography.Title type="secondary" level={5} style={{ whiteSpace: 'nowrap' }}>
            {props.text}
        </Typography.Title>
    </Flex>
);
// 左右拖拽面板的容器组件
const CustomSplitter = ({ style, ...restProps }) => {
    return (
        <Splitter
            style={{
                boxShadow: '0 0 10px rgba(0, 0, 0, 0.05)',
                borderRadius: 8,
                overflow: 'hidden',
                ...style,
            }}
            {...restProps}
        >
            {restProps.children}
        </Splitter>
    );
};




const ToolDetailPage = () => {
    const { typeid } = useParams(); // 路由里定义 /tool/:typeid 或类似
    const location = useLocation();
    const { styles } = useStyle();
    const [form] = Form.useForm();

    //const currentQuestion = questions[currentIndex];

    const { question, id, description } = location.state || {};
    const navigate = useNavigate();

    const [userInput, setUserInput] = useState(question || '');
    const [chatMessages, setChatMessages] = useState([]);
    const [historyMessages, setHistoryMessages] = useState([]);
    const [userName] = useState(localStorage.getItem('username'));
    const [loading, setLoading] = useState(false);
    const { token } = theme.useToken();
    const [rightSize, setRightSize] = useState(0); // 初始右侧为 0%
    const [isAnimating, setIsAnimating] = useState(true); // 动画进行中
    //const [questions, setQuestions] = useState([]); // 假设你有问题列表
    const [questions, setQuestions] = useState([]);

    const [currentIndex, setCurrentIndex] = useState(0);
    const [reportContent, setReportContent] = useState(null); // 初始为 null
    const [isGeneratingReport, setIsGeneratingReport] = useState(false);
    const downloadReport = (content) => {
        const blob = new Blob([content], { type: 'text/markdown;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', '法律意见书报告.md');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const handleNext = () => {
        form.validateFields().then(() => {
            if (currentIndex < questions.length - 1) {
                setCurrentIndex(currentIndex + 1);
                // form.resetFields();
            } else {
                // 最后一题提交
                console.log('问卷完成！');
            }
        });
    };

    const handleBack = () => {
        setCurrentIndex((prev) => Math.max(prev - 1, 0));
    };

    const handleSubmit = async (values) => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex((prev) => prev + 1);
        } else {
            try {
                // 构建符合接口的 items 数组
                const items = questions.map((q) => ({
                    question: q.question,
                    answer: values.answers?.[q.questionrid] || '',
                }));

                console.log('提交内容:', items);
                // 开始显示“报告生成中”状态
                setIsGeneratingReport(true);
                const res = await createReportFromChat(typeid, items);
                console.log(res.data.data)

                if (res.data?.data?.content) {
                    setReportContent(res.data.data.content); // 显示内容
                    setIsGeneratingReport(false); // 回退状态
                } else {
                    message.error('报告生成失败，请稍后再试');
                    setIsGeneratingReport(false); // 回退状态
                }
            } catch (err) {
                console.error('提交失败:', err);
            }
        }
    };




    const handleRestart = () => {
        form.resetFields();
        setCurrentIndex(0);
    };

    useEffect(() => {
        const fetchQuestions = async () => {
            try {
                const res = await createReport(typeid, null);
                console.log(res.data.data)
                setQuestions(res.data.data || []);
            } catch (err) {
                console.error('问卷加载失败', err);
            } finally {
                setLoading(false);
            }
        };

        fetchQuestions();
    }, [typeid]);


    useEffect(() => {
        let progress = 0;
        const target = 50; // 最终目标右侧为 50%
        const steps = 20;
        const duration = 1000;
        const interval = duration / steps;

        const timer = setInterval(() => {
            progress++;
            const nextSize = (progress / steps) * target;
            setRightSize(nextSize);
            if (progress >= steps) clearInterval(timer);
        }, interval);

        return () => clearInterval(timer);
    }, []);
    // 拖动事件处理（动画期间不允许调整）
    const handleResize = (newSizes) => {
        if (!isAnimating) {
            setRightSize(newSizes.right); // 假设 newSizes 结构为 { left: xx, right: xx }
        }
    };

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

        const typingMsg = { sender: 'bot', text: '🤖 正在输入中...' };
        setChatMessages((prev) => [...prev, typingMsg]);

        try {
            await streamMessage(id, q, (chunk) => {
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
                title: '自动发送失败',
                content: error.response?.data?.message || error.message || '服务器错误',
            });
            setChatMessages((prev) => prev.filter((m) => m.text !== '🤖 正在输入中...'));
        }

        setUserInput(''); // 清空 input
    };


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


    return (
        <Flex vertical gap="middle" style={{ height: '100vh', padding: 0 }}>
            <CustomSplitter style={{ flex: 1 }} >

                <Splitter.Panel
                    size={`${100 - rightSize}%`}
                    collapsible
                    style={{ padding: 0, margin: 16 }}
                >
                    <div className={styles.chat}>
                        <Title level={4}>法律意见书</Title>
                        <label className={styles.chatName}>{description}</label>
                        <div className={styles.chatList}>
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
                            <div ref={messagesEndRef} />
                        </div>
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
                </Splitter.Panel>

                {/* 右侧问答区域 */}
                <Splitter.Panel
                    size={`${rightSize}%`}
                    collapsible
                    style={{ padding: 0, background: '#f7f9fc' }}
                >
                    <div style={{ padding: 24, overflowY: 'auto', height: '100%' }}>
                        {isGeneratingReport ? (
                            // 渲染“生成中动画”
                            <div style={{ textAlign: 'center', marginTop: 100 }}>
                                <Spin size="large" />
                                <Title level={5} style={{ marginTop: 24 }}>正在生成法律意见书报告，请稍候...</Title>
                            </div>
                        ) : reportContent ? (
                            // 渲染 Markdown 报告内容
                            <>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Title level={5}>法律意见书报告</Title>
                                    <Button type="primary" onClick={() => downloadReport(reportContent)}>
                                        保存报告
                                    </Button>
                                </div>

                                <ReactMarkdown
                                    children={reportContent}
                                    remarkPlugins={[remarkGfm]}
                                    rehypePlugins={[rehypeHighlight]}
                                />
                            </>
                        ) : (
                            // 初始问卷渲染区域（不变）
                            <Form form={form} layout="vertical" onFinish={handleSubmit}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                                    <div>
                                        <Title level={5}>法律意见书</Title>
                                        <Progress
                                            percent={(currentIndex + 1) / questions.length * 100}
                                            size="small"
                                            showInfo={false}
                                        />
                                    </div>
                                    <Button type="link" icon={<ReloadOutlined />} onClick={handleRestart}>
                                        重答
                                    </Button>
                                </div>

                                <Paragraph type="secondary">
                                    请按提示耐心填写您的情况，问题描述越准确，法律意见越全面精准...
                                </Paragraph>

                                {loading ? (
                                    <Spin style={{ margin: 32 }} />
                                ) : (
                                    questions.map((q, idx) => {
                                        if (idx > currentIndex) return null;
                                        const isCurrent = idx === currentIndex;
                                        return (
                                            <Card
                                                key={q.questionrid}
                                                style={{
                                                    margin: '16px 0',
                                                    border: isCurrent ? '1px solid #1677ff' : '1px solid #f0f0f0',
                                                    boxShadow: isCurrent ? '0 0 4px rgba(22, 119, 255, 0.4)' : undefined,
                                                }}
                                            >
                                                <Form.Item
                                                    label={`${idx + 1}. ${q.question || '未命名问题'}`}
                                                    name={['answers', q.questionrid]}
                                                    rules={[{ required: true, message: '请选择答案' }]}
                                                >
                                                    <Radio.Group>
                                                        {q.options.map((opt, i) => (
                                                            <Radio key={i} value={opt.content}>
                                                                {opt.content}
                                                            </Radio>
                                                        ))}
                                                    </Radio.Group>
                                                </Form.Item>

                                                {isCurrent && (
                                                    <Form.Item>
                                                        <Space>
                                                            <Button
                                                                type="primary"
                                                                onClick={() => {
                                                                    if (currentIndex === questions.length - 1) {
                                                                        form.submit();
                                                                    } else {
                                                                        form.validateFields().then(handleNext);
                                                                    }
                                                                }}
                                                            >
                                                                {currentIndex === questions.length - 1 ? '提交' : '下一题'}
                                                            </Button>
                                                            <Button onClick={handleBack} disabled={currentIndex === 0}>
                                                                修改上一题
                                                            </Button>
                                                        </Space>
                                                    </Form.Item>
                                                )}
                                            </Card>
                                        );
                                    })
                                )}
                            </Form>
                        )}
                    </div>
                </Splitter.Panel>




            </CustomSplitter>
        </Flex >
    );
};

export default ToolDetailPage;
