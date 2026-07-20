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
        Schema::create('chamcong', function (Blueprint $table) {
            $table->id();
            $table->string('manhanvien', 50);
            $table->enum('type', ['checkin', 'checkout']);
            $table->dateTime('thoigian');
            $table->longText('anhquet')->nullable(); // Lưu ảnh Base64 lúc quét
            $table->string('trangthai', 50)->default('matched');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('chamcong');
    }
};
