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

        return response()->json($query->get());
    }
    public function getFilters() {
    return response()->json([
        'phongban' => \App\Models\Phongban::all(),
        'chucvu' => \App\Models\Chucvu::all()
    ]);
}
}