import { useState, useEffect } from 'react';
import ThongTinCaNhan from './thongtincanhan';
import AnhChupKhuonMat from './anhkhuonmat';
import axios from 'axios';
import '../chucnangcss/themnhanvien.css';

const API_URL = 'http://127.0.0.1:8000/api';

const normalizeDigits = (value) => String(value).replace(/\D/g, '');

const calculateAge = (birthDate) => {
    if (!birthDate) return 0;
    const today = new Date();
    const dob = new Date(birthDate);
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
        age -= 1;
    }
    return age;
};

const validateField = (name, value) => {
    switch (name) {
        case 'hoten':
            return value.trim() ? '' : 'Vui lòng nhập họ tên.';
        case 'ngaysinh':
            if (!value) return 'Vui lòng chọn ngày sinh.';
            const age = calculateAge(value);
            return (isNaN(age) || age < 18) ? 'Nhân viên phải đủ 18 tuổi trở lên.' : '';
        case 'sodienthoai':
            const phone = normalizeDigits(value);
            return /^0\d{9}$/.test(phone) ? '' : 'Số điện thoại phải đủ 10 số và bắt đầu bằng 0.';
        case 'cccd':
            const cccd = normalizeDigits(value);
            return cccd.length === 12 ? '' : 'CCCD phải là đúng 12 chữ số.';
        case 'phongbanid':
            return value ? '' : 'Vui lòng chọn phòng ban.';
        case 'chucvuid':
            return value ? '' : 'Vui lòng chọn chức vụ.';
        case 'luongcoban':
            const salaryText = normalizeDigits(value);
            return (salaryText && Number(salaryText) < 0) ? 'Lương phải là giá trị không âm.' : '';
        default:
            return '';
    }
};

const ThemNhanVien = ({ onClose, refreshData, danhMuc }) => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({ hoten: '', ngaysinh: '', gioitinh: 'Nam', sodienthoai: '', phongbanid: '', chucvuid: '', cccd: '', luongcoban: '', anh: [] });
    
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [generalError, setGeneralError] = useState(''); 


    const handleFieldChange = async (name, value) => {
        
    setFormData(prev => ({ ...prev, [name]: value }));
    
    let fieldError = validateField(name, value);
    
    // Check trùng CCCD khi nhập đủ 12 số
    if (name === 'cccd' && value.length === 12 && !fieldError) {
        try {
            const res = await axios.get(`${API_URL}/nhanvien/checkcccd`, { params: { cccd: value } });
            if (res.data.exists) {
                fieldError = 'Số CCCD này đã tồn tại trong hệ thống.';
            }
        } catch (err) {
            console.error("Lỗi check trùng CCCD", err);
        }
    }

    setErrors(prev => ({ ...prev, [name]: fieldError }));
};
    const handleNext = () => {
        const newErrors = {};
        Object.keys(formData).forEach(key => {
            if (key !== 'anh' && key !== 'gioitinh') {
                const error = validateField(key, formData[key]);
                if (error) newErrors[key] = error;
            }
        });

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            setGeneralError('Vui lòng sửa các lỗi thông tin trước khi tiếp tục.');
            return;
        }

        setGeneralError('');
        setStep(2);
    };

    const handleSave = async () => {
        setGeneralError('');

        if (step === 2 && (!formData.anh || formData.anh.length < 6)) {
            setGeneralError('Cần chụp đủ 6 ảnh khuôn mặt trước khi hoàn tất.');
            return;
        }

        const payload = {
            ...formData,
            sodienthoai: normalizeDigits(formData.sodienthoai),
            cccd: normalizeDigits(formData.cccd),
            luongcoban: Number(normalizeDigits(formData.luongcoban)) || 0,
        };

        try {
            setLoading(true);

            await axios.post(`${API_URL}/nhanvien/them`, payload); 
            refreshData();
            onClose();
        } catch (err) {
            setGeneralError(err?.response?.data?.message || 'Lưu nhân viên thất bại, thử lại sau.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <h2>{step === 1 ? "Thông tin cá nhân" : "Xác thực khuôn mặt (6 góc)"}</h2>
                {generalError && <div className="form-error global-error">{generalError}</div>}
                
                {step === 1 ? (
                    <ThongTinCaNhan 
                        data={formData} 
                        errors={errors} 
                        onChangeField={handleFieldChange} 
                        danhMuc={danhMuc} 
                    />
                ) : (
                    <AnhChupKhuonMat onCapture={(anh) => setFormData({ ...formData, anh })} />
                )}
                
                <div className="modal-actions">
                    <button type="button" className="btn-secondary" onClick={onClose} disabled={loading}>
                        Đóng
                    </button>
                    {step === 1 ? (
                        <button type="button" className="btn-primary" onClick={handleNext}>
                            Tiếp theo
                        </button>
                    ) : (
                        <>
                            <button type="button" className="btn-secondary" onClick={() => setStep(1)} disabled={loading}>
                                Quay lại
                            </button>
                            <button type="button" className="btn-primary" onClick={handleSave} disabled={loading}>
                                {loading ? 'Đang lưu...' : 'Hoàn tất'}
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};
export default ThemNhanVien;