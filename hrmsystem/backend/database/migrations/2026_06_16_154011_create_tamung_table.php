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
        Schema::create('tamung', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('nhanvienid');
            $table->integer('thang');
            $table->integer('nam');
            $table->decimal('sotienung', 15, 2)->default(0);
            $table->string('lydo', 255)->nullable();
            $table->string('trangthaiduyet', 50)->default('ChoKeToanDuyet');
            $table->dateTime('createdat')->nullable();
            $table->dateTime('updatedat')->nullable();

            $table->foreign('nhanvienid')->references('id')->on('nhanvien')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tamung');
    }
};
