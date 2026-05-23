import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

// ─── Request Interceptor: Attach JWT ──────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor: Handle 401 ─────────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Auth Endpoints ───────────────────────────────────────────────────────────
export const authAPI = {
  signup: (data)  => api.post('/auth/signup', data),
  login:  (data)  => api.post('/auth/login', data),
  logout: ()      => api.post('/auth/logout'),
  me:     ()      => api.get('/auth/me'),
};

// ─── Posts Endpoints ──────────────────────────────────────────────────────────
export const postsAPI = {
  getFeed:     (page = 1) => api.get(`/posts/feed?page=${page}&limit=10`),
  getPost:     (id)       => api.get(`/posts/${id}`),
  createPost:  (data)     => api.post('/posts', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updatePost:  (id, data) => api.put(`/posts/${id}`, data),
  deletePost:  (id)       => api.delete(`/posts/${id}`),
  likePost:    (id)       => api.post(`/posts/${id}/like`),
};

// ─── Comments Endpoints ───────────────────────────────────────────────────────
export const commentsAPI = {
  getComments:   (postId, page = 1) => api.get(`/comments/post/${postId}?page=${page}`),
  createComment: (postId, data)     => api.post(`/comments/post/${postId}`, data),
  deleteComment: (id)               => api.delete(`/comments/${id}`),
  likeComment:   (id)               => api.post(`/comments/${id}/like`),
};

// ─── Users Endpoints ──────────────────────────────────────────────────────────
export const usersAPI = {
  getProfile:    (username)  => api.get(`/users/${username}`),
  getUserPosts:  (username, page = 1) => api.get(`/users/${username}/posts?page=${page}`),
  updateProfile: (data)      => api.put('/users/profile/update', data),
  uploadAvatar:  (data)      => api.post('/users/profile/avatar', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  followUser:    (id)        => api.post(`/users/${id}/follow`),
  searchUsers:   (q)         => api.get(`/users/search/query?q=${encodeURIComponent(q)}`),
};

export default api;
