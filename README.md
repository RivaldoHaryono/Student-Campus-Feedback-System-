# Student Campus Feedback System

## Menjalankan di XAMPP

1. Salin folder proyek `scfs` ke `C:\xampp\htdocs\scfs`.
2. Jalankan **Apache** dan **MySQL** dari XAMPP Control Panel.
3. Buka `http://localhost/phpmyadmin/`, pilih **Import**, lalu impor file `database.sql` dari folder proyek. File ini membuat database `scfs_db`, tabel-tabel yang dibutuhkan, kategori contoh, dan akun admin.
4. Buka aplikasi di `http://localhost/scfs/`.
5. Login admin dengan:
   - Username: `admin`
   - Password: `admin123`

Mahasiswa dapat mendaftar melalui tautan **Register** di halaman login. Untuk konfigurasi MySQL XAMPP yang bukan bawaan (user `root` tanpa password), sesuaikan kredensial PDO di `scfs-backend/database.php`.
