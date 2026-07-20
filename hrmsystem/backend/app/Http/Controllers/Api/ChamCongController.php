<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Chamcong;
use App\Models\Nhanvien;
use App\Models\Bangcongthang;
use App\Models\Chitietbangcong;
use App\Models\Cauhinh;
use Illuminate\Http\Request;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class ChamCongController extends Controller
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
     * Ghi nhận chấm công gửi từ hệ thống Python FaceID
     */
    public function quetMat(Request $request)
    {
        $validated = $request->validate([
            'employee_id' => 'required_without:nhanvienid|string',
            'nhanvienid' => 'required_without:employee_id|string',
            'type' => 'required_without:loai|string',
            'loai' => 'required_without:type|string',
            'status' => 'required|string',
            'message' => 'nullable|string',
        ]);

        $employeeId = $request->input('employee_id') ?? $request->input('nhanvienid');
        $typeInput = $request->input('type') ?? $request->input('loai');
        $type = strtolower($typeInput) === 'checkout' ? 'checkout' : 'checkin';

        // Kiểm tra nhân viên tồn tại
        $nhanvien = Nhanvien::where('manhanvien', $employeeId)->first();
        if (!$nhanvien) {
            return response()->json(['status' => 'error', 'message' => 'Không tìm thấy nhân viên'], 404);
        }

        // Đọc ảnh và chuyển sang Base64
        $base64Image = null;
        if ($request->hasFile('image')) {
            $file = $request->file('image');
            $base64Image = 'data:image/jpeg;base64,' . base64_encode(file_get_contents($file));
        }

        $now = Carbon::now();
        $todayDate = $now->toDateString();
        $thang = $now->month;
        $nam = $now->year;

        // Kiểm tra khóa sổ tài chính của tháng hiện tại
        if ($this->isLocked($thang, $nam)) {
            return response()->json([
                'status' => 'error',
                'message' => "Bảng lương tháng {$thang}/{$nam} đã khóa sổ. Không thể điểm danh!"
            ], 422);
        }

        // 1. Lấy cấu hình hệ thống
        $cauhinh = Cauhinh::first() ?? (object)[
            'giovaoca' => '08:00',
            'gioraca' => '17:00',
            'thoidiemanhan' => 5,
            'checkouttoida' => '23:30',
        ];

        // Kiểm tra số lần checkin / checkout trong ngày và thứ tự
        if ($type === 'checkin') {
            $daCheckin = Chamcong::where('manhanvien', $employeeId)
                ->where('type', 'checkin')
                ->whereDate('thoigian', $todayDate)
                ->exists();
            if ($daCheckin) {
                return response()->json([
                    'status' => 'warning',
                    'message' => 'Bạn đã check-in ngày hôm nay rồi!'
                ], 200);
            }
        } else {
            // type === 'checkout'
            $daCheckin = Chamcong::where('manhanvien', $employeeId)
                ->where('type', 'checkin')
                ->whereDate('thoigian', $todayDate)
                ->exists();
            if (!$daCheckin) {
                return response()->json([
                    'status' => 'warning',
                    'message' => 'Bạn chưa thực hiện check-in hôm nay. Vui lòng check-in trước!'
                ], 200);
            }

            $daCheckout = Chamcong::where('manhanvien', $employeeId)
                ->where('type', 'checkout')
                ->whereDate('thoigian', $todayDate)
                ->exists();
            if ($daCheckout) {
                return response()->json([
                    'status' => 'warning',
                    'message' => 'Bạn đã check-out ngày hôm nay rồi!'
                ], 200);
            }
        }

        DB::beginTransaction();
        try {
            // 1. Lưu bản ghi vào bảng cham_cong
            $chamcong = Chamcong::create([
                'manhanvien' => $employeeId,
                'type' => $type,
                'thoigian' => $now,
                'anhquet' => $base64Image,
                'trangthai' => 'matched',
            ]);

            // 2. Tự động đồng bộ sang bảng công (bangcongthang & chitietbangcong)
            $thang = $now->month;
            $nam = $now->year;

            // Tìm hoặc tạo bảng công tháng
            $bangCongThang = Bangcongthang::firstOrCreate(
                ['nhanvienid' => $nhanvien->id, 'thang' => $thang, 'nam' => $nam],
                ['tongngaycong' => 0.00, 'trangthai' => 'ChuaChot']
            );

            // Tìm hoặc tạo chi tiết bảng công ngày hôm nay
            $chiTiet = Chitietbangcong::firstOrNew([
                'bangcongthangid' => $bangCongThang->id,
                'ngay' => $todayDate
            ]);

            $chiTiet->comat = 'Co';
            
            // Tính số giờ làm việc, phút đi muộn, phút về sớm
            if ($type === 'checkin') {
                $chiTiet->giocheckin = $now->toTimeString();
                
                // So sánh giờ checkin với cấu hình giờ vào ca
                $gioVaoCaCarbon = Carbon::parse($todayDate . ' ' . $cauhinh->giovaoca);
                if ($now->greaterThan($gioVaoCaCarbon)) {
                    $diffInMinutes = $now->diffInMinutes($gioVaoCaCarbon);
                    // Hỗ trợ ân hạn giờ vào ca (Grace Period)
                    if ($diffInMinutes <= $cauhinh->thoidiemanhan) {
                        $chiTiet->sophutdimuon = 0; // Đi muộn trong khoảng ân hạn => Không phạt
                    } else {
                        $chiTiet->sophutdimuon = $diffInMinutes; // Tính đủ số phút trễ thực tế
                    }
                } else {
                    $chiTiet->sophutdimuon = 0;
                }
                
                $chiTiet->sogio = 4.00; // Mặc định vào ca tính nửa ngày công (4 tiếng)
            } else {
                $chiTiet->giocheckout = $now->toTimeString();
                
                // So sánh giờ checkout với cấu hình giờ ra ca
                $gioRaCaCarbon = Carbon::parse($todayDate . ' ' . $cauhinh->gioraca);
                if ($now->lessThan($gioRaCaCarbon)) {
                    $chiTiet->sophutvesom = $gioRaCaCarbon->diffInMinutes($now); // Tính phút về sớm thực tế
                } else {
                    $chiTiet->sophutvesom = 0;
                }
                
                // Nếu đã checkin trước đó thì cập nhật thành cả ngày (8 tiếng)
                $chiTiet->sogio = 8.00;
            }
            $chiTiet->save();

            // Tính tổng công & tổng số phút vi phạm trong tháng của nhân viên
            $tongGio = Chitietbangcong::where('bangcongthangid', $bangCongThang->id)
                ->where('comat', 'Co')
                ->sum('sogio');

            $tongPhutTre = Chitietbangcong::where('bangcongthangid', $bangCongThang->id)
                ->sum('sophutdimuon') ?? 0;

            $tongPhutSom = Chitietbangcong::where('bangcongthangid', $bangCongThang->id)
                ->sum('sophutvesom') ?? 0;

            $bangCongThang->tongngaycong = $tongGio / 8.00;
            $bangCongThang->tongphuttre = $tongPhutTre;
            $bangCongThang->tongphutsom = $tongPhutSom;
            $bangCongThang->save();

            DB::commit();

            return response()->json([
                'status' => 'matched',
                'message' => 'Ghi nhận chấm công thành công.',
                'nhanvien' => [
                    'manhanvien' => $nhanvien->manhanvien,
                    'hoten' => $nhanvien->hoten
                ],
                'gio' => $now->toTimeString()
            ], 200);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['status' => 'error', 'message' => $e->getMessage()], 500);
        }
    }

    /**
     * Lấy danh sách lịch sử chấm công
     */
    public function history(Request $request)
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

        $query = Chamcong::with(['nhanvien.phongban', 'nhanvien.chucvu'])
            ->orderBy('thoigian', 'desc');

        if ($roleCode === 'GD' || $roleCode === 'TP_HR' || $roleCode === 'KT') {
            // Xem toàn bộ công ty, LOẠI TRỪ chính mình
            if ($myNhanVien) {
                $query->where('manhanvien', '!=', $myNhanVien->manhanvien);
            }
            // Lọc theo phòng ban nếu được chọn từ Frontend
            if ($request->has('phongban_id') && $request->phongban_id != '') {
                $pbId = $request->phongban_id;
                $query->whereHas('nhanvien', function($q) use ($pbId) {
                    $q->where('phongbanid', $pbId);
                });
            }
        } elseif ($roleCode === 'TP') {
            // Trưởng phòng chuyên môn: Chỉ xem phòng ban mình, LOẠI TRỪ chính mình
            if (!$myNhanVien) {
                return response()->json(['message' => 'Tài khoản quản lý chưa liên kết nhân viên!'], 403);
            }
            $pbId = $myNhanVien->phongbanid;
            $query->whereHas('nhanvien', function($q) use ($pbId, $myNhanVien) {
                $q->where('phongbanid', $pbId)
                  ->where('id', '!=', $myNhanVien->id);
            });
        } elseif ($roleCode === 'NV') {
            // Nhân viên thường: Chỉ xem của chính mình
            if (!$myNhanVien) {
                return response()->json(['message' => 'Tài khoản nhân viên chưa liên kết nhân sự!'], 403);
            }
            $query->where('manhanvien', $myNhanVien->manhanvien);
        } else {
            return response()->json(['message' => 'Bạn không có quyền xem dữ liệu này!'], 403);
        }

        // Lọc theo tìm kiếm (tên hoặc mã nhân viên)
        if ($request->has('search') && $request->search != '') {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('manhanvien', 'like', '%' . $search . '%')
                  ->orWhereHas('nhanvien', function ($sq) use ($search) {
                      $sq->where('hoten', 'like', '%' . $search . '%');
                  });
            });
        }

        // Lọc theo ngày
        if ($request->has('date') && $request->date != '') {
            $query->whereDate('thoigian', $request->date);
        }

        $history = $query->paginate(20);

        return response()->json($history);
    }

    /**
     * Tự động đóng ca cuối ngày cho nhân viên quên check-out
     */
    public function dongCaTuDong()
    {
        $cauhinh = Cauhinh::first() ?? (object)[
            'checkouttoida' => '23:30',
        ];
        
        $today = Carbon::today()->toDateString();
        $currentTime = Carbon::now();
        $limitTime = Carbon::parse($today . ' ' . $cauhinh->checkouttoida);
        
        $query = Chitietbangcong::whereNull('giocheckout')
            ->whereNotNull('giocheckin');
            
        if ($currentTime->greaterThan($limitTime)) {
            $query->where('ngay', '<=', $today);
        } else {
            $query->where('ngay', '<', $today);
        }
        
        $danhSachDongCa = $query->get();
        $dongCaCount = 0;
        
        foreach ($danhSachDongCa as $ct) {
            $carbonNgay = Carbon::parse($ct->ngay);
            if ($this->isLocked($carbonNgay->month, $carbonNgay->year)) {
                continue; // Bỏ qua nếu tháng này đã khóa sổ
            }

            // Đóng ca tự động: Gán giocheckout = checkouttoida, và chỉ tính 4 tiếng (nửa ngày công) để bảo vệ quỹ lương
            $ct->giocheckout = $cauhinh->checkouttoida;
            $ct->sogio = 4.00; 
            $ct->save();
            
            // Cập nhật lại tổng ngày công của bảng công tháng tương ứng
            $bangCongThang = $ct->bangcongthang;
            if ($bangCongThang) {
                $tongGio = Chitietbangcong::where('bangcongthangid', $bangCongThang->id)
                    ->where('comat', 'Co')
                    ->sum('sogio');
                $bangCongThang->tongngaycong = $tongGio / 8.00;
                $bangCongThang->save();
            }
            $dongCaCount++;
        }
        
        return response()->json([
            'status' => 'success',
            'message' => 'Đã tự động đóng ca cho ' . $dongCaCount . ' trường hợp quên checkout.'
        ]);
    }

    /**
     * Tra cứu lịch sử chấm công cá nhân bảo mật cao
     */
    public function caNhan(Request $request)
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
            return response()->json(['message' => 'Bạn không có quyền truy cập dữ liệu này!'], 403);
        }

        $vaitroid = intval($user->vaitroid);
        if ($vaitroid === 1) {
            return response()->json(['message' => 'Tài khoản của Ban quản trị thuộc diện miễn ca chấm công'], 403);
        }

        $nhanvien = $user->nhanvien;
        if (!$nhanvien) {
            return response()->json(['message' => 'Tài khoản chưa liên kết với nhân sự!'], 404);
        }

        $nhanvienid = $nhanvien->id;
        $maNhanVien = $nhanvien->manhanvien;

        // Truy vấn bảng chi tiết công ngày
        $query = \App\Models\Chitietbangcong::whereHas('bangcongthang', function($q) use ($nhanvienid) {
            $q->where('nhanvienid', $nhanvienid);
        });

        // Lọc theo khoảng ngày
        if ($request->has('tungay') && $request->tungay != '') {
            $query->where('ngay', '>=', $request->tungay);
        }
        if ($request->has('denngay') && $request->denngay != '') {
            $query->where('ngay', '<=', $request->denngay);
        }

        $rows = $query->orderBy('ngay', 'desc')->get();

        $result = [];
        foreach ($rows as $index => $row) {
            // Lấy ảnh quét từ bảng chamcong thô làm bằng chứng
            $anh = \App\Models\Chamcong::where('manhanvien', $maNhanVien)
                ->whereDate('thoigian', $row->ngay)
                ->where('type', 'checkin')
                ->value('anhquet');
            
            if (!$anh) {
                $anh = \App\Models\Chamcong::where('manhanvien', $maNhanVien)
                    ->whereDate('thoigian', $row->ngay)
                    ->where('type', 'checkout')
                    ->value('anhquet');
            }

            // Map trạng thái ngày công thân thiện tiếng Việt
            $trangThaiCong = 'N/A';
            if ($row->comat === 'Co') {
                $trangThaiCong = 'Có mặt';
            } elseif ($row->comat === 'NghiPhep') {
                $trangThaiCong = 'Nghỉ phép có lương';
            } elseif ($row->comat === 'Vang') {
                $trangThaiCong = 'Vắng mặt';
            } elseif ($row->comat === 'Khong') {
                $trangThaiCong = 'Không làm việc';
            } else {
                $trangThaiCong = $row->comat;
            }

            $result[] = [
                'stt' => $index + 1,
                'ngay' => $row->ngay,
                'giocheckin' => $row->giocheckin ?? 'N/A',
                'giocheckout' => $row->giocheckout ?? 'N/A',
                'sophutdimuon' => $row->sophutdimuon,
                'sophutvesom' => $row->sophutvesom,
                'comat' => $trangThaiCong,
                'anhquet' => $anh
            ];
        }

        return response()->json($result);
    }
}
