<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Tangca extends Model
{
    protected $table = 'tangca';
    protected $guarded = [];
    
    const CREATED_AT = 'createdat';
    const UPDATED_AT = 'updatedat';

    public function nhanVien()
    {
        return $this->belongsTo(Nhanvien::class, 'nhanvienid');
    }
}
