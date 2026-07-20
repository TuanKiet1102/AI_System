import os
import json
import numpy as np
import faiss
from deepface import DeepFace
from cauhinh import DATASET_DIR, MODEL_NAME, DETECTOR_BACKEND

index = faiss.IndexFlatL2(512)
employee_ids = []

def normalize_manifest_path(path: str, dataset_dir: str) -> str:
    normalized = path.replace('\\', '/').lstrip('/')
    if normalized.startswith('face_dataset/'):
        normalized = normalized[len('face_dataset/') :]
    return os.path.normpath(os.path.join(dataset_dir, normalized))


def iter_dataset_files(dataset_dir: str):
    manifest_path = os.path.join(dataset_dir, 'manifest.json')
    if os.path.isfile(manifest_path):
        try:
            with open(manifest_path, 'r', encoding='utf-8') as manifest_file:
                manifest = json.load(manifest_file)

            for employee in manifest.get('employees', []):
                employee_id = employee.get('ma_nhan_vien') or str(employee.get('id', '')).strip()
                if not employee_id:
                    continue
                for sample in employee.get('samples', []):
                    sample_path = sample.get('path') or sample.get('url') or sample.get('file')
                    if not sample_path:
                        continue

                    file_path = normalize_manifest_path(sample_path, dataset_dir)
                    if os.path.isfile(file_path):
                        yield employee_id, file_path
        except Exception as exc:
            print(f'[HRM-AI] Không thể đọc manifest: {exc}')

    for root, _, files in os.walk(dataset_dir):
        for filename in sorted(files):
            if filename.lower().endswith(('.jpg', '.jpeg', '.png', '.bmp', '.webp')):
                full_path = os.path.join(root, filename)
                rel_path = os.path.relpath(full_path, dataset_dir)
                path_parts = rel_path.split(os.sep)
                if len(path_parts) >= 2:
                    employee_id = path_parts[0]
                else:
                    employee_id = os.path.splitext(filename)[0]
                yield employee_id, full_path


def load_data():
    """Tải dữ liệu ảnh mẫu từ thư mục dataset/ hoặc HRM-System face_dataset và build FAISS index."""
    global employee_ids
    employee_ids = []
    index.reset()

    if not os.path.isdir(DATASET_DIR):
        print(f'[HRM-AI] Thu muc dataset khong ton tai: {DATASET_DIR}')
        return

    embeddings = []
    seen = set()
    for employee_id, file_path in iter_dataset_files(DATASET_DIR):
        if not os.path.isfile(file_path) or (employee_id, file_path) in seen:
            continue
        seen.add((employee_id, file_path))

        try:
            json_path = os.path.splitext(file_path)[0] + '.json'
            vector = None

            if os.path.isfile(json_path):
                print(f'[HRM-AI] Nap vector tu cache JSON cho {file_path}')
                try:
                    with open(json_path, 'r', encoding='utf-8') as f:
                        embedding_list = json.load(f)
                    vector = np.array(embedding_list, dtype=np.float32)
                except Exception as json_err:
                    print(f'[HRM-AI] Loi doc file JSON {json_path}: {json_err}. Se thuc hien trich xuat lai.')
                    vector = None

            if vector is None:
                print(f'[HRM-AI] Trich xuat embedding cho {file_path}')
                face_data = DeepFace.represent(
                    img_path=file_path,
                    model_name=MODEL_NAME,
                    enforce_detection=True,
                    detector_backend='mtcnn',
                    align=True,
                )
                if not face_data or not isinstance(face_data, list) or len(face_data) == 0:
                    print(f'[HRM-AI] DeepFace khong tra ve embedding hop le cho {file_path}')
                    continue

                first_face = face_data[0]
                embedding = first_face.get('embedding') if isinstance(first_face, dict) else first_face
                if embedding is None:
                    print(f'[HRM-AI] Khong tim thay truong embedding trong ket qua DeepFace cho {file_path}')
                    continue

                vector = np.array(embedding, dtype=np.float32)
                norm = np.linalg.norm(vector)
                if norm > 0:
                    vector = vector / norm
                
                if vector.shape[0] == 512:
                    try:
                        with open(json_path, 'w', encoding='utf-8') as f:
                            json.dump(vector.tolist(), f)
                        print(f'[HRM-AI] Da luu cache vector ra {json_path}')
                    except Exception as w_err:
                        print(f'[HRM-AI] Khong the luu file JSON {json_path}: {w_err}')

            if vector.shape[0] != 512:
                print(f'[HRM-AI] Embedding khong dung kich thuoc cho {file_path}: {vector.shape}')
                continue

            embeddings.append(vector)
            employee_ids.append(employee_id)
        except Exception as exc:
            print(f'[HRM-AI] Loi khi load anh mau {file_path}: {exc}')

    if embeddings:
        matrix = np.stack(embeddings, axis=0)
        index.add(matrix)
        print(f'[HRM-AI] Da load {len(employee_ids)} nhan vien vao FAISS index tu {DATASET_DIR}.')
    else:
        print(f'[HRM-AI] Chua co embedding hop le trong {DATASET_DIR}.')
