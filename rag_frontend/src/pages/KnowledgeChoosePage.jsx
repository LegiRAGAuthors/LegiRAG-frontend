import React from "react";
import { Layout, Row, Col, Button } from "antd";
import {
  BookOutlined,
  FileTextOutlined,
  ProfileOutlined,
  ReadOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

import undrawFile from '../assets/book.svg';
import undrawCase from '../assets/undraw_steps.svg';
import undrawLaw from '../assets/law_book.svg';
import undrawExam from '../assets/passed_exam.svg';

const { Header, Content } = Layout;

// 修改组件：增加 onClick 和 typeid 参数
const HelperIntro = ({ icon, title, description, illustration, typeid, onClick }) => (
  <div
    style={{
      display: "flex",
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "stretch",
      padding: "25px 30px",
      height: 200,
      backgroundImage: "linear-gradient(123deg, #e5f4ff 0%, #efe7ff 100%)",
      borderRadius: 12,
      border: "none",
    }}
  >
    {/* 左侧文本内容 */}
    <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
      <div style={{ fontSize: 25, fontWeight: "bold", marginBottom: 8 }}>
        {icon} {title}
      </div>
      <div style={{ color: "#666", fontSize: 15 }}>
        {description}
      </div>
      <div style={{ marginTop: "auto" }}>
        <Button type="primary" size="small" onClick={() => onClick(typeid)}>
          进入知识库
        </Button>
      </div>
    </div>

    {/* 右侧插图 */}
    {illustration && (
      <img
        src={illustration}
        alt="illustration"
        style={{
          height: "100px",
          width: "auto",
          marginLeft: 16,
          flexShrink: 0,
          alignSelf: "flex-end",
        }}
      />
    )}
  </div>
);

const KnowledgeChoosePage = () => {
  const navigate = useNavigate();

  const handleEnter = (typeid) => {
    navigate(`/knowledge/${typeid}`);
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Header
        style={{
          background: "#fff",
          padding: "0 24px",
          fontSize: 25,
          fontWeight: "bold",
          display: "flex",
          alignItems: "center",
          color: "#8681ec",
          height: 90,
        }}
      >
        <BookOutlined style={{ marginRight: 12 }} />
        知识库管理
      </Header>

      <Content style={{ padding: "0 40px", backgroundColor: "#ffffff" }}>
        <Row gutter={[24, 24]}>
          <Col xs={24} sm={12}>
            <HelperIntro
              icon={<FileTextOutlined />}
              title="法律文书"
              description="本库提供民事、刑事、行政等法律文书的模板，帮助用户了解和掌握法律文书的撰写规范"
              illustration={undrawFile}
              typeid="documents"
              onClick={handleEnter}
            />
          </Col>
          <Col xs={24} sm={12}>
            <HelperIntro
              icon={<ProfileOutlined />}
              title="案例"
              description="本库收录了刑法、民法等领域的典型案例，提供案件事实、判决结果等信息，辅助用户理解法律适用"
              illustration={undrawCase}
              typeid="cases"
              onClick={handleEnter}
            />
          </Col>
          <Col xs={24} sm={12}>
            <HelperIntro
              icon={<ReadOutlined />}
              title="法条"
              description="本库包含宪法、法律、司法解释等权威法条，支持用户进行法规检索和查阅"
              illustration={undrawLaw}
              typeid="articles"
              onClick={handleEnter}
            />
          </Col>
          <Col xs={24} sm={12}>
            <HelperIntro
              icon={<BookOutlined />}
              title="法考知识点"
              description="本库汇总了法考中的核心知识点，涵盖民法、刑法等科目，帮助考生高效备考"
              illustration={undrawExam}
              typeid="exam-points"
              onClick={handleEnter}
            />
          </Col>
        </Row>
      </Content>
    </Layout>
  );
};

export default KnowledgeChoosePage;
