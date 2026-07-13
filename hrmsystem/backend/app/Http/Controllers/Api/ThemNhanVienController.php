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
        $validated = $request->validate([
        'hoten' => 'required|string|max:255',
        'ngaysinh' => 'required|date',
        'gioitinh' => 'required|in:Nam,Nữ,Khác',
        'sodienthoai' => 'required|string', // Nhận từ React gửi lên
        'cccd' => 'required|string',
        'phongbanid' => 'required',
        'chucvuid' => 'required',
        'luongcoban' => 'required|numeric',
        'anh' => 'required|array|size:6',
        'anh.*' => 'required|string',
    ]);

        // 1. Lưu thông tin nhân viên
        $nhanVien = Nhanvien::create([
            'manhanvien' => $this->generateMaNV(),
            'hoten' => $validated['hoten'],
            'ngaysinh' => $validated['ngaysinh'],
            'gioitinh' => $validated['gioitinh'],
            'dienthoai' => $validated['sodienthoai'],
            'cccd' => $validated['cccd'],
            'phongbanid' => $validated['phongbanid'],
            'chucvuid' => $validated['chucvuid'],
            'luongcoban' => $validated['luongcoban'],
            'trangthai' => 1,
            'email' => '',
        ]);

        // 2. Xử lý lưu 6 ảnh
        $gocAnh = ['F', 'F2', 'L', 'R', 'U', 'D'];
        $maNV = $nhanVien->manhanvien;
        
        foreach ($validated['anh'] as $index => $base64Image) {
            $imageData = base64_decode(preg_replace('#^data:image/\w+;base64,#i', '', $base64Image));
            $tenFile = $maNV . '_' . $gocAnh[$index] . '.jpg';
            $path = 'imagenhanvien/' . $maNV . '/' . $tenFile;
            Storage::disk('public')->put($path, $imageData);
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