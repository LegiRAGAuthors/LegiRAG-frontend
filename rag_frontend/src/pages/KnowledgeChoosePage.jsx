import React , { useEffect }from "react";
import { Layout, Row, Col, Button } from "antd";
import {
  BookOutlined,
  FileTextOutlined,
  ProfileOutlined,
  ReadOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import undrawFile from "../assets/book.svg";
import undrawCase from "../assets/undraw_steps.svg";
import undrawLaw from "../assets/law_book.svg";
import undrawExam from "../assets/passed_exam.svg";

import { getAllKnowledgeReports } from  "../api/api";;
const { Header, Content } = Layout;

// 英文名 → 中文名 + 元数据
const knowledgeConfigs = {
  law_templates: {
    name: "法律文书",
    icon: <FileTextOutlined />,
    description:
      "本库提供民事、刑事、行政等法律文书的模板，帮助用户了解和掌握法律文书的撰写规范",
    illustration: undrawFile,
  },
  law_cases: {
    name: "案例",
    icon: <ProfileOutlined />,
    description:
      "本库收录了刑法、民法等领域的典型案例，提供案件事实、判决结果等信息，辅助用户理解法律适用",
    illustration: undrawCase,
  },
  law_articles: {
    name: "法条",
    icon: <ReadOutlined />,
    description:
      "本库包含宪法、法律、司法解释等权威法条，支持用户进行法规检索和查阅",
    illustration: undrawLaw,
  },
  law_knowledge: {
    name: "法考知识点",
    icon: <BookOutlined />,
    description:
      "本库汇总了法考中的核心知识点，涵盖民法、刑法等科目，帮助考生高效备考",
    illustration: undrawExam,
  },
};

const HelperIntro = ({ icon, title, description, illustration, typeKey, onClick }) => (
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
    <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
      <div style={{ fontSize: 25, fontWeight: "bold", marginBottom: 8 }}>
        {icon} {title}
      </div>
      <div style={{ color: "#666", fontSize: 15 }}>{description}</div>
      <div style={{ marginTop: "auto" }}>
        <Button type="primary" size="small" onClick={() => onClick(typeKey)}>
          进入知识库
        </Button>
      </div>
    </div>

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

  const handleEnter = (typeKey) => {
    
    navigate(`/knowledge/${typeKey}`);
  };

  // useEffect(() => {
  //   const fetchData = async () => {
  //     const res = await getAllKnowledgeReports("law_cases");
  //     console.log(res);
  //   };
  //   fetchData();
  // }, []); // 空依赖数组表示只在组件挂载时执行一次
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
        <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
          {Object.entries(knowledgeConfigs).map(([typeKey, meta]) => (
            <Col xs={24} sm={12} key={typeKey}>
              <HelperIntro
                icon={meta.icon}
                title={meta.name}
                description={meta.description}
                illustration={meta.illustration}
                typeKey={typeKey}
                onClick={handleEnter}
              />
            </Col>
          ))}
        </Row>
      </Content>
    </Layout>
  );
};

export default KnowledgeChoosePage;
