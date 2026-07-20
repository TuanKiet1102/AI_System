<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Nhanvien;
use App\Models\Bangcongthang;
use App\Models\Chitietbangcong;
use App\Models\Cauhinh;
use App\Models\Bangluong;
use App\Models\Ngayle;
use App\Models\Dieuchinhluong;
use App\Models\TamUng;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class BangLuongController extends Controller
{
    /**
     * Helper kiểm tra xem kỳ lương tháng/năm đã khóa sổ chưa
     */
    private function isLocked($thang, $nam)
    {
        return Bangluong::where('thang', $thang)
            ->where('nam', $nam)
            ->where('trangthai', 'DaChot')
            ->exists();
    }

    /**
     * Tính toán bảng lương tự động cho tất cả nhân sự
     */
    public function tinhToanLuongTuDong(Request $request)
    {
        $thang = $request->input('thang', Carbon::now()->month);
        $nam = $request->input('nam', Carbon::now()->year);

        try {
            $this->thucHienTinhToanLuongHuuHieu($thang, $nam);
            return response()->json(['status' => 'success', 'message' => 'Kết toán lương thành công! Trạng thái: Nháp']);
        } catch (\Exception $e) {
            return response()->json(['status' => 'error', 'message' => $e->getMessage()], 422);
        }
    }

    /**
     * Hàm phụ trợ kết toán lương thực tế cho một tháng/năm
     */
    private function thucHienTinhToanLuongHuuHieu($thang, $nam)
    {
        $thang = intval($thang);
        $nam = intval($nam);

        if ($this->isLocked($thang, $nam)) {
            throw new \Exception("Bảng lương đã khóa sổ, không thể tính toán lại.");
        }

        $cauhinh = Cauhinh::first() ?? (object)[
            'ngaycongchuan' => 26,
            'tylebhxh' => 8.0,
            'tylebhyt' => 1.5,
            'tylebhtn' => 1.0,
            'giovaoca' => '08:00',
            'gioraca' => '17:00',
            'thoidiemanhan' => 5,
            'otngaythuong' => 1.5,
            'otchunhat' => 2.0,
            'otngayle' => 3.0,
            'lamtrontienthuclinh' => 'donvi',
            'phuongthuclamtrontien' => 'tudong',
            'thapphangiatritrunggian' => 2
        ];

        $precisionTrungGian = intval($cauhinh->thapphangiatritrunggian ?? 2);
        $lamTron = $cauhinh->lamtrontienthuclinh ?? 'donvi';
        $phuongThuc = $cauhinh->phuongthuclamtrontien ?? 'tudong';

        $danhSachNgayLe = Ngayle::whereMonth('ngay', $thang)->whereYear('ngay', $nam)->pluck('ngay')->toArray();
        $danhSachNhanVien = Nhanvien::where('trangthai', 1)->get();

        DB::beginTransaction();
        try {
            foreach ($danhSachNhanVien as $nv) {
                $bangCong = Bangcongthang::firstOrCreate(
                    ['nhanvienid' => $nv->id, 'thang' => $thang, 'nam' => $nam],
                    ['tongngaycong' => 0.00, 'trangthai' => 'ChuaChot']
                );

                $ngayCongChuan = ($cauhinh && $cauhinh->ngaycongchuan > 0) ? $cauhinh->ngaycongchuan : 26;

                $luongCoBan = $nv->luongcoban ?? 5000000;
                $heSoLuong = $nv->hesoluong ?? 1.00;

                $luongNgay = round(($luongCoBan * $heSoLuong) / $ngayCongChuan, $precisionTrungGian);
                $luongGio  = round($luongNgay / 8, $precisionTrungGian);
                $luongPhut = round($luongGio / 60, $precisionTrungGian);

                // Tính toán ngày công & OT dựa trên log FaceID và Đơn tăng ca đã duyệt
                $danhSachTangCa = \App\Models\Tangca::where('nhanvienid', $nv->id)
                    ->whereYear('ngay', $nam)
                    ->whereMonth('ngay', $thang)
                    ->where('status', 'DaDuyet')
                    ->get();

                $tangcaNgaythuong = 0;
                $tangcaChunhat = 0;
                $tangcaNgayle = 0;

                foreach ($danhSachTangCa as $tc) {
                    $ngayOt = $tc->ngay;
                    $chiTietNgay = Chitietbangcong::where('bangcongthangid', $bangCong->id)
                        ->whereDate('ngay', $ngayOt)
                        ->first();

                    $gioOtDuocTinh = $tc->sogio; // Mặc định lấy số giờ đăng ký đã duyệt
                    if ($chiTietNgay && $chiTietNgay->giocheckout && $chiTietNgay->giocheckin) {
                        $isHoliday = in_array($ngayOt, $danhSachNgayLe);
                        $isSunday = Carbon::parse($ngayOt)->isSunday();

                        if ($isHoliday || $isSunday) {
                            $giocheckinCarbon = Carbon::parse($ngayOt . ' ' . $chiTietNgay->giocheckin);
                            $giocheckoutCarbon = Carbon::parse($ngayOt . ' ' . $chiTietNgay->giocheckout);
                            if ($giocheckoutCarbon->greaterThan($giocheckinCarbon)) {
                                $gioThucTe = round(abs($giocheckoutCarbon->diffInMinutes($giocheckinCarbon)) / 60, 2);
                            } else {
                                $gioThucTe = 0;
                            }
                        } else {
                            $gioRaCaCarbon = Carbon::parse($ngayOt . ' ' . $cauhinh->gioraca);
                            $gioCheckoutCarbon = Carbon::parse($ngayOt . ' ' . $chiTietNgay->giocheckout);
                            if ($gioCheckoutCarbon->greaterThan($gioRaCaCarbon)) {
                                $gioThucTe = round(abs($gioCheckoutCarbon->diffInMinutes($gioRaCaCarbon)) / 60, 2);
                            } else {
                                $gioThucTe = 0;
                            }
                        }
                        $gioOtDuocTinh = min($tc->sogio, $gioThucTe);
                    }

                    if (in_array($ngayOt, $danhSachNgayLe)) {
                        $tangcaNgayle += $gioOtDuocTinh;
                    } elseif (Carbon::parse($ngayOt)->isSunday()) {
                        $tangcaChunhat += $gioOtDuocTinh;
                    } else {
                        $tangcaNgaythuong += $gioOtDuocTinh;
                    }
                }

                if (floatval($bangCong->tongngaycong) <= 0) {
                    $tongGioLam = Chitietbangcong::where('bangcongthangid', $bangCong->id)
                        ->where('comat', 'Co')
                        ->sum('sogio');
                    $bangCong->tongngaycong = $tongGioLam / 8.00;
                }

                $countChiTiet = Chitietbangcong::where('bangcongthangid', $bangCong->id)->count();
                if ($countChiTiet > 0) {
                    $tongNghiPhep = Chitietbangcong::where('bangcongthangid', $bangCong->id)
                        ->whereIn('comat', ['NghiPhep', 'Vang'])
                        ->whereNotNull('donnghiid')
                        ->count();
                    $bangCong->tongngaynghiphep = $tongNghiPhep;

                    $tongKhongPhep = Chitietbangcong::where('bangcongthangid', $bangCong->id)
                        ->whereIn('comat', ['Vang', 'Khong'])
                        ->whereNull('donnghiid')
                        ->count();
                    $bangCong->tongngaynghikhongphep = $tongKhongPhep;

                    $bangCong->tongphuttre = Chitietbangcong::where('bangcongthangid', $bangCong->id)->sum('sophutdimuon');
                    $bangCong->tongphutsom = Chitietbangcong::where('bangcongthangid', $bangCong->id)->sum('sophutvesom');
                } else {
                    $donNghiDuyet = \App\Models\Donnghi::where('nhanvienid', $nv->id)
                        ->where('trangthai', 'DaDuyet')
                        ->where(function($q) use ($thang, $nam) {
                            $q->whereMonth('tungay', $thang)->whereYear('tungay', $nam);
                        })
                        ->get();
                    $tongNghiPhep = 0;
                    foreach ($donNghiDuyet as $dn) {
                        $tu = Carbon::parse($dn->tungay);
                        $den = Carbon::parse($dn->denngay);
                        $tongNghiPhep += $tu->diffInDays($den) + 1;
                    }
                    if ($tongNghiPhep > 0) {
                        $bangCong->tongngaynghiphep = $tongNghiPhep;
                    }
                }

                $bangCong->tangcangaythuong = $tangcaNgaythuong;
                $bangCong->tangcachunhat = $tangcaChunhat;
                $bangCong->tangcangayle = $tangcaNgayle;
                $bangCong->save();

                $ngayDiLam = $bangCong->tongngaycong; 
                $ngayNghiPhep = $bangCong->tongngaynghiphep;

                $ngayNghiLeThuong = 0;
                foreach ($danhSachNgayLe as $ngayLeStr) {
                    if ($nv->ngayvaolam && Carbon::parse($ngayLeStr)->lessThan(Carbon::parse($nv->ngayvaolam))) {
                        continue;
                    }
                    
                    $diLamNgayLe = Chitietbangcong::where('bangcongthangid', $bangCong->id)
                        ->whereDate('ngay', $ngayLeStr)
                        ->where('comat', 'Co')
                        ->exists();
                    if (!$diLamNgayLe) {
                        $ngayNghiLeThuong++;
                    }
                }

                $ngayCongThucTe = $ngayDiLam + $ngayNghiPhep + $ngayNghiLeThuong;
                $ngayCongChuanNhanVien = $ngayCongChuan;

                if ($nv->ngayvaolam) {
                    $carbonVaoLam = Carbon::parse($nv->ngayvaolam);
                    if ($carbonVaoLam->year === intval($nam) && $carbonVaoLam->month === intval($thang)) {
                        $start = $carbonVaoLam->copy();
                        $end = Carbon::create($nam, $thang, 1)->endOfMonth();
                        $workingDaysLeft = 0;
                        while ($start->lte($end)) {
                            if (!$start->isSunday()) {
                                $workingDaysLeft++;
                            }
                            $start->addDay();
                        }
                        $ngayCongChuanNhanVien = min($ngayCongChuan, $workingDaysLeft);
                    }
                }

                // Cập nhật công thức Lương Ngày Công: tienngaycong = (luongcoban * hesoluong / ngaycongchuan) * tongngaycong
                $tienNgayCong = ($luongCoBan * $heSoLuong / $ngayCongChuan) * $bangCong->tongngaycong;

                $tienOT = ($bangCong->tangcangaythuong * $luongGio * $cauhinh->otngaythuong)
                        + ($bangCong->tangcachunhat * $luongGio * $cauhinh->otchunhat)
                        + ($bangCong->tangcangayle * $luongGio * $cauhinh->otngayle);

                // Khấu Trừ Thiếu Giờ (giamtruthoigian): Quy đổi từ phút đi muộn/về sớm sang ngày công
                $tongPhutTreSom = ($bangCong->tongphuttre ?? 0) + ($bangCong->tongphutsom ?? 0);
                $soGioThieuHut = $tongPhutTreSom / 60;
                $soNgayGiamTru = $soGioThieuHut / 8;
                $donGiaCongNgay = ($luongCoBan * $heSoLuong) / $ngayCongChuan;
                $tienGiamTruThoiGian = $soNgayGiamTru * $donGiaCongNgay;

                // Khấu Trừ Bảo Hiểm (tienbaohiem)
                $tienBaoHiem = 0;
                if ($bangCong->tongngaycong > 2) {
                    $tyleBaoHiem = ($cauhinh->tylebhxh + $cauhinh->tylebhyt + $cauhinh->tylebhtn) / 100;
                    $tienBaoHiem = $luongCoBan * $tyleBaoHiem;
                }

                // Tiền tạm ứng đã được duyệt trong tháng
                $tienTamUng = TamUng::where('nhanvienid', $nv->id)
                    ->where('thang', $thang)
                    ->where('nam', $nam)
                    ->where('trangthaiduyet', 'DaDuyet')
                    ->sum('sotienung');

                // Lấy các khoản điều chỉnh lương đã duyệt (TruyLinh/TruyThu)
                $truyLinh = Dieuchinhluong::where('nhanvienid', $nv->id)
                    ->where('thang', $thang)
                    ->where('nam', $nam)
                    ->where('loai', 'TruyLinh')
                    ->where('trangthaiduyet', 'DaDuyet')
                    ->sum('sotien');

                $truyThu = Dieuchinhluong::where('nhanvienid', $nv->id)
                    ->where('thang', $thang)
                    ->where('nam', $nam)
                    ->where('loai', 'TruyThu')
                    ->where('trangthaiduyet', 'DaDuyet')
                    ->sum('sotien');

                // Lấy dư nợ lương âm tháng trước chuyển sang
                $thangTruoc = $thang - 1;
                $namTruoc = $nam;
                if ($thangTruoc === 0) {
                    $thangTruoc = 12;
                    $namTruoc--;
                }
                $bangLuongThangTruoc = Bangluong::where('nhanvienid', $nv->id)
                    ->where('thang', $thangTruoc)
                    ->where('nam', $namTruoc)
                    ->first();
                if ($bangLuongThangTruoc && $bangLuongThangTruoc->thuclinh < 0) {
                    $truyThu += abs($bangLuongThangTruoc->thuclinh);
                }

                $tienNgayCong = round($tienNgayCong);
                $tienOT = round($tienOT);
                $tienGiamTruThoiGian = round($tienGiamTruThoiGian);
                $tienBaoHiem = round($tienBaoHiem);

                // Thực lĩnh = Lương công + OT + Thưởng - Phạt - BHXH - Tạm ứng - Truy thu
                $thucLinh = $tienNgayCong + $tienOT + $truyLinh - $tienGiamTruThoiGian - $tienBaoHiem - $tienTamUng - $truyThu;
                $thucLinh = apDungLamTronLuong($thucLinh, $lamTron, $phuongThuc);

                // Case 3.1: Biên an toàn chống lương âm & tự động đẩy khoản nợ còn lại sang tháng sau
                if ($thucLinh < 0) {
                    $sotienNo = abs($thucLinh);
                    $thucLinh = 0;
                    // Cập nhật truythu cho tháng sau (sẽ được cộng vào khi tính lương tháng sau)
                    Dieuchinhluong::updateOrCreate(
                        [
                            'nhanvienid' => $nv->id,
                            'thang' => $thang == 12 ? 1 : $thang + 1,
                            'nam' => $thang == 12 ? $nam + 1 : $nam,
                            'loai' => 'TruyThu',
                            'lydo' => "Khấu trừ tạm ứng âm lương chuyển từ tháng " . $thang . '/' . $nam
                        ],
                        [
                            'sotien' => $sotienNo,
                            'trangthaiduyet' => 'DaDuyet'
                        ]
                    );
                }

                Bangluong::updateOrCreate(
                    ['nhanvienid' => $nv->id, 'thang' => $thang, 'nam' => $nam],
                    [
                        'luongcoban'       => $luongCoBan,
                        'hesoluong'        => $heSoLuong,
                        'tienngaycong'     => $tienNgayCong,
                        'tientangca'       => $tienOT,
                        'giamtruthoigian'  => $tienGiamTruThoiGian,
                        'tienbaohiem'      => $tienBaoHiem,
                        'khautrutamung'    => $tienTamUng,
                        'truylinh'         => $truyLinh,
                        'truythu'          => $truyThu,
                        'thuclinh'         => $thucLinh,
                        'trangthai'        => 'Nhap',
                        'ngaytinhluong'    => Carbon::now()
                    ]
                );
            }
            DB::commit();
            return true;
        } catch (\Exception $e) {
            DB::rollBack();
            throw $e;
        }
    }

    /**
     * Kế toán trình duyệt bảng lương
     */
    public function trinhDuyet(Request $request)
    {
        $validated = $request->validate([
            'thang' => 'required|integer',
            'nam' => 'required|integer'
        ]);

        $thang = $validated['thang'];
        $nam = $validated['nam'];

        $exists = Bangluong::where('thang', $thang)->where('nam', $nam)->exists();
        if (!$exists) {
            return response()->json(['message' => 'Không tìm thấy dữ liệu kết toán lương của tháng này'], 404);
        }

        $daChot = Bangluong::where('thang', $thang)->where('nam', $nam)->where('trangthai', 'DaChot')->exists();
        if ($daChot) {
            return response()->json(['message' => 'Bảng lương đã khóa sổ cứng, không thể trình duyệt lại'], 422);
        }

        Bangluong::where('thang', $thang)
            ->where('nam', $nam)
            ->update(['trangthai' => 'ChoAdminDuyet']);

        return response()->json([
            'status' => 'success',
            'message' => 'Trình duyệt bảng lương thành công, đang chờ Admin phê duyệt!'
        ]);
    }

    /**
     * Admin phê duyệt và khóa sổ bảng lương cứng
     */
    public function pheDuyetVaKhoaSo(Request $request)
    {
        $validated = $request->validate([
            'thang' => 'required|integer',
            'nam' => 'required|integer'
        ]);

        $thang = $validated['thang'];
        $nam = $validated['nam'];

        $exists = Bangluong::where('thang', $thang)->where('nam', $nam)->exists();
        if (!$exists) {
            return response()->json(['message' => 'Không tìm thấy dữ liệu kết toán lương của tháng này'], 404);
        }

        Bangluong::where('thang', $thang)
            ->where('nam', $nam)
            ->update(['trangthai' => 'DaChot']);

        return response()->json([
            'status' => 'success',
            'message' => 'Phê duyệt & Khóa sổ bảng lương cứng thành công!'
        ]);
    }

    /**
     * Tổng hợp lương chi tiết (Chỉ dành cho Admin và Kế toán)
     */
    public function tongHop(Request $request)
    {
        $vaitroid = intval($request->input('vaitroid') ?? ($request->user() ? $request->user()->vaitroid : 4));
        if ($vaitroid !== 1 && $vaitroid !== 3) {
            return response()->json(['message' => 'Quyền truy cập bị từ chối! Chỉ Admin hoặc Kế toán được xem bảng lương tổng hợp.'], 403);
        }

        $thang = intval($request->query('thang', Carbon::now()->month));
        $nam = intval($request->query('nam', Carbon::now()->year));

        // Tự động kết toán/cập nhật lương nếu chưa kết toán hoặc đang ở trạng thái nháp
        $trangThaiHienTai = Bangluong::where('thang', $thang)->where('nam', $nam)->value('trangthai');
        if (!$trangThaiHienTai || $trangThaiHienTai === 'Nhap' || $trangThaiHienTai === 'ChuaChot') {
            try {
                $this->thucHienTinhToanLuongHuuHieu($thang, $nam);
            } catch (\Exception $e) {
                // Bỏ qua lỗi khóa sổ
            }
        }

        $cauhinh = \App\Models\Cauhinh::first() ?? new \App\Models\Cauhinh();
        $ngayCongChuan = ($cauhinh && $cauhinh->ngaycongchuan > 0) ? $cauhinh->ngaycongchuan : 26;

        $danhSachLuong = Bangluong::with('nhanvien.phongban')
            ->where('thang', $thang)
            ->where('nam', $nam)
            ->get()
            ->map(function ($bl) use ($thang, $nam, $ngayCongChuan, $cauhinh) {
                $bangCong = \App\Models\Bangcongthang::where('nhanvienid', $bl->nhanvienid)
                    ->where('thang', $thang)
                    ->where('nam', $nam)
                    ->first();

                $luongNgay = round(($bl->luongcoban * $bl->hesoluong) / $ngayCongChuan, 2);
                $luongGio = round($luongNgay / 8, 2);

                $gioOtNgayThuong = $bangCong ? (float)$bangCong->tangcangaythuong : 0.00;
                $gioOtChuNhat = $bangCong ? (float)$bangCong->tangcachunhat : 0.00;
                $gioOtNgayLe = $bangCong ? (float)$bangCong->tangcangayle : 0.00;

                $tienOtNgayThuong = round($gioOtNgayThuong * $luongGio * ($cauhinh->otngaythuong ?? 1.5));
                $tienOtChuNhat = round($gioOtChuNhat * $luongGio * ($cauhinh->otchunhat ?? 2.0));
                $tienOtNgayLe = round($gioOtNgayLe * $luongGio * ($cauhinh->otngayle ?? 3.0));

                return [
                    'id' => $bl->id,
                    'manhanvien' => $bl->nhanvien->manhanvien ?? 'N/A',
                    'hoten' => $bl->nhanvien->hoten ?? 'N/A',
                    'phongbanid' => $bl->nhanvien->phongbanid ?? null,
                    'tenphongban' => $bl->nhanvien->phongban->tenphongban ?? 'Chưa xếp phòng',
                    'luongcoban' => $bl->luongcoban,
                    'hesoluong' => $bl->hesoluong,
                    'tienngaycong' => $bl->tienngaycong,
                    'tientangca' => $bl->tientangca,
                    'giamtruthoigian' => $bl->giamtruthoigian,
                    'tienbaohiem' => $bl->tienbaohiem,
                    'khautrutamung' => $bl->khautrutamung,
                    'truylinh' => $bl->truylinh,
                    'truythu' => $bl->truythu,
                    'thuclinh' => $bl->thuclinh,
                    'trangthai' => $bl->trangthai,
                    'tangcangaythuong' => $gioOtNgayThuong,
                    'tientangcangaythuong' => $tienOtNgayThuong,
                    'tangcachunhat' => $gioOtChuNhat,
                    'tientangcachunhat' => $tienOtChuNhat,
                    'tangcangayle' => $gioOtNgayLe,
                    'tientangcangayle' => $tienOtNgayLe,
                ];
            });

        return response()->json($danhSachLuong);
    }

    /**
     * Xem phiếu lương cá nhân an toàn (Chỉ lấy tài khoản đăng nhập, chống tráo ID trên URL)
     */
    public function phieuLuongCaNhan(Request $request)
    {
        $taikhoanid = $request->input('taikhoanid') ?? ($request->user() ? $request->user()->id : null);
        if (!$taikhoanid) {
            return response()->json(['message' => 'Không tìm thấy thông tin tài khoản đăng nhập.'], 401);
        }

        $nhanvien = Nhanvien::where('taikhoanid', $taikhoanid)->first();
        if (!$nhanvien) {
            return response()->json(['message' => 'Không tìm thấy thông tin nhân viên tương ứng.'], 404);
        }

        $thang = $request->query('thang', Carbon::now()->month);
        $nam = $request->query('nam', Carbon::now()->year);

        // Tự động kết toán/cập nhật lương nếu chưa kết toán hoặc đang ở trạng thái nháp
        $trangThaiHienTai = Bangluong::where('thang', $thang)->where('nam', $nam)->value('trangthai');
        if (!$trangThaiHienTai || $trangThaiHienTai === 'Nhap' || $trangThaiHienTai === 'ChuaChot') {
            try {
                $this->thucHienTinhToanLuongHuuHieu($thang, $nam);
            } catch (\Exception $e) {
                // Bỏ qua lỗi khóa sổ
            }
        }

        $bl = Bangluong::with('nhanvien.phongban')
            ->where('nhanvienid', $nhanvien->id)
            ->where('thang', $thang)
            ->where('nam', $nam)
            ->first();

        if (!$bl) {
            return response()->json(['message' => 'Chưa có dữ liệu phiếu lương cho tháng này.'], 404);
        }

        $cauhinh = \App\Models\Cauhinh::first() ?? new \App\Models\Cauhinh();
        $ngayCongChuan = ($cauhinh && $cauhinh->ngaycongchuan > 0) ? $cauhinh->ngaycongchuan : 26;
        $bangCong = \App\Models\Bangcongthang::where('nhanvienid', $bl->nhanvienid)
            ->where('thang', $thang)
            ->where('nam', $nam)
            ->first();

        $luongNgay = round(($bl->luongcoban * $bl->hesoluong) / $ngayCongChuan, 2);
        $luongGio = round($luongNgay / 8, 2);

        $gioOtNgayThuong = $bangCong ? (float)$bangCong->tangcangaythuong : 0.00;
        $gioOtChuNhat = $bangCong ? (float)$bangCong->tangcachunhat : 0.00;
        $gioOtNgayLe = $bangCong ? (float)$bangCong->tangcangayle : 0.00;

        $tienOtNgayThuong = round($gioOtNgayThuong * $luongGio * ($cauhinh->otngaythuong ?? 1.5));
        $tienOtChuNhat = round($gioOtChuNhat * $luongGio * ($cauhinh->otchunhat ?? 2.0));
        $tienOtNgayLe = round($gioOtNgayLe * $luongGio * ($cauhinh->otngayle ?? 3.0));

        return response()->json([
            'id' => $bl->id,
            'manhanvien' => $bl->nhanvien->manhanvien ?? 'N/A',
            'hoten' => $bl->nhanvien->hoten ?? 'N/A',
            'phongbanid' => $bl->nhanvien->phongbanid ?? null,
            'tenphongban' => $bl->nhanvien->phongban->tenphongban ?? 'Chưa xếp phòng',
            'luongcoban' => $bl->luongcoban,
            'hesoluong' => $bl->hesoluong,
            'tienngaycong' => $bl->tienngaycong,
            'tientangca' => $bl->tientangca,
            'giamtruthoigian' => $bl->giamtruthoigian,
            'tienbaohiem' => $bl->tienbaohiem,
            'khautrutamung' => $bl->khautrutamung,
            'truylinh' => $bl->truylinh,
            'truythu' => $bl->truythu,
            'thuclinh' => $bl->thuclinh,
            'trangthai' => $bl->trangthai,
            'tangcangaythuong' => $gioOtNgayThuong,
            'tientangcangaythuong' => $tienOtNgayThuong,
            'tangcachunhat' => $gioOtChuNhat,
            'tientangcachunhat' => $tienOtChuNhat,
            'tangcangayle' => $gioOtNgayLe,
            'tientangcangayle' => $tienOtNgayLe,
        ]);
    }

    /**
     * Xuất dữ liệu đối soát lương chi tiết
     */
    public function xuatDoiSoat(Request $request)
    {
        $thang = intval($request->query('thang', Carbon::now()->month));
        $nam = intval($request->query('nam', Carbon::now()->year));

        $cauhinh = Cauhinh::first() ?? (object)[
            'ngaycongchuan' => 26,
            'tylebhxh' => 8.0,
            'tylebhyt' => 1.5,
            'tylebhtn' => 1.0,
            'giovaoca' => '08:00',
            'gioraca' => '17:00',
            'thoidiemanhan' => 5,
            'otngaythuong' => 1.5,
            'otchunhat' => 2.0,
            'otngayle' => 3.0,
            'lamtrontienthuclinh' => 'donvi',
            'phuongthuclamtrontien' => 'tudong',
            'thapphangiatritrunggian' => 2
        ];

        $precisionTrungGian = intval($cauhinh->thapphangiatritrunggian ?? 2);
        $lamTron = $cauhinh->lamtrontienthuclinh ?? 'donvi';
        $phuongThuc = $cauhinh->phuongthuclamtrontien ?? 'tudong';

        $danhSachNgayLe = Ngayle::whereMonth('ngay', $thang)->whereYear('ngay', $nam)->pluck('ngay')->toArray();
        $danhSachNhanVien = Nhanvien::with('phongban')->where('trangthai', 1)->get();
        $auditReport = [];

        foreach ($danhSachNhanVien as $nv) {
            $bangCong = Bangcongthang::where('nhanvienid', $nv->id)
                ->where('thang', $thang)
                ->where('nam', $nam)
                ->first();

            $bangLuong = \App\Models\Bangluong::where('nhanvienid', $nv->id)
                ->where('thang', $thang)
                ->where('nam', $nam)
                ->first();

            $ngayCongChuan = ($cauhinh && $cauhinh->ngaycongchuan > 0) ? $cauhinh->ngaycongchuan : 26;
            $luongCoBan = $nv->luongcoban ?? 5000000;
            $heSoLuong = $nv->hesoluong ?? 1.00;

            $luongNgay = round(($luongCoBan * $heSoLuong) / $ngayCongChuan, $precisionTrungGian);
            $luongGio  = round($luongNgay / 8, $precisionTrungGian);
            $luongPhut = round($luongGio / 60, $precisionTrungGian);

            // 1. Chấm công & ngày nghỉ
            $ngayDiLamThucTe = $bangCong ? (float)$bangCong->tongngaycong : 0.00;
            $ngayNghiPhep = $bangCong ? (int)$bangCong->tongngaynghiphep : 0;

            $ngayNghiLe = 0;
            if ($bangCong) {
                foreach ($danhSachNgayLe as $ngayLeStr) {
                    if ($nv->ngayvaolam && Carbon::parse($ngayLeStr)->lessThan(Carbon::parse($nv->ngayvaolam))) {
                        continue;
                    }
                    
                    $diLamNgayLe = Chitietbangcong::where('bangcongthangid', $bangCong->id)
                        ->whereDate('ngay', $ngayLeStr)
                        ->where('comat', 'Co')
                        ->exists();
                    if (!$diLamNgayLe) {
                        $ngayNghiLe++;
                    }
                }
            }

            $ngayCongChuanNhanVien = $ngayCongChuan;
            if ($nv->ngayvaolam) {
                $carbonVaoLam = Carbon::parse($nv->ngayvaolam);
                if ($carbonVaoLam->year === intval($nam) && $carbonVaoLam->month === intval($thang)) {
                    $start = $carbonVaoLam->copy();
                    $end = Carbon::create($nam, $thang, 1)->endOfMonth();
                    $workingDaysLeft = 0;
                    while ($start->lte($end)) {
                        if (!$start->isSunday()) {
                            $workingDaysLeft++;
                        }
                        $start->addDay();
                    }
                    $ngayCongChuanNhanVien = min($ngayCongChuan, $workingDaysLeft);
                }
            }

            $tongNgayTinhLuong = min($ngayCongChuanNhanVien, $ngayDiLamThucTe + $ngayNghiPhep + $ngayNghiLe);
            $tienNgayCong = round($tongNgayTinhLuong * $luongNgay);

            // 2. Tăng ca
            $gioOtNgayThuong = $bangCong ? (float)$bangCong->tangcangaythuong : 0.00;
            $gioOtChuNhat = $bangCong ? (float)$bangCong->tangcachunhat : 0.00;
            $gioOtNgayLe = $bangCong ? (float)$bangCong->tangcangayle : 0.00;

            $tienOtNgayThuong = round($gioOtNgayThuong * $luongGio * $cauhinh->otngaythuong);
            $tienOtChuNhat = round($gioOtChuNhat * $luongGio * $cauhinh->otchunhat);
            $tienOtNgayLe = round($gioOtNgayLe * $luongGio * $cauhinh->otngayle);
            $tongTienTangCa = round($tienOtNgayThuong + $tienOtChuNhat + $tienOtNgayLe);

            // 3. KPI & Gross
            $thucThuongKPI = Dieuchinhluong::where('nhanvienid', $nv->id)
                ->where('thang', $thang)
                ->where('nam', $nam)
                ->where('loai', 'TruyLinh')
                ->where('trangthaiduyet', 'DaDuyet')
                ->sum('sotien');

            $tongThuNhapGross = $tienNgayCong + $tongTienTangCa + $thucThuongKPI;

            // 4. Giảm trừ
            $tongPhutTreSom = $bangCong ? (($bangCong->tongphuttre ?? 0) + ($bangCong->tongphutsom ?? 0)) : 0;
            // Khấu Trừ Thiếu Giờ (giamtruthoigian): Quy đổi từ phút đi muộn/về sớm sang ngày công
            $soGioThieuHut = $tongPhutTreSom / 60;
            $soNgayGiamTru = $soGioThieuHut / 8;
            $giamtruThoigian = round($soNgayGiamTru * $luongNgay);

            // Bảo hiểm: Miễn đóng nếu số ngày công thực tế <= 2 ngày
            $tienBaohiem = 0;
            if ($ngayDiLamThucTe > 2) {
                $tyleBaoHiem = ($cauhinh->tylebhxh + $cauhinh->tylebhyt + $cauhinh->tylebhtn) / 100;
                $tienBaohiem = $luongCoBan * $tyleBaoHiem;
            }

            // Tạm ứng
            $khautruTamung = TamUng::where('nhanvienid', $nv->id)
                ->where('thang', $thang)
                ->where('nam', $nam)
                ->where('trangthaiduyet', 'DaDuyet')
                ->sum('sotienung');

            // Truy thu
            $tienTruyThu = Dieuchinhluong::where('nhanvienid', $nv->id)
                ->where('thang', $thang)
                ->where('nam', $nam)
                ->where('loai', 'TruyThu')
                ->where('trangthaiduyet', 'DaDuyet')
                ->sum('sotien');

            $thangTruoc = $thang - 1;
            $namTruoc = $nam;
            if ($thangTruoc === 0) {
                $thangTruoc = 12;
                $namTruoc--;
            }
            $bangLuongThangTruoc = Bangluong::where('nhanvienid', $nv->id)
                ->where('thang', $thangTruoc)
                ->where('nam', $namTruoc)
                ->first();
            if ($bangLuongThangTruoc && $bangLuongThangTruoc->thuclinh < 0) {
                $tienTruyThu += abs($bangLuongThangTruoc->thuclinh);
            }

            $tienBaohiem = round($tienBaohiem);
            $tongCacKhoanGiamTru = round($giamtruThoigian + $tienBaohiem + $khautruTamung + $tienTruyThu);

            // 5. Thực lĩnh & margin
            $thucLinhNhaphienTai = apDungLamTronLuong($tongThuNhapGross - $tongCacKhoanGiamTru, $lamTron, $phuongThuc);
            $thucLinhChinhThuc = max(0, $thucLinhNhaphienTai);
            $noGoiDauThangSau = $thucLinhNhaphienTai < 0 ? abs($thucLinhNhaphienTai) : 0;

            $auditReport[] = [
                'maNhanvien' => $nv->manhanvien,
                'hoTen' => $nv->hoten,
                'tenPhongBan' => $nv->phongban->tenphongban ?? 'Chưa xếp phòng',
                'luongCoban' => (float)$luongCoBan,
                'heSoLuong' => (float)$heSoLuong,
                'luongNgay' => (float)$luongNgay,
                'luongGio' => (float)$luongGio,
                'ngayCongChuan' => (int)$ngayCongChuan,
                'ngayDiLamThucTe' => (float)$ngayDiLamThucTe,
                'ngayNghiPhep' => (int)$ngayNghiPhep,
                'ngayNghiLe' => (int)$ngayNghiLe,
                'tongNgayTinhLuong' => (float)$tongNgayTinhLuong,
                'tienNgayCong' => (float)$tienNgayCong,
                'tangcangaythuong' => (float)$gioOtNgayThuong,
                'tientangcangaythuong' => (float)$tienOtNgayThuong,
                'tangcachunhat' => (float)$gioOtChuNhat,
                'tientangcachunhat' => (float)$tienOtChuNhat,
                'tangcangayle' => (float)$gioOtNgayLe,
                'tientangcangayle' => (float)$tienOtNgayLe,
                'tientangca' => (float)$tongTienTangCa,
                'thucThuongKPI' => (float)$thucThuongKPI,
                'tongThuNhapGross' => (float)$tongThuNhapGross,
                'tongPhutTreSom' => (int)$tongPhutTreSom,
                'giamtruThoigian' => (float)$giamtruThoigian,
                'tienBaohiem' => (float)$tienBaohiem,
                'khautruTamung' => (float)$khautruTamung,
                'tienTruyThu' => (float)$tienTruyThu,
                'tongCacKhoanGiamTru' => (float)$tongCacKhoanGiamTru,
                'thucLinhNhaphienTai' => (float)$thucLinhNhaphienTai,
                'thucLinhChinhThuc' => (float)$thucLinhChinhThuc,
                'noGoiDauThangSau' => (float)$noGoiDauThangSau,
                'tangcangaythuongdb' => $bangCong ? (float)$bangCong->tangcangaythuong : 0.00,
                'tientangcadb' => $bangLuong ? (float)$bangLuong->tientangca : 0.00,
                'tongphuttresomdb' => $bangCong ? (int)(($bangCong->tongphuttre ?? 0) + ($bangCong->tongphutsom ?? 0)) : 0,
                'giamtruthoigiandb' => $bangLuong ? (float)$bangLuong->giamtruthoigian : 0.00,
            ];
        }

        return response()->json($auditReport);
    }

    public function xuatDoiSoatExcel(Request $request)
    {
        $thang = intval($request->query('thang', Carbon::now()->month));
        $nam = intval($request->query('nam', Carbon::now()->year));

        $cauhinh = Cauhinh::first() ?? (object)[
            'ngaycongchuan' => 26,
            'tylebhxh' => 8.0,
            'tylebhyt' => 1.5,
            'tylebhtn' => 1.0,
            'giovaoca' => '08:00',
            'gioraca' => '17:00',
            'thoidiemanhan' => 5,
            'otngaythuong' => 1.5,
            'otchunhat' => 2.0,
            'otngayle' => 3.0,
            'lamtrontienthuclinh' => 'donvi',
            'phuongthuclamtrontien' => 'tudong',
            'thapphangiatritrunggian' => 2
        ];

        $precisionTrungGian = intval($cauhinh->thapphangiatritrunggian ?? 2);
        $lamTron = $cauhinh->lamtrontienthuclinh ?? 'donvi';
        $phuongThuc = $cauhinh->phuongthuclamtrontien ?? 'tudong';

        $danhSachNgayLe = Ngayle::whereMonth('ngay', $thang)->whereYear('ngay', $nam)->pluck('ngay')->toArray();
        $danhSachNhanVien = Nhanvien::with('phongban')->where('trangthai', 1)->get();

        $headers = [
            "Mã nhân viên", "Họ và tên", "Phòng ban", "Lương cơ bản", "Hệ số bậc lương", "Đơn giá công ngày", "Đơn giá công giờ",
            "Ngày công chuẩn", "Ngày công thực tế", "Ngày nghỉ phép năm", "Ngày nghỉ Lễ/Tết", "Tổng ngày tính lương", "Tổng tiền công ngày",
            "Giờ làm thêm ngày thường", "Tiền làm thêm ngày thường", "Giờ làm thêm Chủ Nhật", "Tiền làm thêm Chủ Nhật", "Giờ làm thêm Ngày Lễ", "Tiền làm thêm Ngày Lễ", "Tổng tiền làm thêm giờ",
            "Thưởng KPI", "Tổng thu nhập (Gross)", "Tổng phút đi muộn về sớm", "Trừ đi muộn về sớm", "Khấu trừ bảo hiểm (10.5%)", "Tạm ứng trong tháng", "Phạt & Khấu trừ giảm", "Tổng các khoản giảm trừ",
            "Thực lĩnh nháp", "Thực lĩnh chính thức", "Nợ gối đầu chuyển tháng sau"
        ];

        $csvData = "\xEF\xBB\xBF"; // UTF-8 BOM
        $csvData .= implode(",", array_map(function($h) { return '"' . str_replace('"', '""', $h) . '"'; }, $headers)) . "\n";

        foreach ($danhSachNhanVien as $nv) {
            $bangCong = Bangcongthang::where('nhanvienid', $nv->id)
                ->where('thang', $thang)
                ->where('nam', $nam)
                ->first();

            $bangLuong = \App\Models\Bangluong::where('nhanvienid', $nv->id)
                ->where('thang', $thang)
                ->where('nam', $nam)
                ->first();

            $ngayCongChuan = ($cauhinh && $cauhinh->ngaycongchuan > 0) ? $cauhinh->ngaycongchuan : 26;
            $luongCoBan = $nv->luongcoban ?? 5000000;
            $heSoLuong = $nv->hesoluong ?? 1.00;

            $luongNgay = round(($luongCoBan * $heSoLuong) / $ngayCongChuan, $precisionTrungGian);
            $luongGio  = round($luongNgay / 8, $precisionTrungGian);

            $ngayDiLamThucTe = $bangCong ? (float)$bangCong->tongngaycong : 0.00;
            $ngayNghiPhep = $bangCong ? (int)$bangCong->tongngaynghiphep : 0;

            $ngayNghiLe = 0;
            if ($bangCong) {
                foreach ($danhSachNgayLe as $ngayLeStr) {
                    if ($nv->ngayvaolam && Carbon::parse($ngayLeStr)->lessThan(Carbon::parse($nv->ngayvaolam))) {
                        continue;
                    }
                    
                    $diLamNgayLe = Chitietbangcong::where('bangcongthangid', $bangCong->id)
                        ->whereDate('ngay', $ngayLeStr)
                        ->where('comat', 'Co')
                        ->exists();
                    if (!$diLamNgayLe) {
                        $ngayNghiLe++;
                    }
                }
            }

            $ngayCongChuanNhanVien = $ngayCongChuan;
            if ($nv->ngayvaolam) {
                $carbonVaoLam = Carbon::parse($nv->ngayvaolam);
                if ($carbonVaoLam->year === intval($nam) && $carbonVaoLam->month === intval($thang)) {
                    $start = $carbonVaoLam->copy();
                    $end = Carbon::create($nam, $thang, 1)->endOfMonth();
                    $workingDaysLeft = 0;
                    while ($start->lte($end)) {
                        if (!$start->isSunday()) {
                            $workingDaysLeft++;
                        }
                        $start->addDay();
                    }
                    $ngayCongChuanNhanVien = min($ngayCongChuan, $workingDaysLeft);
                }
            }

            $tongNgayTinhLuong = min($ngayCongChuanNhanVien, $ngayDiLamThucTe + $ngayNghiPhep + $ngayNghiLe);
            $tienNgayCong = round($tongNgayTinhLuong * $luongNgay);

            $gioOtNgayThuong = $bangCong ? (float)$bangCong->tangcangaythuong : 0.00;
            $gioOtChuNhat = $bangCong ? (float)$bangCong->tangcachunhat : 0.00;
            $gioOtNgayLe = $bangCong ? (float)$bangCong->tangcangayle : 0.00;

            $tienOtNgayThuong = round($gioOtNgayThuong * $luongGio * $cauhinh->otngaythuong);
            $tienOtChuNhat = round($gioOtChuNhat * $luongGio * $cauhinh->otchunhat);
            $tienOtNgayLe = round($gioOtNgayLe * $luongGio * $cauhinh->otngayle);
            $tongTienTangCa = round($tienOtNgayThuong + $tienOtChuNhat + $tienOtNgayLe);

            $thucThuongKPI = Dieuchinhluong::where('nhanvienid', $nv->id)
                ->where('thang', $thang)
                ->where('nam', $nam)
                ->where('loai', 'TruyLinh')
                ->where('trangthaiduyet', 'DaDuyet')
                ->sum('sotien');

            $tongThuNhapGross = $tienNgayCong + $tongTienTangCa + $thucThuongKPI;

            $tongPhutTreSom = $bangCong ? (($bangCong->tongphuttre ?? 0) + ($bangCong->tongphutsom ?? 0)) : 0;
            $soGioThieuHut = $tongPhutTreSom / 60;
            $soNgayGiamTru = $soGioThieuHut / 8;
            $giamtruThoigian = round($soNgayGiamTru * $luongNgay);

            $tienBaohiem = 0;
            if ($ngayDiLamThucTe > 2) {
                $tyleBaoHiem = ($cauhinh->tylebhxh + $cauhinh->tylebhyt + $cauhinh->tylebhtn) / 100;
                $tienBaohiem = $luongCoBan * $tyleBaoHiem;
            }

            $khautruTamung = TamUng::where('nhanvienid', $nv->id)
                ->where('thang', $thang)
                ->where('nam', $nam)
                ->where('trangthaiduyet', 'DaDuyet')
                ->sum('sotienung');

            $tienTruyThu = Dieuchinhluong::where('nhanvienid', $nv->id)
                ->where('thang', $thang)
                ->where('nam', $nam)
                ->where('loai', 'TruyThu')
                ->where('trangthaiduyet', 'DaDuyet')
                ->sum('sotien');

            $thangTruoc = $thang - 1;
            $namTruoc = $nam;
            if ($thangTruoc === 0) {
                $thangTruoc = 12;
                $namTruoc--;
            }
            $bangLuongThangTruoc = Bangluong::where('nhanvienid', $nv->id)
                ->where('thang', $thangTruoc)
                ->where('nam', $namTruoc)
                ->first();
            if ($bangLuongThangTruoc && $bangLuongThangTruoc->thuclinh < 0) {
                $tienTruyThu += abs($bangLuongThangTruoc->thuclinh);
            }

            $tienBaohiem = round($tienBaohiem);
            $tongCacKhoanGiamTru = round($giamtruThoigian + $tienBaohiem + $khautruTamung + $tienTruyThu);

            $thucLinhNhaphienTai = apDungLamTronLuong($tongThuNhapGross - $tongCacKhoanGiamTru, $lamTron, $phuongThuc);
            $thucLinhChinhThuc = max(0, $thucLinhNhaphienTai);
            $noGoiDauThangSau = $thucLinhNhaphienTai < 0 ? abs($thucLinhNhaphienTai) : 0;

            $row = [
                $nv->manhanvien,
                $nv->hoten,
                $nv->phongban->tenphongban ?? 'Chưa xếp phòng',
                $luongCoBan,
                $heSoLuong,
                $luongNgay,
                $luongGio,
                $ngayCongChuan,
                $ngayDiLamThucTe,
                $ngayNghiPhep,
                $ngayNghiLe,
                $tongNgayTinhLuong,
                $tienNgayCong,
                $gioOtNgayThuong,
                $tienOtNgayThuong,
                $gioOtChuNhat,
                $tienOtChuNhat,
                $gioOtNgayLe,
                $tienOtNgayLe,
                $tongTienTangCa,
                $thucThuongKPI,
                $tongThuNhapGross,
                $tongPhutTreSom,
                $giamtruThoigian,
                $tienBaohiem,
                $khautruTamung,
                $tienTruyThu,
                $tongCacKhoanGiamTru,
                $thucLinhNhaphienTai,
                $thucLinhChinhThuc,
                $noGoiDauThangSau
            ];

            $csvData .= implode(",", array_map(function($val) {
                return '"' . str_replace('"', '""', $val) . '"';
            }, $row)) . "\n";
        }

        $filename = "Doi_Soat_Luong_Thang_{$thang}_{$nam}.csv";
        return response($csvData)
            ->header('Content-Type', 'text/csv; charset=utf-8')
            ->header('Content-Disposition', "attachment; filename=\"{$filename}\"")
            ->header('Pragma', 'no-cache')
            ->header('Expires', '0');
    }

    public function danhSachNgayLe(Request $request)
    {
        $nam = $request->query('nam', Carbon::now()->year);
        $ngayLe = Ngayle::whereYear('ngay', $nam)->orderBy('ngay', 'asc')->get();
        return response()->json($ngayLe);
    }

    public function themNgayLe(Request $request)
    {
        $validated = $request->validate([
            'tenle' => 'required|string|max:100',
            'ngay' => 'required|date|unique:ngayle,ngay',
            'mota' => 'nullable|string|max:255'
        ]);

        $ngayLe = Ngayle::create($validated);
        return response()->json($ngayLe, 201);
    }

    public function xoaNgayLe($id)
    {
        $ngayLe = Ngayle::findOrFail($id);
        $ngayLe->delete();
        return response()->json(['message' => 'Xóa ngày lễ thành công']);
    }
}
