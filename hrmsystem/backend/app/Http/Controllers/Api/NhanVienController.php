<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Nhanvien;
use Illuminate\Http\Request;

class NhanVienController extends Controller
{

    public function index(Request $request)
    {
        // Lấy dữ liệu kèm quan hệ phòng ban và chức vụ[cite: 1]
        $query = Nhanvien::with(['phongBan', 'chucVu']);

        // Bộ lọc tìm kiếm theo tên hoặc mã nhân viên[cite: 1]
        if ($request->has('search') && $request->search != '') {
            $query->where(function ($q) use ($request) {
                $q->where('hoten', 'like', '%' . $request->search . '%')
                  ->orWhere('manhanvien', 'like', '%' . $request->search . '%');
            });
        }

        // Lọc theo phòng ban[cite: 1]
        if ($request->has('phongbanid') && $request->phongbanid != '') {
            $query->where('phongbanid', $request->phongbanid);
        }

        // Lọc theo chức vụ[cite: 1]
        if ($request->has('chucvuid') && $request->chucvuid != '') {
            $query->where('chucvuid', $request->chucvuid);
        }

        $nhanviens = $query->get()->map(function ($nv) {
            $maNV = $nv->manhanvien;
            $gocAnh = ['F', 'F2', 'L', 'R', 'U', 'D'];
            $photos = [];
            foreach ($gocAnh as $goc) {
                $path = 'imagenhanvien/' . $maNV . '/' . $maNV . '_' . $goc . '.jpg';
                if (\Illuminate\Support\Facades\Storage::disk('public')->exists($path)) {
                    $photos[] = $maNV . '/' . $maNV . '_' . $goc . '.jpg';
                } else {
                    $photos[] = null;
                }
            }
            $nv->anh_co_san = $photos;
            return $nv;
        });

        return response()->json($nhanviens);
    }
    public function getFilters() {
        return response()->json([
            'phongban' => \App\Models\Phongban::all(),
            'chucvu' => \App\Models\Chucvu::all()
        ]);
    }

    public function destroy(Request $request, $id)
    {
        $this->checkRole($request, [1]);

        $nhanVien = Nhanvien::findOrFail($id);
        
        // Dọn dẹp thư mục ảnh khuôn mặt của nhân viên
        $maNV = $nhanVien->manhanvien;
        $directory = 'imagenhanvien/' . $maNV;
        if (\Illuminate\Support\Facades\Storage::disk('public')->exists($directory)) {
            \Illuminate\Support\Facades\Storage::disk('public')->deleteDirectory($directory);
        }

        $nhanVien->delete();

        return response()->json(['message' => 'Xóa nhân viên thành công']);
    }
}