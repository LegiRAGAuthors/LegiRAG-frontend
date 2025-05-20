import React from "react";
import { useParams } from "react-router-dom";

const KnowledgeManagementPage = () => {
  const { typeid } = useParams();

  return (
    <div style={{ padding: "20px" }}>
      <h1>知识库详情页</h1>
      <p>当前选择的 typeid: <strong>{typeid}</strong></p>
    </div>
  );
};

export default KnowledgeManagementPage;
