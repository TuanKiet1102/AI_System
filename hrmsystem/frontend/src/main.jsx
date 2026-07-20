import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import axios from 'axios'

// Cấu hình axios request interceptor để tự động gửi ID tài khoản và vai trò trong Header
axios.interceptors.request.use(
    (config) => {
        const user = JSON.parse(localStorage.getItem('user'));
        if (user) {
            config.headers['X-Taikhoan-Id'] = user.id;
            config.headers['X-Vaitro-Id'] = user.vaitroid;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
