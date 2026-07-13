import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './login.css';

const Login = () => {
    const [formData, setFormData] = useState({ tendangnhap: '', matkhau: '' });

    const navigate = useNavigate();
    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('http://127.0.0.1:8000/api/login', formData);
            alert("Đăng nhập thành công!");
            console.log(res.data);
            
            localStorage.setItem('user', JSON.stringify(res.data.user));
            
            navigate('/dashboard')
        } catch (error) {
            console.error(error);
            alert("Sai tên đăng nhập hoặc mật khẩu!");
        }
    };

    return (
        <div className="login-wrapper">
            {/* Cột trái: Form */}
            <div className="login-left">
                <div className="login-form-box">
                    <h2>Đăng nhập</h2>
                    <form onSubmit={handleLogin}>
                        <div className="input-group">
                            <label>Tên đăng nhập</label>
                            <input 
                                type="text" 
                                placeholder="Nhập tên tài khoản"
                                onChange={(e) => setFormData({...formData, tendangnhap: e.target.value})} 
                                required
                            />
                        </div>
                        <div className="input-group">
                            <label>Mật khẩu</label>
                            <input 
                                type="password" 
                                placeholder="••••••••"
                                onChange={(e) => setFormData({...formData, matkhau: e.target.value})} 
                                required
                            />
                        </div>
                        <button type="submit" className="login-button">Đăng nhập</button>
                    </form>
                </div>
            </div>

            {/* Cột phải: Thông tin công ty */}
            <div className="login-right">
                <div className="company-logo">
                    <img src="/logo/kn.jpg" alt="K&N Logo" />
                </div>
                <div className="company-info">
                    <h1>Quản lý nhân sự K&N</h1>
                    <p>Giải pháp quản trị nhân sự thông minh.</p>
                </div>
            </div>
        </div>
    );
};

export default Login;