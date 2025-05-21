import React, { useState, useEffect, useRef } from 'react';
import { Input, Button, message, Modal, Dropdown, Menu, Avatar, Flex, List, Space, Spin, Divider, Switch, theme, Typography } from 'antd';
import { useLocation, useNavigate } from 'react-router-dom';
import { ApiOutlined, LinkOutlined, SearchOutlined } from '@ant-design/icons';

import VirtualList from 'rc-virtual-list';
import {
    MessageOutlined,
    EllipsisOutlined,
    ShareAltOutlined,
    SmileOutlined,
    DownOutlined,
    EditOutlined,
    DeleteOutlined,
    FilePdfFilled

} from '@ant-design/icons';
import {
    Sender,
    Welcome,
} from '@ant-design/x';

import { createStyles } from 'antd-style';

import {
    newChat,
    allHistory,
    getChatDetails,
    changeDiscription,
    deleteChat,
    streamMessage,
    getReminderChats,
    createReminderChat,
    addQaToReminderChat,
    deleteReminderChat

} from '../api/api';




const CONTAINER_HEIGHT = 480;
const PAGE_SIZE = 20;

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
    //   max-width: 760px;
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
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      color: ${token.colorText};
      maxWidth: 760;
      margin: '0 auto';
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

    };
});
function HelperPage() {

    const { styles } = useStyle();
    const location = useLocation();
    const { question, id, description } = location.state || {};
    const navigate = useNavigate();
    const [userInput, setUserInput] = useState(question || '');
    const [chatMessages, setChatMessages] = useState([]);
    const [historyMessages, setHistoryMessages] = useState([]);
    const [newDescription, setNewDescription] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editText, setEditText] = useState('');
    const [curConversation, setCurConversation] = useState(null);
    const [userName] = useState(localStorage.getItem('username'));
    const [loading, setLoading] = useState(false);
    const { token } = theme.useToken();
    const activeId = location.state?.id;
    const [hoverId, setHoverId] = useState(null);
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
                const response = await getReminderChats();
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
            if (!id) {
                console.log('No ID provided, skipping API request.');
                return;  // 如果没有 id，就不发送请求
            }

            try {
                const response = await getReminderQaPairs(id);
                const messages = response.data.map((item) => [
                    { sender: 'user', text: item.question },
                    { sender: 'bot', text: item.answer, reference: item.reference },
                ]).flat();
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
    }, [id]); // 依赖 id 变化


    //——————————————————————这里要改跳转目标和api——————————————
    const handleSendMessage = async () => {
        if (!userInput.trim()) return;
        setLoading(true);
        try {
            const response = await createReminderChat();
            const chatId = response.data.id;
            navigate(`/helper/${chatId}`, {
                state: {
                    id: chatId,
                    question: userInput,
                    description: response.data.description || '新建对话',
                },
            });
        } catch (error) {
            Modal.error({
                title: '新建对话失败',
                content: error.response?.data?.message || error.message || '网络错误',
            });
        } finally {
            setLoading(false);
        }
    };

    const HelperIntro = ({ icon, title, description }) => (
        <div style={{ display: 'flex', alignItems: 'center', paddingTop: '0px', maxWidth: 760, margin: '0 auto' }}>
            <img
                src={icon}
                alt="logo"
                style={{ width: '64px', height: '64px', marginRight: '16px' }}
            />
            <div>
                <div style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '8px' }}>
                    {title}
                </div>
                <div style={{ fontSize: '14px', color: '#666' }}>{description}</div>
            </div>
        </div>
    );
    const items = [
        {
            key: 'rename',
            label: '重命名',
            icon: <EditOutlined />,
        },
        {
            key: 'delete',
            danger: true,
            label: '删除',
            icon: <DeleteOutlined />,
        },
    ];
    // 开始编辑
    const startEditing = (item) => {
        setEditingId(item.id);
        setEditText(item.description);
    };

    // 取消编辑
    const cancelEditing = () => {
        setEditingId(null);
        setEditText('');
    };

    // 保存重命名
    const saveRename = (id) => {
        if (!editText.trim()) {
            message.error('名称不能为空');
            return;
        }
        setHistoryMessages(prev =>
            prev.map(item => (item.id === id ? { ...item, description: editText } : item))
        );
        setEditingId(null);
        setEditText('');
        message.success('重命名成功');
        // TODO: 这里调用后端接口同步修改，比如 updateReminderDescription(id, editText)
    };
    const handleDelete = async (msg) => {
        try {
            await deleteReminderChat(msg.id);
            setHistoryMessages(historyMessages.filter((m) => m.id !== msg.id));
        } catch (e) {
            Modal.error({ title: '删除失败', content: e.message });
        }
    };

    // 右键菜单items，动态绑定编辑事件
    const getMenuItems = (item) => [
        {
            key: 'rename',
            label: '重命名',
            icon: <EditOutlined />,
            onClick: () => startEditing(item),
        },
        {
            key: 'delete',
            danger: true,
            label: '删除',
            icon: <DeleteOutlined />,
            onClick: () => handleDelete(item),
        },
    ];
    const { Title } = Typography;
    return (

        <div className={styles.chat}>
            <div>
                <div></div>
                <HelperIntro
                    icon="https://mdn.alipayobjects.com/huamei_iwk9zp/afts/img/A*s5sNRo5LjfQAAAAAAAAAAAAADgCCAQ/fmt.webp"
                    title="Hello, 欢迎使用您的“法宝”小助手"
                    description="AI法律小助手可以为您一键生成行动待办哦~"
                />
                <div></div>
            </div>
            <div>
                <div></div>
                <Sender
                    className={styles.sender}
                    style={{
                        maxWidth: 760,
                        margin: '0 auto'
                    }}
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
                <Title level={4} style={{
                    textAlign: 'start', maxWidth: 760,
                    margin: '0 auto', fontSize: 14, // 或者你想要的更小字号
                    marginTop: 14,
                    paddingLeft: 10,
                    color: '#555'
                }}>此项目中的聊天</Title>
                <div></div>
            </div>


            <List>
                <VirtualList
                    data={historyMessages}
                    height={CONTAINER_HEIGHT}
                    itemHeight={47}
                    itemKey="id"
                // onScroll={onScroll}
                >
                    {item => (
                        <div>
                            <div></div>
                            <div style={{
                                maxWidth: 760,
                                margin: '0 auto'
                            }}>
                                <List.Item key={item.id}
                                    style={{
                                        cursor: 'pointer',
                                        borderRadius: 8,                  // 圆角
                                        boxShadow: hoverId === item.id
                                            ? '0 2px 8px rgba(0, 0, 0, 0.15)' // 灰色阴影
                                            : 'none',

                                    }}
                                    onMouseEnter={() => setHoverId(item.id)}
                                    onMouseLeave={() => setHoverId(null)}
                                >
                                    <List.Item.Meta
                                        avatar={
                                            <div style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                width: 40,
                                                height: 40,
                                                backgroundColor: '#f5f5f5',
                                                borderRadius: '50%',
                                            }}>
                                                <MessageOutlined style={{ fontSize: 20 }} />
                                            </div>
                                        }
                                        title={
                                            editingId === item.id ? (
                                                <Input
                                                    value={editText}
                                                    onChange={e => setEditText(e.target.value)}
                                                    onPressEnter={() => saveRename(item.id)}
                                                    onBlur={() => saveRename(item.id)}
                                                    autoFocus
                                                    onKeyDown={e => {
                                                        if (e.key === 'Escape') cancelEditing();
                                                    }}
                                                    style={{ maxWidth: 300 }}
                                                />
                                            ) : (
                                                <span
                                                    style={{
                                                        color: hoverId === item.id ? 'rgb(132, 112, 243)' : undefined,
                                                        cursor: 'pointer',
                                                        userSelect: 'none',
                                                    }}
                                                    onClick={() => navigate(`/helper/${item.id}`, { state: { id: item.id, description: item.description } })}
                                                    onMouseEnter={() => setHoverId(item.id)}
                                                    onMouseLeave={() => setHoverId(null)}
                                                >
                                                    {item.description}
                                                </span>
                                            )
                                        }
                                        description={item.createtime ? item.createtime : "mode time"}
                                    />
                                    <Dropdown menu={{ items: getMenuItems(item) }} trigger={['click']}>
                                        <a onClick={e => e.preventDefault()}>
                                            <Space>
                                                <EllipsisOutlined
                                                    style={{ fontSize: 20, color: '#8c8c8c' }}
                                                />
                                            </Space>
                                        </a>
                                    </Dropdown>
                                </List.Item>

                            </div>
                            <div></div>
                        </div>
                    )}
                </VirtualList>
            </List>


        </div >

    );

}

export default HelperPage;

