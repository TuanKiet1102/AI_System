<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;

class Taikhoan extends Authenticatable
{
    protected $table = 'taikhoan';
    protected $guarded = [];
    const CREATED_AT = 'createdat';
    const UPDATED_AT = 'updatedat';

    public function nhanvien()
    {
        return $this->hasOne(Nhanvien::class, 'taikhoanid');
    }
}
