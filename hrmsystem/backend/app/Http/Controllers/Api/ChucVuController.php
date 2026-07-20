<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Chucvu;
use Illuminate\Http\Request;

class ChucVuController extends Controller
{
    // 1. Lấy danh sách chức vụ
    public function index()
    {
        return response()->json(Chucvu::all());
    }

    // 2. Thêm chức vụ mới
    public function store(Request $request)
    {
        $this->checkRoleCode($request, ['GD']);

        $validated = $request->validate([
            'tenchucvu' => 'required|string|unique:chucvu,tenchucvu|max:255',
        ]);

        $machucvu = $this->generateMaChucVu($validated['tenchucvu']);

        $chucvu = Chucvu::create([
            'tenchucvu' => $validated['tenchucvu'],
            'machucvu' => $machucvu
        ]);

        return response()->json(['message' => 'Thêm chức vụ thành công', 'data' => $chucvu], 201);
    }

    // 3. Sửa chức vụ
    public function update(Request $request, $id)
    {
        $this->checkRoleCode($request, ['GD']);

        $chucvu = Chucvu::findOrFail($id);

        $validated = $request->validate([
            'tenchucvu' => 'required|string|max:255|unique:chucvu,tenchucvu,' . $id,
        ]);

        $machucvu = $this->generateMaChucVu($validated['tenchucvu']);

        $chucvu->update([
            'tenchucvu' => $validated['tenchucvu'],
            'machucvu' => $machucvu
        ]);

        return response()->json(['message' => 'Cập nhật chức vụ thành công', 'data' => $chucvu]);
    }

    // 4. Xóa chức vụ (Chặn xóa nếu có nhân viên đang giữ chức vụ này)
    public function destroy(Request $request, $id)
    {
        $this->checkRoleCode($request, ['GD']);

        $chucvu = Chucvu::findOrFail($id);

        // Kiểm tra xem chức vụ có nhân viên nào không
        // Ta cần định nghĩa mối quan hệ nhanviens trong Chucvu Model hoặc đếm trực tiếp
        if (\App\Models\Nhanvien::where('chucvuid', $id)->exists()) {
            return response()->json([
                'message' => 'Không thể xóa chức vụ này vì hiện tại đang có nhân viên đang giữ chức vụ.'
            ], 400);
        }

        $chucvu->delete();
        return response()->json(['message' => 'Xóa chức vụ thành công']);
    }

    // Tự động tạo mã chức vụ từ chữ cái đầu viết tắt
    private function generateMaChucVu($name) {
        $unsignedName = $this->removeVietnameseAccents($name);
        $unsignedName = preg_replace('/[^a-zA-Z0-9\s]/', '', $unsignedName);
        $words = explode(' ', $this->upperWords(trim($unsignedName)));
        
        $code = '';
        foreach ($words as $w) {
            if (!empty($w)) {
                $code .= strtoupper($w[0]);
            }
        }

        // Kiểm tra trùng mã trong DB, nếu trùng thì thêm số thứ tự đằng sau
        $originalCode = $code;
        $counter = 1;
        while (Chucvu::where('machucvu', $code)->exists()) {
            $code = $originalCode . $counter;
            $counter++;
        }

        return $code;
    }

    private function upperWords($str) {
        return mb_convert_case($str, MB_CASE_TITLE, "UTF-8");
    }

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
