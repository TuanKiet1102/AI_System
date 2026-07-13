<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Chitietbangcong extends Model
{
    protected $table = 'chitietbangcong';
    protected $guarded = [];

    public function bangcongthang()
        {
            return $this->belongsTo(Bangcongthang::class, 'bangcongthangid', 'id');
        }
}
