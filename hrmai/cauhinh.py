import os

HRM_SYSTEM_FACE_DATASET_DIR = r"d:\LVTN\hrmsystem\backend\public\storage\imagenhanvien"
LOCAL_DATASET_DIR = os.path.join(os.path.dirname(__file__), 'dataset')
DATASET_DIR = HRM_SYSTEM_FACE_DATASET_DIR
MODEL_NAME = 'Facenet512'
THRESHOLD = float(os.environ.get('HRM_AI_THRESHOLD', '0.60'))
DETECTOR_BACKEND = 'mtcnn'
LARAVEL_ATTENDANCE_API_URL = os.environ.get('LARAVEL_ATTENDANCE_API_URL', 'http://127.0.0.1:8000/api/chamcong/quet-mat')
UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), 'uploads')
