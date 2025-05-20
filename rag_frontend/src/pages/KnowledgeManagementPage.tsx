import React, { useState } from "react";
import { useParams } from "react-router-dom";
import {
  Layout,
  Table,
  Button,
  Typography,
  theme,
  message,
  Tooltip,
  Modal,
} from "antd";
import {
  CloudUploadOutlined,
  UploadOutlined,
  EyeOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import { Attachments, type AttachmentsProps } from "@ant-design/x";

const { Header, Content } = Layout;
const { Title, Paragraph } = Typography;

const typeMap = {
  1: "法律文书",
  2: "案例",
  3: "法条",
  4: "法考知识点",
};

const dataSource = [
  {
    id: 1,
    name: "宪法",
    type: 1,
    content: "这是宪法的内容，可能会很长，需要截断显示。",
  },
  {
    id: 2,
    name: "行政法",
    type: 1,
    content: "这是行政法的内容，可能会很长，需要截断显示。",
  },
  {
    id: 3,
    name: "刑法第一条 test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length test length ",
    type: 0,
    content:
      "刑法第一条：【立法目的】为了惩罚犯罪，保护人民，根据宪法，结合我国同犯罪作斗争的具体经验及实际情况，制定本法。test length test length test length test length test length ",
  },
  {
    id: 4,
    name: "行政法",
    type: 1,
    content: "这是行政法的内容，可能会很长，需要截断显示。",
  },
  {
    id: 5,
    name: "行政法",
    type: 1,
    content: "这是行政法的内容，可能会很长，需要截断显示。",
  },
  {
    id: 6,
    name: "行政法",
    type: 1,
    content: "这是行政法的内容，可能会很长，需要截断显示。",
  },
  {
    id: 7,
    name: "行政法",
    type: 1,
    content: "这是行政法的内容，可能会很长，需要截断显示。",
  },
  {
    id: 8,
    name: "行政法",
    type: 1,
    content: "这是行政法的内容，可能会很长，需要截断显示。",
  },
];

const KnowledgeManagementPage = () => {
  const { typeid } = useParams<{ typeid: string }>();
  const { token } = theme.useToken();
  const [showUpload, setShowUpload] = useState(false);
  const [items, setItems] = useState<AttachmentsProps["items"]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);

  const handleUploadConfirm = () => {
    message.success("上传成功！");
    setShowUpload(false);
    setItems([]);
  };

  const handleView = (record: any) => {
    setSelectedRecord(record);
    setModalVisible(true);
  };

  const handleDelete = (record: any) => {
    message.warning(`删除：${record.name}`);
  };

  const columns = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
      width: 80,
    },
    {
      title: "名称",
      dataIndex: "name",
      key: "name",
      width: 160,
       render: (text: string) => (
      <div
        style={{
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}
      >
        {text}
      </div>
    ),
    },
    {
      title: "类型",
      dataIndex: "type",
      key: "type",
      width: 120,
      render: (type: number) => (
      <div
        style={{
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}
      >
        {typeMap[type] || "未知"}
      </div>
    ),
    },
    {
      title: "内容",
      dataIndex: "content",
      key: "content",
      render: (text: string) => (
        <div
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {text}
        </div>
      ),
    },
    {
      title: "操作",
      key: "actions",
      width: 100,
      render: (_: any, record: any) => (
        <div style={{ display: "flex", gap: 8 }}>
          <Tooltip title="查看">
            <Button
              icon={<EyeOutlined />}
              type="text"
              onClick={() => handleView(record)}
            />
          </Tooltip>
          <Tooltip title="删除">
            <Button
              icon={<DeleteOutlined />}
              type="text"
              danger
              onClick={() => handleDelete(record)}
            />
          </Tooltip>
        </div>
      ),
    },
  ];

  return (
    <Layout style={{ height: "100vh",backgroundColor:"#fff" }}>
      <Header
        style={{
          background: "#fff",
          padding: "48px 30px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Title level={4} style={{ margin: 0 }}>
          当前知识库: {typeMap[Number(typeid)] || "未知类型"}
        </Title>
        <Button
          type="primary"
          icon={<UploadOutlined />}
          onClick={() => setShowUpload(true)}
        >
          导入
        </Button>
      </Header>

      <Content
        style={{
          padding: "0 30px",
          display: "flex",
          flexDirection: "column",
          height: "calc(100vh - 64px)",
        }}
      >
        {showUpload && (
          <div
            style={{
              marginBottom: 24,
              background: token.colorBgContainer,
              padding: 16,
              borderRadius: token.borderRadius,
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
            }}
          >
            <Attachments
              items={items || []}
              onChange={({ fileList }) => setItems(fileList || [])}
              beforeUpload={() => false}
              placeholder={{
                icon: <CloudUploadOutlined />,
                title: "点击或拖拽上传文件",
                description: "支持上传图片、文档等文件类型",
              }}
              style={{  backgroundColor: '#f0f2f5',  borderRadius: 4 ,}}
            />
            
            <div style={{ textAlign: "right", marginTop: 12 }}>
              <Button type="primary" onClick={handleUploadConfirm} style={{ display: 'block', margin: '0 auto' }}>
                确认上传
              </Button>
            </div>
          </div>
        )}

        <div
          style={{
            flex: 1,
            overflow: "auto",
            border: `1px solid ${token.colorBorderSecondary}`,
            borderRadius: token.borderRadius,
          }}
        >
          <Table
            rowKey="id"
            dataSource={dataSource}
            columns={columns}
            pagination={false}
          />
        </div>
      </Content>

      <Modal
        title="内容详情"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        styles={{
          body: {
            maxHeight: '300px',
            overflowY: 'auto',
          },
        }}
>
        {selectedRecord && (
          <>
            <div style={{ overflowX: 'auto' }}>
              <Paragraph>
                <strong>名称：</strong> {selectedRecord.name}
              </Paragraph>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <Paragraph>
                <strong>类型：</strong> {typeMap[selectedRecord.type] || "未知"}
              </Paragraph>
            </div>
            <div style={{ overflowY: 'auto', maxHeight: '200px' }}>
              <Paragraph>
                <strong>内容：</strong> {selectedRecord.content}
              </Paragraph>
            </div>
          </>
        )}
      </Modal>

    </Layout>
  );
};

export default KnowledgeManagementPage;
