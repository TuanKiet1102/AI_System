<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Dieuchinhluong extends Model
{
    protected $table = 'dieuchinhluong';
    protected $guarded = [];
    const CREATED_AT = 'createdat';
    const UPDATED_AT = 'updatedat';

    public function nhanvien()
    {
        return $this->belongsTo(Nhanvien::class, 'nhanvienid');
    }
}
