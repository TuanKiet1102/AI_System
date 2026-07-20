<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Chamcong extends Model
{
    protected $table = 'chamcong';
    protected $guarded = [];

    // Quan hệ để lấy thông tin nhân viên theo mã
    public function nhanvien()
    {
        return $this->belongsTo(Nhanvien::class, 'manhanvien', 'manhanvien');
    }
}
