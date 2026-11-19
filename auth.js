// =================================================================
// 1. FUNGSI LOGIKA LOGIN (Untuk Halaman login.html)
// =================================================================
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const usernameInput = document.getElementById('username').value.toLowerCase();
        const passwordInput = document.getElementById('password').value;

        // 1. Akun Admin Toko
        if (usernameInput === "admin" && passwordInput === "admin_1_2_3") {
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('userRole', 'admin');
            alert("Login Sukses! Selamat datang Admin Geminic.");
            window.location.href = 'admin.html';
        }
        // 2. Akun Customer (Buyer)
        else if (usernameInput === "buyer" && passwordInput === "buyer112233") {
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('userRole', 'customer');
            alert("Login Sukses! Selamat datang Customer.");

            // Redirect kembali ke keranjang jika sebelumnya mau checkout
            const redirectUrl = sessionStorage.getItem('redirectAfterLogin');
            if (redirectUrl) {
                sessionStorage.removeItem('redirectAfterLogin');
                window.location.href = redirectUrl;
            } else {
                window.location.href = 'index.html';
            }
        }
        // 3. Akun Pemilik (Owner)
        else if (usernameInput === "owner" && passwordInput === "owner332211") {
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('userRole', 'owner');
            alert("Login Sukses! Selamat datang Pemilik (Owner) Geminic.");
            window.location.href = 'owner.html';
        }
        // Jika username/password salah
        else {
            alert("Akun tidak terdaftar!");
        }
    }); // <-- Penutup addEventListener
} // <-- Penutup if (loginForm)

// =================================================================
// 2. FUNGSI KLIK IKON ORANG / PROFILE (Untuk Halaman Utama/Katalog)
// =================================================================
function handleProfileClick() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const userRole = localStorage.getItem('userRole');

    if (isLoggedIn === 'true' && userRole) {
        const konfirmasiLogout = confirm(
            `STATUS AKUN AKTIF:\n` +
            `• Peran: ${userRole.toUpperCase()}\n` +
            `• Akses: Terautentikasi\n\n` +
            `Apakah Anda ingin keluar (Logout) dari akun ini?`
        );

        if (konfirmasiLogout) {
            // Hapus status login
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('userRole');
            
            alert("Anda telah berhasil logout.");
            window.location.href = 'login.html';
        }
    } else {
        alert("Anda belum login. Mengalihkan ke halaman autentikasi...");
        window.location.href = 'login.html';
    }
}