<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

abstract class Controller
{
    /**
     * Kiểm tra vai trò của người dùng gửi yêu cầu.
     * Ném Exception 403 nếu không có quyền.
     */
    protected function checkRole(Request $request, array $allowedRoles)
    {
        $taikhoanId = $request->header('X-Taikhoan-Id') ?? $request->input('taikhoanid');
        $user = null;
        if ($taikhoanId) {
            $user = \App\Models\Taikhoan::find($taikhoanId);
        }
        $vaitroid = $user ? intval($user->vaitroid) : intval($request->header('X-Vaitro-Id') ?? $request->input('vaitroid', 4));

        if (!in_array($vaitroid, $allowedRoles)) {
            abort(response()->json([
                'message' => 'Quyền truy cập bị từ chối! Bạn không có quyền thực hiện hành động này.'
            ], 403));
        }
    }

    protected function checkRoleCode(Request $request, array $allowedRoleCodes)
    {
        $taikhoanId = $request->header('X-Taikhoan-Id') ?? $request->input('taikhoanid');
        $roleCode = 'NV';
        if ($taikhoanId) {
            $user = \App\Models\Taikhoan::with('nhanvien.chucvu')->find($taikhoanId);
            if ($user) {
                if ($user->vaitroid == 1) {
                    $roleCode = 'GD';
                } elseif ($user->nhanvien && $user->nhanvien->chucvu) {
                    $roleCode = $user->nhanvien->chucvu->machucvu;
                }
            }
        }

        if (!in_array($roleCode, $allowedRoleCodes)) {
            abort(response()->json([
                'message' => 'Quyền truy cập bị từ chối! Bạn không có quyền thực hiện hành động này.'
            ], 403));
        }
    }
}
