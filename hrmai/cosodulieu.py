import os
import pymysql

def get_employee_name_from_db(employee_id):
    env_path = r"d:\LVTN\hrmsystem\backend\.env"
    db_config = {
        'host': '127.0.0.1',
        'port': 3306,
        'user': 'root',
        'password': 'Tuankiet@2004',
        'database': 'dbluong'
    }
    if os.path.exists(env_path):
        try:
            with open(env_path, 'r', encoding='utf-8') as f:
                for line in f:
                    line = line.strip()
                    if not line or line.startswith('#'):
                        continue
                    parts = line.split('=', 1)
                    if len(parts) == 2:
                        key, val = parts[0].strip(), parts[1].strip().strip('\'"')
                        if key == 'DB_HOST':
                            db_config['host'] = val
                        elif key == 'DB_PORT':
                            db_config['port'] = int(val)
                        elif key == 'DB_USERNAME':
                            db_config['user'] = val
                        elif key == 'DB_PASSWORD':
                            db_config['password'] = val
                        elif key == 'DB_DATABASE':
                            db_config['database'] = val
        except Exception as e:
            print(f'[HRM-AI] Loi doc .env: {e}')
    try:
        connection = pymysql.connect(
            host=db_config['host'],
            port=db_config['port'],
            user=db_config['user'],
            password=db_config['password'],
            database=db_config['database'],
            charset='utf8mb4',
            cursorclass=pymysql.cursors.DictCursor,
            connect_timeout=3
        )
        try:
            with connection.cursor() as cursor:
                sql = "SELECT hoten FROM nhanvien WHERE manhanvien = %s LIMIT 1"
                cursor.execute(sql, (employee_id,))
                result = cursor.fetchone()
                if result:
                    return result['hoten']
        finally:
            connection.close()
    except Exception as e:
        print(f'[HRM-AI] Loi ket noi MySQL: {e}')
    return f"Nhan vien {employee_id}"
