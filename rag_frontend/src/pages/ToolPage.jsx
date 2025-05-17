import React, { useState, useEffect, useRef } from 'react';
import { Input, Button, message, Modal, Dropdown, Menu, Avatar, Flex, List, Space, Spin, Divider, Switch, theme, Typography, Select } from 'antd';
import { useLocation, useNavigate } from 'react-router-dom';
import './CustomSelect.css';
import undrawFile from '../assets/undraw_file.svg';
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
    MessageOutlined,
    SnippetsOutlined,
    FileTextOutlined,
    FilePdfOutlined
} from '@ant-design/icons';
import VirtualList from 'rc-virtual-list';



import { createStyles } from 'antd-style';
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
import {
    newChat,
    allHistory,
    getChatDetails,
    changeDiscription,
    deleteChat,
    streamMessage,
} from '../api/api';
const CONTAINER_HEIGHT = 480;
const PAGE_SIZE = 20;


const useStyle = createStyles(({ token, css }) => {
    return {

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
    `, chatList: css`
        display: flex;
        flex-direction: column;
      flex: 1;
      overflow: auto;
      padding-right: 0px;
    `,
        placeholder: css`
        padding-top: 32px;
        display: flex;
        flex-direction: column;
        align-items: center; /* 水平居中 */
        justify-content: center; /* 可选：垂直居中 */
        height: 100%; /* 如果你想让它在父容器内垂直居中 */
    `,
    };
});
function ToolPage() {

    const { styles } = useStyle();
    const location = useLocation();
    const navigate = useNavigate();
    const [userName] = useState(localStorage.getItem('username'));
    const { token } = theme.useToken();

    const [typeId, setTypeId] = useState(null);
    const [data, setData] = useState([]);
    const [page, setPage] = useState(1);
    const appendData = (showMessage = true) => {
        const fakeDataUrl = `https://660d2bd96ddfa2943b33731c.mockapi.io/api/users/?page=${page}&limit=${PAGE_SIZE}`;
        fetch(fakeDataUrl)
            .then(res => res.json())
            .then(body => {
                const results = Array.isArray(body) ? body : [];
                setData(data.concat(results));
                setPage(page + 1);
                showMessage && message.success(`${results.length} more items loaded!`);
            });
    };
    useEffect(() => {
        appendData(false);
    }, []);
    const onScroll = e => {
        // Refer to: https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollHeight#problems_and_solutions
        if (
            Math.abs(e.currentTarget.scrollHeight - e.currentTarget.scrollTop - CONTAINER_HEIGHT) <= 1
        ) {
            appendData();
        }
    };

    const messagesEndRef = useRef(null);

    const handleClick = () => {
        navigate(`/tool/${typeId}`);
    };

    const HelperIntro = ({ icon, title, description }) => (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between', // 让内容和图标分散对齐
            padding: '16px',
            height: 170,
            maxWidth: 860,
            margin: '0 auto',
            backgroundImage: 'linear-gradient(123deg, #e5f4ff 0%, #efe7ff 100%)',
            borderRadius: 12,
            border: 'none'
        }}>
            <div style={{ flex: 1 }}>
                <div style={{ fontSize: '30px', fontWeight: 'bold', marginBottom: '8px', color: 'rgb(134, 129, 236)' }}>
                    {title}
                </div>
                <div style={{
                    fontSize: '20px',
                    fontWeight: 'lighter',
                    background: 'linear-gradient(123deg, rgb(137, 132, 237) 0%,rgb(200, 173, 254) 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                }}>
                    {description}
                </div>
                <Select
                    showSearch
                    placeholder="选择案件类型"
                    className="transparent-select"
                    filterOption={(input, option) => {
                        var _a;
                        return (
                            (_a = option === null || option === void 0 ? void 0 : option.label) !== null &&
                                _a !== void 0
                                ? _a
                                : ''
                        )
                            .toLowerCase()
                            .includes(input.toLowerCase());
                    }}
                    options={[
                        { value: '1', label: 'Jack' },
                        { value: '2', label: 'Lucy' },
                    ]}
                    style={{ marginTop: 10 }}
                />

                <Button
                    style={{
                        backgroundColor: 'white',
                        color: 'rgb(110, 104, 234)', // 深棕色文字
                        border: 'none',
                        borderRadius: '6px',
                        fontWeight: 'bold',
                        padding: '6px 20px',
                        fontSize: '16px',
                        marginTop: 10,
                        marginLeft: 30
                    }}
                    onClick={handleClick}
                >
                    免费获取
                </Button>
            </div>
            <img
                src={undrawFile}
                alt="logo"
                style={{ width: '184px', height: '184px', marginRight: '16px' }}
            />

        </div>
    );


    const { Title } = Typography;
    return (

        <div className={styles.chat}>

            <div>
                <div></div>
                <HelperIntro
                    title="在线法律意见书"
                    description="根据您的具体情况，在线答题，生成专业法律意见书。"
                />
                <div></div>
            </div>
            <div>
                <div></div>

                <Title level={4} style={{
                    textAlign: 'start', maxWidth: 860,
                    margin: '0 auto', fontSize: 14, // 或者你想要的更小字号
                    marginTop: 10,
                    paddingLeft: 10,
                    color: '#555'
                }}>我的报告</Title>
                <div></div>
            </div>


            <List>
                <VirtualList
                    data={data}
                    height={CONTAINER_HEIGHT}
                    itemHeight={47}
                    itemKey="email"
                    onScroll={onScroll}
                >
                    {item => (
                        <div>
                            <div></div>
                            <div style={{
                                maxWidth: 860,
                                margin: '0 auto'
                            }}>
                                <List.Item key={item.email}>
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
                                                <FilePdfOutlined style={{ fontSize: 20 }} />
                                            </div>
                                        }
                                        title={<a href="https://ant.design">{item.name}</a>}
                                        description={item.email}
                                    />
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

export default ToolPage;

