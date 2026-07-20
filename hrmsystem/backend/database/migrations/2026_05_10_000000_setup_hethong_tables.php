<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');

        // =============================================
        // 1. BẢNG VAI TRÒ
        // =============================================
        Schema::create('vaitro', function (Blueprint $table) {
            $table->id();
            $table->string('tenvaitro', 100);
            $table->string('mota', 255)->nullable();
            $table->dateTime('createdat')->nullable();
            $table->dateTime('updatedat')->nullable();
        });

        // =============================================
        // 2. BẢNG PHÒNG BAN
        // =============================================
        Schema::create('phongban', function (Blueprint $table) {
            $table->id();
            $table->string('tenphongban', 255);
            $table->string('maphongban', 100)->unique();
            $table->dateTime('createdat')->nullable();
            $table->dateTime('updatedat')->nullable();
        });

        // =============================================
        // 3. BẢNG CHỨC VỤ
        // =============================================
        Schema::create('chucvu', function (Blueprint $table) {
            $table->id();
            $table->string('tenchucvu', 255);
            $table->string('machucvu', 100)->unique();
            $table->dateTime('createdat')->nullable();
            $table->dateTime('updatedat')->nullable();
        });

        // =============================================
        // 4. BẢNG TÀI KHOẢN
        // =============================================
        Schema::create('taikhoan', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('vaitroid')->default(4);
            $table->string('tendangnhap', 100)->unique();
            $table->string('email', 255)->unique();
            $table->string('matkhau', 255);
            $table->tinyInteger('trangthai')->default(1);
            $table->dateTime('createdat')->nullable();
            $table->dateTime('updatedat')->nullable();

            $table->foreign('vaitroid')->references('id')->on('vaitro');
        });

        // =============================================
        // 5. BẢNG NHÂN VIÊN
        // =============================================
        Schema::create('nhanvien', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('taikhoanid')->nullable();
            $table->unsignedBigInteger('phongbanid')->nullable();
            $table->unsignedBigInteger('chucvuid')->nullable();
            $table->string('manhanvien', 100)->unique();
            $table->string('hoten', 255);
            $table->string('email', 255)->nullable()->unique();
            $table->date('ngaysinh')->nullable();
            $table->string('gioitinh', 10)->nullable();
            $table->string('cccd', 50)->nullable();
            $table->string('dienthoai', 20)->nullable();
            $table->string('diachi', 255)->nullable();
            $table->date('ngayvaolam')->nullable();
            $table->tinyInteger('trangthai')->default(1);
            $table->decimal('luongcoban', 15, 2)->default(0.00);
            $table->decimal('hesoluong', 5, 2)->default(1.00);
            $table->dateTime('createdat')->nullable();
            $table->dateTime('updatedat')->nullable();

            $table->foreign('taikhoanid')->references('id')->on('taikhoan')->onDelete('set null');
            $table->foreign('phongbanid')->references('id')->on('phongban')->onDelete('set null');
            $table->foreign('chucvuid')->references('id')->on('chucvu')->onDelete('set null');
        });

        // =============================================
        // 6. BẢNG KHUÔN MẶT
        // =============================================
        Schema::create('khuonmat', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('nhanvienid');
            $table->string('manhanvien', 50);
            $table->string('goc', 10);
            $table->string('duongdan', 500);
            $table->dateTime('createdat')->nullable();
            $table->dateTime('updatedat')->nullable();

            $table->foreign('nhanvienid')->references('id')->on('nhanvien')->onDelete('cascade');
        });

        // =============================================
        // 7. BẢNG LỊCH SỬ CHẤM CÔNG (AI log)
        // =============================================
        Schema::create('lichsuchamcong', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('nhanvienid')->nullable();
            $table->string('manhanvien', 50)->nullable();
            $table->enum('loai', ['checkin', 'checkout'])->nullable();
            $table->decimal('khoangcach', 10, 4)->nullable();
            $table->string('trangthai', 50)->default('matched');
            $table->dateTime('thoigian')->nullable();
            $table->dateTime('createdat')->nullable();
            $table->dateTime('updatedat')->nullable();
        });

        // =============================================
        // 8. BẢNG BẢNG CÔNG THÁNG
        // =============================================
        Schema::create('bangcongthang', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('nhanvienid');
            $table->tinyInteger('thang');
            $table->smallInteger('nam');
            $table->decimal('tongngaycong', 5, 2)->default(0.00);
            $table->decimal('tangcangaythuong', 5, 2)->default(0.00);
            $table->decimal('tangcachunhat', 5, 2)->default(0.00);
            $table->decimal('tangcangayle', 5, 2)->default(0.00);
            $table->integer('tongphuttre')->default(0);
            $table->integer('tongphutsom')->default(0);
            $table->decimal('tongngaynghiphep', 5, 2)->default(0.00);
            $table->decimal('tongngaynghile', 5, 2)->default(0.00);
            $table->decimal('tongngaynghikhongphep', 5, 2)->default(0.00);
            $table->decimal('tongngaynghiomthaisan', 5, 2)->default(0.00);
            $table->enum('trangthai', ['ChuaChot', 'DaChot'])->default('ChuaChot');
            $table->dateTime('createdat')->nullable();
            $table->dateTime('updatedat')->nullable();

            $table->foreign('nhanvienid')->references('id')->on('nhanvien')->onDelete('cascade');
        });

        // =============================================
        // 9. BẢNG CHI TIẾT BẢNG CÔNG
        // =============================================
        Schema::create('chitietbangcong', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('bangcongthangid');
            $table->date('ngay');
            $table->string('comat', 10)->default('Khong');
            $table->string('giocheckin', 8)->nullable();
            $table->string('giocheckout', 8)->nullable();
            $table->integer('sophutdimuon')->default(0);
            $table->integer('sophutvesom')->default(0);
            $table->decimal('sogio', 8, 2)->default(0.00);
            $table->string('loainghi', 20)->nullable();
            $table->unsignedBigInteger('donnghiid')->nullable();

            $table->foreign('bangcongthangid')->references('id')->on('bangcongthang')->onDelete('cascade');
            $table->foreign('donnghiid')->references('id')->on('donnghi')->onDelete('set null');
        });

        // =============================================
        // 10. BẢNG TĂNG CA
        // =============================================
        Schema::create('tangca', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('nhanvienid');
            $table->date('ngay');
            $table->decimal('sogio', 5, 2)->default(0.00);
            $table->text('lydo')->nullable();
            $table->string('status', 25)->default('ChoQuanLyDuyet');
            $table->dateTime('createdat')->nullable();
            $table->dateTime('updatedat')->nullable();

            $table->foreign('nhanvienid')->references('id')->on('nhanvien')->onDelete('cascade');
        });

        // =============================================
        // 11. BẢNG LOẠI NGHỈ PHÉP + ĐƠN NGHỈ
        // =============================================
        Schema::create('loainghiphep', function (Blueprint $table) {
            $table->id();
            $table->string('tenloai', 100);
            $table->boolean('huongluong')->default(true);
            $table->dateTime('createdat')->nullable();
            $table->dateTime('updatedat')->nullable();
        });

        Schema::create('donnghi', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('nhanvienid');
            $table->unsignedBigInteger('loainghiphepid')->nullable();
            $table->date('tungay');
            $table->date('denngay');
            $table->text('lydo')->nullable();
            $table->string('trangthai', 20)->default('ChoDuyet');
            $table->unsignedBigInteger('nguoiduyetid')->nullable();
            $table->dateTime('createdat')->nullable();
            $table->dateTime('updatedat')->nullable();

            $table->foreign('nhanvienid')->references('id')->on('nhanvien')->onDelete('cascade');
        });

        // =============================================
        // 12. BẢNG PHỤ CẤP
        // =============================================
        Schema::create('phucap', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('nhanvienid');
            $table->string('tenphucap', 100);
            $table->decimal('sotien', 15, 2)->default(0.00);
            $table->tinyInteger('trangthai')->default(1);
            $table->dateTime('createdat')->nullable();
            $table->dateTime('updatedat')->nullable();

            $table->foreign('nhanvienid')->references('id')->on('nhanvien')->onDelete('cascade');
        });

        // =============================================
        // 13. BẢNG NHẬT KÝ HỆ THỐNG
        // =============================================
        Schema::create('nhatky', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('taikhoanid')->nullable();
            $table->string('hanhdong', 100)->nullable();
            $table->text('mota')->nullable();
            $table->string('ip', 50)->nullable();
            $table->dateTime('createdat')->nullable();
            $table->dateTime('updatedat')->nullable();
        });

        DB::statement('SET FOREIGN_KEY_CHECKS=1;');
    }

    public function down(): void
    {
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');
        Schema::dropIfExists('nhatky');
        Schema::dropIfExists('phucap');
        Schema::dropIfExists('donnghi');
        Schema::dropIfExists('loainghiphep');
        Schema::dropIfExists('tangca');
        Schema::dropIfExists('chitietbangcong');
        Schema::dropIfExists('bangcongthang');
        Schema::dropIfExists('lichsuchamcong');
        Schema::dropIfExists('khuonmat');
        Schema::dropIfExists('nhanvien');
        Schema::dropIfExists('taikhoan');
        Schema::dropIfExists('chucvu');
        Schema::dropIfExists('phongban');
        Schema::dropIfExists('vaitro');
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');
    }
};
