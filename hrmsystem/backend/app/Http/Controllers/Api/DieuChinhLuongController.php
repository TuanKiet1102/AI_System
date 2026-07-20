<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Dieuchinhluong;
use App\Models\Nhanvien;
use Illuminate\Http\Request;

class DieuChinhLuongController extends Controller
{
    /**
     * Helper kiểm tra xem kỳ lương tháng/năm đã khóa sổ chưa
     */
    private function isLocked($thang, $nam)
    {
        return \DB::table('bangluong')
            ->where('thang', $thang)
            ->where('nam', $nam)
            ->where('trangthai', 'DaChot')
            ->exists();
    }

    /**
     * Kế toán đề xuất phân bổ quỹ thưởng KPI cho nhân viên
     */
    public function phanBoKpi(Request $request)
    {
        $validated = $request->validate([
            'thang' => 'required|integer',
            'nam' => 'required|integer',
            'phongbanid' => 'required|integer',
            'tong_quy' => 'required|numeric',
            'phan_bo' => 'required|array',
            'phan_bo.*.nhanvienid' => 'required|integer',
            'phan_bo.*.sotien' => 'required|numeric',
            'phan_bo.*.lydo' => 'nullable|string',
        ]);

        $thang = $validated['thang'];
        $nam = $validated['nam'];

        // Kiểm tra khóa sổ
        if ($this->isLocked($thang, $nam)) {
            return response()->json([
                'message' => "Bảng lương tháng {$thang}/{$nam} đã khóa sổ. Không thể phân bổ quỹ thưởng KPI!"
            ], 422);
        }

        foreach ($validated['phan_bo'] as $item) {
            Dieuchinhluong::updateOrCreate(
                [
                    'nhanvienid' => $item['nhanvienid'],
                    'thang' => $thang,
                    'nam' => $nam,
                    'loai' => 'TruyLinh', // Thưởng KPI thuộc loại Truy Lĩnh để cộng vào lương
                ],
                [
                    'sotien' => $item['sotien'],
                    'lydo' => $item['lydo'] ?? 'Thưởng KPI tháng ' . $thang . '/' . $nam,
                    'trangthaiduyet' => 'ChoAdminDuyet', // Đặt mặc định chờ Admin duyệt
                ]
            );
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Gửi đề xuất phân bổ quỹ thưởng KPI thành công, chờ Admin phê duyệt.'
        ], 201);
    }

    /**
     * Admin duyệt hàng loạt quỹ thưởng KPI cho phòng ban
     */
    public function duyetKpiHangLoat(Request $request)
    {
        $validated = $request->validate([
            'thang' => 'required|integer',
            'nam' => 'required|integer',
            'phongbanid' => 'required|integer',
        ]);

        $thang = $validated['thang'];
        $nam = $validated['nam'];
        $phongbanid = $validated['phongbanid'];

        // Kiểm tra khóa sổ
        if ($this->isLocked($thang, $nam)) {
            return response()->json([
                'message' => "Bảng lương tháng {$thang}/{$nam} đã khóa sổ. Không thể phê duyệt quỹ thưởng KPI!"
            ], 422);
        }

        if ($phongbanid > 0) {
            $nhanVienIds = Nhanvien::where('phongbanid', $phongbanid)->pluck('id');
            $query = Dieuchinhluong::whereIn('nhanvienid', $nhanVienIds);
        } else {
            $query = Dieuchinhluong::query();
        }

        $updatedCount = $query->where('thang', $thang)
            ->where('nam', $nam)
            ->where('loai', 'TruyLinh')
            ->where('trangthaiduyet', 'ChoAdminDuyet')
            ->update(['trangthaiduyet' => 'DaDuyet']);

        return response()->json([
            'status' => 'success',
            'message' => 'Đã phê duyệt hàng loạt ' . $updatedCount . ' khoản thưởng KPI thành công.'
        ]);
    }

    /**
     * Danh sách thưởng KPI chờ Admin phê duyệt
     */
    public function danhSachChoDuyet(Request $request)
    {
        $thang = $request->query('thang');
        $nam = $request->query('nam');
        $phongbanid = $request->query('phongbanid');

        $query = Dieuchinhluong::with(['nhanvien.phongban'])
            ->where('loai', 'TruyLinh')
            ->where('trangthaiduyet', 'ChoAdminDuyet');

        if ($thang) {
            $query->where('thang', $thang);
        }
        if ($nam) {
            $query->where('nam', $nam);
        }
        if ($phongbanid) {
            $query->whereHas('nhanvien', function($q) use ($phongbanid) {
                $q->where('phongbanid', $phongbanid);
            });
        }

        $list = $query->orderBy('created_at', 'desc')->get()->map(function ($item) {
            return [
                'id' => $item->id,
                'nhanvienid' => $item->nhanvienid,
                'manhanvien' => $item->nhanvien->manhanvien ?? 'N/A',
                'hoten' => $item->nhanvien->hoten ?? 'N/A',
                'tenphongban' => $item->nhanvien->phongban->tenphongban ?? 'Chưa xếp phòng',
                'sotien' => $item->sotien,
                'lydo' => $item->lydo,
                'created_at' => $item->created_at ? $item->created_at->toIso8601String() : null,
            ];
        });

        return response()->json($list);
    }
}
