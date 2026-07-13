const PhanTrang = ({ trangHienTai, tongSoTrang, onTrangChange }) => {
    return (
        <div className="phantrang-container">
            <button 
                disabled={trangHienTai === 1} 
                onClick={() => onTrangChange(trangHienTai - 1)}
            >Trước</button>
            
            <span>Trang {trangHienTai} / {tongSoTrang}</span>
            
            <button 
                disabled={trangHienTai === tongSoTrang} 
                onClick={() => onTrangChange(trangHienTai + 1)}
            >Sau</button>
        </div>
    );
};
export default PhanTrang;