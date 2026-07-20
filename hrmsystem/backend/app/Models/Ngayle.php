<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Ngayle extends Model
{
    protected $table = 'ngayle';
    protected $guarded = [];
    const CREATED_AT = 'createdat';
    const UPDATED_AT = 'updatedat';
}
