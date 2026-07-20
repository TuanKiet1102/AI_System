<?php

if (!function_exists('apDungLamTronLuong')) {
    function apDungLamTronLuong($value, $lamTron, $phuongThuc)
    {
        $value = floatval($value);
        if ($lamTron === 'khong') {
            return $value;
        }

        $precision = ($lamTron === 'chuc') ? -1 : 0;

        if ($phuongThuc === 'len') {
            $factor = pow(10, abs($precision));
            if ($precision < 0) {
                return ceil($value / $factor) * $factor;
            } else {
                return ceil($value);
            }
        } else {
            return round($value, $precision);
        }
    }
}

if (!function_exists('dinhDangTienVND')) {
    function dinhDangTienVND($value)
    {
        return number_format(floatval($value), 0, ',', '.') . 'đ';
    }
}
