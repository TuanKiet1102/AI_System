<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Bangcongthang extends Model
{
    protected $table = 'bangcongthang';
    protected $guarded = [];
    public function nhanvien(){
        return @$this->belongsTo(Nhanvien::class, 'nhanvienid', 'id');
    }
    public function chitietbangcong(){
        return @$this->hasMany(Chitietbangcong::class, 'bangcongthangid', 'id');
    }
}
