// api.js
const BASE_URL = 'http://localhost/backend';

const setToken  = (token) => localStorage.setItem('token', token);
const getToken  = ()      => localStorage.getItem('token');
const removeToken = ()    => localStorage.removeItem('token');
const setUser   = (user)  => localStorage.setItem('user', JSON.stringify(user));
const getUser   = ()      => { const u = localStorage.getItem('user'); return u ? JSON.parse(u) : null; };
const removeUser = ()     => localStorage.removeItem('user');

const request = async (method, endpoint, body = null, isFormData = false) => {
    const url     = `${BASE_URL}/${endpoint}`;
    const headers = {};
    const token   = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (!isFormData) headers['Content-Type'] = 'application/json';

    const config = { method, headers };
    if (body) config.body = isFormData ? body : JSON.stringify(body);

    try {
        const response = await fetch(url, config);
        const result   = await response.json();
        return { ...result, statusCode: response.status };
    } catch (error) {
        console.error(`API Error [${method} ${endpoint}]:`, error);
        return {
            success:    false,
            message:    'Could not connect to the server. Please make sure XAMPP is running.',
            data:       null,
            statusCode: 0
        };
    }
};

const auth = {
    register: (formData) => request('POST', 'auth/register', formData, true),

    login: async (email, password) => {
        const result = await request('POST', 'auth/login', { email, password });
        if (result.success && result.data) {
            setToken(result.data.token);
            setUser(result.data.user);
        }
        return result;
    },

    logout: () => { removeToken(); removeUser(); },
    isLoggedIn:     () => !!getToken(),
    getCurrentUser: () => getUser(),
};

const documents = {
    getAll: ()       => request('GET', 'documents'),
    getOne: (docId)  => request('GET', `documents/${docId}`),
};

const requests = {
    getAll: ()              => request('GET', 'requests'),
    getOne: (requestId)     => request('GET', `requests/${requestId}`),
    create: (formData)      => request('POST', 'requests', formData, true),

    updateStatus: (requestId, body) => {
        if (body instanceof FormData) {
            return request('PUT', `requests/${requestId}`, body, true);
        }
        return request('PUT', `requests/${requestId}`, body);
    },
};

const users = {
    // GET /users — returns all staff members for the student staff selector dropdown
    getStaff: () => request('GET', 'users'),

    // GET /users/:id — returns a user's full profile
    getProfile: (userId) => request('GET', `users/${userId}`),

    // PUT /users/:id — updates a user's profile
    updateProfile: (userId, body) => request('PUT', `users/${userId}`, body),
};

const api = {
    auth,
    documents,
    requests,
    users,
    getToken,
    getUser,
};

export default api;