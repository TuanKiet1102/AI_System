import { useState, useEffect } from 'react';
import axios from 'axios';

const BoLocPhongBan = ({ value, onChange, disabled }) => {
    const [phongBans, setPhongBans] = useState([]);

    useEffect(() => {
        const loadPhongBans = async () => {
            try {
                const response = await axios.get('http://127.0.0.1:8000/api/phongban');
                if (Array.isArray(response.data)) {
                    setPhongBans(response.data);
                }
            } catch (error) {
                console.error("Lỗi lấy danh sách phòng ban trong bộ lọc:", error);
            }
        };
        loadPhongBans();
    }, []);

    return (
        <select value={value} onChange={onChange} disabled={disabled} style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', transition: 'border 0.2s' }}>
            <option value="">Tất cả phòng ban</option>
            {phongBans.map((pb) => (
                <option key={pb.id} value={pb.id}>{pb.tenphongban}</option>
            ))}
        </select>
    );
};

export default BoLocPhongBan;
