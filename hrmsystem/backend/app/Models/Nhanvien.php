<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Nhanvien extends Model
{
    protected $table = 'nhanvien';
    protected $guarded = [];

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
    protected $fillable = [
    'manhanvien',
    'hoten',
    'ngaysinh',
    'gioitinh',
    'dienthoai', // Đổi thành 'so_dien_thoai' nếu DB của bạn dùng dấu gạch dưới
    'cccd',
    'phongbanid',  // Đổi thành 'phong_ban_id' nếu DB dùng dấu gạch dưới
    'chucvuid',    // Đổi thành 'chuc_vu_id' nếu DB dùng dấu gạch dưới
    'luongcoban',
    'trangthai'
];
}
