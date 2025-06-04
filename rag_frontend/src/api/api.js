import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8000',  // 你的后端 API 地址
    timeout: 60000,
});

const getToken = () => {
    const token = localStorage.getItem('token');
    console.log("Token:", token);  // 打印获取的 token
    return token;
};
export const loginUser = async (data) => {
    return api.post('/users/login', data);
};

export const registerUser = async (data) => {
    return api.post('/users/register', data);
};

export const refreshToken = async () => {
    const token = getToken();
    return api.post('/users/refresh', null, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const saveMessage = async (id, question, answer) => {
    const token = getToken();
    const intId = parseInt(id, 10);
    return api.post(`/legalConsultation/chats/${intId}/qa`, {
        question: question,
        answer: answer,
    }, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const newChat = async () => {
    const token = getToken();
    return api.post('/legalConsultation/chats/new', null, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const allHistory = async () => {
    const token = getToken();
    return api.get('/legalConsultation/chats/me', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
    return null;
};

export const changeDiscription = async (id, description) => {
    const token = getToken();
    const intId = parseInt(id, 10);
    return api.patch(`/legalConsultation/chats/${intId}/description`, {
        description: description

    },
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });
};

export const deleteChat = async (id) => {
    const token = getToken();
    const intId = parseInt(id, 10);
    return api.delete(`/legalConsultation/chats/${intId}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
}

export const getChatDetails = async (id) => {
    const token = getToken();
    const intId = parseInt(id, 10);
    return api.get(`/legalConsultation/chats/${intId}/qa`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
}

export const getChatSummary = async (id) => {
    const token = getToken();
    const intId = parseInt(id, 10);
    return api.get(`/legalConsultation/chats/${intId}/summary`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const streamMessage = async (id, question, onChunk) => {
    const token = getToken();
    const intId = parseInt(id, 10);

    const response = await fetch(`http://localhost:8000/legalConsultation/chats/${intId}/answer/stream`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question })  // 而不仅仅是 {question}
    });

    if (!response.body) {
        throw new Error("Response body is empty");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullText = '';

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        fullText += chunk;
        onChunk(chunk);  // 每接收到一段就执行回调（用于前端更新 UI）
    }

    return fullText;
};



export const getCasesDetail = async (collection_name, id) => {
    const token = getToken();
    return api.get('/upload/get_data', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
        params: {
            collection_name,
            id,
        },
    });
};

// Suggest Report 相关 API
export const getAllReports = async () => {
    const token = getToken();
    return api.get('/suggestReport/me', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const getReportTypes = async () => {
    const token = getToken();
    return api.get('/suggestReport/types', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const downloadReport = async (reportid) => {
    const token = getToken();
    return api.get(`/suggestReport/downloadReport/${reportid}`, {
        responseType: 'blob',
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const createReport = async (typeid, chatid) => {
    const token = getToken();
    return api.post(`/suggestReport/${typeid}/new`, { chatid }, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const createReportFromChat = async (typeid, items) => {
    const token = getToken();
    return api.post(
        `/suggestReport/${typeid}/reportCreate`,
        { items },
        {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        }
    );
};

export const getSuggestQaPairs = async (typeid) => {
    const token = getToken();
    return api.get(`/suggestReport/${typeid}/qa`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const streamRagAnswer = async (id, question, onChunk) => {
    const token = getToken();
    const intId = parseInt(id, 10);

    const response = await fetch(`http://localhost:8000/suggestReport/${id}/answer/stream`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question })  // 而不仅仅是 {question}
    });

    if (!response.body) {
        throw new Error("Response body is empty");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullText = '';

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        fullText += chunk;
        onChunk(chunk);  // 每接收到一段就执行回调（用于前端更新 UI）
    }

    return fullText;
};

// Knowledge 相关 API
export const getAllKnowledgeReports = async (
    collection_name,
    page = 1,
    page_size = 10
) => {
    const token = getToken();
    return api.get('/upload/get_dir', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
        params: {
            collection_name,
            page,
            page_size,
        },
    });
};

export const getKnowledgeQaPairs = async (typeid) => {
    const token = getToken();
    return api.get(`/knowledge/${typeid}/me`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const deleteKnowledgeQaItem = async (id) => {
    const token = getToken();
    return api.delete(`/knowledge/${id}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

//Knowledge 上传相关API
export const uploadArticles = async (file) => {
    const token = getToken();
    const formData = new FormData();
    formData.append('file', file);

    return api.post('/upload/upload_articles/', formData, {
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });
};

export const uploadCases = async (file) => {
    const token = getToken();
    const formData = new FormData();
    formData.append('file', file);

    return api.post('/upload/upload_cases/', formData, {
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });
};

export const uploadKnowledge = async (file) => {
    const token = getToken();
    const formData = new FormData();
    formData.append('file', file);

    return api.post('/upload/upload_knowledge/', formData, {
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });
};

export const uploadTemplate = async (file) => {
    const token = getToken();
    const formData = new FormData();
    formData.append('file', file);

    return api.post('/upload/upload_template/', formData, {
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });
};









// Reminder 相关 API

//得到所有的待完成任务

export const getTodoNums = async () => {
    const token = getToken();
    return api.get('/reminder/numReminder', {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });
}

export const getAllTasks = async () => {
    const token = getToken();
    return api.get('/reminder/allTasks', {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });
};


export const updateTask = async (reminderid, taskid, deadline, content) => {
    const token = getToken();
    return api.patch(`/reminder/${reminderid}/${taskid}`, { deadline, content }, {
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });
};


export const getReminderChats = async () => {
    const token = getToken();
    return api.get('/reminder/me', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const createReminderChat = async () => {
    const token = getToken();
    return api.post('/reminder/new', null, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const addQaToReminderChat = async (id, question, answer) => {
    const token = getToken();
    const intId = parseInt(id, 10);
    return api.post(`/reminder/${intId}/qa`, {
        question: question,
        answer: answer,
    }, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const getReminderQaPairs = async (id) => {
    const token = getToken();
    const intId = parseInt(id, 10);
    return api.get(`/reminder/${intId}/qa`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const deleteReminderChat = async (id) => {
    const token = getToken();
    const intId = parseInt(id, 10);
    return api.delete(`/reminder/${intId}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const updateReminderDescription = async (id, description) => {
    const token = getToken();
    const intId = parseInt(id, 10);
    return api.patch(`/reminder/${intId}/description`, { description }, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const streamReminderMessage = async (id, question, onChunk) => {
    const token = getToken();
    const intId = parseInt(id, 10);

    const response = await fetch(`http://localhost:8000/reminder/${intId}/answer/stream`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question })  // 而不仅仅是 {question}
    });

    if (!response.body) {
        throw new Error("Response body is empty");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullText = '';

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        fullText += chunk;
        onChunk(chunk);  // 每接收到一段就执行回调（用于前端更新 UI）
    }

    return fullText;
};

export const createReminder = async (chatid) => {
    const token = getToken();
    return api.post(
        `/reminder/${chatid}/newreminder`,
        {}, // 请求体为空时，传空对象
        {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );
};


export const getReminderTasks = async () => {
    const token = getToken();
    return api.get('/reminder/allTasks', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};
export const getOneReminder = async (reminderid) => {
    const token = getToken();
    return api.get(`/reminder/getreminder/${reminderid}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

// 删除整个 reminder
export const deleteReminder = async (reminderid) => {
    const token = getToken();
    return api.delete(`/reminder/deletereminder/${reminderid}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const deleteTask = async (reminderid, taskid) => {
    const token = getToken();
    return api.delete(`/reminder/deletetask/${reminderid}/${taskid}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const updateTaskDetails = async (reminderid, taskid, data) => {
    const token = getToken();
    return api.patch(`/reminder/edit/${reminderid}`, data, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const modifyTask = async (reminderid, taskid, data) => {
    const token = getToken();
    return api.patch(`/reminder/modifytask/${reminderid}/${taskid}`, data, {
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
    });
};


