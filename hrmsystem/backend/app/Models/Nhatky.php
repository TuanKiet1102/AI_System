<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Nhatky extends Model
{
    protected $table = 'nhatky';
    protected $guarded = [];
    const CREATED_AT = 'createdat';
    const UPDATED_AT = 'updatedat';
}
