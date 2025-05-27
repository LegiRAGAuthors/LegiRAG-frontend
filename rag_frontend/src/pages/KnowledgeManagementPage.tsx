import React, { useState, useEffect } from "react";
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
  Spin,
  Pagination,
} from "antd";
import {
  CloudUploadOutlined,
  UploadOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import { Attachments, type AttachmentsProps } from "@ant-design/x";
import {
  getAllKnowledgeReports,
  uploadArticles,
  uploadCases,
  uploadKnowledge,
  uploadTemplate,
} from "../api/api";

const LIST_IGNORE = 'LIST_IGNORE';

const { Header, Content } = Layout;
const { Title, Paragraph } = Typography;

const typeNameMap: Record<string, string> = {
  law_articles: "法条",
  law_cases: "案例",
  law_knowledge: "法考知识点",
  law_templates: "法律文书",
};

const KnowledgeManagementPage = () => {
  const { typeid } = useParams<{ typeid: string }>();
  const { token } = theme.useToken();

  const [showUpload, setShowUpload] = useState(false);
  const [items, setItems] = useState<AttachmentsProps["items"]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedContent, setSelectedContent] = useState<string | null>(null);
  const [dataSource, setDataSource] = useState<{ key: number; content: string }[]>([]);
  const [typeName, setTypeName] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);

  const fetchReports = async (pageNum = 1, size = pageSize) => {
    if (!typeid) return;
    try {
      setLoading(true);
      const res = await getAllKnowledgeReports(typeid, pageNum, size);
      const { files = [], total_pages } = res.data;
      const wrapped = files.map((content: string, index: number) => ({
        key: (pageNum - 1) * size + index,
        content,
      }));
      setDataSource(wrapped);
      setTotalPages(total_pages);
      setTypeName(typeid);
    } catch (error) {
      message.error("数据加载失败，请稍后重试。");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (typeid) {
      fetchReports(page, pageSize);
    }
  }, [typeid, page, pageSize]);

  const handlePageChange = (newPage: number, newPageSize: number) => {
    setPage(newPage);
    setPageSize(newPageSize);
  };

  const handleUploadConfirm = async () => {
    if (!typeid) {
      message.error("未指定知识库类型。");
      return;
    }
    if (!items || items.length === 0) {
      message.warning("请先选择要上传的文件。");
      return;
    }

    try {
      const file = items[0].originFileObj;

      if (!file || file.size === 0) {
        message.error("上传的文件为空，请重新选择文件！");
        return;
      }

      let response;
      switch (typeid) {
        case "law_articles":
          response = await uploadArticles(file);
          break;
        case "law_cases":
          response = await uploadCases(file);
          break;
        case "law_knowledge":
          response = await uploadKnowledge(file);
          break;
        case "law_templates":
          response = await uploadTemplate(file);
          break;
        default:
          message.error("未知的知识库类型！");
          return;
      }

      if (response?.status !== 200) {
        throw new Error(`上传失败，状态码: ${response?.status}`);
      }

      message.success("上传成功！");
      setShowUpload(false);
      setItems([]);
      fetchReports(1, pageSize); // 回到第一页
      setPage(1);
    } catch (error) {
      message.error("上传失败，请稍后重试。");
      console.error(error);
    }
  };

  const columns = [
    {
      title: "知识内容",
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
      render: (_: any, record: { key: number; content: string }) => (
        <Tooltip title="查看详情">
          <Button
            icon={<EyeOutlined />}
            type="text"
            onClick={() => {
              setSelectedContent(record.content);
              setModalVisible(true);
            }}
          />
        </Tooltip>
      ),
    },
  ];

  return (
    <Layout style={{ height: "100vh", backgroundColor: "#fff" }}>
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
          当前知识库：{typeid ? typeNameMap[typeid] || "未知类型" : "未选择知识库"}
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
              boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
            }}
          >
            <Attachments
              items={items || []}
              onChange={({ fileList }) => setItems(fileList || [])}
              beforeUpload={(file) => {
                const isDocx =
                  file.type ===
                  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
                if (!isDocx) {
                  message.error("仅支持上传 .docx 格式的文件！");
                }
                return isDocx ? false : LIST_IGNORE;
              }}
              placeholder={{
                icon: <CloudUploadOutlined />,
                title: "点击或拖拽上传文件",
                description: "仅支持上传 .docx 文件",
              }}
              style={{ backgroundColor: "#f0f2f5", borderRadius: 4 }}
            />
            <div style={{ textAlign: "right", marginTop: 12 }}>
              <Button
                type="primary"
                onClick={handleUploadConfirm}
                style={{ display: "block", margin: "0 auto" }}
              >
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
            padding: 12,
            background: "#fff",
          }}
        >
          <Spin spinning={loading}>
            <Table<{ key: number; content: string }>
              rowKey="key"
              dataSource={dataSource}
              columns={columns}
              pagination={false}
            />
            <div style={{ marginTop: 16, textAlign: "right" }}>
              <Pagination
                current={page}
                pageSize={pageSize}
                total={totalPages * pageSize}
                onChange={handlePageChange}
                showSizeChanger
                pageSizeOptions={['5', '10', '20', '50', '100']}
              />
            </div>
          </Spin>
        </div>
      </Content>

      <Modal
        title="知识内容详情"
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        styles={{ body: { maxHeight: "300px", overflowY: "auto" } }}
      >
        {selectedContent && <Paragraph>{selectedContent}</Paragraph>}
      </Modal>
    </Layout>
  );
};

export default KnowledgeManagementPage;
