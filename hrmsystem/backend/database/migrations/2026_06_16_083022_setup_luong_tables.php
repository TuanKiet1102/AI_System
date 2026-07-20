<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Tạo bảng ngayle
        Schema::dropIfExists('ngayle');
        Schema::create('ngayle', function (Blueprint $table) {
            $table->id();
            $table->string('tenle', 100);
            $table->date('ngay')->unique();
            $table->string('mota')->nullable();
            $table->dateTime('createdat')->nullable();
            $table->dateTime('updatedat')->nullable();
        });

        // 2. Tạo bảng dieuchinhluong
        Schema::dropIfExists('dieuchinhluong');
        Schema::create('dieuchinhluong', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('nhanvienid');
            $table->integer('thang');
            $table->integer('nam');
            $table->string('loai', 20); // TruyLinh, TruyThu
            $table->decimal('sotien', 15, 2)->default(0);
            $table->string('lydo')->nullable();
            $table->string('trangthaiduyet', 20)->default('ChoDuyet'); // ChoDuyet, DaDuyet, TuChoi
            $table->dateTime('createdat')->nullable();
            $table->dateTime('updatedat')->nullable();

            $table->foreign('nhanvienid')->references('id')->on('nhanvien')->onDelete('cascade');
        });

        // 3. Tái cấu trúc bảng bangluong
        Schema::dropIfExists('bangluong');
        Schema::create('bangluong', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('nhanvienid');
            $table->unsignedBigInteger('bangcongthangid')->nullable();
            $table->integer('thang');
            $table->integer('nam');
            $table->decimal('luongcoban', 15, 2)->default(0);
            $table->double('hesoluong', 8, 2)->default(1.0);
            $table->decimal('tienngaycong', 15, 2)->default(0);
            $table->decimal('tientangca', 15, 2)->default(0);
            $table->decimal('giamtruthoigian', 15, 2)->default(0);
            $table->decimal('tienbaohiem', 15, 2)->default(0);
            $table->decimal('khautrutamung', 15, 2)->default(0);
            $table->decimal('truylinh', 15, 2)->default(0);
            $table->decimal('truythu', 15, 2)->default(0);
            $table->decimal('thuclinh', 15, 2)->default(0);
            $table->string('trangthai', 20)->default('ChuaChot'); // ChuaChot, DaChot
            $table->dateTime('ngaytinhluong')->nullable();
            $table->dateTime('createdat')->nullable();
            $table->dateTime('updatedat')->nullable();

            $table->foreign('nhanvienid')->references('id')->on('nhanvien')->onDelete('cascade');
            $table->foreign('bangcongthangid')->references('id')->on('bangcongthang')->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ngayle');
        Schema::dropIfExists('dieuchinhluong');
        Schema::dropIfExists('bangluong');
    }
};
