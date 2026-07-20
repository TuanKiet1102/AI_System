import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './cauhinh.css';

const BaoHiemCongChuan = () => {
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
            console.error("Lỗi tải cấu hình bảo hiểm", err);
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
            alert('Cập nhật cấu hình bảo hiểm và công chuẩn thành công!');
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
                <p>Đang tải dữ liệu công chuẩn và bảo hiểm...</p>
            </div>
        );
    }

    return (
        <div className="card-bangcong-container" style={{ maxWidth: '900px', margin: '0 auto' }}>
            <div className="tieude-cauhinh">
                <h2>Cấu Hình Bảo Hiểm & Ngày Công Chuẩn</h2>
                <p>Thiết lập số ngày công chuẩn quy định trong tháng và các tỷ lệ khấu trừ bảo hiểm bắt buộc của nhân sự.</p>
            </div>

            <form onSubmit={handleSubmit} className="form-cauhinh-caocap">
                <div className="luoi-input-cauhinh">
                    <div className="o-nhap-lieu">
                        <label>Số ngày công chuẩn quy định trong tháng</label>
                        <div className="nhom-input-donvi">
                            <input 
                                type="number" 
                                name="ngaycongchuan" 
                                value={formData.ngaycongchuan} 
                                onChange={handleChange} 
                                required 
                            />
                            <span className="nhan-donvi">ngày</span>
                        </div>
                    </div>
                    <div className="o-nhap-lieu">
                        <label>Tỷ lệ đóng Bảo hiểm xã hội (BHXH nhân viên)</label>
                        <div className="nhom-input-donvi">
                            <input 
                                type="number" 
                                step="0.1" 
                                name="tylebhxh" 
                                value={formData.tylebhxh} 
                                onChange={handleChange} 
                                required 
                            />
                            <span className="nhan-donvi">% lương</span>
                        </div>
                    </div>
                    <div className="o-nhap-lieu">
                        <label>Tỷ lệ đóng Bảo hiểm y tế (BHYT nhân viên)</label>
                        <div className="nhom-input-donvi">
                            <input 
                                type="number" 
                                step="0.1" 
                                name="tylebhyt" 
                                value={formData.tylebhyt} 
                                onChange={handleChange} 
                                required 
                            />
                            <span className="nhan-donvi">% lương</span>
                        </div>
                    </div>
                    <div className="o-nhap-lieu">
                        <label>Tỷ lệ đóng Bảo hiểm thất nghiệp (BHTN nhân viên)</label>
                        <div className="nhom-input-donvi">
                            <input 
                                type="number" 
                                step="0.1" 
                                name="tylebhtn" 
                                value={formData.tylebhtn} 
                                onChange={handleChange} 
                                required 
                            />
                            <span className="nhan-donvi">% lương</span>
                        </div>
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

export default BaoHiemCongChuan;
