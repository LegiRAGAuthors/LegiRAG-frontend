import React, { useState, useEffect, useRef } from 'react';
import { Input, Button, message, Modal, Dropdown, Menu, Avatar, Flex, List, Space, Spin, Divider, Switch, theme, Typography, Select } from 'antd';
import { useLocation, useNavigate } from 'react-router-dom';
import './CustomSelect.css';
import axios from 'axios';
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
    newChat,
    allHistory,
    getChatDetails,
    changeDiscription,
    deleteChat,
    streamMessage,
    getReportTypes,
    getAllReports,
    downloadReport
} from '../api/api';
const CONTAINER_HEIGHT = 500;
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
    const { question, id, description } = location.state || {};
    const navigate = useNavigate();
    const [userName] = useState(localStorage.getItem('username'));
    const { token } = theme.useToken();
    const [historyMessages, setHistoryMessages] = useState([]);
    const [newDescription, setNewDescription] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [typeId, setTypeId] = useState(null);
    const [options, setOptions] = useState([]);
    const [hoverId, setHoverId] = useState(null);
    const downloadreport = async (reportid) => {
        try {
            const res = await downloadReport(reportid);
            console.log('downloadReport 返回内容:', res.data);

            // res.data 是 Base64 字符串，例如 "JVBERi0xLjQKJc..."
            const blob = new Blob([res.data], { type: 'application/pdf' });
            const url = window.URL.createObjectURL(blob);

            const link = document.createElement('a');
            link.href = url;
            link.download = `法律意见书报告-${reportid}.pdf`;
            document.body.appendChild(link);
            link.click();

            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('下载失败', error);
        }
    };


    useEffect(() => {
        async function fetchTypes() {
            try {
                const res = await getReportTypes();
                console.log(res.data.data)
                if (Array.isArray(res.data.data)) {
                    const opts = res.data.data.map(item => ({
                        value: item.typeid,
                        label: item.description,
                    }));
                    setOptions(opts);
                    if (opts.length > 0) setTypeId(opts[0].value);
                }
            } catch (error) {
                message.error('获取意见书类型失败');
            }
        }
        fetchTypes();
    }, []);


    useEffect(() => {
        const getHistoryChats = async () => {
            try {
                const response = await getAllReports();
                //console.log(response.data.data)
                setHistoryMessages(response.data.data);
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
                const response = await downloadReport(id);
                const messages = response.data.map((item) => [
                    { sender: 'user', text: item.question },
                    { sender: 'bot', text: item.answer, reference: item.reference },
                ]).flat();
            } catch (error) {
                console.error('Error fetching chat details:', error);
            }
        };

        // 获取历史
        getHistoryChats();
        getChatMessages();
    }, [id]); // 依赖 id 变化


    const handleClick = () => {
        if (!typeId) {
            message.warning('请选择报告类型');
            return;
        }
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
                    filterOption={(input, option) =>
                        (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                    }
                    options={options}
                    value={typeId}
                    onChange={setTypeId}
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
                                maxWidth: 860,
                                margin: '0 auto',
                            }}>
                                <List.Item key={item.reportid}
                                    style={{
                                        cursor: 'pointer',
                                        borderRadius: 8,                  // 圆角
                                        boxShadow: hoverId === item.reportid
                                            ? '0 2px 8px rgba(0, 0, 0, 0.15)' // 灰色阴影
                                            : 'none',
                                        paddingLeft: 8

                                    }}
                                    onMouseEnter={() => setHoverId(item.reportid)}
                                    onMouseLeave={() => setHoverId(null)}
                                    onClick={() => { downloadreport(item.reportid) }}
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
                                                <FilePdfOutlined style={{ fontSize: 20 }} />
                                            </div>
                                        }
                                        title={
                                            editingId === item.reportid ? (
                                                <Input
                                                    value={editText}
                                                    onChange={e => setEditText(e.target.value)}
                                                    onPressEnter={() => saveRename(item.reportid)}
                                                    onBlur={() => saveRename(item.reportid)}
                                                    autoFocus
                                                    onKeyDown={e => {
                                                        if (e.key === 'Escape') cancelEditing();
                                                    }}
                                                    style={{ maxWidth: 300 }}
                                                />
                                            ) : (
                                                <span
                                                    style={{
                                                        color: hoverId === item.reportid ? 'rgb(132, 112, 243)' : undefined,
                                                        cursor: 'pointer',
                                                        userSelect: 'none',
                                                    }}
                                                    onMouseEnter={() => setHoverId(item.reportid)}
                                                    onMouseLeave={() => setHoverId(null)}
                                                >
                                                    {item.reportname}
                                                </span>
                                            )
                                        }
                                        description={
                                            item.createtime
                                                ? new Date(item.createtime + 'Z').toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })
                                                : 'mode time'
                                        }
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

