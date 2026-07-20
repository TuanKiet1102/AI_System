<?php

namespace App\Http\Controllers;
use App\Models\Taikhoan;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(Request $request) {
        $user = Taikhoan::with(['nhanvien.chucvu', 'nhanvien.phongban'])
            ->where('tendangnhap', $request->tendangnhap)
            ->first();

        if (!$user || !Hash::check($request->matkhau, $user->matkhau)) {
            return response()->json(['message' => 'Sai thông tin đăng nhập'], 401);
        }

        return response()->json([
            'message' => 'Đăng nhập thành công',
            'user' => $user
        ], 200);
    }
}
