import React, { useState, useEffect } from "react";
import {
  Layout, Card, Checkbox, DatePicker, Input, Popconfirm, message
} from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  ScheduleOutlined,
  MinusCircleOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import "./TodoPage.css";
import {
  getAllTasks,
  deleteReminder,
  deleteTask,
  modifyTask,
} from "../api/api";
import eventBus from '../utils/eventBus';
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

  const [editingCaseId, setEditingCaseId] = useState(null);
  const [editCaseValue, setEditCaseValue] = useState("");

  useEffect(() => {
    const fetchTasks = async () => {
      try {

        // const res = mockTodo;
        // setTasks(res)
        const res = await getAllTasks();
        console.log("getAllTasks response:", res);
        if (res?.data?.code === 401) {
          message.error("登录已过期，请重新登录");
          return;
        }
        if (res?.data?.code === 200) {
          setTasks(res.data.data);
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

  const saveEdit = async (task) => {
    const updatedTask = {
      ...task,
      content: task.content ?? editValue,
      deadline: task.deadline ?? dayjs().format(),
    };

    try {
      const res = await modifyTask(task.reminderid, task.taskid, {
        content: updatedTask.content,
        deadline: updatedTask.deadline,
      });

      console.log("modifyTask response:", res);

      if (res.data.code === 200) {
        message.success("任务更新成功");
        setTasks((prev) =>
          prev.map((t) =>
            t.reminderid === task.reminderid && t.taskid === task.taskid
              ? { ...t, ...updatedTask }
              : t
          )
        );
        setEditingId(null);
      } else {
        message.error(res.message || "更新失败");
      }
    } catch (error) {
      message.error(error.response?.data?.message || "更新失败");
    }
  };

  const handleDateChange = (taskId, newDate) => {
    const task = tasks.find((t) => t.taskid === taskId);
    if (!task) return;

    const updatedTask = { ...task, deadline: newDate?.format() };
    saveEdit(updatedTask);
  };

  const handleDeleteTask = async (reminderid, taskid) => {
    try {
      const res = await deleteTask(reminderid, taskid);
      console.log("deleteTask response:", res);
      if (res.data.code === 200) {
        message.success("删除任务成功");


        setTasks(tasks.filter((t) => !(t.reminderid === reminderid && t.taskid === taskid)));

      } else {
        message.error(res.data.message || "删除失败");
      }
    } catch (error) {
      message.error(error.response?.data?.message || "删除失败");
    }
  };

  const handleDeleteReminder = async (reminderid) => {
    try {
      const res = await deleteReminder(reminderid);
      console.log("deleteReminder response:", res);
      if (res.data.code === 200) {
        message.success("删除整个提醒成功");
        eventBus.emit('todoUpdated');
        console.log("触发成功");
        setTasks(tasks.filter((t) => t.reminderid !== reminderid));
      } else {
        message.error(res.data.message || "删除失败");
      }
    } catch (error) {
      message.error(error.response?.data?.message || "删除失败");
    }
  };

  const handleCaseEdit = (reminderId, caseTitle) => {
    setEditingCaseId(reminderId);
    setEditCaseValue(caseTitle);
  };

  const saveCaseEdit = async (reminderId) => {
    try {
      // 这里需要调用修改case名称的API
      // 暂时只更新本地状态
      setTasks(prev => prev.map(task =>
        task.reminderid === Number(reminderId)
          ? { ...task, case: editCaseValue }
          : task
      ));
      setEditingCaseId(null);
      message.success("案例名称更新成功");
    } catch (error) {
      message.error("更新案例名称失败");
    }
  };

  const handleCheckboxChange = (task) => {
    setTasks(prev => prev.map(t =>
      t.reminderid === task.reminderid && t.taskid === task.taskid
        ? { ...t, completed: !t.completed }
        : t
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
          {Object.entries(groupedData).map(([reminderId, { case: caseTitle, tasks: reminderTasks }]) => (
            <div className="masonry-item" key={reminderId}>
              <Card
                title={
                  editingCaseId === reminderId ? (
                    <Input
                      autoFocus
                      value={editCaseValue}
                      onChange={(e) => setEditCaseValue(e.target.value)}
                      onBlur={() => saveCaseEdit(reminderId)}
                      onPressEnter={() => saveCaseEdit(reminderId)}
                      className="edit-case-input"
                    />
                  ) : (
                    <span
                      onDoubleClick={() => handleCaseEdit(reminderId, caseTitle)}
                      style={{ cursor: 'pointer' }}
                    >
                      {caseTitle}
                    </span>
                  )
                }
                style={{ marginBottom: "16px" }}
                actions={[
                  <span key="edit" onClick={() => setEditingCardId(editingCardId === reminderId ? null : reminderId)}>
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
                        <div className="content-section">
                          <div className="checkbox-content">
                            <Checkbox
                              checked={task.completed}
                              onChange={() => handleCheckboxChange(task)}
                              style={{ marginRight: 8 }}
                            />
                            {editingId === taskUniqueId ? (
                              <Input
                                autoFocus
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                onBlur={() => saveEdit({ ...task, content: editValue })}
                                onPressEnter={() => saveEdit({ ...task, content: editValue })}
                                className="edit-input"
                              />
                            ) : (
                              <span
                                className="content-text"
                                style={{ textDecoration: task.completed ? 'line-through' : 'none' }}
                                onDoubleClick={() => handleEdit(task)}
                                title={task.content}
                              >
                                {task.content}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="date-picker-fixed">
                          <DatePicker
                            value={dayjs(task.deadline).isValid() ? dayjs(task.deadline) : null}
                            onChange={(date) => handleDateChange(task.taskid, date)}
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
              </Card>
            </div>
          ))}
        </div>
      </Content>
    </Layout>
  );
};

export default TodoPage;
