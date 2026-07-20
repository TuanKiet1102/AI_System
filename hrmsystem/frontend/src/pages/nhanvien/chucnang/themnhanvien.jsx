import { useState } from 'react';
import ThongTinCaNhan from './thongtincanhan';
import AnhChupKhuonMat from './anhkhuonmat';
import axios from 'axios';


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
        case 'hoten': return value.trim() ? '' : 'Vui lòng nhập họ tên.';
        case 'ngaysinh':
            if (!value) return 'Vui lòng chọn ngày sinh.';
            const age = calculateAge(value);
            return (isNaN(age) || age < 18) ? 'Nhân viên phải đủ 18 tuổi trở lên.' : '';
        case 'sodienthoai':
            return /^0\d{9}$/.test(value) ? '' : 'Số điện thoại phải đủ 10 số và bắt đầu bằng 0.';
        case 'cccd': return value.length === 12 ? '' : 'CCCD phải đúng 12 chữ số.';
        case 'phongbanid': return value ? '' : 'Vui lòng chọn phòng ban.';
        case 'chucvuid': return value ? '' : 'Vui lòng chọn chức vụ.';
        case 'luongcoban': return value ? '' : 'Vui lòng nhập lương cơ bản.';
        case 'hesoluong': return value ? '' : 'Vui lòng nhập hệ số lương.';
        case 'ngayvaolam': return value ? '' : 'Vui lòng chọn ngày vào làm.';
        case 'trangthai': return value !== undefined && value !== null && value !== '' ? '' : 'Vui lòng chọn trạng thái.';
        default: return '';
    }
};

const ThemNhanVien = ({ onClose, refreshData, danhMuc }) => {
    const [formData, setFormData] = useState({
        hoten: '', ngaysinh: '', gioitinh: 'Nam', sodienthoai: '',
        phongbanid: '', chucvuid: '', cccd: '', luongcoban: '', hesoluong: '1.00', ngayvaolam: '', trangthai: 1,
        anh: [null, null, null, null, null, null]
    });

    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [generalError, setGeneralError] = useState('');

    const handleFieldChange = async (name, value) => {
        let updateData = { [name]: value };

        if (name === 'chucvuid' && value) {
            const chucVuObj = danhMuc.chucVu.find(cv => String(cv.id) === String(value));
            if (chucVuObj) {
                const nameLower = chucVuObj.tenchucvu.toLowerCase();
                let heSoGoiY = '1.00';
                if (nameLower.includes('trưởng phòng')) heSoGoiY = '1.50';
                else if (nameLower.includes('giám đốc')) heSoGoiY = '2.00';
                else if (nameLower.includes('quản lý')) heSoGoiY = '1.30';
                else if (nameLower.includes('thử việc')) heSoGoiY = '0.85';
                
                updateData.hesoluong = heSoGoiY;
                setErrors(prev => ({ ...prev, hesoluong: '' }));
            }
        }

        setFormData(prev => ({ ...prev, ...updateData }));
        let fieldError = validateField(name, value);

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

    const handleSave = async () => {
        setGeneralError('');

        // Validate basic info
        const newErrors = {};
        Object.keys(formData).forEach(key => {
            if (key !== 'anh' && key !== 'gioitinh') {
                const error = validateField(key, formData[key]);
                if (error) newErrors[key] = error;
            }
        });

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            setGeneralError('Vui lòng điền đầy đủ và sửa các lỗi thông tin trước khi hoàn tất.');
            return;
        }

        // Validate all 6 photos are captured
        const thieuAnh = formData.anh.some(img => img === null);
        if (thieuAnh) {
            setGeneralError('Cần chụp đầy đủ cả 6 góc ảnh khuôn mặt.');
            return;
        }

        const luongThucTe = Number(formData.luongcoban.replace(/\D/g, '')) || 0;

        const payload = {
            ...formData,
            sodienthoai: normalizeDigits(formData.sodienthoai),
            cccd: normalizeDigits(formData.cccd),
            luongcoban: luongThucTe,
            hesoluong: Number(formData.hesoluong) || 0,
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
        <div className="phunenmo">
            <div className="noidungmodal" style={{ maxWidth: '1050px', width: '95%' }}>
                <h2>Thêm nhân viên mới</h2>
                {generalError && <div className="loiform loichung">{generalError}</div>}

                <div className="themnhanvienbody" style={{ display: 'flex', gap: '30px', marginTop: '15px' }}>
                    <div style={{ flex: 1.2 }}>
                        <h3 style={{ marginBottom: '10px', fontSize: '16px' }}>Thông tin cơ bản</h3>
                        <ThongTinCaNhan 
                            data={formData} 
                            errors={errors} 
                            onChangeField={handleFieldChange} 
                            danhMuc={danhMuc} 
                        />
                    </div>

                    <div style={{ flex: 1, borderLeft: '1px solid #eee', paddingLeft: '25px' }}>
                        <h3 style={{ marginBottom: '10px', fontSize: '16px' }}>Hình ảnh khuôn mặt xác thực (6 góc)</h3>
                        <AnhChupKhuonMat 
                            danhSachAnh={formData.anh}
                            onUpdateAnh={(mangAnhMoi) => setFormData({ ...formData, anh: mangAnhMoi })}
                        />
                    </div>
                </div>

                <div className="hanhdongmodal" style={{ marginTop: '25px' }}>
                    <button type="button" className="nutphu" onClick={onClose} disabled={loading}>
                        Đóng
                    </button>
                    <button type="button" className="nutchinh" onClick={handleSave} disabled={loading}>
                        {loading ? 'Đang lưu...' : 'Hoàn tất'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ThemNhanVien;