<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\Api\NhanVienController;
use App\Http\Controllers\Api\ThemNhanVienController;

Route::post('/login', [AuthController::class, 'login']);
Route::get('/nhanvien', [NhanVienController::class, 'index']);
Route::post('/nhanvien/them', [ThemNhanVienController::class, 'store']);
Route::get('/nhanvien/checkcccd', [ThemNhanVienController::class, 'checkCccd']);