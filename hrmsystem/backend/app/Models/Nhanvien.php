<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Nhanvien extends Model
{
    protected $table = 'nhanvien';
    protected $guarded = [];
    const CREATED_AT = 'createdat';
    const UPDATED_AT = 'updatedat';
    protected $fillable = [
        'manhanvien',
        'hoten',
        'ngaysinh',
        'gioitinh',
        'dienthoai',
        'cccd',
        'phongbanid', 
        'chucvuid',    
        'luongcoban',
        'hesoluong',
        'trangthai',
        'ngayvaolam',
        'email',
    ];

    public function phongban()
    {
        return $this->belongsTo(Phongban::class, 'phongbanid');
    }

    public function chucvu()
    {
        return $this->belongsTo(Chucvu::class, 'chucvuid');
    }

    public function taikhoan()
    {
        return $this->belongsTo(Taikhoan::class, 'taikhoanid');
    }

    public function tamUngThang()
    {
        return $this->hasMany(TamUng::class, 'nhanvienid');
    }
}
