<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Donnghi;
use Illuminate\Http\Request;
use Carbon\Carbon;

class DonNghiController extends Controller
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
     * Thêm đơn xin nghỉ phép mới
     */
    public function them(Request $request)
    {
        $validated = $request->validate([
            'nhanvienid' => 'required|integer',
            'loainghi' => 'required|string',
            'tungay' => 'required|date',
            'denngay' => 'required|date|after_or_equal:tungay',
            'songay' => 'required|numeric',
            'lydo' => 'nullable|string',
            'vaitroid' => 'required|integer'
        ]);

        $nhanvienid = $validated['nhanvienid'];
        $tungay = $validated['tungay'];
        $denngay = $validated['denngay'];
        $vaitroid = intval($validated['vaitroid']);

        // Phân tích tháng/năm của ngày xin nghỉ để kiểm tra khóa sổ
        $carbonTuNgay = Carbon::parse($tungay);
        $thang = $carbonTuNgay->month;
        $nam = $carbonTuNgay->year;

        if ($this->isLocked($thang, $nam)) {
            return response()->json([
                'message' => "Bảng lương tháng {$thang}/{$nam} đã được khóa sổ. Không thể tạo đơn xin nghỉ!"
            ], 422);
        }

        // Kiểm tra trùng lặp ngày với các đơn nghỉ đã duyệt
        $overlap = Donnghi::where('nhanvienid', $nhanvienid)
            ->where('trangthai', 'DaDuyet')
            ->where(function ($q) use ($tungay, $denngay) {
                $q->where('tungay', '<=', $denngay)
                  ->where('denngay', '>=', $tungay);
            })
            ->exists();

        if ($overlap) {
            return response()->json([
                'message' => 'Bạn đã có đơn xin nghỉ trùng vào khoảng thời gian này!'
            ], 422);
        }

        // Xác định trạng thái mặc định của đơn nghỉ dựa trên vai trò
        // Nhân viên (4) -> ChoQuanLyDuyet
        // Quản lý (2) hoặc Kế toán (3) -> ChoAdminDuyet
        $trangthai = 'ChoQuanLyDuyet';
        if ($vaitroid === 2 || $vaitroid === 3) {
            $trangthai = 'ChoAdminDuyet';
        }

        // Tạo bản ghi đơn nghỉ
        $donnghi = Donnghi::create([
            'nhanvienid' => $nhanvienid,
            'loainghi' => $validated['loainghi'],
            'tungay' => $tungay,
            'denngay' => $denngay,
            'songay' => $validated['songay'],
            'lydo' => $validated['lydo'] ?? '',
            'trangthai' => $trangthai
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Nộp đơn xin nghỉ thành công!',
            'data' => $donnghi
        ], 201);
    }

    /**
     * Lấy danh sách đơn nghỉ phép theo vai trò và bộ lọc
     */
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

        $query = Donnghi::with(['nhanvien.phongban']);

        if ($roleCode === 'GD' || $roleCode === 'TP_HR') {
            // Admin (GD) và Trưởng phòng Nhân sự (TP_HR) xem tất cả
        } elseif ($roleCode === 'TP') {
            // Quản lý phòng ban xem các đơn chờ duyệt trong phòng ban mình hoặc các đơn đã duyệt/từ chối, và đơn cá nhân
            $query->where(function ($q) use ($phongbanid, $nhanvienid) {
                $q->where(function ($inner) use ($phongbanid) {
                    $inner->whereIn('trangthai', ['ChoQuanLyDuyet', 'DaDuyet', 'TuChoi'])
                          ->whereHas('nhanvien', function ($empQuery) use ($phongbanid) {
                              $empQuery->where('phongbanid', $phongbanid);
                          });
                })->orWhere('nhanvienid', $nhanvienid);
            });
        } else {
            // Kế toán và Nhân viên thường chỉ xem đơn cá nhân của họ
            $query->where('nhanvienid', $nhanvienid);
        }

        $danhSach = $query->orderBy('created_at', 'desc')->get();
        return response()->json($danhSach);
    }

    /**
     * Phê duyệt hoặc từ chối đơn nghỉ phép
     */
    public function pheDuyetDonNghi(Request $request, $id)
    {
        $donNghi = Donnghi::findOrFail($id);

        $validated = $request->validate([
            'status' => 'required|in:DaDuyet,TuChoi'
        ]);

        // Kiểm tra khóa sổ tài chính của tháng xin nghỉ trước khi phê duyệt
        $carbonTuNgay = Carbon::parse($donNghi->tungay);
        $thang = $carbonTuNgay->month;
        $nam = $carbonTuNgay->year;

        if ($this->isLocked($thang, $nam)) {
            return response()->json([
                'message' => "Bảng lương tháng {$thang}/{$nam} đã khóa sổ. Không thể sửa đổi trạng thái đơn nghỉ!"
            ], 422);
        }

        $donNghi->trangthai = $validated['status'];
        $donNghi->save();

        // Tự động đồng bộ các ngày nghỉ phép được duyệt sang bảng công
        if ($validated['status'] === 'DaDuyet') {
            $startDate = Carbon::parse($donNghi->tungay);
            $endDate = Carbon::parse($donNghi->denngay);

            for ($date = $startDate->copy(); $date->lte($endDate); $date->addDay()) {
                $currentDateStr = $date->toDateString();
                $m = $date->month;
                $y = $date->year;

                // Tìm hoặc tạo bảng công tháng cho nhân viên
                $bangCongThang = \App\Models\Bangcongthang::firstOrCreate(
                    [
                        'nhanvienid' => $donNghi->nhanvienid,
                        'thang' => $m,
                        'nam' => $y
                    ],
                    [
                        'tongngaycong' => 0.00,
                        'trangthai' => 'ChuaChot'
                    ]
                );

                // Tìm hoặc tạo dòng chi tiết ngày
                $chiTiet = \App\Models\Chitietbangcong::firstOrNew([
                    'bangcongthangid' => $bangCongThang->id,
                    'ngay' => $currentDateStr
                ]);

                $chiTiet->comat = 'NghiPhep';
                $chiTiet->donnghiid = $donNghi->id;
                $chiTiet->save();
            }

            // Tính toán lại các chỉ số tích lũy tháng của bảng công liên quan
            $m_start = $startDate->month;
            $y_start = $startDate->year;
            $bangCongThang = \App\Models\Bangcongthang::where('nhanvienid', $donNghi->nhanvienid)
                ->where('thang', $m_start)
                ->where('nam', $y_start)
                ->first();
            if ($bangCongThang) {
                $tongGio = \App\Models\Chitietbangcong::where('bangcongthangid', $bangCongThang->id)
                    ->where('comat', 'Co')
                    ->sum('sogio');
                $bangCongThang->tongngaycong = $tongGio / 8.00;

                $tongNghiPhep = \App\Models\Chitietbangcong::where('bangcongthangid', $bangCongThang->id)
                    ->whereIn('comat', ['NghiPhep', 'Vang'])
                    ->whereNotNull('donnghiid')
                    ->count();
                $bangCongThang->tongngaynghiphep = $tongNghiPhep;
                $bangCongThang->save();
            }
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Cập nhật trạng thái đơn nghỉ thành công!',
            'data' => $donNghi
        ]);
    }
}
