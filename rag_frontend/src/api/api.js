import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8000',  // 你的后端 API 地址
    timeout: 20000,
});

const getToken = () => {
    const token = localStorage.getItem('token');
    return token;
};

export const loginUser = async (data) => {
    return api.post('/login', data);
};

export const registerUser = async (data) => {
    return api.post('/register', data);
};

export const saveMessage = async (id, question, answer) => {
    const token = getToken();
    const intId = parseInt(id, 10);
    return api.post(`/chats/${intId}/qa`, {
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
    return api.post('/chats/new', null, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const allHistory = async () => {
    const token = getToken();
    return api.get('/chats/me', {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const changeDiscription = async (id, description) => {
    const token = getToken();
    const intId = parseInt(id, 10);
    return api.patch(`/chats/${intId}/description`, {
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
    return api.delete(`/chats/${intId}`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
}

export const getChatDetails = async (id) => {
    const token = getToken();
    const intId = parseInt(id, 10);
    return api.get(`/chats/${intId}/qa`, {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
}

export const streamMessage = async (id, question, onChunk) => {
    const token = getToken();
    const intId = parseInt(id, 10);

    const response = await fetch(`http://localhost:8000/chats/${intId}/answer/stream`, {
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


