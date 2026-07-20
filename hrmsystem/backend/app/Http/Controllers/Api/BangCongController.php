<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Nhanvien;
use App\Models\Bangcongthang;
use App\Models\Chitietbangcong;
use Illuminate\Http\Request;
use Carbon\Carbon;

class BangCongController extends Controller
{
    /**
     * Lấy bảng công tổng hợp của tất cả nhân viên trong tháng/năm
     */
    public function tongHop(Request $request)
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
        if (!$user || intval($user->vaitroid) === 4) {
            return response()->json(['message' => 'Bạn không có quyền xem dữ liệu này!'], 403);
        }

        $thang = (int)$request->query('thang', Carbon::now()->month);
        $nam = (int)$request->query('nam', Carbon::now()->year);
        $phongbanId = $request->query('phongban_id');
        $search = $request->query('search');

        // Lấy danh sách nhân viên có bộ lọc
        $query = Nhanvien::with('phongban');
        if ($phongbanId) {
            $query->where('phongbanid', $phongbanId);
        }
        if ($search) {
            $query->where(function($q) use ($search) {
                $q->where('hoten', 'like', '%' . $search . '%')
                  ->orWhere('manhanvien', 'like', '%' . $search . '%');
            });
        }
        $nhanviens = $query->get();

        $data = [];
        foreach ($nhanviens as $nv) {
            $bangCongThang = Bangcongthang::where('nhanvienid', $nv->id)
                ->where('thang', $thang)
                ->where('nam', $nam)
                ->first();

            $tongNgayCong = $bangCongThang ? (float)$bangCongThang->tongngaycong : 0.0;
            $chiTietCong = [];
            $tongPhutTre = 0;
            $tongPhutSom = 0;

            if ($bangCongThang) {
                $chiTietCongRaw = Chitietbangcong::where('bangcongthangid', $bangCongThang->id)
                    ->get(['ngay', 'comat', 'sophutdimuon', 'sophutvesom'])
                    ->toArray();

                $tongPhutTre = (int)Chitietbangcong::where('bangcongthangid', $bangCongThang->id)->sum('sophutdimuon');
                $tongPhutSom = (int)Chitietbangcong::where('bangcongthangid', $bangCongThang->id)->sum('sophutvesom');

                $tangcas = \App\Models\Tangca::where('nhanvienid', $nv->id)
                    ->whereYear('ngay', $nam)
                    ->whereMonth('ngay', $thang)
                    ->where('status', 'DaDuyet')
                    ->get()
                    ->keyBy('ngay');

                foreach ($chiTietCongRaw as $item) {
                    $itemDate = $item['ngay'];
                    $item['gio_tangca'] = isset($tangcas[$itemDate]) ? (float)$tangcas[$itemDate]->sogio : 0.0;
                    $item['sophut_dimuon'] = (int)$item['sophutdimuon'];
                    $item['sophut_vesom'] = (int)$item['sophutvesom'];
                    $chiTietCong[] = $item;
                }
            }

            $tongGioTangCa = \App\Models\Tangca::where('nhanvienid', $nv->id)
                ->whereYear('ngay', $nam)
                ->whereMonth('ngay', $thang)
                ->where('status', 'DaDuyet')
                ->sum('sogio');

            $data[] = [
                'id' => $nv->id,
                'manhanvien' => $nv->manhanvien,
                'hoten' => $nv->hoten,
                'phongbanid' => $nv->phongbanid,
                'tenphongban' => $nv->phongban->tenphongban ?? 'Chưa xếp phòng',
                'tongngaycong' => $tongNgayCong,
                'tonggiotangca' => (float)$tongGioTangCa,
                'tongphuttre' => $tongPhutTre,
                'tongphutsom' => $tongPhutSom,
                'chi_tiet_cong' => $chiTietCong
            ];
        }

        return response()->json($data);
    }

    /**
     * Lấy chi tiết thông tin công của 1 ngày cụ thể của nhân viên
     */
    public function chiTietNgay(Request $request)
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

        $nhanvienId = $request->query('nhanvienId');
        $ngay = $request->query('ngay'); // Định dạng YYYY-MM-DD

        if (!$nhanvienId || !$ngay) {
            return response()->json(['message' => 'Thiếu tham số nhanvienId hoặc ngay'], 400);
        }

        $vaitroid = intval($user->vaitroid);
        if ($vaitroid === 4) {
            $nhanVienCuaToi = $user->nhanvien;
            if (!$nhanVienCuaToi || intval($nhanvienId) !== intval($nhanVienCuaToi->id)) {
                return response()->json(['message' => 'Bạn không có quyền xem dữ liệu này!'], 403);
            }
        }

        try {
            $carbonDate = Carbon::parse($ngay);
            $thang = $carbonDate->month;
            $nam = $carbonDate->year;

            // Tìm bảng công tháng
            $bangCongThang = Bangcongthang::where('nhanvienid', $nhanvienId)
                ->where('thang', $thang)
                ->where('nam', $nam)
                ->first();

            // Lấy thông tin tăng ca nếu có
            $tangCa = \App\Models\Tangca::where('nhanvienid', $nhanvienId)
                ->whereDate('ngay', $ngay)
                ->where('status', 'DaDuyet')
                ->first();

            $gioTangCa = $tangCa ? (float)$tangCa->sogio : 0.0;
            $lyDoTangCa = $tangCa ? $tangCa->lydo : '';

            if (!$bangCongThang) {
                return response()->json([
                    'ngay' => $carbonDate->format('d/m/Y'),
                    'comat' => 'Khong',
                    'giocheckin' => '',
                    'giocheckout' => '',
                    'sogio' => 0.0,
                    'sophutdimuon' => 0,
                    'sophutvesom' => 0,
                    'gio_tangca' => $gioTangCa,
                    'lydo_tangca' => $lyDoTangCa
                ]);
            }

            // Tìm chi tiết ngày
            $chiTiet = Chitietbangcong::where('bangcongthangid', $bangCongThang->id)
                ->whereDate('ngay', $ngay)
                ->first();

            if (!$chiTiet) {
                return response()->json([
                    'ngay' => $carbonDate->format('d/m/Y'),
                    'comat' => 'Khong',
                    'giocheckin' => '',
                    'giocheckout' => '',
                    'sogio' => 0.0,
                    'sophutdimuon' => 0,
                    'sophutvesom' => 0,
                    'gio_tangca' => $gioTangCa,
                    'lydo_tangca' => $lyDoTangCa
                ]);
            }

            // Định dạng giờ checkin/checkout để hiển thị H:i
            $giocheckin = $chiTiet->giocheckin ? Carbon::parse($chiTiet->giocheckin)->format('H:i') : '';
            $giocheckout = $chiTiet->giocheckout ? Carbon::parse($chiTiet->giocheckout)->format('H:i') : '';

            return response()->json([
                'ngay' => $carbonDate->format('d/m/Y'),
                'comat' => $chiTiet->comat,
                'giocheckin' => $giocheckin,
                'giocheckout' => $giocheckout,
                'sogio' => (float)$chiTiet->sogio,
                'sophutdimuon' => (int)$chiTiet->sophutdimuon,
                'sophutvesom' => (int)$chiTiet->sophutvesom,
                'gio_tangca' => $gioTangCa,
                'lydo_tangca' => $lyDoTangCa
            ]);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Lỗi xử lý ngày tháng: ' . $e->getMessage()], 500);
        }
    }
}
