import Webcam from 'react-webcam';
import { useRef, useState } from 'react';

const AnhChupKhuonMat = ({ onCapture }) => {
    const webcamRef = useRef(null);
    const [anh, setAnh] = useState([]);
    const danhSachGoc = ["Chính diện", "Cười tự nhiên", "Nghiêng trái", "Nghiêng phải", "Ngửa nhẹ", "Cúi nhẹ"];

    const chupAnh = () => {
        if (anh.length < 6) {
            const imageSrc = webcamRef.current.getScreenshot();
            const danhSachMoi = [...anh, imageSrc];
            setAnh(danhSachMoi);
            onCapture(danhSachMoi);
        }
    };

    return (
        <div className="khu-chup-anh">
            <Webcam audio={false} ref={webcamRef} screenshotFormat="image/jpeg" width={520} />
            <p>Đang chụp góc: <strong>{danhSachGoc[anh.length] || "Đã xong 6 ảnh"}</strong></p>
            <button type="button" onClick={chupAnh} disabled={anh.length >= 6}>
                Chụp ảnh ({anh.length}/6)
            </button>
        </div>
    );
};
export default AnhChupKhuonMat;