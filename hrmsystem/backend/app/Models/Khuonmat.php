<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Khuonmat extends Model
{
    protected $table = 'khuonmat';
    protected $guarded = [];
    const CREATED_AT = 'createdat';
    const UPDATED_AT = 'updatedat';
}
