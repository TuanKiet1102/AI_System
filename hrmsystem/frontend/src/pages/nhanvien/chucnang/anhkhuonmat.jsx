import Webcam from 'react-webcam';
import { useRef, useState } from 'react';

const AnhChupKhuonMat = ({ danhSachAnh, onUpdateAnh }) => {
    const webcamRef = useRef(null);
    const [currentGocIndex, setCurrentGocIndex] = useState(null); // Dùng cho chụp đơn lẻ
    const [showBatchCapture, setShowBatchCapture] = useState(false); // Bật popup chụp liên tục
    const [batchIndex, setBatchIndex] = useState(0); // Chỉ số góc đang chụp liên tục
    const [tempImages, setTempImages] = useState([]); // Chứa ảnh chụp tạm thời trong phiên chụp liên tục
    const [failedImages, setFailedImages] = useState({}); // Theo dõi ảnh bị lỗi tải từ server

    const danhSachGoc = ["Chính diện", "Cười tự nhiên", "Nghiêng trái", "Nghiêng phải", "Ngửa nhẹ", "Cúi nhẹ"];

    // Kích hoạt chụp liên tục
    const startBatchCapture = () => {
        setTempImages([...danhSachAnh]);
        setBatchIndex(0);
        setShowBatchCapture(true);
    };

    const handleBatchCapture = () => {
        if (webcamRef.current) {
            const imageSrc = webcamRef.current.getScreenshot();
            const updatedTemp = [...tempImages];
            updatedTemp[batchIndex] = imageSrc;
            setTempImages(updatedTemp);

            if (batchIndex < 5) {
                setBatchIndex(prev => prev + 1);
            } else {
                // Đã chụp xong góc thứ 6
                onUpdateAnh(updatedTemp);
                // Reset errors
                const clearedErrors = {};
                updatedTemp.forEach((img, idx) => {
                    if (img) clearedErrors[idx] = false;
                });
                setFailedImages(prev => ({ ...prev, ...clearedErrors }));
                setShowBatchCapture(false);
            }
        }
    };

    // Chụp đơn lẻ
    const batCamChupGoc = (index) => {
        setCurrentGocIndex(index);
    };

    const chupDonLe = (index) => {
        if (webcamRef.current) {
            const imageSrc = webcamRef.current.getScreenshot();
            const mangAnhMoi = [...danhSachAnh];
            mangAnhMoi[index] = imageSrc;
            onUpdateAnh(mangAnhMoi);
            setFailedImages(prev => ({ ...prev, [index]: false }));
            setCurrentGocIndex(null);
        }
    };

    const xoaAnhGoc = (index) => {
        const mangAnhMoi = [...danhSachAnh];
        mangAnhMoi[index] = null;
        onUpdateAnh(mangAnhMoi);
        setFailedImages(prev => ({ ...prev, [index]: false }));
    };

    const handleImageError = (index) => {
        setFailedImages(prev => ({ ...prev, [index]: true }));
    };

    return (
        <div className="khusuaanh">
            {/* Nút chụp liên tục hàng loạt */}
            <button 
                type="button" 
                className="nutchuplientuc" 
                onClick={startBatchCapture}
            >
                📷 Chụp liên tục 6 góc (Khuyên dùng)
            </button>

            {/* Popup Chụp liên tục 6 góc */}
            {showBatchCapture && (
                <div className="phuwebcam">
                    <div className="khungpopupwebcam">
                        <div className="daupopupwebcam">
                            <h4>Chụp ảnh khuôn mặt hàng loạt</h4>
                            <span style={{ fontSize: '13px', color: '#94a3b8' }}>
                                Góc {batchIndex + 1}/6
                            </span>
                        </div>

                        <div className="noidungpopupwebcam">
                            {/* Webcam feed */}
                            <div className="phanquaywebcam">
                                <Webcam 
                                    audio={false} 
                                    ref={webcamRef} 
                                    screenshotFormat="image/jpeg" 
                                    width={380} 
                                />
                                <div style={{ textAlign: 'center', marginTop: '5px' }}>
                                    Hướng dẫn: Hãy hướng mặt theo tư thế <strong style={{ color: '#38bdf8', fontSize: '16px' }}>"{danhSachGoc[batchIndex]}"</strong>
                                </div>
                            </div>

                            {/* Sidebar tiến trình */}
                            <div className="phanhongdanwebcam">
                                <h5>Tiến trình</h5>
                                {danhSachGoc.map((goc, idx) => {
                                    let stepClass = "chomay";
                                    let icon = idx + 1;
                                    if (idx === batchIndex) {
                                        stepClass = "hoatdong";
                                    } else if (idx < batchIndex) {
                                        stepClass = "hoanthanh";
                                        icon = "✓";
                                    }

                                    return (
                                        <div key={idx} className={`buocchupgoc ${stepClass}`}>
                                            <span className="bieutongbuoc">{icon}</span>
                                            <span>{goc}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="chanpopupwebcam">
                            <button 
                                type="button" 
                                className="nutphu" 
                                onClick={() => setShowBatchCapture(false)}
                            >
                                Hủy bỏ
                            </button>
                            <button 
                                type="button" 
                                className="nutchinh" 
                                onClick={handleBatchCapture}
                            >
                                Chụp hình
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Popup Chụp đơn lẻ */}
            {currentGocIndex !== null && (
                <div className="phuwebcam">
                    <div className="popupwebcamdonle" style={{ maxWidth: '360px', padding: '20px' }}>
                        <p>Đang chụp riêng góc: <strong>{danhSachGoc[currentGocIndex]}</strong></p>
                        <Webcam audio={false} ref={webcamRef} screenshotFormat="image/jpeg" width={320} style={{ borderRadius: '8px' }} />
                        <div style={{ marginTop: '12px', textAlign: 'center' }}>
                            <button type="button" className="nutchinh" onClick={() => chupDonLe(currentGocIndex)}>Xác nhận chụp</button>
                            <button type="button" className="nutphu" style={{ marginLeft: '10px' }} onClick={() => setCurrentGocIndex(null)}>Hủy</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Lưới 6 ảnh */}
            <div className="luoianh6goc">
                {danhSachGoc.map((gocTen, index) => {
                    const srcAnh = danhSachAnh[index];
                    const isFailed = failedImages[index];
                    const hasPhoto = srcAnh && !isFailed;

                    const linkHienThi = srcAnh && srcAnh.startsWith('data:image')
                        ? srcAnh
                        : `http://127.0.0.1:8000/storage/imagenhanvien/${srcAnh}?t=${new Date().getTime()}`;

                    return (
                        <div key={index} className="khunganhgoc">
                            <span>{gocTen}</span>

                            {hasPhoto ? (
                                <div className="bocanh">
                                    <img 
                                        src={linkHienThi} 
                                        alt={gocTen} 
                                        onError={() => handleImageError(index)}
                                    />
                                    <button
                                        type="button"
                                        className="nutxoaanh"
                                        onClick={() => xoaAnhGoc(index)}
                                        title="Xóa ảnh góc này"
                                    >
                                        &times;
                                    </button>
                                </div>
                            ) : (
                                <div className="khungtrong">
                                    <button 
                                        type="button" 
                                        className="nutsmallchup" 
                                        onClick={() => batCamChupGoc(index)}
                                    >
                                        + Chụp ảnh
                                    </button>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default AnhChupKhuonMat;