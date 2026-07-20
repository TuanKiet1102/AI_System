<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed dữ liệu từ backup JSON (được tạo bởi php artisan db:export trước khi migrate:fresh)
     * File backup: database/seeders/data/backup.json
     */
    public function run(): void
    {
        $backupFile = database_path('seeders/data/backup.json');

        if (!file_exists($backupFile)) {
            $this->command->warn('⚠️  Không tìm thấy file backup.json. Bỏ qua seeder.');
            $this->command->info('   Chạy lệnh: php artisan db:export để tạo backup trước khi migrate:fresh');
            return;
        }

        $data = json_decode(file_get_contents($backupFile), true);

        DB::statement('SET FOREIGN_KEY_CHECKS=0');

        $tables = ['vaitro', 'phongban', 'chucvu', 'taikhoan', 'nhanvien',
                   'khuonmat', 'bangcongthang', 'chitietbangcong',
                   'tangca', 'donnghi', 'phucap', 'nhatky', 'lichsuchamcong',
                   'cauhinh', 'ngayle', 'tamung', 'dieuchinhluong', 'bangluong'];

        foreach ($tables as $table) {
            if (!empty($data[$table])) {
                DB::table($table)->truncate();
                $columns = \Schema::getColumnListing($table);
                $rows = array_map(function($row) use ($columns) {
                    return array_intersect_key($row, array_flip($columns));
                }, $data[$table]);
                DB::table($table)->insert($rows);
                $count = count($rows);
                $this->command->info("  ✅ $table: $count bản ghi");
            }
        }

        DB::statement('SET FOREIGN_KEY_CHECKS=1');

        $this->command->info('🎉 Seeding hoàn tất từ backup.json');
    }
}
