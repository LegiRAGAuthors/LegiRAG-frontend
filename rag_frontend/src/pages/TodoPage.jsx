import React, { useState,useEffect } from "react";
import { Layout, Card, Checkbox, DatePicker, Button, Input, Popconfirm } from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  ScheduleOutlined,
  PlusOutlined,
  MinusCircleOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import "./TodoPage.css";
import mockTodo from "../components/MockData"

import { getAllTasks } from "../api/api"; 





const { Header, Content } = Layout;

const groupByReminderId = (data) => {
  const grouped = {};
  data.forEach((item) => {
    if (!grouped[item.reminderid]) {
      grouped[item.reminderid] = {
        case: item.case,
        tasks: [],
      };
    }
    grouped[item.reminderid].tasks.push(item);
  });
  return grouped;
};

const TodoPage = () => {
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState("");
  const [tasks, setTasks] = useState([]);
  const [editingCardId, setEditingCardId] = useState(null);

  useEffect(() => {
   const fetchTasks = async () => {
      try {
        const res = await getAllTasks();
        console.log("getAllTasks - result :", res);
        
        if (res?.code === 401) {
          message.error('登录已过期，请重新登录');
          navigate('/login');
          return;
        }

        if (res?.code === 200) {
          setTasks(res.data);
        }
      } catch (error) {
        console.error("获取任务失败:", error);
      }
    };


  fetchTasks();
}, []);

  const groupedData = groupByReminderId(tasks);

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

  const handleAddTask = (reminderid) => {
    const existingTasks = tasks.filter(t => t.reminderid === Number(reminderid));
    const maxTaskId = existingTasks.length > 0 ? Math.max(...existingTasks.map(t => t.taskid)) : 0;
    const newTask = {
      reminderid: Number(reminderid),
      case: existingTasks[0]?.case || "新事项",
      taskid: maxTaskId + 1,
      content: "新任务",
      deadline: dayjs().format(),
    };
    setTasks([...tasks, newTask]);
  };

  const handleDeleteTask = (reminderid, taskid) => {
    setTasks(tasks.filter(t => !(t.reminderid === reminderid && t.taskid === taskid)));
  };

  const handleDeleteReminder = (reminderid) => {
    setTasks(tasks.filter(t => t.reminderid !== reminderid));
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
          {Object.entries(groupedData).map(([reminderId, { case: caseTitle, tasks: reminderTasks }]) => (
            <div className="masonry-item" key={reminderId}>
              <Card
                title={caseTitle}
                style={{ marginBottom: "16px" }}
                actions={[
                  <span key="edit" onClick={() =>
                    setEditingCardId(editingCardId === reminderId ? null : reminderId)
                  }>
                    <EditOutlined /> 
                  </span>,
                  <Popconfirm
                    title="确定要删除整个提醒吗？"
                    onConfirm={() => handleDeleteReminder(Number(reminderId))}
                    okText="确定"
                    cancelText="取消"
                    key="delete"
                  >
                    <DeleteOutlined /> 
                  </Popconfirm>,
                ]}
                className="todo-card"
              >
                {reminderTasks.map((task) => {
                  const taskUniqueId = getUniqueId(task);
                  return (
                    <div key={taskUniqueId} className="task-item">
                      <div className="task-row">
                        {/* 左侧：Checkbox + 内容 */}
                        <div className="content-section">
                          <div className="checkbox-content">
                            <Checkbox style={{ marginRight: 8 }} />
                            {editingId === taskUniqueId ? (
                              <Input
                                autoFocus
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                onBlur={() => saveEdit(task)}
                                onPressEnter={() => saveEdit(task)}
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

                        {/* 右侧：日期选择器 + 删除按钮（编辑模式） */}
                        <div className="date-picker-fixed">
                          <DatePicker
                            value={dayjs(task.deadline).isValid() ? dayjs(task.deadline) : null}
                            onChange={(date) =>
                              handleDateChange(task.taskid, date)
                            }
                            bordered={false}
                            allowClear={false}
                            suffixIcon={null}
                            className="custom-date-picker"
                          />
                          {editingCardId === reminderId && (
                            <MinusCircleOutlined
                              className="delete-task-icon"
                              onClick={() => handleDeleteTask(task.reminderid, task.taskid)}
                              style={{ color: "#ff4d4f", marginLeft: 8 }}
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
                {editingCardId === reminderId && (
                  <Button
                    type="dashed"
                    icon={<PlusOutlined />}
                    onClick={() => handleAddTask(Number(reminderId))}
                    style={{ marginTop: 12 }}
                    block
                  >
                    添加任务
                  </Button>
                )}
              </Card>
            </div>
          ))}
        </div>
      </Content>
    </Layout>
  );
};

export default TodoPage;
