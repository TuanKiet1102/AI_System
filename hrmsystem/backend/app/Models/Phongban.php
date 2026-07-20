<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Phongban extends Model
{
    protected $table = 'phongban';
    
    protected $fillable = ['maphongban', 'tenphongban'];
    const CREATED_AT = 'createdat';
    const UPDATED_AT = 'updatedat';

    public function nhanviens()
    {
        return $this->hasMany(Nhanvien::class, 'phongbanid', 'id');
    }
}
