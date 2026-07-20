import React from 'react';

const DuyetKpiModal = ({
    show,
    onClose,
    approvalPhongBanId,
    onApprovalPhongBanChange,
    danhSachPhongBan,
    danhSachKpiChoDuyet,
    thang,
    nam,
    onXacNhanPheDuyet
}) => {
    if (!show) return null;
    return (
        <div className="phunenmo">
            <div className="noidungmodal" style={{ maxWidth: '650px', width: '90%' }}>
                <h2>Phê duyệt quỹ thưởng KPI</h2>
                <div style={{ marginTop: '15px' }}>
                    <label className="nhanruong" style={{ display: 'block', marginBottom: '5px' }}>Chọn phòng ban phê duyệt</label>
                    <select
                        className="oform"
                        value={approvalPhongBanId}
                        onChange={e => onApprovalPhongBanChange(e.target.value)}
                    >
                        <option value="">Chọn tất cả phòng ban</option>
                        {danhSachPhongBan.map(pb => (
                            <option key={pb.id} value={pb.id}>{pb.tenphongban}</option>
                        ))}
                    </select>

                    <div style={{ marginTop: '15px', marginBottom: '15px' }}>
                        <label className="nhanruong" style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
                            Danh sách đề xuất thưởng KPI đang chờ duyệt:
                        </label>
                        {danhSachKpiChoDuyet.length === 0 ? (
                            <div style={{ padding: '15px', textAlign: 'center', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', color: '#64748b', fontSize: '13px' }}>
                                Chưa có đề xuất thưởng KPI nào đang chờ duyệt cho tùy chọn này.
                            </div>
                        ) : (
                            <div style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                                    <thead style={{ backgroundColor: '#f8fafc', position: 'sticky', top: 0, zIndex: 1 }}>
                                        <tr>
                                            <th style={{ padding: '8px', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>Nhân viên</th>
                                            <th style={{ padding: '8px', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>Phòng ban</th>
                                            <th style={{ padding: '8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right' }}>Số tiền</th>
                                            <th style={{ padding: '8px', borderBottom: '1px solid #e2e8f0', textAlign: 'left', paddingLeft: '15px' }}>Lý do</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {danhSachKpiChoDuyet.map(item => (
                                            <tr key={item.id}>
                                                <td style={{ padding: '8px', borderBottom: '1px solid #e2e8f0' }}>
                                                    <strong>{item.manhanvien}</strong> - {item.hoten}
                                                </td>
                                                <td style={{ padding: '8px', borderBottom: '1px solid #e2e8f0', color: '#64748b' }}>
                                                    {item.tenphongban}
                                                </td>
                                                <td style={{ padding: '8px', borderBottom: '1px solid #e2e8f0', textAlign: 'right', fontWeight: '600', color: '#166534' }}>
                                                    {Number(item.sotien).toLocaleString()}đ
                                                </td>
                                                <td style={{ padding: '8px', borderBottom: '1px solid #e2e8f0', color: '#475569', paddingLeft: '15px' }}>
                                                    {item.lydo}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                    
                    <p style={{ fontSize: '12px', color: '#64748b', marginTop: '12px', lineHeight: '1.5' }}>
                        * Hành động này sẽ duyệt toàn bộ các khoản thưởng KPI hiển thị ở trên thuộc phòng ban đã chọn trong Tháng {thang}/{nam} chuyển sang trạng thái 'Đã duyệt' để chính thức cộng vào thực lĩnh của nhân viên.
                    </p>

                    <div className="hanhdongmodal" style={{ marginTop: '25px' }}>
                        <button type="button" className="nutphu" onClick={onClose}>Đóng</button>
                        <button 
                            type="button" 
                            className="nutchinh" 
                            style={{ backgroundColor: '#10b981', color: '#fff' }} 
                            onClick={onXacNhanPheDuyet}
                            disabled={danhSachKpiChoDuyet.length === 0}
                        >
                            Xác nhận phê duyệt
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DuyetKpiModal;
