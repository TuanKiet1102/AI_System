import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './cauhinh.css';

const DinhMucThuongPhat = () => {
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
        tylebhtn: 1.0,
        lamtrontienthuclinh: 'donvi',
        phuongthuclamtrontien: 'tudong',
        thapphangiatritrunggian: 2
    });

    const taiCauHinh = async () => {
        try {
            setFetching(true);
            const res = await axios.get('http://127.0.0.1:8000/api/cauhinh/hien-tai');
            if (res.data) {
                setFormData({
                    giovaoca: res.data.giovaoca ?? '08:00',
                    gioraca: res.data.gioraca ?? '17:00',
                    thoidiemanhan: res.data.thoidiemanhan ?? 5,
                    checkouttoida: res.data.checkouttoida ?? '23:30',
                    otngaythuong: res.data.otngaythuong ?? 1.5,
                    otchunhat: res.data.otchunhat ?? 2.0,
                    otngayle: res.data.otngayle ?? 3.0,
                    ngaycongchuan: res.data.ngaycongchuan ?? 26,
                    tylebhxh: res.data.tylebhxh ?? 8.0,
                    tylebhyt: res.data.tylebhyt ?? 1.5,
                    tylebhtn: res.data.tylebhtn ?? 1.0,
                    lamtrontienthuclinh: res.data.lamtrontienthuclinh ?? 'donvi',
                    phuongthuclamtrontien: res.data.phuongthuclamtrontien ?? 'tudong',
                    thapphangiatritrunggian: res.data.thapphangiatritrunggian ?? 2
                });
            }
        } catch (err) {
            console.error("Lỗi tải cấu hình thưởng phạt:", err);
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
        setLoading(true);
        try {
            await axios.post('http://127.0.0.1:8000/api/cauhinh/cap-nhat', formData);
            alert("Lưu định mức thưởng, phạt, OT và quy tắc làm tròn thành công!");
            taiCauHinh();
        } catch (err) {
            alert("Lỗi lưu cấu hình: " + (err?.response?.data?.message || err.message));
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return <div style={{ padding: '20px', textAlign: 'center' }}>Đang tải tham số cấu hình...</div>;
    }

    return (
        <div style={{ padding: '20px' }}>
            <h1 style={{ color: '#1e293b', marginBottom: '20px' }}>Thưởng phạt & OT</h1>
            <div className="card-bangcong-container">
                <h3 style={{ color: '#0f172a', marginBottom: '15px' }}>Định mức Phạt & Hệ số Tăng ca</h3>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
                        <div>
                            <label className="nhanruong">Hệ số làm thêm giờ - Ngày thường</label>
                            <input
                                type="number"
                                className="oform"
                                name="otngaythuong"
                                value={formData.otngaythuong}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div>
                            <label className="nhanruong">Hệ số làm thêm giờ - Ngày chủ nhật</label>
                            <input
                                type="number"
                                step="0.1"
                                className="oform"
                                name="otchunhat"
                                value={formData.otchunhat}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div>
                            <label className="nhanruong">Hệ số làm thêm giờ - Ngày Lễ/Tết</label>
                            <input
                                type="number"
                                step="0.1"
                                className="oform"
                                name="otngayle"
                                value={formData.otngayle}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <h3 style={{ color: '#0f172a', marginTop: '25px', marginBottom: '15px' }}>Cấu hình làm tròn & Quy đổi</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
                        <div>
                            <label className="nhanruong">Quy tắc làm tròn Thực lĩnh</label>
                            <select
                                className="oform"
                                name="lamtrontienthuclinh"
                                value={formData.lamtrontienthuclinh}
                                onChange={handleChange}
                                required
                            >
                                <option value="donvi">Làm tròn đến hàng đơn vị (Ví dụ: 1.234đ)</option>
                                <option value="chuc">Làm tròn đến hàng chục (Ví dụ: 1.230đ hoặc 1.240đ)</option>
                                <option value="khong">Không làm tròn (Giữ nguyên số lẻ từ Database)</option>
                            </select>
                        </div>
                        <div>
                            <label className="nhanruong">Phương thức làm tròn</label>
                            <select
                                className="oform"
                                name="phuongthuclamtrontien"
                                value={formData.phuongthuclamtrontien}
                                onChange={handleChange}
                                required
                            >
                                <option value="tudong">Làm tròn tự động (Dưới 0.5 làm tròn xuống, từ 0.5 làm tròn lên)</option>
                                <option value="len">Làm tròn lên (Có lợi cho người lao động - Ceil)</option>
                            </select>
                        </div>
                        <div>
                            <label className="nhanruong">Số thập phân giữ lại khi quy đổi đơn giá</label>
                            <input
                                type="number"
                                min="0"
                                max="5"
                                className="oform"
                                name="thapphangiatritrunggian"
                                value={formData.thapphangiatritrunggian}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                        <button type="submit" className="nutchinh" disabled={loading}>
                            {loading ? 'Đang lưu...' : 'Lưu cấu hình'}
                        </button>
                        <button type="button" className="btn-action-primary" style={{ backgroundColor: '#64748b', borderColor: '#64748b' }} onClick={handleReset}>
                            Hủy thay đổi
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default DinhMucThuongPhat;
