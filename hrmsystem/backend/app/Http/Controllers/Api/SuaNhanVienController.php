<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Nhanvien;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class SuaNhanVienController extends Controller
{
    public function update(Request $request, $id)
    {
        $this->checkRoleCode($request, ['GD', 'TP_HR']);

        $nhanVien = Nhanvien::with('chucvu')->findOrFail($id);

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

        $maChucVuNhanVienSua = $nhanVien->chucvu ? $nhanVien->chucvu->machucvu : '';
        $chucVuMoiObj = \App\Models\Chucvu::find($request->input('chucvuid'));
        $maChucVuMoi = $chucVuMoiObj ? $chucVuMoiObj->machucvu : '';

        if ((in_array($maChucVuNhanVienSua, ['GD', 'TP_HR']) || in_array($maChucVuMoi, ['GD', 'TP_HR'])) && $currentRoleCode !== 'GD') {
            return response()->json([
                'message' => 'Bạn không có quyền chỉnh sửa nhân sự hoặc đổi chức vụ sang cấp Giám Đốc hoặc Trưởng Phòng Nhân Sự.'
            ], 403);
        }

        $validated = $request->validate([
            'hoten' => 'required|string|max:255',
            'ngaysinh' => 'required|date',
            'gioitinh' => 'required|in:Nam,Nữ,Khác',
            'sodienthoai' => 'required|string',
            'cccd' => 'required|string',
            'phongbanid' => 'required',
            'chucvuid' => 'required',
            'luongcoban' => 'required|numeric',
            'hesoluong' => 'required|numeric',
            'trangthai' => 'required|in:0,1',
            'ngayvaolam' => 'required|date',
            'anh' => 'nullable|array|size:6',
            'anh.*' => 'required|string',
        ]);

        // Kiểm tra CCCD trùng lặp ngoại trừ nhân viên hiện tại đang sửa
        $cccdExists = Nhanvien::where('cccd', $validated['cccd'])
            ->where('id', '!=', $id)
            ->exists();

        if ($cccdExists) {
            return response()->json(['message' => 'Số CCCD này đã tồn tại trong hệ thống.'], 422);
        }

        // Cập nhật thông tin nhân viên
        $nhanVien->update([
            'hoten' => $validated['hoten'],
            'ngaysinh' => $validated['ngaysinh'],
            'gioitinh' => $validated['gioitinh'],
            'dienthoai' => $validated['sodienthoai'],
            'cccd' => $validated['cccd'],
            'phongbanid' => $validated['phongbanid'],
            'chucvuid' => $validated['chucvuid'],
            'luongcoban' => $validated['luongcoban'],
            'hesoluong' => $validated['hesoluong'],
            'trangthai' => $validated['trangthai'],
            'ngayvaolam' => $validated['ngayvaolam'],
        ]);

        // Cập nhật vai trò (vaitroid) trong tài khoản liên kết (nếu có)
        if ($nhanVien->taikhoanid) {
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

            \App\Models\Taikhoan::where('id', $nhanVien->taikhoanid)->update([
                'vaitroid' => $vaitroid
            ]);
        }

        // Xử lý cập nhật ảnh (chỉ lưu đè các ảnh chụp mới dưới dạng base64)
        if (!empty($validated['anh'])) {
            $gocAnh = ['F', 'F2', 'L', 'R', 'U', 'D'];
            $maNV = $nhanVien->manhanvien;
            $directory = 'imagenhanvien/' . $maNV;

            foreach ($validated['anh'] as $index => $imageVal) {
                if (str_starts_with($imageVal, 'data:image')) {
                    $imageData = base64_decode(preg_replace('#^data:image/\w+;base64,#i', '', $imageVal));
                    $tenFile = $maNV . '_' . $gocAnh[$index] . '.jpg';
                    $path = $directory . '/' . $tenFile;
                    Storage::disk('public')->put($path, $imageData);
                }
            }
            
            // Gọi AI Server để trích xuất lại vector nếu có ảnh mới
            try {
                \Illuminate\Support\Facades\Http::timeout(5)->get('http://127.0.0.1:5174/api/reload-dataset');
            } catch (\Exception $e) {
                \Illuminate\Support\Facades\Log::warning('AI Server is unreachable: ' . $e->getMessage());
            }
        }

        return response()->json([
            'message' => 'Cập nhật nhân viên thành công',
            'manv' => $nhanVien->manhanvien
        ], 200);
    }

    public function checkCccdForUpdate(Request $request)
    {
        try {
            $cccd = $request->query('cccd');
            $id = $request->query('id');

            // Kiểm tra sự tồn tại của CCCD ngoại trừ nhân viên đang sửa
            $exists = Nhanvien::where('cccd', $cccd)
                ->where('id', '!=', $id)
                ->exists();

            return response()->json(['exists' => $exists]);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }
}
