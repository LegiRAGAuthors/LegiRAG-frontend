
import { AppstoreOutlined, MailOutlined, SettingOutlined } from '@ant-design/icons';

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



const items = [
  {
    key: 'grp',
    label: <span style={{ fontWeight: 'bold', color: 'black' }}>个性化</span>,
    type: 'group',
    children: [
      { key: '1', label: '文书生成' },
      { key: '2', label: '法律助手' },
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
      height: 100%;
      width: 100%;
      margin: 0 auto;
      box-sizing: border-box;
      display: flex;
      align-items:center;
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
      padding-top: 0px;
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
      width: 100%;
      max-width: 960px;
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

function ChatStartPage() {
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
      if (!id) {
        console.log('No ID provided, skipping API request.');
        return;  // 如果没有 id，就不发送请求
      }

      try {
        const response = await getChatDetails(id);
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




  const handleSendMessage = async () => {
    if (!userInput.trim()) return;
    setLoading(true);
    try {
      const response = await newChat();
      const chatId = response.data.id;
      navigate(`/chat/${chatId}`, {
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


  return (
    <div className={styles.layout}>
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
    </div >
  );

}

export default ChatStartPage;