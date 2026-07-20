import { useState, useEffect } from 'react';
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
        default: return '';
    }
};

const SuaNhanVien = ({ onClose, refreshData, danhMuc, nhanVienData }) => {
    // Khởi tạo state trực tiếp từ props để ngăn chặn việc rung/lệch giao diện khi render lần đầu
    const [formData, setFormData] = useState(() => {
        if (nhanVienData) {
            const mangAnhBanDau = nhanVienData.anh_co_san || [null, null, null, null, null, null];

            return {
                hoten: nhanVienData.hoten || '',
                ngaysinh: nhanVienData.ngaysinh || '',
                gioitinh: nhanVienData.gioitinh || 'Nam',
                sodienthoai: nhanVienData.dienthoai || '',
                phongbanid: nhanVienData.phongbanid || '',
                chucvuid: nhanVienData.chucvuid || '',
                cccd: nhanVienData.cccd || '',
                luongcoban: nhanVienData.luongcoban || '',
                hesoluong: nhanVienData.hesoluong !== undefined ? String(nhanVienData.hesoluong) : '1.00',
                ngayvaolam: nhanVienData.ngayvaolam || '',
                trangthai: nhanVienData.trangthai !== undefined ? Number(nhanVienData.trangthai) : 1,
                anh: mangAnhBanDau
            };
        }
        return {
            hoten: '', ngaysinh: '', gioitinh: 'Nam', sodienthoai: '',
            phongbanid: '', chucvuid: '', cccd: '', luongcoban: '', hesoluong: '1.00', ngayvaolam: '', trangthai: 1, anh: [null, null, null, null, null, null]
        };
    });

    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [generalError, setGeneralError] = useState('');

    useEffect(() => {
        if (nhanVienData) {
            const mangAnhBanDau = nhanVienData.anh_co_san || [null, null, null, null, null, null];

            setFormData({
                hoten: nhanVienData.hoten || '',
                ngaysinh: nhanVienData.ngaysinh || '',
                gioitinh: nhanVienData.gioitinh || 'Nam',
                sodienthoai: nhanVienData.dienthoai || '',
                phongbanid: nhanVienData.phongbanid || '',
                chucvuid: nhanVienData.chucvuid || '',
                cccd: nhanVienData.cccd || '',
                luongcoban: nhanVienData.luongcoban || '',
                hesoluong: nhanVienData.hesoluong !== undefined ? String(nhanVienData.hesoluong) : '1.00',
                ngayvaolam: nhanVienData.ngayvaolam || '',
                trangthai: nhanVienData.trangthai !== undefined ? Number(nhanVienData.trangthai) : 1,
                anh: mangAnhBanDau
            });
        }
    }, [nhanVienData]);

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
                const res = await axios.get(`${API_URL}/nhanvien/checkcccdupdate`, {
                    params: { cccd: value, id: nhanVienData.id }
                });
                if (res.data.exists) {
                    fieldError = 'Số CCCD này đã tồn tại ở nhân viên khác.';
                }
            } catch (err) {
                console.error("Lỗi check trùng CCCD", err);
            }
        }
        setErrors(prev => ({ ...prev, [name]: fieldError }));
    };

    const handleSave = async () => {
        setGeneralError('');

        const hasErrors = Object.values(errors).some(err => err !== '');
        if (hasErrors) {
            setGeneralError('Vui lòng sửa các lỗi thông tin trước khi lưu.');
            return;
        }

        const thieuAnh = formData.anh.some(img => img === null);
        if (thieuAnh) {
            setGeneralError('Cần chụp đầy đủ cả 6 góc ảnh khuôn mặt.');
            return;
        }

        const luongThucTe = Number(String(formData.luongcoban).replace(/\D/g, '')) || 0;

        const payload = {
            ...formData,
            sodienthoai: normalizeDigits(formData.sodienthoai),
            cccd: normalizeDigits(formData.cccd),
            phongbanid: Number(formData.phongbanid),
            chucvuid: Number(formData.chucvuid),
            luongcoban: luongThucTe,
            hesoluong: Number(formData.hesoluong) || 0,
            trangthai: Number(formData.trangthai),
        };

        try {
            setLoading(true);
            await axios.put(`${API_URL}/nhanvien/sua/${nhanVienData.id}`, payload);
            refreshData();
            onClose();
        } catch (err) {
            setGeneralError(err?.response?.data?.message || 'Cập nhật nhân viên thất bại.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="phunenmo">
            <div className="noidungmodal" style={{ maxWidth: '1050px', width: '95%' }}>
                <h2>Chỉnh sửa nhân viên</h2>
                {generalError && <div className="loiform loichung">{generalError}</div>}

                <div className="suanhanvienbody" style={{ display: 'flex', gap: '30px', marginTop: '15px' }}>
                    <div style={{ flex: 1.2 }}>
                        <h3 style={{ marginBottom: '10px', fontSize: '16px' }}>Thông tin cơ bản</h3>
                        <ThongTinCaNhan 
                            data={formData} 
                            errors={errors} 
                            onChangeField={handleFieldChange} 
                            danhMuc={danhMuc} 
                            isEdit={true} 
                        />
                    </div>

                    <div style={{ flex: 1, borderLeft: '1px solid #eee', paddingLeft: '25px' }}>
                        <h3 style={{ marginBottom: '10px', fontSize: '16px' }}>Hình ảnh khuôn mặt xác thực</h3>
                        <AnhChupKhuonMat
                            danhSachAnh={formData.anh}
                            onUpdateAnh={(mangAnhMoi) => setFormData({ ...formData, anh: mangAnhMoi })}
                        />
                    </div>
                </div>

                <div className="hanhdongmodal" style={{ marginTop: '25px' }}>
                    <button type="button" className="nutphu" onClick={onClose} disabled={loading}>Đóng</button>
                    <button type="button" className="nutchinh" onClick={handleSave} disabled={loading}>
                        {loading ? 'Đang lưu...' : 'Hoàn tất cập nhật'}
                    </button>
                </div>
            </div>
        </div>
    );
};
export default SuaNhanVien;
