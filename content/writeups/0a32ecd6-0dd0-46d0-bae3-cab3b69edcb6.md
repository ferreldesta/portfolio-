# 1. Introduction

### Perbedaan Utama Berdasarkan Mekanisme
- Substitution Cipher: Mengganti huruf asli dengan huruf lain.
    - Caesar Cipher (geser posisi alfabet). Jika geser 3 ke kanan, A jadi D.
    - Keyspace Caesar Cipher: Hanya 25 (kunci 0 dan 26 tidak mengubah teks, kunci >26 hanya berputar). Mudah ditembus dengan Brute Force.
- Transposition Cipher: Mengubah urutan/posisi huruf tanpa mengganti hurufnya sendiri (diacak berdasarkan pola kolom/baris).

### Kelemahan Mono-alphabetic Substitution Cipher
Meskipun kombinasi kuncinya banyak, metode ini sangat tidak aman karena:
- Karakteristik bahasa (seperti huruf e, t, a yang paling sering muncul dalam bahasa Inggris) tidak hilang setelah dienkripsi.
- Teks acak hasil metode ini bisa dipecahkan dalam hitungan detik menggunakan alat otomatis berbasis web seperti quipqiup

### Standar Keamanan
Algoritma enkripsi dianggap aman secara praktis bukan karena tidak bisa dipecahkan sama sekali, melainkan karena faktor waktu pemecahan. Jika sebuah enkripsi perlu waktu ribuan tahun untuk dipecahkan, berarti enkripsi tersebut aman.

## Questions
### “Xjnvw lc sluxjmw jsqm wjpmcqbg jg wqcxqmnvw; xjzjmmjd lc wjpm sluxjmw jsqm bqccqm zqy.” Zlwvzjxj Zpcvcol. You can guess that it is a quote. Who said it?

[![Screenshot-from-2026-05-24-01-04-40.png](/writeup-images/C53PM3VW-Screenshot-from-2026-05-24-01-04-40.png)](/writeup-images/C53PM3VW-Screenshot-from-2026-05-24-01-04-40.png)

* Miyamoto Musashi

---

# 2. Symmetric Encryption

### Terminologi Dasar Kriptografi
- Plaintext: Pesan asli yang bisa dibaca.
- Ciphertext: Pesan acak hasil enkripsi yang tidak bisa dibaca tanpa kunci.
- Cipher (Algoritma): Aturan/metode matematika untuk enkripsi dan dekripsi.
Key (Kunci): Nilai rahasia yang digunakan oleh algoritma untuk mengubah plaintext menjadi ciphertext (dan sebaliknya).

### Konsep Kiriotografi Simetris
Satu kunci yang sama untuk proses enkripsi dan dekripsi.

Kelebihan:
- Confidentiality: Mengamankan pesan dari pihak ketiga.
- Integrity: Perubahan kecil pada ciphertext akan merusak hasil dekripsi, sehingga manipulasi data mudah terdeteksi.
- Authenticity: Membuktikan bahwa pesan asli dari pemilik kunci.

Kelemahan Utama:
- Tidak efisien untuk jaringan besar. 100 pengguna membutuhkan 4.950 kunci berbeda.
- Sulitnya mendistribusikan kunci secara aman ke banyak orang.

### Evolusi Algoritma Simetris
- DES (Data Encryption Standard - 1977): Menggunakan kunci 56-bit. Sudah tidak aman karena berhasil di-brute force hanya dalam hitungan jam pada akhir tahun 1990-an.
- AES (Advanced Encryption Standard - 2001): Standar modern yang aman. Menggunakan ukuran kunci 128, 192, atau 256-bit. Prosesnya melalui 4 transformasi: SubBytes (substitusi S-Box), ShiftRows (pergeseran baris), MixColumns (perkalian matriks), dan AddRoundKey (operasi XOR dengan kunci).

### Jenis Cipher Simetris
- Block Cipher: Membagi plaintext menjadi blok-blok berukuran tetap (misal: 128-bit atau 16 byte) lalu mengenkripsi per blok. Contoh: AES, 3DES (depresiasi 2024), Blowfish, Twofish, Camellia.
- Stream Cipher: Mengenkrpsi plaintext secara langsung per satuan data terkecil (byte demi byte atau bit demi bit).

### Cheat Sheet Perintah (GPG & OpenSSL)
- Kapan Pakai GPG? Jika tujuannya adalah mengirim file rahasia ke orang lain secara personal atau mengamankan file cadangan (backup) di komputer sendiri.
- Kapan Pakai OpenSSL? Jika tujuannya adalah mengonfigurasi web server agar aman, menganalisis jabat tangan (handshake) protokol jaringan, atau membuat sertifikat SSL untuk kebutuhan sistem/aplikasi.

GPG:
- Enkripsi Output Binary : gpg --symmetric --cipher-algo [ALGORITMA] message.txt
- Enkripsi Output Teks/ASCII Armoured: gpg --armor --symmetric --cipher-algo [ALGORITMA] message.txt
- Dekripsi: gpg --output original_message.txt --decrypt message.gpg

OpenSSL:
- Enkripsi Standar: openssl aes-256-cbc -e -in message.txt -out encrypted_message
- Enkripsi Lebih Aman (Menggunakan PBKDF2 & Iterasi): openssl aes-256-cbc -pbkdf2 -iter 10000 -e -in message.txt -out encrypted_message
- Dekripsi: openssl aes-256-cbc -pbkdf2 -iter 10000 -d -in encrypted_message -out original_message.txt

## Questions
### Decrypt the file quote01 encrypted (using AES256) with the key s!kR3T55 using gpg. What is the third word in the file?

[![Screenshot-from-2026-05-24-13-39-00.png](/writeup-images/bvTN7mNX-Screenshot-from-2026-05-24-13-39-00.png)](/writeup-images/bvTN7mNX-Screenshot-from-2026-05-24-13-39-00.png)

* quote

### Decrypt the file quote02 encrypted (using AES256-CBC) with the key s!kR3T55 using openssl. What is the third word in the file?

[![Screenshot-from-2026-05-24-13-42-17.png](/writeup-images/pV8XxVd8-Screenshot-from-2026-05-24-13-42-17.png)](/writeup-images/pV8XxVd8-Screenshot-from-2026-05-24-13-42-17.png)

* science

### Decrypt the file quote03 encrypted (using CAMELLIA256) with the key s!kR3T55 using gpg. What is the third word in the file?

gpg --output quote03.txt --cipher-algo CAMELLIA256 --decrypt quote03.txt.gpg

* understand

---

# 3. Asymmetric Encryption
Berbeda dengan simetris yang membutuhkan saluran aman untuk bertukar kunci, kriptografi asimetris hanya membutuhkan saluran yang andal (reliable channel) (integritas data terjamin, tetapi tidak masalah jika diintip).

Menggunakan:
- Public Key: Disebarkan secara bebas ke publik. Digunakan untuk enkripsi pesan atau verifikasi tanda tangan.
- Private Key: Disimpan sangat rahasia oleh pemiliknya. Digunakan untuk dekripsi pesan atau membuat tanda tangan digital.

### Implementasi Prinsip Keamanan
- Confidentiality (Kerahasiaan): Pengirim mengenkripsi pesan menggunakan Public Key Penerima. Hanya penerima yang memegang Private Key yang bisa membacanya.
- Integrity: Jika berhasil didekripsi, berarti pesan tidak dimodifikasi di tengah jalan.
- Authenticity: Membuktikan pesan benar-benar dikirim oleh pemilik Private Key.
- Nonrepudiation: Pengirim tidak bisa mengelak telah mengirim pesan tersebut karena hanya dia yang memiliki akses ke Private Key tersebut.

### Algoritma RSA (Rivest, Shamir, Adleman)
Keamanan RSA bertumpu pada Faktorisasi Prima (Prime Factorization) yang merupakan hard problem.
- Dua angka prima besar: p dan q
- Nilai modulus: N = p x q
- Rumus Enkripsi : y = x^e mod N
- Rumus Dekripsi : x = y^d mod N

### Cheat Sheet Perintah OpenSSL untuk RSA
- Membuat Private Key (2048-bit): openssl genrsa -out private-key.pem 2048
- Mengekstrak Public Key dari Private Key: openssl rsa -in private-key.pem -pubout -out public-key.pem
- Melihat Struktur Parameter Matematika RSA: openssl rsa -in private-key.pem -text -noout
- Enkripsi File Menggunakan Public Key: openssl pkeyutl -encrypt -in plaintext.txt -out ciphertext -inkey public-key.pem -pubin
- Dekripsi File Menggunakan Private Key: openssl pkeyutl -decrypt -in ciphertext -inkey private-key.pem -out decrypted.txt

## Questions
### Bob has received the file ciphertext_message sent to him from Alice. You can find the key you need in the same folder. What is the first word of the original plaintext?

openssl pkeyutl -decrypt -in ciphertext_message -inkey private-key-bob.pem -out task01.txt

[![Screenshot-from-2026-05-24-15-17-20.png](/writeup-images/WzZqBxWT-Screenshot-from-2026-05-24-15-17-20.png)](/writeup-images/WzZqBxWT-Screenshot-from-2026-05-24-15-17-20.png)

* Perception

### Take a look at Bob’s private RSA key. What is the last byte of p?

- p -> prime1
- q -> prime2
- N -> modulus
- e -> publicExponent
- d -> privateExponent

[![Screenshot-from-2026-05-24-15-26-58.png](/writeup-images/YCKzCzYV-Screenshot-from-2026-05-24-15-26-58.png)](/writeup-images/YCKzCzYV-Screenshot-from-2026-05-24-15-26-58.png)

* e7

### Take a look at Bob’s private RSA key. What is the last byte of q?

* 27

---

# 4. Diffie-Hellman Key Exchange
Diffie-Hellman adalah algoritma asimetris yang dirancang khusus agar dua pihak bisa menyepakati satu kunci rahasia yang sama (Shared Secret Key) melalui saluran komunikasi yang tidak aman.

Proses ini memanfaatkan fungsi matematika satu arah yang mudah dihitung maju tetapi sangat sulit dihitung mundur tanpa informasi rahasia (Discrete Logarithm Problem).

[![6993f1edbc899d252e949ac403294d52.png](/writeup-images/KzPCz8HS-6993f1edbc899d252e949ac403294d52.png)](/writeup-images/KzPCz8HS-6993f1edbc899d252e949ac403294d52.png)

- Parameter Publik (Disepakati Bersama):
    - q = Angka prima besar
    - g = Generator (angka yang lebih kecil dari q)
    
- Proses:
    - Alice memilih angka rahasia a, menghitung nilai publik A = g^a mod q, lalu mengirim A ke Bob.
    - Bob memilih angka rahasia b, menghitung nilai publik B = g^b mod q, lalu mengirim B ke Alice.
    - Alice menerima B dan menghitung kunci: K = B^a mod q.
    - Bob menerima A dan menghitung kunci: K = A^b mod q.
    
- Hasil Akhir: Kedua pihak menghasilkan nilai kunci K yang sama persis. Penguping yang menyadap saluran hanya akan mengetahui nilai q, g, A, dan B. Tanpa tahu a dan b, mustahil tahu K.

Kelemahan Utama: Diffie-Hellman murni tidak memiliki fitur autentikasi. Proses ini rentan terhadap serangan Man-in-the-Middle (MitM), di mana penyerang bisa mencegat komunikasi di tengah jalan dan menyamar sebagai Bob di hadapan Alice, serta menyamar sebagai Alice di hadapan Bob.

### Cheat Sheet Perintah OpenSSL untuk Diffie-Hellman
- Membuat File Parameter DH (2048-bit): openssl dhparam -out dhparams.pem 2048
- Melihat Isi Parameter DH (Melihat Nilai Prima P dan Generator G): openssl dhparam -in dhparams.pem -text -noout

## Questions
### A set of Diffie-Hellman parameters can be found in the file dhparam.pem. What is the size of the prime number in bits?

[![Screenshot-from-2026-05-24-15-55-40.png](/writeup-images/kMwhhzrp-Screenshot-from-2026-05-24-15-55-40.png)](/writeup-images/kMwhhzrp-Screenshot-from-2026-05-24-15-55-40.png)

* 4096

### What is the prime number’s last byte (least significant byte)?

* 4f

---

# 5. Hashing

Fungsi hash kriptografi adalah algoritma yang mengubah data berukuran berapa pun (input) menjadi nilai berukuran tetap (output) yang disebut message digest atau checksum.

### Sifat Utama
- Ukuran Output Tetap: Berapa pun ukuran inputnya (baik teks 4 byte maupun file ISO 5 GB), panjang output hash-nya akan selalu sama. Contoh: SHA256 selalu menghasilkan 256 bit (32 byte), yang direpresentasikan sebagai 64 karakter heksadesimal.
- One-Way: Data yang sudah di-hash tidak bisa dikembalikan atau didekripsi lagi menjadi data asli.
- Avalanche Effect : Perubahan sekecil satu bit saja pada file asli akan menghasilkan nilai hash yang berubah total dan terlihat acak.

### Kegunaan Utama
- Sistem menyimpan nilai hash dari password, bukan teks aslinya. Jika terjadi kebocoran data, penyerang hanya mendapatkan data hash yang tidak bisa dibaca langsung.
- Memastikan file tidak rusak akibat error transfer jaringan atau manipulasi sengaja oleh penyerang.

### Algoritma Hash & Status
- Aman: SHA224, SHA256, SHA384, SHA512, dan RIPEMD160.
- Rusak: MD5 dan SHA-1. Kedua algoritma ini sudah rentan terhadap Hash Collision.

### HMAC (Hash-based Message Authentication Code)
HMAC adalah pengembangan dari fungsi hash yang menambahkan kunci rahasia (secret key) dalam proses penghitungannya. Fungsi utamanya adalah untuk menjamin Integritas sekaligus Autentikasi (memastikan bahwa pesan dikirim oleh pihak yang sah dan memegang kunci tersebut.

[![d8b175af1d32a759f66b223efdac8972.png](/writeup-images/85fXJPXh-d8b175af1d32a759f66b223efdac8972.png)](/writeup-images/85fXJPXh-d8b175af1d32a759f66b223efdac8972.png)

- Rumus Matematika: $H(K \oplus 	ext{opad}, H(K \oplus 	ext{ipad}, 	ext{text}))$
- Command : sha256hmac [nama_file] --key [kunci_rahasia]

## Questions

[![Screenshot-from-2026-05-24-16-18-58.png](/writeup-images/PJsHN74S-Screenshot-from-2026-05-24-16-18-58.png)](/writeup-images/PJsHN74S-Screenshot-from-2026-05-24-16-18-58.png)

### What is the SHA256 checksum of the file order.json?

-> sha256sum order.json

* 2c34b68669427d15f76a1c06ab941e3e6038dacdfb9209455c87519a3ef2c660

### Open the file order.json and change the amount from 1000 to 9000. What is the new SHA256 checksum?

* 11faeec5edc2a2bad82ab116bbe4df0f4bc6edd96adac7150bb4e6364a238466

### Using SHA256 and the key 3RfDFz82, what is the HMAC of order.txt?

-> openssl dgst -sha256 -hmac "3RfDFz82" order.txt

* c7e4de386a09ef970300243a70a444ee2a4ca62413aeaeb7097d43d2c5fac89f

---

# 8. PKI and SSL/TLS

### Masalah Utama
Meskipun Diffie-Hellman bisa menghasilkan kunci bersama tanpa bisa diintip, algoritma tersebut tidak memiliki mekanisme autentikasi. Penyerang bisa berada di tengah jalur komunikasi, mencegat pertukaran parameter kunci, dan menyamar menjadi kedua belah pihak secara bersamaan tanpa disadari.

### Solusi: Public Key Infrastructure (PKI) & Sertifikat Digital
Untuk memastikan bahwa sebuah entitas adalah asli dan bukan penyerang, digunakanlah sistem PKI yang melibatkan pihak ketiga yang tepercaya bernama Certificate Authority (CA) (contoh: DigiCert, Let's Encrypt).

[![22c1e51aec7038f6247317f8c3299616.png](/writeup-images/3wq3p17V-22c1e51aec7038f6247317f8c3299616.png)](/writeup-images/3wq3p17V-22c1e51aec7038f6247317f8c3299616.png)

Proses:
- Pemilik situs membuat berkas permintaan sertifikat yang berisi identitas dan Public Key mereka.
- Berkas CSR (Certificate Signing Request) dikirim ke CA. Jika valid, CA akan menandatangani sertifikat tersebut menggunakan Private Key milik CA.
- Saat membuka situs (HTTPS), browser akan memeriksa apakah sertifikat situs tersebut ditandatangani oleh CA yang ada di daftar tepercaya browser. Jika ya, ikon gembok akan muncul. Jika tidak, browser akan menampilkan peringatan keamanan.

[![0892193b8b3defdc3cedbc1dcf1843a8.png](/writeup-images/jdhKvtKG-0892193b8b3defdc3cedbc1dcf1843a8.png)](/writeup-images/jdhKvtKG-0892193b8b3defdc3cedbc1dcf1843a8.png)

### Cheat Sheet Perintah OpenSSL untuk Sertifikat
- Membuat CSR Baru beserta Private Key (RSA 4096-bit tanpa passphrase): openssl req -new -nodes -newkey rsa:4096 -keyout key.pem -out cert.csr
    - req -new create a new certificate signing request
    - -nodes save private key without a passphrase
    - -newkey generate a new private key
    - rsa:4096 generate an RSA key of size 4096 bits
    - -keyout specify where to save the key
    - -out save the certificate signing request

- Membuat Sertifikat Mandiri (Self-Signed Certificate) untuk Keperluan Pengujian: openssl req -x509 -newkey rsa:4096 -nodes -keyout key.pem -out cert.pem -sha256 -days 365
- Membaca dan Memeriksa Informasi di Dalam Sertifikat: openssl x509 -in cert.pem -text -noout

## Questions
### What is the size of the public key in bits?

[![Screenshot-from-2026-05-25-01-25-21.png](/writeup-images/MG0hhzgR-Screenshot-from-2026-05-25-01-25-21.png)](/writeup-images/MG0hhzgR-Screenshot-from-2026-05-25-01-25-21.png)

* 4096

### Till which year is this certificate valid?

* 2039

---

# 7. Authenticating with Passwords

### Evolusi Keamanan Penyimpanan Password (Data-at-Rest)

Level 1: Plaintext (Sangat Tidak Aman): Password disimpan apa adanya di dalam database. Jika terjadi kebocoran data (data breach), penyerang bisa langsung membaca seluruh password pengguna tanpa usaha tambahan.

Level 2: Hashing Standar (Kurang Aman) : Password diubah menjadi nilai hash (seperti SHA1 atau MD5) sebelum disimpan. Kelemahan: Rentan terhadap Rainbow Tables (kumpulan database raksasa berisi daftar password populer yang sudah dihitung nilai hash-nya terlebih dahulu). Penyerang hanya perlu mencocokkan nilai hash hasil curian untuk menemukan password asli secara instan.

Level 3: Hashing + Salting (Aman): Salt: Nilai acak unik yang digabungkan ke password sebelum proses hashing dilakukan. Berkas salt ini disimpan di database bersama dengan hasil hash-nya. Fungsi: Membuat Rainbow Tables milik penyerang menjadi tidak berguna, karena setiap pengguna memiliki salt yang berbeda meskipun password mereka sama. Penyerang terpaksa melakukan brute force manual satu per satu untuk setiap akun.

Untuk meningkatkan keamanan ke tingkat tertinggi, sistem modern menggunakan Key Derivation Function (KDF) seperti PBKDF2. PBKDF2 menerima input password dan salt, lalu memprosesnya melalui fungsi hash berulang-ulang hingga ratusan ribu kali iterasi.

## Questions
### You were auditing a system when you discovered that the MD5 hash of the admin password is 3fc0a7acf087f549ac2b266baf94b8b1. What is the original password?

[![Screenshot-2026-05-25-at-02-05-12-Crack-Station-Online-Password-Hash-Cracking-MD5-SHA1-Linux-Rain.png](/writeup-images/bYbLNmmh-Screenshot-2026-05-25-at-02-05-12-Crack-Station-Online-Password-Hash-Cracking-MD5-SHA1-Linux-Rain.png)](/writeup-images/bYbLNmmh-Screenshot-2026-05-25-at-02-05-12-Crack-Station-Online-Password-Hash-Cracking-MD5-SHA1-Linux-Rain.png)

* qwerty123

---

# 8. Cryptography and Data - Example 

Cryptography’s role starts with checking the certificate. For a certificate to be considered valid, it means it is signed. Signing means that a hash of the certificate is encrypted with the private key of a trusted third party; the encrypted hash is appended to the certificate.

If the third party is trusted, the client will use the third party’s public key to decrypt the encrypted hash and compare it with the certificate’s hash. However, if the third party is not recognized, the connection will not proceed automatically.

Once the client confirms that the certificate is valid, an SSL/TLS handshake is started. This handshake allows the client and the server to agree on the secret key and the symmetric encryption algorithm, among other things. From this point onward, all the related session communication will be encrypted using symmetric encryption.

The final step would be to provide login credentials. The client uses the encrypted SSL/TLS session to send them to the server. The server receives the username and password and needs to confirm that they match.

Following security guidelines, we expect the server to save a hashed version of the password after appending a random salt to it. This way, if the database were breached, the passwords would be challenging to recover.