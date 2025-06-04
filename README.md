

# RAG应用（LegiRAG ）前端

LegiRAG项目旨在结合RAG（Retrieval-Augmented Generation）技术，提升大模型在法律领域的准确性与可靠性。项目采用 ChromaDB 构建向量数据库，提供高效的检索能力，并以智谱 AI 作为基础大模型。通过检索相关法律条款与材料，生成针对性的提示词（prompt），以引导大模型输出更符合法律应用场景的优质结果。

本仓库为 LegiRAG 的前端代码。 

## 目录

- [上手指南](#上手指南)
  - [开发前的配置要求](#开发前的配置要求)
  - [安装步骤](#安装步骤)
- [文件目录说明](#文件目录说明)
- [开发的架构](#开发的架构)
- [使用到的框架](#使用到的框架)

### 上手指南

###### 开发前的配置要求

1. node 20.15.0
1. npm 10.7.0

###### **安装步骤**

1. 安装`Node.js` 和`npm`

1. Clone the repo

```sh
git clone ssh://git@172.29.4.49:8888/2025seiii-102-IterateX/iterate3_frontend.git
```

3. 进入`iterate3_frontend`目录并运行：

```
(cd iterate3_frontend)
../iterate3_frontend> npm install
../iterate3_frontend cd rag_frontend
../iterate3_frontend/rag_frontend> npm install
```

4. 如果需要运行前端项目的话：

```
../iterate3_frontend/rag_frontend> npm run dev
```



### 文件目录说明

核心代码在`\iterate3_frontend\rag_frontend\src`目录下，以下为该目录中的结构:

```
\iterate3_frontend\rag_frontend\src
│  App.css
│  App.jsx
│  index.css
│  main.jsx
│
├─api
│      api.js
│
├─assets
│      book.svg
│      law_book.svg
│      passed_exam.svg
│      react.svg
│      suggestioncard.png
│      undraw_agreement.svg
│      undraw_books_wxzz.svg
│      undraw_file.svg
│      undraw_online-article.svg
│      undraw_steps.svg
│
├─components
│      ChatBot.jsx
│      Login.jsx
│      MockData.jsx
│      Navbar.jsx
│      Register.jsx
│      SideBarLayout.jsx
│      UserOption.css
│
├─pages
│      AnimatedTypingText.module.css
│      AuthPage.css
│      ChatPage.jsx
│      ChatStartPage.jsx
│      CustomSelect.css
│      HelperDetailPage.jsx
│      HelperPage.jsx
│      KnowledgeChoosePage.jsx
│      KnowledgeManagementPage.tsx
│      LoginPage.jsx
│      RegisterPage.jsx
│      testtoolPage.jsx
│      TodoPage.css
│      TodoPage.jsx
│      ToolDetailPage.jsx
│      ToolPage.jsx
│
└─utils
        eventBus.jsx

```



### 开发的架构 

1. **项目架构特点**：

- 采用SPA（单页面应用）架构，使用轻量级状态管理方案，混合使用CSS模块和Antd的样式系统。
- 分层架构：
  - API层：api目录封装所有网络请求
  - 组件层：components目录包含可复用UI组件
  - 页面层：pages目录实现具体业务页面
- 功能模块化：
  - 登录/注册模块（Login/Register组件）
  - 聊天主模块（ChatPage/ChatStartPage）
  - 历史会话管理模块
  - Markdown渲染模块
  - 衍生应用如文书生成、法律助手等

2. **状态管理**：

- 本地状态管理：使用React Hooks进行组件级状态管理
- 全局状态：通过URL参数和localStorage传递部分状态（如token/username）

3. **代码组织特点**：

- 功能优先的目录结构
- 组件与样式文件保持同名
- API请求统一封装
- 路由级代码分割（通过页面级组件划分）



### 使用到的框架

- [React](https://react.dev/)
- [Vite](https://cn.vitejs.dev/)
- [Ant Design](https://ant.design/index-cn/)
- [Ant Design X ](https://ant-design-x.antgroup.com/index-cn)
- [react-markdown - npm](https://www.npmjs.com/package/react-markdown)
- [react-router-dom - npm](https://www.npmjs.com/package/react-router-dom)
- [Axios](https://www.axios-http.cn/)





