<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Tangca;
use Illuminate\Http\Request;
use Carbon\Carbon;

class TangCaController extends Controller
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
    public function index(Request $request)
    {
        if (!\Illuminate\Support\Facades\Auth::check()) {
            $taikhoanId = $request->header('X-Taikhoan-Id') ?? $request->input('taikhoanid');
            if ($taikhoanId) {
                $user = \App\Models\Taikhoan::find($taikhoanId);
                if ($user) {
                    \Illuminate\Support\Facades\Auth::login($user);
                }
            }
        }

        $user = \Illuminate\Support\Facades\Auth::user();
        if (!$user) {
            return response()->json(['message' => 'Bạn không có quyền xem dữ liệu này!'], 403);
        }

        $myNhanVien = $user->nhanvien;
        $roleCode = 'NV';
        if ($user->vaitroid === 1) {
            $roleCode = 'GD';
        } elseif ($myNhanVien && $myNhanVien->chucvu) {
            $roleCode = $myNhanVien->chucvu->machucvu;
        }

        $nhanvienid = $myNhanVien ? $myNhanVien->id : 0;
        $phongbanid = $myNhanVien ? $myNhanVien->phongbanid : 0;

        $query = Tangca::with(['nhanVien', 'nhanVien.phongban'])
            ->whereHas('nhanVien')
            ->distinct();

        if ($roleCode === 'GD' || $roleCode === 'TP_HR') {
            // Admin (GD) và Trưởng phòng Nhân sự (TP_HR) xem toàn bộ các đơn
        } elseif ($roleCode === 'TP') {
            // Quản lý phòng ban xem các đơn chờ duyệt trong phòng ban mình hoặc các đơn đã duyệt/từ chối, và đơn cá nhân của họ
            $query->where(function ($q) use ($phongbanid, $nhanvienid) {
                $q->where(function ($inner) use ($phongbanid) {
                    $inner->whereIn('status', ['ChoQuanLyDuyet', 'DaDuyet', 'TuChoi'])
                          ->whereHas('nhanVien', function ($empQuery) use ($phongbanid) {
                              $empQuery->where('phongbanid', $phongbanid);
                          });
                })->orWhere('nhanvienid', $nhanvienid);
            });
        } else {
            // Kế toán và Nhân viên thường chỉ xem đơn cá nhân của mình
            $query->where('nhanvienid', $nhanvienid);
        }

        $danhSach = $query->orderBy('created_at', 'desc')->get();
        foreach ($danhSach as $don) {
            $don->setRelation('nhanvien', $don->nhanVien);
        }
        return response()->json($danhSach);
    }

    /**
     * Phê duyệt hoặc từ chối đơn đăng ký tăng ca
     */
    public function pheDuyetTangCa(Request $request, $id)
    {
        $validated = $request->validate([
            'status' => 'required|in:DaDuyet,TuChoi'
        ]);

        $don = Tangca::find($id);
        if (!$don) {
            return response()->json(['message' => 'Không tìm thấy đơn tăng ca'], 404);
        }

        // Kiểm tra khóa sổ
        $carbonNgay = Carbon::parse($don->ngay);
        $thang = $carbonNgay->month;
        $nam = $carbonNgay->year;

        if ($this->isLocked($thang, $nam)) {
            return response()->json([
                'message' => "Bảng lương tháng {$thang}/{$nam} đã khóa sổ. Không thể sửa đổi trạng thái đơn tăng ca!"
            ], 422);
        }

        $don->status = $validated['status'];
        $don->save();

        return response()->json([
            'status' => 'success',
            'message' => 'Cập nhật trạng thái tăng ca thành công!',
            'data' => $don
        ]);
    }

    /**
     * Nhân viên / Quản lý / Kế toán nộp đơn đăng ký tăng ca
     */
    public function gui(Request $request)
    {
        $validated = $request->validate([
            'nhanvienid' => 'required|integer',
            'ngay' => 'required|date',
            'sogio' => 'required|numeric|min:0.5',
            'lydo' => 'required|string|max:255',
            'vaitroid' => 'required|integer'
        ]);

        // Kiểm tra khóa sổ của ngày tăng ca đăng ký
        $carbonNgay = Carbon::parse($validated['ngay']);
        $thang = $carbonNgay->month;
        $nam = $carbonNgay->year;

        if ($this->isLocked($thang, $nam)) {
            return response()->json([
                'message' => "Bảng lương tháng {$thang}/{$nam} đã được khóa sổ. Không thể đăng ký tăng ca!"
            ], 422);
        }

        $vaitroid = intval($validated['vaitroid']);

        // Xác định trạng thái ban đầu của đơn tăng ca
        // Nhân viên (4) -> ChoQuanLyDuyet
        // Quản lý (2) / Kế toán (3) -> ChoAdminDuyet để tránh tự duyệt
        $status = 'ChoQuanLyDuyet';
        if ($vaitroid === 2 || $vaitroid === 3) {
            $status = 'ChoAdminDuyet';
        }

        $don = Tangca::create([
            'nhanvienid' => $validated['nhanvienid'],
            'ngay' => $validated['ngay'],
            'sogio' => $validated['sogio'],
            'lydo' => $validated['lydo'],
            'status' => $status
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Đăng ký tăng ca thành công!',
            'data' => $don
        ], 201);
    }
}
