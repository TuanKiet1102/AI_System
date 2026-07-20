<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\Api\NhanVienController;
use App\Http\Controllers\Api\ThemNhanVienController;
use App\Http\Controllers\Api\SuaNhanVienController;
use App\Http\Controllers\Api\PhongBanController;
use App\Http\Controllers\Api\ChucVuController;

Route::post('/login', [AuthController::class, 'login']);
Route::get('/nhanvien', [NhanVienController::class, 'index']);
Route::get('/nhanvien/danhmuc', [NhanVienController::class, 'getFilters']);
Route::post('/nhanvien/them', [ThemNhanVienController::class, 'store']);
Route::get('/nhanvien/checkcccd', [ThemNhanVienController::class, 'checkCccd']);
Route::put('/nhanvien/sua/{id}', [SuaNhanVienController::class, 'update']);
Route::get('/nhanvien/checkcccdupdate', [SuaNhanVienController::class, 'checkCccdForUpdate']);
Route::delete('/nhanvien/xoa/{id}', [NhanVienController::class, 'destroy']);
Route::get('/phongban', [PhongBanController::class, 'index']);
Route::post('/phongban/them', [PhongBanController::class, 'store']);
Route::put('/phongban/sua/{id}', [PhongBanController::class, 'update']);
Route::delete('/phongban/xoa/{id}', [PhongBanController::class, 'destroy']);
Route::get('/chucvu', [ChucVuController::class, 'index']);
Route::post('/chucvu/them', [ChucVuController::class, 'store']);
Route::put('/chucvu/sua/{id}', [ChucVuController::class, 'update']);
Route::delete('/chucvu/xoa/{id}', [ChucVuController::class, 'destroy']);

// Phân hệ chấm công FaceID
use App\Http\Controllers\Api\ChamCongController;
Route::post('/attendance/record', [ChamCongController::class, 'quetMat']);
Route::post('/chamcong/quet-mat', [ChamCongController::class, 'quetMat']);
Route::post('/chamcong/quetmat', [ChamCongController::class, 'quetMat']);
Route::post('/chamcong/dong-ca-tu-dong', [ChamCongController::class, 'dongCaTuDong']);
Route::get('/chamcong/lichsu', [ChamCongController::class, 'history']);
Route::get('/chamcong/ca-nhan', [ChamCongController::class, 'caNhan']);

// Phân hệ tổng hợp công tháng
use App\Http\Controllers\Api\BangCongController;
Route::get('/bangcong/tonghop', [BangCongController::class, 'tongHop']);
Route::get('/bangcong/chitiet-ngay', [BangCongController::class, 'chiTietNgay']);

// Phân hệ tăng ca (Overtime)
use App\Http\Controllers\Api\TangCaController;
Route::get('/tangca/danhsach', [TangCaController::class, 'index']);
Route::put('/tangca/duyet/{id}', [TangCaController::class, 'pheDuyetTangCa']);
Route::post('/tangca/gui', [TangCaController::class, 'gui']);

// Phân hệ cấu hình hệ thống (System Settings)
use App\Http\Controllers\Api\CauHinhController;
Route::get('/cauhinh/hien-tai', [CauHinhController::class, 'hienTai']);
Route::post('/cauhinh/cap-nhat', [CauHinhController::class, 'capNhat']);

// Phân hệ kết toán lương & ngày lễ
use App\Http\Controllers\Api\BangLuongController;
Route::get('/bangluong/tonghop', [BangLuongController::class, 'tongHop']);
Route::get('/bangluong/phieu-luong-ca-nhan', [BangLuongController::class, 'phieuLuongCaNhan']);
Route::get('/bangluong/xuat-doi-soat', [BangLuongController::class, 'xuatDoiSoat']);
Route::get('/bangluong/xuat-doi-soat-excel', [BangLuongController::class, 'xuatDoiSoatExcel']);
Route::post('/bangluong/tinh-toan', [BangLuongController::class, 'tinhToanLuongTuDong']);
Route::post('/bangluong/trinh-duyet', [BangLuongController::class, 'trinhDuyet']);
Route::post('/bangluong/khoa-so', [BangLuongController::class, 'pheDuyetVaKhoaSo']);
Route::get('/ngayle/danhsach', [BangLuongController::class, 'danhSachNgayLe']);
Route::post('/ngayle/them', [BangLuongController::class, 'themNgayLe']);
Route::delete('/ngayle/xoa/{id}', [BangLuongController::class, 'xoaNgayLe']);

// Phân hệ quản lý đơn từ
use App\Http\Controllers\Api\DonNghiController;
Route::post('/donnghi/them', [DonNghiController::class, 'them']);
Route::get('/donnghi/danhsach', [DonNghiController::class, 'index']);
Route::put('/donnghi/duyet/{id}', [DonNghiController::class, 'pheDuyetDonNghi']);

// Phân hệ điều chỉnh lương & thưởng KPI
use App\Http\Controllers\Api\DieuChinhLuongController;
Route::post('/dieuchinhluong/phan-bo-kpi', [DieuChinhLuongController::class, 'phanBoKpi']);
Route::post('/dieuchinhluong/duyet-kpi-hang-loat', [DieuChinhLuongController::class, 'duyetKpiHangLoat']);
Route::get('/dieuchinhluong/danh-sach-cho-duyet', [DieuChinhLuongController::class, 'danhSachChoDuyet']);

// Phân hệ tạm ứng lương
use App\Http\Controllers\Api\TamUngController;
Route::get('/tamung/danhsach', [TamUngController::class, 'index']);
Route::put('/tamung/duyet/{id}', [TamUngController::class, 'pheDuyetTamUng']);
Route::post('/tamung/gui', [TamUngController::class, 'gui']);