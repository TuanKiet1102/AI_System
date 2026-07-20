// Tải các cấu hình cơ bản từ window hoặc dùng mặc định
const action = window.ACTION_TYPE || 'checkin';
const actionLabel = window.ACTION_LABEL || 'check-in';
const apiEndpoint = `/api/face-data/recognize/${action}`;
const video = document.getElementById('video');
const overlay = document.getElementById('overlay');
const statusTitle = document.getElementById('statusTitle');
const statusDetail = document.getElementById('statusDetail');
const statusBadge = document.getElementById('statusBadge');
const toggleCameraBtn = document.getElementById('toggleCameraBtn');

let scanInterval = null;
let isSending = false;
let lastSendTime = 0;
let cameraOn = false;
const SEND_COOLDOWN_MS = 2500;
const SCAN_DELAY_MS = 100;

function updateStatus(title, detail, badgeType = 'warning') {
  statusTitle.textContent = title;
  statusDetail.textContent = detail;
  
  if (badgeType === 'success') {
    statusBadge.textContent = 'San sang';
  } else if (badgeType === 'error') {
    statusBadge.textContent = 'Loi nhan dien';
  } else {
    statusBadge.textContent = 'Dang quet';
  }
  
  statusBadge.className = `badge ${badgeType}`;
}

async function loadFaceApiModels() {
  updateStatus('Dang tai model Face API...', 'Dang tai model tinyFaceDetector...');
  
  // Thử tải từ local trước để tối ưu hóa tốc độ
  try {
    await faceapi.nets.tinyFaceDetector.loadFromUri('/static/models');
    updateStatus('Model da tai xong', 'Chuan bi mo camera.', 'success');
  } catch (localError) {
    console.warn('[HRM-AI] Khong the tai model tu local, dang thu tai tu CDN...', localError);
    // Nếu local lỗi do lệch file manifest/shard, tự động chuyển sang CDN jsDelivr tốc độ cao
    try {
      const CDN_URL = 'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights';
      await faceapi.nets.tinyFaceDetector.loadFromUri(CDN_URL);
      updateStatus('Model da tai xong (CDN)', 'Chuan bi mo camera.', 'success');
    } catch (cdnError) {
      updateStatus('Khoi tao that bai', 'Khong the tai model: ' + cdnError.message, 'error');
      throw cdnError;
    }
  }
}

async function startCamera() {
  updateStatus('Yeu cau quyen camera...', 'Vui long cho phep truy cap camera.');
  try {
    // Sử dụng cấu hình camera cơ bản giống bản cũ để đảm bảo khả năng tương thích cao nhất
    const stream = await navigator.mediaDevices.getUserMedia({ 
      video: { facingMode: 'user' }, 
      audio: false 
    });
    video.srcObject = stream;
    await video.play();
    resizeOverlay();
    updateStatus('Camera da bat', 'He thong bat dau quet khuon mat moi 100ms.', 'success');
    cameraOn = true;
    toggleCameraBtn.textContent = 'Tat camera';
    startScanLoop();
  } catch (error) {
    updateStatus('Loi camera', 'Khong the mo camera: ' + error.message, 'error');
    stopCamera();
  }
}

function stopCamera() {
  if (scanInterval) {
    clearInterval(scanInterval);
    scanInterval = null;
  }
  const stream = video.srcObject;
  if (stream) {
    stream.getTracks().forEach(track => track.stop());
    video.srcObject = null;
  }
  cameraOn = false;
  toggleCameraBtn.textContent = 'Bat camera';
  
  // Clear canvas overlay
  const ctx = overlay.getContext('2d');
  ctx.clearRect(0, 0, overlay.width, overlay.height);
}

function resizeOverlay() {
  overlay.width = video.videoWidth;
  overlay.height = video.videoHeight;
  overlay.style.width = `${video.clientWidth}px`;
  overlay.style.height = `${video.clientHeight}px`;
}

function drawDetections(detections) {
  const ctx = overlay.getContext('2d');
  ctx.clearRect(0, 0, overlay.width, overlay.height);
  
  ctx.strokeStyle = '#6366f1';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  
  detections.forEach(detection => {
    const { x, y, width, height } = detection.box;
    ctx.strokeRect(x, y, width, height);
    
    // Vẽ thêm 4 góc vuông bo quanh khung nhận dạng để thêm tính chuyên nghiệp
    ctx.fillStyle = '#6366f1';
    const cornerSize = 10;
    // Top Left
    ctx.fillRect(x - 1, y - 1, cornerSize, 3);
    ctx.fillRect(x - 1, y - 1, 3, cornerSize);
    // Top Right
    ctx.fillRect(x + width - cornerSize + 1, y - 1, cornerSize, 3);
    ctx.fillRect(x + width - 2, y - 1, 3, cornerSize);
    // Bottom Left
    ctx.fillRect(x - 1, y + height - 2, cornerSize, 3);
    ctx.fillRect(x - 1, y + height - cornerSize + 1, 3, cornerSize);
    // Bottom Right
    ctx.fillRect(x + width - cornerSize + 1, y + height - 2, cornerSize, 3);
    ctx.fillRect(x + width - 2, y + height - cornerSize + 1, 3, cornerSize);
  });
}

async function captureFaceBlob(box) {
  // Khôi phục logic vẽ canvas động nguyên bản của app để tránh méo ảnh và sai lệch embeddings
  const captureCanvas = document.createElement('canvas');
  const width = Math.max(128, Math.min(512, Math.round(box.width)));
  const height = Math.max(128, Math.min(512, Math.round(box.height)));
  captureCanvas.width = width;
  captureCanvas.height = height;
  
  const ctx = captureCanvas.getContext('2d');
  ctx.drawImage(video, box.x, box.y, box.width, box.height, 0, 0, width, height);
  return new Promise(resolve => captureCanvas.toBlob(resolve, 'image/jpeg', 0.85));
}

async function sendFaceImage(box) {
  if (isSending) return;
  const now = Date.now();
  if (now - lastSendTime < SEND_COOLDOWN_MS) return;
  isSending = true;
  lastSendTime = now;

  updateStatus('Da phat hien khuon mat', 'Dang gui anh nhan dien den API...', 'warning');
  try {
    const blob = await captureFaceBlob(box);
    const formData = new FormData();
    formData.append('image', blob, 'face.jpg');
    
    const response = await fetch(apiEndpoint, { method: 'POST', body: formData });
    const data = await response.json();
    
    if (response.ok && data.status === 'matched') {
      const ten = xoaDauTiengViet(data.employee_name || '');
      updateStatus(`${actionLabel} thanh cong`, `Nhan vien: ${ten} (${data.employee_id || 'N/A'})`, 'success');
    } else if (response.ok && data.status === 'warning') {
      const msg = xoaDauTiengViet(data.message || 'Hanh dong khong duoc phep.');
      updateStatus('Khong cho phep', msg, 'warning');
    } else {
      const msg = xoaDauTiengViet(data.message || 'Khong nhan dien duoc.');
      updateStatus('Loi nhan dien', msg, 'error');
    }
  } catch (error) {
    updateStatus('Loi nhan dien', 'Ket noi API that bai: ' + error.message, 'error');
  } finally {
    isSending = false;
  }
}

// Hàm hỗ trợ loại bỏ dấu tiếng Việt để xuất ra UI theo đúng yêu cầu
function xoaDauTiengViet(str) {
  if (!str) return '';
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, m => (m === 'đ' ? 'd' : 'D'));
}

async function scanFaces() {
  if (!cameraOn || video.readyState < 2) return;
  // Khôi phục giá trị cấu hình TinyFaceDetector gốc để đảm bảo độ nhạy nhận diện tốt nhất
  const detections = await faceapi.detectAllFaces(
    video, 
    new faceapi.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: 0.5 })
  );
  
  drawDetections(detections);
  if (detections.length > 0) {
    await sendFaceImage(detections[0].box);
  }
}

function startScanLoop() {
  if (scanInterval) return;
  scanInterval = setInterval(scanFaces, SCAN_DELAY_MS);
}

toggleCameraBtn.addEventListener('click', async () => {
  if (cameraOn) {
    stopCamera();
  } else {
    await startCamera();
  }
});

window.addEventListener('resize', resizeOverlay);

// Khởi tạo ứng dụng ngay khi load xong script
(async () => {
  try {
    await loadFaceApiModels();
    await startCamera();
  } catch (error) {
    updateStatus('Khoi tao that bai', error.message, 'error');
  }
})();
