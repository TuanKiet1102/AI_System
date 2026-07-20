<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Donnghi extends Model
{
    protected $table = 'donnghi';
    protected $guarded = [];
    const CREATED_AT = 'createdat';
    const UPDATED_AT = 'updatedat';

    protected $appends = ['status'];

    public function getStatusAttribute()
    {
        return $this->attributes['trangthai'] ?? null;
    }

    public function setStatusAttribute($value)
    {
        $this->attributes['trangthai'] = $value;
    }

    public function nhanvien()
    {
        return $this->belongsTo(Nhanvien::class, 'nhanvienid');
    }
}
