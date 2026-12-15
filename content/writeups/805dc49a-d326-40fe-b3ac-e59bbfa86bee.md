# 2. Vulnerability VI - Mass Assignment

Apa itu Mass Assignment? Celah keamanan yang terjadi ketika framework backend secara otomatis memasukkan atau memperbarui seluruh data kiriman klien langsung ke dalam variabel objek/kolom database (auto-binding), tanpa adanya penyaringan properti mana saja yang boleh diubah.

Dampak Utama: Perusakan data (data tampering) dan peningkatan hak akses (privilege escalation). Penyerang dapat memanipulasi parameter tersembunyi untuk mengubah saldo, menaikkan level akun menjadi admin, atau mengubah data administratif yang seharusnya bersifat read-only.

### Analisis Kasus
- Kondisi Rentan: Endpoint /apirule6/user (POST) menggunakan fitur mass assignment Laravel secara mentah untuk pendaftaran pengguna baru. Penyerang dapat menyisipkan parameter credit (misal: diisi 9999) ke dalam request, dan sistem otomatis menyimpannya ke database, melewati batas default yang seharusnya hanya 50.

[![31d541b9eb6d7f67dec8fdb60d07f8af.png](/writeup-images/3JGdpJpb-31d541b9eb6d7f67dec8fdb60d07f8af.png)](/writeup-images/3JGdpJpb-31d541b9eb6d7f67dec8fdb60d07f8af.png)

- Kondisi Aman: Endpoint diperbaiki menjadi /apirule6/user_s. Sistem melakukan penyaringan ketat di sisi server. Berapa pun nilai credit yang dikirimkan oleh klien, server akan mengabaikannya dan tetap memaksa nilai default 50 masuk ke database.

[![bfb2c99ce2c72649953967a629cbcc39.png](/writeup-images/0NVQx6R2-bfb2c99ce2c72649953967a629cbcc39.png)](/writeup-images/0NVQx6R2-bfb2c99ce2c72649953967a629cbcc39.png)

### Langkah Mitigasi
- Manfaatkan fitur keamanan bawaan framework untuk membatasi input. Pada Laravel, gunakan properti $fillable (daftar kolom yang boleh diisi) atau $guarded (daftar kolom yang dilarang diisi).
- Hindari fungsi-fungsi yang mengikat (bind) data input mentah secara otomatis ke variabel kode tanpa validasi.
- Terapkan sistem allowlist (daftar putih) untuk menentukan secara spesifik properti apa saja yang diizinkan diperbarui oleh pengguna dari sisi klien.

## Questions
### Is it a good practice to blindly insert/update user-provided data in the database (yea/nay)?

```text
nay
```

### Using /apirule6/user_s, insert a record in the database using the credit value as 1000.

[![Screenshot-from-2026-07-05-01-43-11.png](/writeup-images/HL8WMTrY-Screenshot-from-2026-07-05-01-43-11.png)](/writeup-images/HL8WMTrY-Screenshot-from-2026-07-05-01-43-11.png)

### What would be the returned credit value after performing Question#2?

```text
50
```

---

# 3. Vulnerability VII - Security Misconfiguration

Apa itu Security Misconfiguration? Celah keamanan yang lahir dari salah konfigurasi atau lemahnya pengaturan kontrol keamanan pada API. Contohnya meliputi konfigurasi default yang tidak diubah, penyimpanan awan (cloud storage) yang terbuka untuk publik, pengaturan CORS yang terlalu longgar, hingga pesan eror sistem yang bocor ke pengguna.

Dampak Utama: Mempermudah penyerang melakukan pengintaian (reconnaissance) mendalam. Bocoran pesan eror seperti stack trace dapat mengungkap struktur kode, jalur folder (file path), hingga versi pustaka (library) yang digunakan, sehingga penyerang bisa merancang serangan yang sangat spesifik.

### Analisis Kasus:
- Kondisi Rentan: Endpoint /apirule7/ping_v dibuat untuk memeriksa status kesehatan server, namun sama sekali tidak memiliki penanganan eror (error handling). Saat terjadi kegagalan sistem, API mengembalikan respons berupa seluruh lembaran stack trace (jalur folder, nama fungsi, kontroler, dan rute internal).

[![76b0298b5134ca3c04e4290b15f4e73a.png](/writeup-images/449CrtxJ-76b0298b5134ca3c04e4290b15f4e73a.png)](/writeup-images/449CrtxJ-76b0298b5134ca3c04e4290b15f4e73a.png)

- Kondisi Aman: Endpoint diperbaiki menjadi /apirule7/ping_s. Sistem menerapkan error handling yang bersih, sehingga jika terjadi kegagalan, API hanya menampilkan pesan eror generik yang aman tanpa membocorkan jeroan server.

[![9087274b07f2fa5174398b0bb0c69979.png](/writeup-images/mkYmT7DX-9087274b07f2fa5174398b0bb0c69979.png)](/writeup-images/mkYmT7DX-9087274b07f2fa5174398b0bb0c69979.png)

### Langkah Mitigasi
- Batasi dan kunci akses ke antarmuka administratif (admin interface), serta matikan akses tersebut bagi pengguna biasa.
- Ganti semua username dan password default pada perangkat atau aplikasi yang terhubung ke internet.
- Matikan fitur directory listing (indeks folder) dan terapkan hak akses (permission) yang ketat pada setiap berkas dan folder server.
- Bersihkan sisa-sisa kode uji coba, hapus log eror dari folder publik, dan wajib matikan fitur mode debugging (pencarian kesalahan) saat aplikasi sudah naik ke tahap produksi (production/live).

## Questions
### Is it an excellent approach to show error logs from the stack trace to general visitors (yea/nay)?

```text
nay
```

### Try to use the API call /apirule7/ping_s in the attached VM.

[![Screenshot-from-2026-07-05-13-25-08.png](/writeup-images/vZJxtkXZ-Screenshot-from-2026-07-05-13-25-08.png)](/writeup-images/vZJxtkXZ-Screenshot-from-2026-07-05-13-25-08.png)

### What is the HTTP response code?

```text
500
```

### What is the Error ID number in the HTTP response message?

```text
1401
```

---

# 4. Vulnerability VIII - Injection

Apa itu Injection? Celah keamanan yang terjadi ketika API menerima input mentah dari klien dan langsung meneruskannya ke interpreter (seperti kueri database SQL, perintah sistem operasi, atau parser XML) tanpa melakukan validasi, penyaringan, atau escaping terlebih dahulu.

Dampak Utama: Penyerang dapat menyisipkan perintah berbahaya untuk memaksa server mengeksekusi instruksi ilegal. Dampaknya bisa berupa kebocoran seluruh isi database (SQLi), penghapusan data, hingga eksekusi perintah jarak jauh (Remote Code Execution) untuk menguasai server sepenuhnya.

### Analisis Kasus
- Kondisi Rentan: Endpoint /apirule8/search_v menerima parameter input untuk pencarian data tanpa penyaringan. Penyerang dapat menyisipkan karakter khusus (seperti ' OR '1'='1) untuk memanipulasi kueri SQL asli, sehingga server menampilkan seluruh data sensitif yang seharusnya tersembunyi.

[![fb4649a8c9226d5c68d2ece9e1e1246a.png](/writeup-images/RC1rSH2w-fb4649a8c9226d5c68d2ece9e1e1246a.png)](/writeup-images/RC1rSH2w-fb4649a8c9226d5c68d2ece9e1e1246a.png)

- Kondisi Aman: Endpoint diperbaiki menjadi /apirule8/search_s. Pengembang menerapkan Parameterized Queries atau Prepared Statements, sehingga input dari klien hanya dianggap sebagai teks biasa (data biasa) dan tidak akan pernah dieksekusi sebagai perintah oleh database.

[![496f9d46040c7a3088f710bbe29cfc0a.png](/writeup-images/QCvKYzsk-496f9d46040c7a3088f710bbe29cfc0a.png)](/writeup-images/QCvKYzsk-496f9d46040c7a3088f710bbe29cfc0a.png)

### Langkah Mitigasi
- Gunakan Library atau ORM bawaan framework yang otomatis menerapkan Prepared Statements untuk mencegah SQL Injection.
- Terapkan prinsip Allowlist (daftar putih) untuk memvalidasi format input yang masuk (misal: pastikan input ID hanya berisi angka).
- Lakukan penyaringan (sanitization) dan pembersihan (escaping) pada semua karakter khusus sebelum input diproses oleh interpreter sistem.

## Questions
### Can injection attacks be carried out to extract data from the database (yea/nay)?

```text
yea
```

### Can injection attacks result in remote code execution (yea/nay)?

```text
yea
```

### What is the HTTP response code if a user enters an invalid username or password?

[![Screenshot-from-2026-07-05-13-51-20.png](/writeup-images/JzztcmbD-Screenshot-from-2026-07-05-13-51-20.png)](/writeup-images/JzztcmbD-Screenshot-from-2026-07-05-13-51-20.png)

```text
403
```

---

# 5. Vulnerability IX - Improper Assets Management

Apa itu Improper Assets Management? Celah keamanan yang terjadi ketika organisasi gagal mendata, mengelola, atau mematikan aset-aset API lama yang sudah usang (deprecated), tidak terpakai, atau masih dalam tahap pengujian (testing/QA), namun tetap dibiarkan aktif di server produksi.

Dampak Utama: Penyerang dapat menemukan dan mengeksploitasi endpoint versi lama yang tidak memiliki fitur keamanan terbaru. Karena versi lama dan versi baru biasanya berbagi database yang sama, kebocoran data atau pengambilalihan server tetap bisa terjadi melalui pintu belakang (backdoor) API usang tersebut.

### Analisis Kasus
- Kondisi Rentan: Perusahaan sudah beralih menggunakan API versi 2 (v2), namun lupa menghapus atau mematikan API versi 1 (v1). Penyerang menemukan bahwa endpoint lama /apirule9/v1/user/login masih aktif dan mengembalikan data yang terlalu terbuka (seperti saldo dan alamat) dibandingkan versi v2.

[![a3d12beaea5bfdbcab5659d9145b189e-(2).png](/writeup-images/j5f32p2T-a3d12beaea5bfdbcab5659d9145b189e-_2_.png)](/writeup-images/j5f32p2T-a3d12beaea5bfdbcab5659d9145b189e-_2_.png)

- Kondisi Aman: Endpoint diperbaiki dengan menonaktifkan total (deactivate) aset-aset API lama yang sudah tidak digunakan. Pengguna dipaksa hanya bisa mengakses endpoint baru /apirule9/v2/user/login yang informasinya sudah dibatasi dan aman.

[![38d853bd141ee2e604216640d3af067c.png](/writeup-images/kgr4t8Tq-38d853bd141ee2e604216640d3af067c.png)](/writeup-images/kgr4t8Tq-38d853bd141ee2e604216640d3af067c.png)

### Langkah Mitigasi
- Blokir akses ke endpoint API lama atau yang sudah dinyatakan usang (deprecated) di level jaringan (misal via Gateway atau Firewall).
- Pisahkan server lingkungan kerja secara ketat antara server R&D, QA (pencarian celah/uji coba), dan server Produksi (live).
- Selalu dokumentasikan seluruh aspek API (otentikasi, rate limiting, error, dll) secara berkala agar tidak ada endpoint yang "terlupakan".
- Gunakan standar terbuka (seperti Swagger/OpenAPI) untuk membuat dokumentasi API secara otomatis dari kode program.

## Questions
### Is it good practice to host all APIs on the same server (yea/nay)?

```text
nay
```

### Make an API call to /apirule9/v1/user/login using the username "Alice" and password "##!@#!!".

[![Screenshot-from-2026-07-05-15-19-19.png](/writeup-images/NGHLGpxH-Screenshot-from-2026-07-05-15-19-19.png)](/writeup-images/NGHLGpxH-Screenshot-from-2026-07-05-15-19-19.png)

### What is the amount of balance associated with user Alice?

```text
100
```

### What is the country of the user Alice?

```text
USA
```

---

# 6. Vulnerability X - Insufficient Logging & Monitoring

Apa itu Insufficient Logging & Monitoring? Celah keamanan yang terjadi ketika sistem tidak mencatat (logging) aktivitas krusial atau tidak mengawasi (monitoring) lalu lintas API dengan baik. Akibatnya, ketika terjadi serangan, tim keamanan tidak memiliki bukti atau jejak digital yang cukup untuk melacak aktivitas peretas.

Dampak Utama: Ketidakmampuan untuk mengidentifikasi pelaku, melacak metode serangan, atau mengetahui sejauh mana kerusakan/kebocoran data telah terjadi. Hal ini membuat penyerang dapat menetap di dalam jaringan (persistence) untuk waktu yang lama tanpa terdeteksi.

### Analisis Kasus
- Kondisi Rentan: Sebelumnya, perusahaan sering diserang tetapi tidak pernah bisa menemukan pelakunya karena API tidak mencatat metadata apa pun dari para pengunjung.

- Kondisi Aman: Endpoint diperbaiki dengan membuat fungsi /apirule10/logging. Setiap kali endpoint ini diakses, sistem secara otomatis merekam metadata krusial pengunjung (seperti alamat IP, versi browser/User-Agent, jenis endpoint yang diakses, dan stempel waktu/timestamp) ke dalam database, yang kemudian diteruskan ke sistem SIEM untuk analisis korelasi ancaman.

[![9112accb6150c21ee9daadff3d5560e7.png](/writeup-images/76X95q4K-9112accb6150c21ee9daadff3d5560e7.png)](/writeup-images/76X95q4K-9112accb6150c21ee9daadff3d5560e7.png)

### Langkah Mitigasi
- Gunakan sistem Security Information and Event Management (SIEM) untuk mengumpulkan, mengorelasikan, dan mengelola log secara terpusat.
- Pastikan untuk mencatat setiap kejadian penting, terutama: akses yang ditolak (403 Forbidden), kegagalan otentikasi (salah login), dan eror pada validasi input.
- Perlakukan data log sebagai data sensitif; lindungi integritasnya agar tidak bisa dimanipulasi atau dihapus oleh penyerang (baik saat disimpan maupun saat dikirim).
- Konfigurasikan sistem peringatan otomatis (custom alerts) untuk mendeteksi aktivitas mencurigakan secara real-time (misal: terjadi 100x gagal login dalam 1 menit).

## Questions
### Should the API logs be publically accessible so that the attacker must know they are being logged (yea/nay)?

```text
nay
```

### What is the HTTP response code in case of successful logging of user information?

```text
200
```

---

# 7. Conclusion

In a nutshell, API developers must safeguard APIs in line with best cyber security practices. The modules like sign-in, role-based access, user profile setting etc., must be given more importance as malicious actors tend to target known endpoints for gaining access to the system.

---