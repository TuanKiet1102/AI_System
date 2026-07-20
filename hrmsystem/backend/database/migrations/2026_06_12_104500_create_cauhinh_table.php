<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('cauhinh', function (Blueprint $table) {
            $table->id();
            $table->string('giovaoca', 5)->default('08:00');
            $table->string('gioraca', 5)->default('17:00');
            $table->integer('thoidiemanhan')->default(5);
            $table->string('checkouttoida', 5)->default('23:30');
            $table->double('otngaythuong', 8, 2)->default(1.5);
            $table->double('otchunhat', 8, 2)->default(2.0);
            $table->double('otngayle', 8, 2)->default(3.0);
            $table->integer('ngaycongchuan')->default(26);
            $table->double('tylebhxh', 8, 2)->default(8.0);
            $table->double('tylebhyt', 8, 2)->default(1.5);
            $table->double('tylebhtn', 8, 2)->default(1.0);
            $table->string('lamtrontienthuclinh')->default('donvi');
            $table->string('phuongthuclamtrontien')->default('tudong');
            $table->integer('thapphangiatritrunggian')->default(2);
            $table->dateTime('createdat')->nullable();
            $table->dateTime('updatedat')->nullable();
        });

        // Chèn bản ghi cấu hình mặc định ban đầu
        DB::table('cauhinh')->insert([
            'giovaoca' => '08:00',
            'gioraca' => '17:00',
            'thoidiemanhan' => 5,
            'checkouttoida' => '23:30',
            'otngaythuong' => 1.5,
            'otchunhat' => 2.0,
            'otngayle' => 3.0,
            'ngaycongchuan' => 26,
            'tylebhxh' => 8.0,
            'tylebhyt' => 1.5,
            'tylebhtn' => 1.0,
            'lamtrontienthuclinh' => 'donvi',
            'phuongthuclamtrontien' => 'tudong',
            'thapphangiatritrunggian' => 2,
            'createdat' => now(),
            'updatedat' => now(),
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cauhinh');
    }
};
