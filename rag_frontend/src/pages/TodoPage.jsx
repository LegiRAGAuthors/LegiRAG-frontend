import React, { useState } from "react";
import { Layout, Card, Checkbox, DatePicker } from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  ScheduleOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import "./TodoPage.css";

const mockTodo = [
  {
    reminderid: 1,
    case: "我被公司违法解雇了，想要进行劳动仲裁。",
    taskid: 1,
    content: "保存解雇通知",
    deadline: "2025-03-26T03:23:59",
  },
  {
    reminderid: 1,
    case: "我被公司违法解雇了，想要进行劳动仲裁。",
    taskid: 2,
    content: "收集工资流水 test sentence length test sentence length test sentence length",
    deadline: "2025-03-28T03:23:59",
  },
  {
    reminderid: 1,
    case: "我被公司违法解雇了，想要进行劳动仲裁。",
    taskid: 3,
    content: "联系证人",
    deadline: "2025-03-30T03:23:59",
  },
  {
    reminderid: 2,
    case: "法院一审判决后想要上诉？",
    taskid: 1,
    content: "联系律师",
    deadline: "2025-04-01T03:23:59",
  },
  {
    reminderid: 2,
    case: "法院一审判决后想要上诉？",
    taskid: 2,
    content: "准备上诉材料",
    deadline: "2025-04-03T03:23:59",
  },
  {
    reminderid: 3,
    case: "合同纠纷需要调解",
    taskid: 1,
    content: "整理合同文件",
    deadline: "2025-04-05T03:23:59",
  },
  {
    reminderid: 3,
    case: "合同纠纷需要调解",
    taskid: 2,
    content: "联系对方协商",
    deadline: "2025-04-07T03:23:59",
  },
  {
    reminderid: 4,
    case: "房屋租赁纠纷",
    taskid: 1,
    content: "收集租赁合同",
    deadline: "2025-04-09T03:23:59",
  },
  {
    reminderid: 4,
    case: "房屋租赁纠纷",
    taskid: 2,
    content: "准备相关证据",
    deadline: "2025-04-11T03:23:59",
  },
  {
    reminderid: 5,
    case: "交通事故赔偿",
    taskid: 1,
    content: "收集事故现场照片",
    deadline: "2025-04-13T03:23:59",
  },
];

const { Header, Content } = Layout;

const groupByCase = (data) => {
  const grouped = {};
  data.forEach((item) => {
    if (!grouped[item.case]) {
      grouped[item.case] = [];
    }
    grouped[item.case].push(item);
  });
  return grouped;
};

const TodoPage = () => {
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState("");
  const [tasks, setTasks] = useState(mockTodo);

  const groupedData = groupByCase(tasks);

  const getUniqueId = (task) => `${task.reminderid}-${task.taskid}`;

  const handleEdit = (task) => {
    setEditingId(getUniqueId(task));
    setEditValue(task.content);
  };

  const saveEdit = (task) => {
    const id = getUniqueId(task);
    setTasks(tasks.map(t =>
      getUniqueId(t) === id ? { ...t, content: editValue } : t
    ));
    setEditingId(null);
  };

  const handleDateChange = (taskId, newDate) => {
    setTasks(tasks.map(t =>
      t.taskid === taskId ? { ...t, deadline: newDate } : t
    ));
  };

  return (
    <Layout>
      <Header className="custom-header">
        <div className="header-gradient-box">
          <ScheduleOutlined className="header-icon" />
          <h1 className="header-title">待办列表</h1>
        </div>
      </Header>
      <Content className="custom-content">
        <div className="masonry">
          {Object.entries(groupedData).map(([caseTitle, tasks]) => (
            <div className="masonry-item" key={caseTitle}>
              <Card
                title={caseTitle}
                style={{ marginBottom: "16px" }}
                actions={[
                  <EditOutlined key="edit" />,
                  <DeleteOutlined key="delete" />,
                ]}
                className="todo-card"
              >
                {tasks.map((task) => {
                  const taskUniqueId = getUniqueId(task);
                  return (
                    <div key={taskUniqueId} className="task-item">
                      <div className="task-row">
                        {/* 左侧：Checkbox + 内容 */}
                        <div className="content-section">
                          <div className="checkbox-content">
                            <Checkbox style={{ marginRight: 8 }} />
                            {editingId === taskUniqueId ? (
                              <input
                                autoFocus
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                onBlur={() => saveEdit(task)}
                                onKeyPress={(e) =>
                                  e.key === "Enter" && saveEdit(task)
                                }
                                className="edit-input"
                              />
                            ) : (
                              <span
                                className="content-text"
                                onDoubleClick={() => handleEdit(task)}
                                title={task.content}
                              >
                                {task.content}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* 右侧 DatePicker */}
                        <div className="date-picker-fixed">
                          <DatePicker
                            value={dayjs(task.deadline)}
                            onChange={(date) =>
                              handleDateChange(task.taskid, date)
                            }
                            bordered={false}
                            allowClear={false}
                            suffixIcon={null}
                            className="custom-date-picker"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </Card>
            </div>
          ))}
        </div>
      </Content>
    </Layout>
  );
};

export default TodoPage;
