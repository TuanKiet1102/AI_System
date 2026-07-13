const formatWithDots = (value) => {
    const digits = String(value).replace(/\D/g, '');
    return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

const ThongTinCaNhan = ({ data, errors, onChangeField, danhMuc }) => (
    <div className="form-grid">
        <label className="full-width">
            <span className="field-label">Họ tên</span>
            <input
                className={`form-control ${errors.hoten ? 'is-invalid' : ''}`}
                type="text"
                placeholder="Nhập họ tên"
                value={data.hoten}
                onChange={e => onChangeField('hoten', e.target.value)}
            />
            {errors.hoten && <span className="error-text">{errors.hoten}</span>}
        </label>

        <label>
            <span className="field-label">Ngày sinh</span>
            <input
                className={`form-control ${errors.ngaysinh ? 'is-invalid' : ''}`}
                type="date"
                value={data.ngaysinh}
                onChange={e => onChangeField('ngaysinh', e.target.value)}
            />
            {errors.ngaysinh && <span className="error-text">{errors.ngaysinh}</span>}
        </label>

        <label>
            <span className="field-label">Số điện thoại</span>
            <input
                className={`form-control ${errors.sodienthoai ? 'is-invalid' : ''}`}
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="Nhập số điện thoại"
                value={data.sodienthoai}
                onChange={e => onChangeField('sodienthoai', e.target.value.replace(/\D/g, ''))}
            />
            {errors.sodienthoai && <span className="error-text">{errors.sodienthoai}</span>}
        </label>

        <label>
            <span className="field-label">Phòng ban</span>
            <select
                className={`form-control ${errors.phongbanid ? 'is-invalid' : ''}`}
                value={data.phongbanid}
                onChange={e => onChangeField('phongbanid', e.target.value)}
            >
                <option value="">Chọn phòng ban</option>
                {danhMuc.phongBan.map((pb) => (
                    <option key={pb.id} value={pb.id}>{pb.tenphongban}</option>
                ))}
            </select>
            {errors.phongbanid && <span className="error-text">{errors.phongbanid}</span>}
        </label>

        <label>
            <span className="field-label">Chức vụ</span>
            <select
                className={`form-control ${errors.chucvuid ? 'is-invalid' : ''}`}
                value={data.chucvuid}
                onChange={e => onChangeField('chucvuid', e.target.value)}
            >
                <option value="">Chọn chức vụ</option>
                {danhMuc.chucVu.map((cv) => (
                    <option key={cv.id} value={cv.id}>{cv.tenchucvu}</option>
                ))}
            </select>
            {errors.chucvuid && <span className="error-text">{errors.chucvuid}</span>}
        </label>

        <label>
            <span className="field-label">CCCD</span>
            <input
                className={`form-control ${errors.cccd ? 'is-invalid' : ''}`}
                type="text"
                inputMode="numeric"
                maxLength={12}
                placeholder="Nhập CCCD"
                value={data.cccd}
                onChange={e => onChangeField('cccd', e.target.value.replace(/\D/g, ''))}
            />
            {errors.cccd && <span className="error-text">{errors.cccd}</span>}
        </label>

        <label>
            <span className="field-label">Lương cơ bản</span>
            <input
                className={`form-control ${errors.luongcoban ? 'is-invalid' : ''}`}
                type="text"
                placeholder="Ví dụ 5.000.000"
                value={formatWithDots(data.luongcoban)}
                onChange={e => {
            const formatted = formatWithDots(e.target.value);
            onChangeField('luongcoban', formatted);}}
            />
            {errors.luongcoban && <span className="error-text">{errors.luongcoban}</span>}
        </label>
    </div>
);
export default ThongTinCaNhan;