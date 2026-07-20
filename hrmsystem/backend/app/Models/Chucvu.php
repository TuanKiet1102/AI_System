<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Chucvu extends Model
{
    protected $table = 'chucvu';
    
    protected $fillable = ['machucvu', 'tenchucvu'];
    const CREATED_AT = 'createdat';
    const UPDATED_AT = 'updatedat';
}
