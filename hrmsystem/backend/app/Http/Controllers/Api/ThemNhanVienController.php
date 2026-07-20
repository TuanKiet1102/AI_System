<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Nhanvien;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ThemNhanVienController extends Controller
{
    public function store(Request $request)
    {
        $this->checkRoleCode($request, ['GD', 'TP_HR']);

        $chucVuDuocTao = \App\Models\Chucvu::find($request->input('chucvuid'));
        $maChucVuMoi = $chucVuDuocTao ? $chucVuDuocTao->machucvu : '';

        $taikhoanId = $request->header('X-Taikhoan-Id') ?? $request->input('taikhoanid');
        $currentUser = \App\Models\Taikhoan::with('nhanvien.chucvu')->find($taikhoanId);
        $currentRoleCode = 'NV';
        if ($currentUser) {
            if ($currentUser->vaitroid == 1) {
                $currentRoleCode = 'GD';
            } elseif ($currentUser->nhanvien && $currentUser->nhanvien->chucvu) {
                $currentRoleCode = $currentUser->nhanvien->chucvu->machucvu;
            }
        }

        if (in_array($maChucVuMoi, ['GD', 'TP_HR']) && $currentRoleCode !== 'GD') {
            return response()->json([
                'message' => 'Bạn không có quyền tạo nhân sự cấp Giám Đốc hoặc Trưởng Phòng Nhân Sự.'
            ], 403);
        }

        $validated = $request->validate([
        'hoten' => 'required|string|max:255',
        'ngaysinh' => 'required|date',
        'gioitinh' => 'required|in:Nam,Nữ,Khác',
        'sodienthoai' => 'required|string', // Nhận từ React gửi lên
        'cccd' => 'required|string',
        'phongbanid' => 'required',
        'chucvuid' => 'required',
        'luongcoban' => 'required|numeric',
        'hesoluong' => 'required|numeric',
        'ngayvaolam' => 'required|date',
        'trangthai' => 'required|in:0,1',
        'anh' => 'required|array|size:6',
        'anh.*' => 'required|string',
    ]);

        // 1. Lưu thông tin nhân viên
        $maNhanVienMoi = $this->generateMaNV();
        $nhanVien = Nhanvien::create([
            'manhanvien' => $maNhanVienMoi,
            'hoten' => $validated['hoten'],
            'ngaysinh' => $validated['ngaysinh'],
            'gioitinh' => $validated['gioitinh'],
            'dienthoai' => $validated['sodienthoai'],
            'cccd' => $validated['cccd'],
            'phongbanid' => $validated['phongbanid'],
            'chucvuid' => $validated['chucvuid'],
            'luongcoban' => $validated['luongcoban'],
            'hesoluong' => $validated['hesoluong'],
            'ngayvaolam' => $validated['ngayvaolam'],
            'trangthai' => $validated['trangthai'],
            'email' => $maNhanVienMoi . '@hrm.local',
        ]);

        // Xác định vai trò (vaitroid) dựa trên phòng ban và chức vụ
        $phongBan = \App\Models\Phongban::find($validated['phongbanid']);
        $chucVu = \App\Models\Chucvu::find($validated['chucvuid']);

        $tenPhongBan = $phongBan ? mb_strtolower($phongBan->tenphongban, 'UTF-8') : '';
        $tenChucVu = $chucVu ? mb_strtolower($chucVu->tenchucvu, 'UTF-8') : '';

        $vaitroid = 4; // Mặc định: Nhân viên thường

        if (str_contains($tenPhongBan, 'kế toán') || str_contains($tenChucVu, 'kế toán')) {
            $vaitroid = 3; // Kế toán
        } elseif (
            str_contains($tenChucVu, 'quản lý') || 
            str_contains($tenChucVu, 'trưởng phòng') || 
            str_contains($tenChucVu, 'phó phòng') ||
            str_contains($tenChucVu, 'giám đốc')
        ) {
            $vaitroid = 2; // Quản lý / Trưởng phòng
        }

        // Tự động tạo tài khoản: tên đăng nhập là mã nhân viên, mật khẩu mặc định 123456
        $taiKhoan = \App\Models\Taikhoan::create([
            'tendangnhap' => $nhanVien->manhanvien,
            'matkhau' => \Illuminate\Support\Facades\Hash::make('123456'),
            'vaitroid' => $vaitroid,
            'email' => ''
        ]);

        $nhanVien->taikhoanid = $taiKhoan->id;
        $nhanVien->save();

        // 2. Xử lý lưu 6 ảnh
        $gocAnh = ['F', 'F2', 'L', 'R', 'U', 'D'];
        $maNV = $nhanVien->manhanvien;
        
        foreach ($validated['anh'] as $index => $base64Image) {
            $imageData = base64_decode(preg_replace('#^data:image/\w+;base64,#i', '', $base64Image));
            $tenFile = $maNV . '_' . $gocAnh[$index] . '.jpg';
            $path = 'imagenhanvien/' . $maNV . '/' . $tenFile;
            Storage::disk('public')->put($path, $imageData);
        }

        // Gọi AI Server để trích xuất vector khuôn mặt và nạp vào FAISS
        try {
            \Illuminate\Support\Facades\Http::timeout(5)->get('http://127.0.0.1:5174/api/reload-dataset');
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::warning('AI Server is unreachable: ' . $e->getMessage());
        }

        return response()->json(['message' => 'Thêm nhân viên thành công', 'manv' => $maNV], 201);
    }

    private function generateMaNV() {
        $last = Nhanvien::latest('id')->first();
        $id = $last ? $last->id + 1 : 1;
        return 'NV' . str_pad($id, 4, '0', STR_PAD_LEFT);
    }
    // Thêm vào file ThemNhanVienController.php
    public function checkCccd(Request $request)
    {
        try {
            $cccd = $request->query('cccd');
            // Kiểm tra sự tồn tại của CCCD trong bảng nhanvien
            $exists = \App\Models\Nhanvien::where('cccd', $cccd)->exists();
            
            return response()->json(['exists' => $exists]);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }
}