import { useState } from 'react';
import axios from 'axios';

const SuaPhongBan = ({ pbData, onClose, refreshData }) => {
    const [tenPhongBan, setTenPhongBan] = useState(pbData.tenphongban || '');
    const [error, setError] = useState('');
    const [globalError, setGlobalError] = useState('');

    const handleInputChange = (value) => {
        setTenPhongBan(value);
        setError(!value.trim() ? 'Tên phòng ban không được để trống.' : '');
    };

    const handleSave = async () => {
        if (!tenPhongBan.trim()) {
            setError('Tên phòng ban không được để trống.');
            return;
        }

        try {
            await axios.put(`http://127.0.0.1:8000/api/phongban/sua/${pbData.id}`, { tenphongban: tenPhongBan });
            refreshData();
            onClose();
        } catch (err) {
            setGlobalError(err?.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại.');
        }
    };

    return (
        <div className="phunenmo">
            <div className="noidungmodal" style={{ maxWidth: '450px' }}>
                <h2>Chỉnh sửa phòng ban</h2>
                
                {globalError && <div className="loiform loichung" style={{ marginTop: '10px' }}>{globalError}</div>}
                
                <div style={{ marginTop: '20px', width: '100%' }} className="nhomform">
                    <span className="nhanruong">Tên phòng ban</span>
                    <input 
                        type="text"
                        className={`oform ${error ? 'loinhap' : ''}`}
                        placeholder="Ví dụ: Kinh Doanh, Nhân Sự..."
                        value={tenPhongBan}
                        onChange={(e) => handleInputChange(e.target.value)}
                    />
                    {error && <span className="chuloi">{error}</span>}
                    <small style={{ color: '#7f8c8d', marginTop: '5px', display: 'block' }}>
                        * Mã phòng ban sẽ được hệ thống tự động tạo từ ký tự viết tắt.
                    </small>
                </div>

                <div className="hanhdongmodal" style={{ marginTop: '25px' }}>
                    <button type="button" className="nutphu" onClick={onClose}>Đóng</button>
                    <button type="button" className="nutchinh" onClick={handleSave}>Hoàn tất</button>
                </div>
            </div>
        </div>
    );
};

export default SuaPhongBan;
