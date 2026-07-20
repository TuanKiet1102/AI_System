import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './cauhinh.css';

const CaiDatCaLam = () => {
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [formData, setFormData] = useState({
        giovaoca: '08:00',
        gioraca: '17:00',
        thoidiemanhan: 5,
        checkouttoida: '23:30',
        otngaythuong: 1.5,
        otchunhat: 2.0,
        otngayle: 3.0,
        ngaycongchuan: 26,
        tylebhxh: 8.0,
        tylebhyt: 1.5,
        tylebhtn: 1.0
    });

    const taiCauHinh = async () => {
        try {
            setFetching(true);
            const res = await axios.get('http://127.0.0.1:8000/api/cauhinh/hien-tai');
            if (res.data) {
                const cauHinhMoi = { ...formData };
                Object.keys(res.data).forEach(key => {
                    if (res.data[key] !== null && res.data[key] !== undefined) {
                        cauHinhMoi[key] = res.data[key];
                    }
                });
                setFormData(cauHinhMoi);
            }
        } catch (err) {
            console.error("Lỗi tải cấu hình ca làm việc", err);
        } finally {
            setFetching(false);
        }
    };

    useEffect(() => {
        taiCauHinh();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleReset = () => {
        if (window.confirm("Bạn có chắc chắn muốn hủy mọi thay đổi chưa lưu?")) {
            taiCauHinh();
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            await axios.post('http://127.0.0.1:8000/api/cauhinh/cap-nhat', formData);
            alert('Cập nhật cấu hình ca làm việc và AI thành công!');
        } catch (err) {
            console.error("Lỗi cập nhật cấu hình", err);
            alert(err?.response?.data?.message || 'Cập nhật cấu hình thất bại!');
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <div className="loading-cauhinh">
                <div className="spinner-cauhinh"></div>
                <p>Đang tải dữ liệu ca làm việc...</p>
            </div>
        );
    }

    return (
        <div className="card-bangcong-container" style={{ maxWidth: '900px', margin: '0 auto' }}>
            <div className="tieude-cauhinh">
                <h2>Cấu Hình Ca Làm Việc & Công Nghệ AI</h2>
                <p>Thiết lập thời gian ca chuẩn hành chính, thời gian ân hạn đi muộn và thời điểm tự động kết ca.</p>
            </div>

            <form onSubmit={handleSubmit} className="form-cauhinh-caocap">
                <div className="luoi-input-cauhinh">
                    <div className="o-nhap-lieu">
                        <label>Giờ bắt đầu ca làm việc (Quy chuẩn ca)</label>
                        <input 
                            type="time" 
                            name="giovaoca" 
                            value={formData.giovaoca} 
                            onChange={handleChange} 
                            required 
                        />
                    </div>
                    <div className="o-nhap-lieu">
                        <label>Giờ kết thúc ca làm việc (Hành chính)</label>
                        <input 
                            type="time" 
                            name="gioraca" 
                            value={formData.gioraca} 
                            onChange={handleChange} 
                            required 
                        />
                    </div>
                    <div className="o-nhap-lieu">
                        <label>Thời gian ân hạn đi muộn (phút)</label>
                        <div className="nhom-input-donvi">
                            <input 
                                type="number" 
                                name="thoidiemanhan" 
                                value={formData.thoidiemanhan} 
                                onChange={handleChange} 
                                required 
                            />
                            <span className="nhan-donvi">phút</span>
                        </div>
                    </div>
                    <div className="o-nhap-lieu">
                        <label>Mốc giới hạn tự động cắt ca (Check-out tối đa)</label>
                        <input 
                            type="time" 
                            name="checkouttoida" 
                            value={formData.checkouttoida} 
                            onChange={handleChange} 
                            required 
                        />
                    </div>
                </div>

                <div className="thanh-hanh-dong-cauhinh">
                    <button 
                        type="button" 
                        className="btn-action-outline" 
                        onClick={handleReset} 
                        disabled={loading}
                    >
                        Hủy thay đổi
                    </button>
                    <button 
                        type="submit" 
                        className="btn-action-primary" 
                        style={{ background: '#2563eb' }}
                        disabled={loading}
                    >
                        {loading ? 'Đang lưu...' : 'Áp dụng cấu hình'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CaiDatCaLam;
