import os
import requests
from cauhinh import LARAVEL_ATTENDANCE_API_URL

def sync_attendance_record(image_path: str, employee_id, action: str, message: str, confidence: float | None = None, date: str | None = None):
    if not image_path or not os.path.exists(image_path):
        return {'status': 'error', 'message': 'Thieu anh de luu cham cong'}

    try:
        with open(image_path, 'rb') as image_file:
            files = {'image': ('face.jpg', image_file, 'image/jpeg')}
            data = {
                'employee_id': str(employee_id),
                'type': action,
                'status': 'matched',
                'message': message,
                'confidence': str(confidence if confidence is not None else 0),
                'date': date or os.environ.get('ATTENDANCE_DATE') or '',
            }
            print(f'[HRM-AI] Gui cham cong toi Laravel: {LARAVEL_ATTENDANCE_API_URL} | employee={employee_id} | action={action}')
            response = requests.post(LARAVEL_ATTENDANCE_API_URL, files=files, data=data, timeout=10)
            print(f'[HRM-AI] Laravel response status={response.status_code} body={response.text}')
            response.raise_for_status()
            return response.json()
    except Exception as exc:
        print('[HRM-AI] Khong the gui cham cong ve Laravel')
        return {'status': 'error', 'message': str(exc)}
