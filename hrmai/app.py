from flask import Flask, jsonify, request, render_template, redirect, url_for
from flask_cors import CORS
from werkzeug.utils import secure_filename
import os
os.environ['TF_USE_LEGACY_KERAS'] = '1'
import numpy as np
from deepface import DeepFace

# Import extracted modules (Vietnamese without underscores)
import cauhinh
from cosodulieu import get_employee_name_from_db
from diemdanh import sync_attendance_record
import nhandienkhuonmat

app = Flask(__name__, template_folder='templates')
CORS(app)
app.config['UPLOAD_FOLDER'] = cauhinh.UPLOAD_FOLDER
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)


@app.route('/', methods=['GET'])
def index_route():
    return redirect(url_for('checkin_route'))


@app.route('/checkin', methods=['GET'])
def checkin_route():
    return render_template('checkin.html', action='checkin', action_label='check-in')


@app.route('/checkout', methods=['GET'])
def checkout_route():
    return render_template('checkout.html', action='checkout', action_label='check-out')


@app.route('/api/face-data/recognize', methods=['POST'])
@app.route('/api/face-data/recognize/<action>', methods=['POST'])
def recognize(action='checkin'):
    image_path = None
    normalized_action = (action or 'checkin').lower()
    if normalized_action not in {'checkin', 'checkout'}:
        return jsonify({'status': 'error', 'message': 'Hành động không hợp lệ'}), 400

    action_label = 'check-in' if normalized_action == 'checkin' else 'check-out'
    try:
        if 'image' not in request.files:
            return jsonify({'status': 'error', 'message': 'Thiếu file ảnh'}), 400

        image_file = request.files['image']
        if image_file.filename == '':
            return jsonify({'status': 'error', 'message': 'Tên file ảnh rỗng'}), 400

        filename = secure_filename(image_file.filename)
        image_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        image_file.save(image_path)

        face_data = DeepFace.represent(
            img_path=image_path,
            model_name=cauhinh.MODEL_NAME,
            enforce_detection=True,
            detector_backend='mtcnn',
            align=True,
        )
        if not face_data or not isinstance(face_data, list) or len(face_data) == 0:
            return jsonify({'status': 'error', 'message': 'Không lấy được embedding từ ảnh'}), 500

        first_face = face_data[0]
        embedding = first_face.get('embedding') if isinstance(first_face, dict) else first_face
        if embedding is None:
            return jsonify({'status': 'error', 'message': 'Không tìm thấy embedding trong kết quả DeepFace'}), 500

        vector = np.array(embedding, dtype=np.float32).reshape(1, -1)
        norm = np.linalg.norm(vector)
        if norm > 0:
            vector = vector / norm

        if nhandienkhuonmat.index.ntotal == 0:
            print('[HRM-AI] FAISS index rong, dang load lai du lieu tu dataset...')
            nhandienkhuonmat.load_data()

        if nhandienkhuonmat.index.ntotal == 0:
            return jsonify({'status': 'no_employee', 'message': 'Chưa có dữ liệu nhân viên trong hệ thống'}), 404

        distances, indices = nhandienkhuonmat.index.search(vector, 1)
        distance = float(distances[0][0])
        best_index = int(indices[0][0])

        if best_index < 0 or best_index >= len(nhandienkhuonmat.employee_ids):
            return jsonify({'status': 'error', 'message': 'Không tìm thấy nhân viên phù hợp'}), 500

        employee_id = nhandienkhuonmat.employee_ids[best_index]
        print(f'[HRM-AI] Khoang cach nhan dien={distance:.2f} nguong={cauhinh.THRESHOLD:.2f} cho nhan vien {employee_id}')
        
        # Ghi log chi tiết nhận dạng ra file để dễ dàng dò lỗi từ xa
        try:
            log_file_path = os.path.join(app.config['UPLOAD_FOLDER'], 'recognize_log.txt')
            with open(log_file_path, 'a', encoding='utf-8') as log_f:
                log_f.write(f"Action: {action} | Distance: {distance:.2f} | Best Index: {best_index} | Employee: {employee_id} | Threshold: {cauhinh.THRESHOLD:.2f}\n")
        except Exception as log_err:
            print(f"[HRM-AI] Loi ghi file log: {log_err}")

        if distance <= cauhinh.THRESHOLD:
            attendance_result = sync_attendance_record(
                image_path=image_path,
                employee_id=employee_id,
                action=normalized_action,
                message=f'Nhân viên {employee_id} {action_label} thành công.',
                confidence=1 - (distance / 1000.0),
                date=os.environ.get('ATTENDANCE_DATE') or None,
            )
            # Lấy họ tên nhân viên từ MySQL
            employee_name = get_employee_name_from_db(employee_id)
            
            attendance_status = (attendance_result or {}).get('status', 'matched')
            if attendance_status == 'matched':
                return jsonify({
                    'status': 'matched',
                    'message': f'Nhân viên {employee_name} {action_label} thành công.',
                    'employee_id': employee_id,
                    'employee_name': employee_name,
                    'distance': distance,
                    'action': normalized_action,
                    'attendance': attendance_result,
                }), 200
                
            return jsonify({
                'status': 'warning' if attendance_status == 'warning' else 'error',
                'message': (attendance_result or {}).get('message') or f'Không thể {action_label} do lỗi hệ thống.',
                'employee_id': employee_id,
                'employee_name': employee_name,
                'distance': distance,
                'action': normalized_action,
                'attendance': attendance_result,
            }), 200

        return jsonify({
            'status': 'unmatched',
            'message': f'Không nhận diện được nhân viên để {action_label}.',
            'distance': distance,
            'action': normalized_action,
        }), 200
    except Exception as exc:
        print('[HRM-AI] Loi nhan dien')
        return jsonify({'status': 'error', 'message': 'Loi nhan dien'}), 500
    finally:
        if image_path and os.path.exists(image_path):
            try:
                os.remove(image_path)
            except Exception:
                pass


@app.route('/api/reload-dataset', methods=['GET', 'POST'])
def reload_dataset():
    try:
        nhandienkhuonmat.load_data()
        return jsonify({'status': 'success', 'message': f'Da reload FAISS voi {nhandienkhuonmat.index.ntotal} vector.'}), 200
    except Exception as e:
        return jsonify({'status': 'error', 'message': f'Loi reload: {str(e)}'}), 500


if __name__ == '__main__':
    nhandienkhuonmat.load_data()
    app.run(host='0.0.0.0', port=5174, debug=True)
