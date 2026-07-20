<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Cauhinh extends Model
{
    protected $table = 'cauhinh';
    protected $guarded = [];
    const CREATED_AT = 'createdat';
    const UPDATED_AT = 'updatedat';
}
