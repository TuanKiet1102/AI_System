<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Taikhoan extends Model
{
    protected $table = 'taikhoan';
    protected $guarded = [];

    public function nhanvien()
    {
        return $this->hasOne(Nhanvien::class, 'taikhoanid');
    }
}
