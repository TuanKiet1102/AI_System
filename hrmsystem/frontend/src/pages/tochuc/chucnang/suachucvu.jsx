import { useState } from 'react';
import axios from 'axios';

const SuaChucVu = ({ cvData, onClose, refreshData }) => {
    const [tenChucVu, setTenChucVu] = useState(cvData.tenchucvu || '');
    const [error, setError] = useState('');
    const [globalError, setGlobalError] = useState('');

    const handleInputChange = (value) => {
        setTenChucVu(value);
        setError(!value.trim() ? 'Tên chức vụ không được để trống.' : '');
    };

    const handleSave = async () => {
        if (!tenChucVu.trim()) {
            setError('Tên chức vụ không được để trống.');
            return;
        }

        try {
            await axios.put(`http://127.0.0.1:8000/api/chucvu/sua/${cvData.id}`, { tenchucvu: tenChucVu });
            refreshData();
            onClose();
        } catch (err) {
            setGlobalError(err?.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại.');
        }
    };

    return (
        <div className="phunenmo">
            <div className="noidungmodal" style={{ maxWidth: '450px' }}>
                <h2>Chỉnh sửa chức vụ</h2>
                
                {globalError && <div className="loiform loichung" style={{ marginTop: '10px' }}>{globalError}</div>}
                
                <div style={{ marginTop: '20px', width: '100%' }} className="nhomform">
                    <span className="nhanruong">Tên chức vụ</span>
                    <input 
                        type="text"
                        className={`oform ${error ? 'loinhap' : ''}`}
                        placeholder="Ví dụ: Giám Đốc, Trưởng Phòng..."
                        value={tenChucVu}
                        onChange={(e) => handleInputChange(e.target.value)}
                    />
                    {error && <span className="chuloi">{error}</span>}
                    <small style={{ color: '#7f8c8d', marginTop: '5px', display: 'block' }}>
                        * Mã chức vụ sẽ được hệ thống tự động tạo từ ký tự viết tắt.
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

export default SuaChucVu;
