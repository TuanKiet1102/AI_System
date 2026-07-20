<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Bangluong extends Model
{
    protected $table = 'bangluong';
    protected $guarded = [];
    const CREATED_AT = 'createdat';
    const UPDATED_AT = 'updatedat';
    public function nhanvien(){
        return $this->belongsTo(Nhanvien::class, 'nhanvienid', 'id');
    }
    public function bangcongthang(){
        return $this->belongsTo(Bangcongthang::class, 'bangcongthangid', 'id');
    }
}
