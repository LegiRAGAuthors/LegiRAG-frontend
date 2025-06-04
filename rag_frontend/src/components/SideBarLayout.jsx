import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';

import { Input, Button, Modal, Menu, theme, Dropdown, Space, Avatar, Badge } from 'antd';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    AlignRightOutlined,
    CloudDownloadOutlined,
    DeleteOutlined,
    EditOutlined,
    PlusOutlined,
    UserOutlined,
} from '@ant-design/icons';
import eventBus from '../utils/eventBus';
import {

    SettingOutlined,
    LogoutOutlined,
    AppstoreOutlined,
    FileTextOutlined,
    QuestionCircleOutlined,
    ToolOutlined,
    LinkOutlined,
} from '@ant-design/icons';
import './UserOption.css';
import { Conversations } from '@ant-design/x';
import { createStyles } from 'antd-style';
import {
    newChat,
    allHistory,
    getChatDetails,
    changeDiscription,
    deleteChat,
    getTodoNums,
} from '../api/api';

const useStyle = createStyles(({ token, css }) => ({
    layout: css`
    width: 100%;
    min-width: 1000px;
    height: 100vh;
    display: flex;
    background: ${token.colorBgContainer};
    font-family: AlibabaPuHuiTi, ${token.fontFamily}, sans-serif;
  `,
    sider: css`
    background: ${token.colorBgLayout}80;
    width: 280px;
    height: 100vh;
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
    margin-top: 6px;
    padding: 10px;

    .ant-conversations-list {
      padding-inline-start: 0;
    }
  `,
    groupTitle: css`
    :global(.ant-conversations-group-title) {
      font-weight: bold !important;
      color: #000 !important;
    }
  `,
    siderFooter: css`
    height: 40px;
    border-top: 1px solid ${token.colorBorderSecondary};
    display: flex;
    align-items: center;
    justify-content:flex-end;
    font-size: 14px;
    color: #888;

  `,
    chatContent: css`
  flex: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`,

}));

const SidebarLayout = () => {
    const { styles } = useStyle();
    const location = useLocation();
    const navigate = useNavigate();
    const { token } = theme.useToken();
    const [numOfTodo, seyNumOfTodo] = useState(0);

    const [historyMessages, setHistoryMessages] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [newDescription, setNewDescription] = useState('');
    const [userName] = useState(localStorage.getItem('username'));
    const activeId = location.state?.id;
    const isChat = location.pathname.startsWith('/chat');
    const selectedKey = location.pathname.startsWith('/tool') ? '/tool'
        : location.pathname.startsWith('/helper') ? '/helper'
            : '';
    const usertype = localStorage.getItem('usertype');
    const handleMenuClick = (e) => {
        // 根据 key 进行路由跳转
        if (e.key === '/tool') {
            navigate('/tool');  // 假设这是文书生成页面
        } else if (e.key === '/helper') {
            navigate('/helper');     // 这是你定义的 HelperPage 页面
        }
    };


    // 提取为单独函数
    const loadHistory = async () => {
        try {
            const res = await allHistory();

            setHistoryMessages(res.data);
        } catch (e) {
            Modal.error({ title: '加载失败', content: e.message });
        }
    };

    const countOfNum = async () => {
        try {
            const res = await getTodoNums();
            seyNumOfTodo(res?.data?.data?.num);
            console.log(res?.data?.data?.num);
        } catch (e) {
            Modal.error({ title: '加载失败', content: e.message });
        }
    }

    useEffect(() => {
        const handler = () => {
            console.log('📣 监听到 todoUpdated');
            countOfNum();
        };
        eventBus.on('todoUpdated', handler);
        return () => eventBus.off('todoUpdated', handler);
    }, []);


    useEffect(() => {
        countOfNum(); // 初次加载
        // const interval = setInterval(() => {
        //     countOfNum();
        // }, 5000); // 每 5 秒更新一次
        // return () => clearInterval(interval); // 清理定时器
    }, []);


    // 初次加载
    useEffect(() => {
        loadHistory();
    }, []);


    useEffect(() => {
        const load = async () => {
            try {
                const res = await allHistory();
                setHistoryMessages(res.data);
            } catch (e) {
                Modal.error({ title: '加载失败', content: e.message });
            }
        };

        load();
    }, [location.pathname]); // 👈 每次路由变化（包括 /chat/:id）时重新加载



    const handleNewChat = async () => {
        const res = await newChat();
        await loadHistory(); //  创建成功后立即刷新 sidebar 列表
        navigate(`/chat/${res.data.id}`, {
            state: { id: res.data.id },
        });
    };

    const saveNewDescription = async (msg) => {
        try {
            await changeDiscription(msg.id, newDescription);
            setEditingId(null);
            setHistoryMessages(
                historyMessages.map((m) =>
                    m.id === msg.id ? { ...m, description: newDescription } : m
                )
            );
        } catch {
            Modal.error({ title: '更新失败' });
        }
    };

    const handleDelete = async (msg) => {
        try {
            await deleteChat(msg.id);
            setHistoryMessages(historyMessages.filter((m) => m.id !== msg.id));
        } catch (e) {
            Modal.error({ title: '删除失败', content: e.message });
        }
    };

    const handleDownload = async (msg) => {
        try {
            const res = await getChatDetails(msg.id);
            const messages = res.data.map((item) => ({
                input: item.question,
                output: item.answer,
                contexts: item.reference,
            }));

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
        } catch (e) {
            Modal.error({ title: '导出失败', content: e.message });
        }
    };
    const handleUserMenuClick = ({ key }) => {
        if (key === 'setting') {
            navigate('/todos');
        } else if (key === 'manage') {
            navigate('/knowledge');
        } else if (key === 'logout') {
            navigate('/');
        }
    };


    const items = [
        {
            key: 'setting',
            label: (
                <Space>
                    <FileTextOutlined />
                    待办列表
                </Space>
            ),
        },
        // 仅在 usertype 为 "1" 时添加管理项
        ...(usertype == '1'
            ? [{
                key: 'manage',
                label: (
                    <Space>
                        <UserOutlined />
                        管理知识库
                    </Space>
                )
            }]
            : []),
        {
            key: 'logout',
            label: (
                <Space>
                    <LogoutOutlined />
                    登出
                </Space>
            ),
            danger: true,
        },
    ];



    return (
        <div className={styles.layout}>
            <div className={styles.sider}>
                <div className={styles.logo}>
                    <img
                        src="/logo2.png"
                        height={24}
                        alt="logo"
                        draggable={false}
                    />
                    <span>LegiRAG 法宝</span>
                </div>

                {/* 中间内容撑满 */}
                <div style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    overflowY: 'auto',
                    minHeight: 0,
                }}>
                    <Menu
                        style={{ width: 256, backgroundColor: 'transparent' }}
                        mode="inline"
                        onClick={handleMenuClick}
                        selectedKeys={isChat ? [] : [selectedKey]}
                        items={[
                            {
                                key: 'grp',
                                label: <span style={{ fontWeight: 'bold', color: 'black' }}>个性化</span>,
                                type: 'group',
                                children: [
                                    { key: '/tool', label: '文书生成' },
                                    { key: '/helper', label: '法律助手' },
                                ],
                            },
                        ]}
                    />
                    <Button
                        type="link"
                        icon={<PlusOutlined />}
                        className={styles.addBtn}
                        onClick={handleNewChat}
                        style={{ margin: '6px 12px' }}
                    >
                        New Chat
                    </Button>

                    <Conversations
                        items={historyMessages.map((msg) => ({
                            key: msg.id,
                            group: '历史对话',
                            label:
                                editingId === msg.id ? (
                                    <Input
                                        value={newDescription}
                                        onChange={(e) => setNewDescription(e.target.value)}
                                        onPressEnter={() => saveNewDescription(msg)}
                                        onBlur={() => saveNewDescription(msg)}
                                        autoFocus
                                    />
                                ) : (
                                    <span
                                        onClick={() =>
                                            navigate(`/chat/${msg.id}`, {
                                                state: { id: msg.id, description: msg.description },
                                            })
                                        }
                                    >
                                        {msg.description}
                                    </span>
                                ),
                            msg,
                        }))}
                        activeKey={activeId}
                        className={`${styles.conversations} ${styles.groupTitle}`}
                        onActiveChange={(key) => {
                            const msg = historyMessages.find((m) => m.id === key);
                            navigate(`/chat/${msg.id}`, {
                                state: { id: msg.id, description: msg.description },
                            });
                        }}
                        groupable
                        styles={{ item: { padding: '0 8px' } }}
                        menu={(item) => ({
                            items: [
                                {
                                    key: 'rename',
                                    label: '重命名',
                                    icon: <EditOutlined />,
                                    onClick: () => {
                                        setEditingId(item.msg.id);
                                        setNewDescription(item.msg.description);
                                    },
                                },
                                {
                                    key: 'delete',
                                    label: '删除',
                                    icon: <DeleteOutlined />,
                                    onClick: () => handleDelete(item.msg),
                                },
                                {
                                    key: 'export',
                                    label: '导出',
                                    icon: <CloudDownloadOutlined />,
                                    onClick: () => handleDownload(item.msg),
                                },
                            ],
                        })}
                    />
                </div>

                {/* 固定底部用户名 */}
                <div className={styles.siderFooter}>
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'flex-end',
                            alignItems: 'center',
                        }}
                    >
                        <Dropdown
                            menu={{ items, onClick: handleUserMenuClick }}
                            placement="rightTop"
                            arrow
                            getPopupContainer={(triggerNode) => triggerNode.parentNode}
                            overlayClassName="custom-user-dropdown"
                        >
                            <div
                                style={{
                                    width: 240,
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    cursor: 'pointer',
                                }}
                            >
                                {/* 左侧图标 */}
                                <Badge count={numOfTodo}>
                                    <Avatar style={{ backgroundColor: '#fde3cf', color: '#f56a00' }}>U</Avatar>
                                </ Badge>
                                {/* 右侧用户名 */}
                                <span style={{ fontSize: 14 }}>用户名：{userName}</span>
                            </div>
                        </Dropdown>
                    </div>
                </div>

            </div >
            <div className={styles.chatContent}>   {/* 右侧内容区 */}
                <Outlet />
            </div>

        </div >
    );
};

export default SidebarLayout;
