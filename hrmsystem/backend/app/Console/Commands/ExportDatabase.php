<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class ExportDatabase extends Command
{
    protected $signature   = 'db:export {--tables= : Danh sách bảng cần export (mặc định: tất cả)}';
    protected $description = 'Export dữ liệu từ dbluong ra file backup.json để dùng với DatabaseSeeder';

    public function handle(): void
    {
        $tables = [
            'vaitro', 'phongban', 'chucvu', 'taikhoan', 'nhanvien',
            'khuonmat', 'bangcongthang', 'chitietbangcong',
            'tangca', 'donnghi', 'phucap', 'nhatky', 'lichsuchamcong',
            'cauhinh', 'ngayle', 'tamung', 'dieuchinhluong', 'bangluong'
        ];

        $data = [];
        foreach ($tables as $table) {
            try {
                $rows = DB::table($table)->get()->map(fn($r) => (array) $r)->toArray();
                $data[$table] = $rows;
                $this->info("  📦 $table: " . count($rows) . " bản ghi");
            } catch (\Exception $e) {
                $this->warn("  ⚠️  Bỏ qua $table: " . $e->getMessage());
                $data[$table] = [];
            }
        }

        $dir = database_path('seeders/data');
        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        $file = $dir . '/backup.json';
        file_put_contents($file, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));

        $this->info('');
        $this->info('✅ Đã export xong → database/seeders/data/backup.json');
        $this->info('   Tiếp theo chạy: php artisan migrate:fresh --seed');
    }
}
