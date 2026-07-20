<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\TamUng;
use Illuminate\Http\Request;

class TamUngController extends Controller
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

        $query = TamUng::with(['nhanvien.phongban'])
            ->whereHas('nhanvien')
            ->distinct();

        if ($roleCode === 'GD') {
            // Admin tối cao xem toàn bộ
        } elseif ($roleCode === 'KT') {
            // Kế toán xem các đơn chờ kế toán duyệt chi hoặc đã duyệt/từ chối, và đơn cá nhân của họ
            $query->where(function ($q) use ($nhanvienid) {
                $q->whereIn('trangthaiduyet', ['ChoKeToanDuyet', 'DaDuyet', 'TuChoi'])
                  ->orWhere('nhanvienid', $nhanvienid);
            });
        } elseif ($roleCode === 'TP' || $roleCode === 'TP_HR') {
            // Quản lý phòng ban xem đơn của phòng ban mình, và đơn cá nhân của họ
            $query->where(function ($q) use ($phongbanid, $nhanvienid) {
                $q->where(function ($inner) use ($phongbanid) {
                    $inner->whereIn('trangthaiduyet', ['ChoKeToanDuyet', 'DaDuyet', 'TuChoi'])
                          ->whereHas('nhanvien', function ($empQuery) use ($phongbanid) {
                              $empQuery->where('phongbanid', $phongbanid);
                          });
                })->orWhere('nhanvienid', $nhanvienid);
            });
        } else {
            // Nhân viên thường chỉ xem đơn cá nhân
            $query->where('nhanvienid', $nhanvienid);
        }

        $danhSach = $query->orderBy('created_at', 'desc')->get();
        return response()->json($danhSach);
    }

    /**
     * Phê duyệt hoặc từ chối tạm ứng lương phân cấp
     */
    public function pheDuyetTamUng(Request $request, $id)
    {
        $tamUng = TamUng::findOrFail($id);
        
        $validated = $request->validate([
            'trangthaiduyet' => 'required|in:DaDuyet,TuChoi'
        ]);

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
            return response()->json(['message' => 'Bạn không có quyền truy cập!'], 403);
        }

        $vaitroid = intval($user->vaitroid);
        $taikhoanid = $user->id;

        // Kiểm tra khóa sổ
        if ($this->isLocked($tamUng->thang, $tamUng->nam)) {
            return response()->json([
                'message' => "Bảng lương tháng {$tamUng->thang}/{$tamUng->nam} đã khóa sổ. Không thể sửa đổi trạng thái đơn tạm ứng!"
            ], 422);
        }

        // Chống tự phê duyệt đơn của chính mình
        if ($taikhoanid) {
            $currentNhanvien = \App\Models\Nhanvien::where('taikhoanid', $taikhoanid)->first();
            if ($currentNhanvien && $currentNhanvien->id === $tamUng->nhanvienid) {
                return response()->json([
                    'message' => 'Quyền hạn bị từ chối! Bạn không thể tự phê duyệt đơn tạm ứng của chính mình.'
                ], 403);
            }
        }

        // Chặn quyền duyệt:
        // 1. Kế toán (3) không được duyệt đơn ở trạng thái 'ChoAdminDuyet'
        if ($vaitroid === 3 && $tamUng->trangthaiduyet === 'ChoAdminDuyet') {
            return response()->json([
                'message' => 'Quyền hạn bị từ chối! Chỉ tài khoản Admin mới có quyền phê duyệt đơn này.'
            ], 403);
        }

        // 2. Chỉ Admin (1) hoặc Kế toán (3) mới được phép duyệt chi tạm ứng
        if ($vaitroid !== 1 && $vaitroid !== 3) {
            return response()->json([
                'message' => 'Quyền hạn bị từ chối! Bạn không có quyền phê duyệt yêu cầu tạm ứng.'
            ], 403);
        }

        $trangThaiYeuCau = $validated['trangthaiduyet'];

        if ($trangThaiYeuCau === 'TuChoi') {
            $tamUng->trangthaiduyet = 'TuChoi';
        } else {
            $tamUng->trangthaiduyet = 'DaDuyet';
        }

        $tamUng->save();

        return response()->json([
            'status' => 'success',
            'message' => 'Cập nhật trạng thái tạm ứng thành công!',
            'data' => $tamUng
        ]);
    }

    /**
     * Nhân viên / Quản lý / Kế toán gửi yêu cầu tạm ứng lương
     */
    public function gui(Request $request)
    {
        $validated = $request->validate([
            'nhanvienid' => 'required|integer',
            'sotienung' => 'required|numeric|min:0',
            'lydo' => 'required|string|max:255',
            'vaitroid' => 'required|integer'
        ]);

        $thang = now()->month;
        $nam = now()->year;

        // Kiểm tra khóa sổ kỳ hiện tại trước khi tạm ứng
        if ($this->isLocked($thang, $nam)) {
            return response()->json([
                'message' => "Kỳ lương tháng {$thang}/{$nam} đã khóa sổ. Không thể tạo đơn tạm ứng!"
            ], 422);
        }

        $vaitroid = intval($validated['vaitroid']);
        $nhanvien = \App\Models\Nhanvien::findOrFail($validated['nhanvienid']);

        // Tính toán hạn mức tạm ứng: số tiền xin ứng <= (số công thực tế đã làm * lương ngày) * 60%
        $bangCong = \App\Models\Bangcongthang::where('nhanvienid', $nhanvien->id)
            ->where('thang', $thang)
            ->where('nam', $nam)
            ->first();

        $ngayCongThucTe = 0.00;
        if ($bangCong) {
            $tongGioLam = \App\Models\Chitietbangcong::where('bangcongthangid', $bangCong->id)
                ->where('comat', 'Co')
                ->sum('sogio');
            $ngayCongThucTe = $tongGioLam / 8.00;
        }

        $cauhinh = \App\Models\Cauhinh::first();
        $ngayCongChuan = ($cauhinh && $cauhinh->ngaycongchuan > 0) ? $cauhinh->ngaycongchuan : 26;
        $luongNgay = ($nhanvien->luongcoban * ($nhanvien->hesoluong ?? 1.00)) / $ngayCongChuan;
        
        $maxUng = $ngayCongThucTe * $luongNgay * 0.60;

        if ($validated['sotienung'] > $maxUng) {
            return response()->json([
                'message' => 'Số tiền tạm ứng vượt quá giới hạn cho phép! Bạn đã tích lũy ' . number_format($ngayCongThucTe, 2) . ' ngày công thực tế trong tháng này, số tiền tạm ứng tối đa được phép là ' . number_format($maxUng) . 'đ (tương đương 60% lương của số ngày công đã làm).'
            ], 422);
        }
        
        // Xác định trạng thái ban đầu của đơn tạm ứng
        // Nhân viên (4) / Quản lý (2) -> ChoKeToanDuyet
        // Kế toán (3) -> ChoAdminDuyet
        $trangthaiduyet = 'ChoKeToanDuyet';
        if ($vaitroid === 3) {
            $trangthaiduyet = 'ChoAdminDuyet';
        }

        $tamUng = TamUng::create([
            'nhanvienid' => $validated['nhanvienid'],
            'sotienung' => $validated['sotienung'],
            'lydo' => $validated['lydo'],
            'thang' => $thang,
            'nam' => $nam,
            'trangthaiduyet' => $trangthaiduyet
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Gửi yêu cầu tạm ứng lương thành công!',
            'data' => $tamUng
        ], 201);
    }
}
