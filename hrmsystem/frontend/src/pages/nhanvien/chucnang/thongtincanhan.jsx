import { useState } from 'react';

const formatWithDots = (value) => {
    if (!value) return '';
    const digits = String(value).replace(/\D/g, '');
    return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

const SalaryInput = ({ value, onChange, error }) => {
    const [focused, setFocused] = useState(false);

    // Xử lý khi gõ: chỉ lưu số thuần túy (lọc toàn bộ chữ/ký tự đặc biệt)
    const handleChange = (e) => {
        const rawValue = String(e.target.value).replace(/\D/g, '');
        onChange(rawValue);
    };

    // Khi focus: hiển thị số thuần túy. Khi blur: định dạng có dấu phân cách.
    const displayValue = focused ? value : formatWithDots(value);

    return (
        <input
            type="text"
            className={`oform ${error ? 'loinhap' : ''}`}
            placeholder="Ví dụ 5000000"
            value={displayValue}
            onChange={handleChange}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
        />
    );
};

const ThongTinCaNhan = ({ data, errors, onChangeField, danhMuc, isEdit = false }) => (
    <div className="luoiform">
        {/* 1. Họ tên */}
        <label className={isEdit ? "" : "rongtoanbo"}>
            <span className="nhanruong">Họ tên</span>
            <input
                className={`oform ${errors.hoten ? 'loinhap' : ''}`}
                type="text"
                placeholder="Nhập họ tên"
                value={data.hoten || ''}
                onChange={e => onChangeField('hoten', e.target.value)}
            />
            {errors.hoten && <span className="chuloi">{errors.hoten}</span>}
        </label>

        {/* 2. Giới tính */}
        <label>
            <span className="nhanruong">Giới tính</span>
            <select
                className="oform"
                value={data.gioitinh || 'Nam'}
                onChange={e => onChangeField('gioitinh', e.target.value)}
            >
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
                <option value="Khác">Khác</option>
            </select>
        </label>

        {/* 3. Ngày sinh */}
        <label>
            <span className="nhanruong">Ngày sinh</span>
            <input
                className={`oform ${errors.ngaysinh ? 'loinhap' : ''}`}
                type="date"
                value={data.ngaysinh || ''}
                onChange={e => onChangeField('ngaysinh', e.target.value)}
            />
            {errors.ngaysinh && <span className="chuloi">{errors.ngaysinh}</span>}
        </label>

        {/* 4. Số điện thoại */}
        <label>
            <span className="nhanruong">Số điện thoại</span>
            <input
                className={`oform ${errors.sodienthoai ? 'loinhap' : ''}`}
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="Nhập số điện thoại"
                value={data.sodienthoai || ''}
                onChange={e => onChangeField('sodienthoai', e.target.value.replace(/\D/g, ''))}
            />
            {errors.sodienthoai && <span className="chuloi">{errors.sodienthoai}</span>}
        </label>

        {/* 5. CCCD */}
        <label>
            <span className="nhanruong">CCCD</span>
            <input
                className={`oform ${errors.cccd ? 'loinhap' : ''}`}
                type="text"
                inputMode="numeric"
                maxLength={12}
                placeholder="Nhập CCCD"
                value={data.cccd || ''}
                onChange={e => onChangeField('cccd', e.target.value.replace(/\D/g, ''))}
            />
            {errors.cccd && <span className="chuloi">{errors.cccd}</span>}
        </label>

        {/* 6. Phòng ban */}
        <label>
            <span className="nhanruong">Phòng ban</span>
            <select
                className={`oform ${errors.phongbanid ? 'loinhap' : ''}`}
                value={data.phongbanid || ''}
                onChange={e => onChangeField('phongbanid', e.target.value)}
            >
                <option value="">Chọn phòng ban</option>
                {danhMuc.phongBan.map((pb) => (
                    <option key={pb.id} value={pb.id}>{pb.tenphongban}</option>
                ))}
            </select>
            {errors.phongbanid && <span className="chuloi">{errors.phongbanid}</span>}
        </label>

        {/* 7. Chức vụ */}
        <label>
            <span className="nhanruong">Chức vụ</span>
            <select
                className={`oform ${errors.chucvuid ? 'loinhap' : ''}`}
                value={data.chucvuid || ''}
                onChange={e => onChangeField('chucvuid', e.target.value)}
            >
                <option value="">Chọn chức vụ</option>
                {(() => {
                    const curUser = JSON.parse(localStorage.getItem('user'));
                    const curRoleCode = curUser?.nhanvien?.chucvu?.machucvu || (Number(curUser?.vaitroid) === 1 ? 'GD' : '');
                    return danhMuc.chucVu
                        .filter((cv) => {
                            if (curRoleCode === 'TP_HR') {
                                return cv.machucvu !== 'GD' && cv.machucvu !== 'TP_HR';
                            }
                            return true;
                        })
                        .map((cv) => (
                            <option key={cv.id} value={cv.id}>{cv.tenchucvu}</option>
                        ));
                })()}
            </select>
            {errors.chucvuid && <span className="chuloi">{errors.chucvuid}</span>}
        </label>

        {/* 8. Ngày vào làm */}
        <label>
            <span className="nhanruong">Ngày vào làm</span>
            <input
                className={`oform ${errors.ngayvaolam ? 'loinhap' : ''}`}
                type="date"
                value={data.ngayvaolam || ''}
                onChange={e => onChangeField('ngayvaolam', e.target.value)}
            />
            {errors.ngayvaolam && <span className="chuloi">{errors.ngayvaolam}</span>}
        </label>

        {/* 9. Lương cơ bản */}
        <label className="nhomform">
            <span className="nhanruong">Lương cơ bản</span>
            <SalaryInput
                value={data.luongcoban}
                onChange={(val) => onChangeField('luongcoban', val)}
                error={errors.luongcoban}
            />
            {errors.luongcoban && <span className="chuloi">{errors.luongcoban}</span>}
        </label>

        {/* 10. Hệ số lương */}
        <label>
            <span className="nhanruong">Hệ số lương</span>
            <input
                className={`oform ${errors.hesoluong ? 'loinhap' : ''}`}
                type="number"
                step="0.01"
                placeholder="Ví dụ: 1.00, 1.25..."
                value={data.hesoluong || ''}
                onChange={e => onChangeField('hesoluong', e.target.value)}
            />
            {errors.hesoluong && <span className="chuloi">{errors.hesoluong}</span>}
        </label>

        {/* 11. Trạng thái (chỉ khi sửa) */}
        {isEdit && (
            <label>
                <span className="nhanruong">Trạng thái</span>
                <select
                    className="oform"
                    value={data.trangthai !== undefined ? data.trangthai : 1}
                    onChange={e => onChangeField('trangthai', Number(e.target.value))}
                >
                    <option value={1}>Hoạt động</option>
                    <option value={0}>Ngừng hoạt động</option>
                </select>
            </label>
        )}
    </div>
);

export default ThongTinCaNhan;