<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Phongban;
use Illuminate\Http\Request;

class PhongBanController extends Controller
{
    // 1. Lấy danh sách phòng ban
    public function index()
    {
        return response()->json(Phongban::all());
    }

    // 2. Thêm phòng ban mới
    public function store(Request $request)
    {
        $this->checkRole($request, [1]);

        $validated = $request->validate([
            'tenphongban' => 'required|string|unique:phongban,tenphongban|max:255',
        ]);

        $maphongban = $this->generateMaPhongBan($validated['tenphongban']);

        $phongban = Phongban::create([
            'tenphongban' => $validated['tenphongban'],
            'maphongban' => $maphongban
        ]);

        return response()->json(['message' => 'Thêm phòng ban thành công', 'data' => $phongban], 201);
    }

    // 3. Sửa phòng ban
    public function update(Request $request, $id)
    {
        $this->checkRole($request, [1]);

        $phongban = Phongban::findOrFail($id);

        $validated = $request->validate([
            'tenphongban' => 'required|string|max:255|unique:phongban,tenphongban,' . $id,
        ]);

        $maphongban = $this->generateMaPhongBan($validated['tenphongban']);

        $phongban->update([
            'tenphongban' => $validated['tenphongban'],
            'maphongban' => $maphongban
        ]);

        return response()->json(['message' => 'Cập nhật phòng ban thành công', 'data' => $phongban]);
    }

    // 4. Xóa phòng ban (Ràng buộc logic chặn xóa nếu có nhân viên)
    public function destroy(Request $request, $id)
    {
        $this->checkRole($request, [1]);

        $phongban = Phongban::findOrFail($id);

        // Kiểm tra xem phòng ban có nhân viên nào không
        if ($phongban->nhanviens()->exists()) {
            return response()->json([
                'message' => 'Không thể xóa phòng ban này vì hiện tại đang có nhân viên thuộc phòng.'
            ], 400); // Trả về lỗi 400 Bad Request
        }

        $phongban->delete();
        return response()->json(['message' => 'Xóa phòng ban thành công']);
    }

    // Hàm phụ: Tự động chuyển đổi "Kinh Doanh" -> "KD"
    private function generateMaPhongBan($name) {
        $unsignedName = $this->removeVietnameseAccents($name);
        $unsignedName = preg_replace('/[^a-zA-Z0-9\s]/', '', $unsignedName);
        $words = explode(' ', $this->upperWords(trim($unsignedName)));
        
        $code = '';
        foreach ($words as $w) {
            if (!empty($w)) {
                $code .= strtoupper($w[0]); // Lấy ký tự đầu tiên
            }
        }

        // Kiểm tra trùng mã trong DB, nếu trùng thì thêm số thứ tự đằng sau
        $originalCode = $code;
        $counter = 1;
        while (Phongban::where('maphongban', $code)->exists()) {
            $code = $originalCode . $counter;
            $counter++;
        }

        return $code;
    }

    // Hàm bổ trợ viết hoa từ phục vụ tách chữ
    private function upperWords($str) {
        return mb_convert_case($str, MB_CASE_TITLE, "UTF-8");
    }

    // Loại bỏ dấu tiếng Việt thay thế cho iconv để chạy độc lập đa nền tảng
    private function removeVietnameseAccents($str) {
        $accents = [
            'a' => ['á', 'à', 'ả', 'ã', 'ạ', 'ă', 'ắ', 'ằ', 'ẳ', 'ẵ', 'ặ', 'â', 'ấ', 'ầ', 'ẩ', 'ẫ', 'ậ'],
            'A' => ['Á', 'À', 'Ả', 'Ã', 'Ạ', 'Ă', 'Ắ', 'Ằ', 'Ẳ', 'Ẵ', 'Ặ', 'Â', 'Ấ', 'Ầ', 'Ẩ', 'Ẫ', 'Ậ'],
            'd' => ['đ'],
            'D' => ['Đ'],
            'e' => ['é', 'è', 'ẻ', 'ẽ', 'ẹ', 'ê', 'ế', 'ề', 'ể', 'ễ', 'ệ'],
            'E' => ['É', 'È', 'Ẻ', 'Ẽ', 'Ẹ', 'Ê', 'Ế', 'Ề', 'Ể', 'Ễ', 'Ệ'],
            'i' => ['í', 'ì', 'ị', 'ỉ', 'ĩ'],
            'I' => ['Í', 'Ì', 'Ị', 'Ỉ', 'Ĩ'],
            'o' => ['ó', 'ò', 'ỏ', 'õ', 'ọ', 'ô', 'ố', 'ồ', 'ổ', 'ỗ', 'ộ', 'ơ', 'ớ', 'ờ', 'ở', 'ỡ', 'ợ'],
            'O' => ['Ó', 'Ò', 'Ỏ', 'Õ', 'Ọ', 'Ô', 'Ố', 'Ồ', 'Ổ', 'Ỗ', 'Ộ', 'Ơ', 'Ớ', 'Ờ', 'Ở', 'Ỡ', 'Ợ'],
            'u' => ['ú', 'ù', 'ủ', 'ũ', 'ụ', 'ư', 'ứ', 'ừ', 'ử', 'ữ', 'ự'],
            'U' => ['Ú', 'Ù', 'Ủ', 'Ũ', 'Ụ', 'Ư', 'Ứ', 'Ừ', 'Ử', 'Ữ', 'Ự'],
            'y' => ['ý', 'ỳ', 'ỷ', 'ỹ', 'ỵ'],
            'Y' => ['Ý', 'Ỳ', 'Ỷ', 'Ỹ', 'Ỵ']
        ];
        
        foreach ($accents as $nonAccent => $accentList) {
            $str = str_replace($accentList, $nonAccent, $str);
        }
        return $str;
    }
}
