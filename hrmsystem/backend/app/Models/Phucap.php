<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Phucap extends Model
{
    protected $table = 'phucap';
    protected $guarded = [];
    const CREATED_AT = 'createdat';
    const UPDATED_AT = 'updatedat';
}
