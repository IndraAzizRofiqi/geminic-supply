document.addEventListener('DOMContentLoaded', () => {
    const menuBtn = document.getElementById('menu-btn');
    const sideMenu = document.getElementById('side-menu');

    if (menuBtn && sideMenu) {
        menuBtn.onclick = function() {
            // Jalankan animasi ikon hamburger jadi X
            menuBtn.classList.toggle('open');
            
            // Jalankan buka/tutup side menu
            if (sideMenu.style.width === "300px") {
                sideMenu.style.width = "0";
            } else {
                sideMenu.style.width = "300px";
            }
        };
    }
    
    // Jalankan validasi pengecekan stok dari admin saat halaman dimuat
    validasiStokKatalog();

    // Jalankan hitungan keranjang setiap kali halaman selesai di-load
    updateCartCount();
});


let cart = JSON.parse(localStorage.getItem('geminic_cart')) || [];

// Fungsi untuk menambahkan produk ke dalam keranjang
function addToCart(id, name, price, image) {
    // Cek apakah barang tersebut sudah pernah dimasukkan ke keranjang
    const existingProduct = cart.find(item => item.id === id);

    if (existingProduct) {
        // Jika sudah ada, tambahkan jumlahnya (quantity)
        existingProduct.quantity += 1;
    } else {
        // Jika belum ada, masukkan data produk baru
        cart.push({
            id: id,
            name: name,
            price: price,
            image: image,
            quantity: 1
        });
    }

    // Simpan perubahan ke memori browser
    saveCart();
    
    // Beri efek notifikasi sederhana
    alert(`${name} berhasil ditambahkan ke keranjang!`);
    updateCartCount();
}

// Fungsi menyimpan keranjang ke LocalStorage
function saveCart() {
    localStorage.setItem('geminic_cart', JSON.stringify(cart));
}

// Fungsi menghitung total jumlah item di navbar
function updateCartCount() {
    const cartCountElement = document.getElementById('cart-count');
    if (cartCountElement) {
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        cartCountElement.innerText = totalItems;
    }
}


let currentModalProduct = null;
let currentQty = 1;
let currentMaxStock = 99; // Menyimpan batas maksimal stok produk aktif

// Fungsi untuk membuka pop-up saat foto diklik
function openQtyModal(id, name, price, image) {
    currentModalProduct = { id, name, price, image };
    currentQty = 1; // reset ke angka 1 setiap buka pop-up
    currentMaxStock = 99; // default

    // Cek sisa stok aktual yang diberikan oleh Admin di LocalStorage
    const inventory = JSON.parse(localStorage.getItem('geminic_inventory'));
    if (inventory) {
        const adminProduct = inventory.find(item => item.id === id);
        if (adminProduct) {
            currentMaxStock = adminProduct.qty;
        }
    }
    
    // Update teks di dalam pop-up
    document.getElementById('modal-product-name').innerText = name;
    document.getElementById('modal-product-price').innerText = "IDR " + price.toLocaleString('id-ID');
    document.getElementById('qty-number').innerText = currentQty;

    // OPSIONAL: Jika ingin menampilkan teks info sisa stok di modal, buat element di HTML-mu dengan ID 'modal-stok-info'
    const infoStokModal = document.getElementById('modal-stok-info');
    if (infoStokModal) {
        infoStokModal.innerText = `Sisa Stok: ${currentMaxStock} pcs`;
    }
    
    // Munculkan pop-up dengan menambah class 'active'
    document.getElementById('qty-modal').classList.add('active');
}

// Pasang aksi tombol plus, minus, dan batal ketika dokumen selesai dimuat
document.addEventListener('DOMContentLoaded', () => {
    const minusBtn = document.getElementById('minus-btn');
    const plusBtn = document.getElementById('plus-btn');
    const cancelBtn = document.getElementById('cancel-modal-btn');
    const confirmBtn = document.getElementById('confirm-modal-btn');

    if(minusBtn && plusBtn && cancelBtn && confirmBtn) {
        // Tombol Minus diklik
        minusBtn.onclick = function() {
            if (currentQty > 1) {
                currentQty--;
                document.getElementById('qty-number').innerText = currentQty;
            }
        };

        // Tombol Plus diklik (DIBATASI OLEH STOK ADMIN)
        plusBtn.onclick = function() {
            if (currentQty < currentMaxStock) {
                currentQty++;
                document.getElementById('qty-number').innerText = currentQty;
            } else {
                alert(`Maaf, batas maksimum pembelian produk ini adalah ${currentMaxStock} pcs.`);
            }
        };

        // Tombol Batal diklik
        cancelBtn.onclick = function() {
            document.getElementById('qty-modal').classList.remove('active');
        };

        // Tombol Masukkan Keranjang diklik
        confirmBtn.onclick = function() {
            if (currentModalProduct) {
                // Cek apakah barang sudah ada di keranjang
                const existingProduct = cart.find(item => item.id === currentModalProduct.id);
                
                if (existingProduct) {
                    // Tambahkan quantity sesuai yang dipilih di pop-up
                    existingProduct.quantity += currentQty;
                } else {
                    // Masukkan sebagai data baru dengan quantity dari pop-up
                    cart.push({
                        full_id: currentModalProduct.id, 
                        id: currentModalProduct.id,
                        name: currentModalProduct.name,
                        price: currentModalProduct.price,
                        image: currentModalProduct.image,
                        quantity: currentQty
                    });
                }
                
                saveCart();
                updateCartCount();
                alert(`${currentQty}x ${currentModalProduct.name} berhasil dimasukkan ke keranjang!`);
                
                // Tutup pop-up
                document.getElementById('qty-modal').classList.remove('active');
            }
        };
    }
});

// =================================================================
// FUNGSI BARU: FILTER PRODUK UNTUK HALAMAN SHOP.HTML
// =================================================================
function filterProducts(category) {
    // 1. Atur efek aktif/fokus pada tombol filter yang sedang diklik
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    
    // Ambil tombol yang memicu fungsi ini, lalu berikan class active
    if (window.event && window.event.target) {
        window.event.target.classList.add('active');
    }

    // 2. Lakukan penyaringan kartu produk di dalam grid
    const cards = document.querySelectorAll('.product-card');
    cards.forEach(card => {
        const itemCategory = card.getAttribute('data-category');
        
        // Jika memilih 'all' atau kategori kartu cocok dengan tombol yang diklik
        if (category === 'all' || itemCategory === category) {
            card.style.display = 'block'; // Tampilkan produk
        } else {
            card.style.display = 'none';  // Sembunyikan produk
        }
    });
}

// =================================================================
// FUNGSI SINKRONISASI STOK ADMIN KE KATALOG CUSTOMER
// =================================================================
function validasiStokKatalog() {
    const inventory = JSON.parse(localStorage.getItem('geminic_inventory'));
    
    if (inventory) {
        const productCards = document.querySelectorAll('.collection-grid .product-card');

        inventory.forEach(produk => {
            productCards.forEach(card => {
                const titleElement = card.querySelector('h3');
                
                // Menyamakan nama produk di HTML dengan basis data admin
                if (titleElement && titleElement.innerText.trim() === produk.name) {
                    const imgWrapper = card.querySelector('.product-img-wrapper');
                    const infoElement = card.querySelector('.product-info');

                    // Skenario jika produk diset habis atau kuantitas bernilai 0 oleh admin
                    if (produk.stock === "Habis" || produk.qty <= 0) {
                        card.style.opacity = "0.35"; // Memudarkan tampilan produk
                        
                        if (imgWrapper) {
                            imgWrapper.style.cursor = "not-allowed";
                            imgWrapper.removeAttribute("onclick"); // Mematikan fungsi klik modal
                        }

                        // Menambahkan teks "OUT OF STOCK" secara dinamis di bawah harga produk
                        const badgeExist = card.querySelector('.sold-out-badge');
                        if (!badgeExist && infoElement) {
                            const badge = document.createElement('p');
                            badge.className = 'sold-out-badge';
                            badge.innerText = 'OUT OF STOCK';
                            badge.style.color = '#ff3333';
                            badge.style.fontWeight = 'bold';
                            badge.style.marginTop = '8px';
                            badge.style.fontSize = '12px';
                            infoElement.appendChild(badge);
                        }
                    }
                }
            });
        });
    }
}

// =================================================================
// FUNGSI UTAMA: CHECKOUT KERANJANG BELANJA KE WHATSAPP TOKO
// =================================================================
function checkoutKeWhatsApp() {
    // Ambil data keranjang ter-update dari localStorage pembeli
    const keranjangBelanja = JSON.parse(localStorage.getItem('geminic_cart')) || [];
    
    if (keranjangBelanja.length === 0) {
        alert("Keranjang belanja kamu kosong! Pilih produk baju terlebih dahulu.");
        return;
    }

    // Silakan ganti nomor di bawah ini dengan nomor WhatsApp tokomu (Wajib awali dengan 62 tanpa spasi/tanda +)
    const nomorWhatsAppToko = "6283135226411"; 

    // Susun template nota pesanan rapi
    let teksPesanan = `*ORDER - GEMINIC SUPPLY*\n`;
    teksPesanan += `=========================\n\n`;
    
    let totalBelanja = 0;

    keranjangBelanja.forEach((item, index) => {
        const subTotal = item.price * item.quantity;
        totalBelanja += subTotal;
        
        teksPesanan += `${index + 1}. *${item.name}*\n`;
        teksPesanan += `   Qty: ${item.quantity}x\n`;
        teksPesanan += `   Harga: IDR ${item.price.toLocaleString('id-ID')}\n`;
        teksPesanan += `   Subtotal: IDR ${subTotal.toLocaleString('id-ID')}\n\n`;
    });

    teksPesanan += `=========================\n`;
    teksPesanan += `*TOTAL PEMBAYARAN:* IDR ${totalBelanja.toLocaleString('id-ID')}\n\n`;
    teksPesanan += `Halo admin Geminic, saya ingin melakukan pemesanan untuk daftar produk di atas. Mohon info nomor rekening pembayarannya ya, terima kasih!`;

    // Kirim data pesanan dengan mengubah teks menjadi URL safe format
    const linkWhatsAppURL = `https://api.whatsapp.com/send?phone=${nomorWhatsAppToko}&text=${encodeURIComponent(teksPesanan)}`;

    // Kosongkan keranjang belanja lokal milik customer agar kembali bersih setelah checkout
    localStorage.removeItem('geminic_cart');
    cart = []; // Reset array cart di javascript aktif
    updateCartCount(); // Ubah angka keranjang di navbar jadi 0

    // Alihkan user membuka tab baru mengarah ke aplikasi WhatsApp chat
    window.open(linkWhatsAppURL, '_blank');
}