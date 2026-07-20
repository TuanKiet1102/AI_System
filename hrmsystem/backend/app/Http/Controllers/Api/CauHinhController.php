<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Cauhinh;
use Illuminate\Http\Request;

class CauHinhController extends Controller
{
    public function hienTai()
    {
        $cauhinh = Cauhinh::first();
        if (!$cauhinh) {
            $cauhinh = Cauhinh::create([
                'giovaoca' => '08:00',
                'gioraca' => '17:00',
                'thoidiemanhan' => 5,
                'checkouttoida' => '23:30',
                'otngaythuong' => 1.5,
                'otchunhat' => 2.0,
                'otngayle' => 3.0,
                'ngaycongchuan' => 26,
                'tylebhxh' => 8.0,
                'tylebhyt' => 1.5,
                'tylebhtn' => 1.0,
                'lamtrontienthuclinh' => 'donvi',
                'phuongthuclamtrontien' => 'tudong',
                'thapphangiatritrunggian' => 2
            ]);
        }
        return response()->json($cauhinh);
    }

    public function capNhat(Request $request)
    {
        $this->checkRole($request, [1]);

        $cauhinh = Cauhinh::first();
        if (!$cauhinh) {
            $cauhinh = new Cauhinh();
        }

        $validated = $request->validate([
            'giovaoca' => 'required|string|max:5',
            'gioraca' => 'required|string|max:5',
            'thoidiemanhan' => 'required|integer',
            'checkouttoida' => 'required|string|max:5',
            'otngaythuong' => 'required|numeric',
            'otchunhat' => 'required|numeric',
            'otngayle' => 'required|numeric',
            'ngaycongchuan' => 'required|integer',
            'tylebhxh' => 'required|numeric',
            'tylebhyt' => 'required|numeric',
            'tylebhtn' => 'required|numeric',
            'lamtrontienthuclinh' => 'required|string|in:donvi,chuc,khong',
            'phuongthuclamtrontien' => 'required|string|in:tudong,len',
            'thapphangiatritrunggian' => 'required|integer|min:0|max:5'
        ]);

        $cauhinh->fill($validated);
        $cauhinh->save();

        return response()->json([
            'message' => 'Cập nhật cấu hình hệ thống thành công',
            'data' => $cauhinh
        ]);
    }
}
