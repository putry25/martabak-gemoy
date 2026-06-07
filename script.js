// Navigation toggle
const navToggle = document.querySelector('.nav-toggle');
const siteNav = document.querySelector('.site-nav');
const navLinks = document.querySelectorAll('.site-nav a');
const mainContent = document.querySelector('main');
const cartSection = document.getElementById('cart');

navToggle?.addEventListener('click', () => {
    siteNav?.classList.toggle('open');
});

function showCartPage() {
    document.querySelectorAll('main section').forEach(section => {
        if (section.id === 'cart') {
            section.classList.remove('hidden');
        } else {
            section.classList.add('hidden');
        }
    });
    navLinks.forEach(link => {
        link.classList.toggle(link.getAttribute('href') === '#cart', true);
    });
}

function showMainPage(targetHash) {
    document.querySelectorAll('main section').forEach(section => {
        if (section.id === 'cart' || section.id === 'admin-login' || section.id === 'admin-dashboard') {
            section.classList.add('hidden');
        } else {
            section.classList.remove('hidden');
        }
    });
    if (targetHash) {
        const target = document.querySelector(targetHash);
        target?.scrollIntoView({ behavior: 'smooth' });
    }
    navLinks.forEach(link => {
        link.classList.toggle(link.getAttribute('href') === targetHash, true);
    });
}

const adminLink = document.querySelector('.admin-link');
const adminLoginSection = document.getElementById('admin-login');
const adminDashboardSection = document.getElementById('admin-dashboard');
const adminUsernameInput = document.getElementById('admin-username');
const adminPasswordInput = document.getElementById('admin-password');
const adminLoginBtn = document.getElementById('admin-login-btn');
const adminLogoutBtn = document.getElementById('admin-logout-btn');
const adminOrderGroups = document.getElementById('admin-order-groups');
const adminOrderCount = document.getElementById('admin-order-count');
const adminTabs =
document.querySelectorAll('.admin-tab');

const ordersContent =
document.getElementById('orders-tab-content');

const variantsContent =
document.getElementById('variants-tab-content');

adminTabs.forEach(tab => {

    tab.addEventListener('click',()=>{

        adminTabs.forEach(btn =>
            btn.classList.remove('active')
        );

        tab.classList.add('active');

        if(tab.dataset.tab === 'orders'){

            ordersContent.classList.remove('hidden');
            variantsContent.classList.add('hidden');

        }else{

            variantsContent.classList.remove('hidden');
            ordersContent.classList.add('hidden');

        }

    });

});

const ADMIN_USERNAME_HASH = '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918';
const ADMIN_PASSWORD_HASH = '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9';
let adminLoggedIn = sessionStorage.getItem('martabakAdminLoggedIn') === 'true';

function hashText(text) {
    if (window.crypto && window.crypto.subtle) {
        const encoder = new TextEncoder();
        return window.crypto.subtle.digest('SHA-256', encoder.encode(text)).then(buffer => {
            const hashArray = Array.from(new Uint8Array(buffer));
            return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        });
    }
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
        hash = ((hash << 5) - hash) + text.charCodeAt(i);
        hash |= 0;
    }
    return Promise.resolve((hash >>> 0).toString(16).padStart(8, '0'));
}

function showAdminLogin() {
    document.querySelectorAll('main section').forEach(section => {
        if (section.id === 'admin-login') {
            section.classList.remove('hidden');
        } else {
            section.classList.add('hidden');
        }
    });
    navLinks.forEach(link => link.classList.remove('active'));
}

function showAdminDashboard() {
    document.querySelectorAll('main section').forEach(section => {
        if (section.id === 'admin-dashboard') {
            section.classList.remove('hidden');
        } else {
            section.classList.add('hidden');
        }
    });
    navLinks.forEach(link => link.classList.remove('active'));
    renderAdminOrders();
    renderAdminVariants();
}

function renderAdminOrders() {
    if (!adminOrderGroups || !adminOrderCount) return;
    adminOrderGroups.innerHTML = '';

    if (orderHistory.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'empty-admin-history';
        empty.textContent = 'Belum ada pesanan untuk ditampilkan.';
        adminOrderGroups.appendChild(empty);
        adminOrderCount.textContent = '0';
        return;
    }

    adminOrderCount.textContent = orderHistory.length.toString();

    const list = document.createElement('div');
    list.className = 'order-group-list';
    orderHistory.forEach(order => {
        const item = document.createElement('div');
        item.className = 'order-group-item';
        item.innerHTML = `
            <div class="order-group-item-header">
                <div>
                    <div class="order-group-item-name">${order.customer.name}</div>
                    <div class="order-group-item-time">${formatOrderDate(order.timestamp)}</div>
                </div>
                <div class="order-group-item-total">Rp ${order.total.toLocaleString()}</div>
            </div>
            <div>${order.customer.phone} • ${order.customer.address}</div>
            <ul class="order-group-item-list">
                ${order.boxes.map(box => `<li>${box.variants.join(' + ')} — Rp ${box.price.toLocaleString()}</li>`).join('')}
            </ul>
        `;
        list.appendChild(item);
    });

    adminOrderGroups.appendChild(list);
}

navLinks.forEach(link => {
    link.addEventListener('click', (event) => {
        const targetHash = link.getAttribute('href');
        if (!targetHash) return;
        event.preventDefault();

        if (targetHash === '#cart') {
            showCartPage();
            history.pushState(null, '', targetHash);
        } else {
            showMainPage(targetHash);
            history.pushState(null, '', targetHash);
        }
        siteNav?.classList.remove('open');
    });
});

if (adminLink) {
    adminLink.addEventListener('click', (event) => {
        event.preventDefault();
        window.location.hash = '#admin-login';
        showAdminLogin();
        siteNav?.classList.remove('open');
    });
}

if (adminLoginBtn) {
    adminLoginBtn.addEventListener('click', async () => {
        const username = adminUsernameInput?.value.trim() || '';
        const password = adminPasswordInput?.value.trim() || '';

        const [usernameHash, passwordHash] = await Promise.all([
            hashText(username),
            hashText(password)
        ]);

        if (usernameHash === ADMIN_USERNAME_HASH && passwordHash === ADMIN_PASSWORD_HASH) {
            adminLoggedIn = true;
            sessionStorage.setItem('martabakAdminLoggedIn', 'true');
            window.location.hash = '#admin';
            showAdminDashboard();
        } else {
            alert('Username atau password salah. Coba lagi.');
        }
    });
}

if (adminLogoutBtn) {
    adminLogoutBtn.addEventListener('click', () => {
        adminLoggedIn = false;
        sessionStorage.removeItem('martabakAdminLoggedIn');
        window.location.hash = '#home';
        showMainPage('#home');
    });
}

window.addEventListener('hashchange', () => {
    const hash = location.hash || '#home';
    if (hash === '#cart') {
        showCartPage();
    } else if (hash === '#admin') {
        if (adminLoggedIn) {
            showAdminDashboard();
        } else {
            window.location.hash = '#admin-login';
            showAdminLogin();
        }
    } else if (hash === '#admin-login') {
        showAdminLogin();
    } else {
        showMainPage(hash);
    }
});

window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section');
    const scrollPosition = window.scrollY + window.innerHeight / 3;

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');
        const navLink = document.querySelector(`.site-nav a[href="#${sectionId}"]`);

        if (sectionId && navLink) {
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                navLinks.forEach(item => item.classList.remove('active'));
                navLink.classList.add('active');
            }
        }
    });
});

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, { threshold: 0.2 });

document.querySelectorAll('.section, .menu-card, .gallery-item, .about-card, .map-card, .cart-panel').forEach(el => observer.observe(el));

document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.section, .menu-card, .about-card, .map-card, .cart-panel, .admin-card').forEach(el => {
        el.classList.add('visible');
    });
    const hash = location.hash || '#home';
    if (hash === '#cart') {
        showCartPage();
    } else if (hash === '#admin') {
        if (adminLoggedIn) {
            showAdminDashboard();
        } else {
            window.location.hash = '#admin-login';
            showAdminLogin();
        }
    } else if (hash === '#admin-login') {
        showAdminLogin();
    } else {
        showMainPage(hash);
    }
});

// Slideshow functionality
let slideIndex = 0;
const slides = document.querySelectorAll('.slideshow img');

function showSlides() {
    const slideshow = document.querySelector('.slideshow');
    if (slideshow) {
        slideshow.style.transform = `translateX(-${slideIndex * 12.5}%)`;
    }
}

function changeSlide(n) {
    slideIndex += n;
    if (slideIndex >= slides.length) slideIndex = 0;
    if (slideIndex < 0) slideIndex = slides.length - 1;
    showSlides();
}

if (slides.length > 0) {
    showSlides();
}

// Keranjang dan pemilihan varian
const PRICE_PER_BOX = 12000;
const WHATSAPP_NUMBER = '6281547476406';
let selectedToppings = [];
let cartBoxes = [];
let orderHistory = [];
let menuVariants = JSON.parse(
    localStorage.getItem('martabakVariants')
) || [];

const selectedToppingsList = document.getElementById('selected-toppings');
const addBoxBtn = document.getElementById('add-box-btn');
const cartItemsContainer = document.getElementById('cart-items');
const cartBoxCount = document.getElementById('cart-box-count');
const cartTotalPrice = document.getElementById('cart-total-price');
const checkoutBtn = document.getElementById('checkout-btn');
const customerNameInput = document.getElementById('customer-name');
const customerPhoneInput = document.getElementById('customer-phone');
const customerAddressInput = document.getElementById('customer-address');
const orderHistoryContainer = document.getElementById('order-history');
const clearHistoryBtn = document.getElementById('clear-history-btn');

function loadOrderHistory() {
    const storedHistory = localStorage.getItem('martabakOrderHistory');
    orderHistory = storedHistory ? JSON.parse(storedHistory) : [];
}

function saveOrderHistory() {
    localStorage.setItem('martabakOrderHistory', JSON.stringify(orderHistory));
}

function saveVariants() {
    localStorage.setItem(
        'martabakVariants',
        JSON.stringify(menuVariants)
    );
}

function formatOrderDate(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleString('id-ID', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function renderOrderHistory() {
    if (!orderHistoryContainer) return;
    orderHistoryContainer.innerHTML = '';

    if (orderHistory.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'empty-history';
        empty.textContent = 'Belum ada riwayat pemesanan. lakukan checkout untuk menyimpan riwayat.';
        orderHistoryContainer.appendChild(empty);
        return;
    }

    orderHistory.forEach((order) => {
        const item = document.createElement('div');
        item.className = 'history-item';
        item.innerHTML = `
            <span class="history-item-time">${formatOrderDate(order.timestamp)}</span>
            <strong>Pesanan ${order.displayName || order.id}</strong>
            <p class="history-item-total">Total: Rp ${order.total.toLocaleString()}</p>
            <ul class="history-item-list">
                ${order.boxes.map((box) => `<li>${box.variants.join(' + ')} — Rp ${box.price.toLocaleString()}</li>`).join('')}
            </ul>
        `;
        orderHistoryContainer.appendChild(item);
    });
}

function updateSelectionSummary() {
    if (!selectedToppingsList) return;
    selectedToppingsList.innerHTML = '';

    if (selectedToppings.length === 0) {
        const emptyItem = document.createElement('li');
        emptyItem.textContent = 'Belum ada varian yang dipilih.';
        selectedToppingsList.appendChild(emptyItem);
    } else {
        selectedToppings.forEach((topping) => {
            const item = document.createElement('li');
            item.textContent = topping;
            selectedToppingsList.appendChild(item);
        });
    }

    if (addBoxBtn) {
        addBoxBtn.disabled = selectedToppings.length !== 3;
    }
}

function renderCart() {
    if (!cartItemsContainer || !cartBoxCount || !cartTotalPrice) return;

    cartItemsContainer.innerHTML = '';

    if (cartBoxes.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'cart-empty';
        empty.textContent = 'Keranjang kosong. Pilih 3 varian untuk menambahkan box.';
        cartItemsContainer.appendChild(empty);
    } else {
        cartBoxes.forEach((box, index) => {
            const boxEl = document.createElement('div');
            boxEl.className = 'cart-item';
            boxEl.innerHTML = `
                <div>
                    <div class="cart-item-title">Box ${index + 1}</div>
                    <div class="cart-item-variants">${box.variants.join(' + ')}</div>
                </div>
                <div class="cart-item-actions">
                    <span>Rp ${box.price.toLocaleString()}</span>
                    <button class="btn btn-small btn-remove" data-id="${box.id}">Hapus</button>
                </div>
            `;
            cartItemsContainer.appendChild(boxEl);
        });
    }

    const totalBoxes = cartBoxes.length;
    const totalPrice = cartBoxes.reduce((sum, box) => sum + box.price, 0);

    cartBoxCount.textContent = totalBoxes;
    cartTotalPrice.textContent = `Rp ${totalPrice.toLocaleString()}`;
    if (checkoutBtn) {
        checkoutBtn.disabled = totalBoxes === 0;
    }

    // Update cart badge
    const cartBadge = document.getElementById('cart-badge');
    if (cartBadge) {
        cartBadge.textContent = totalBoxes;
        if (totalBoxes > 0) {
            cartBadge.style.display = 'flex';
        } else {
            cartBadge.style.display = 'none';
        }
    }
}

function resetSelections() {
    selectedToppings = [];
    document.querySelectorAll('.btn-select-variant').forEach(btn => {
        btn.classList.remove('active');
        btn.textContent = '';
    });
    updateSelectionSummary();
}

function toggleToppingSelection(menuName, button) {
    const isActive = button.classList.contains('active');

    if (isActive) {
        selectedToppings = selectedToppings.filter(name => name !== menuName);
        button.classList.remove('active');
        button.textContent = '';
    } else {
        if (selectedToppings.length >= 3) {
            alert('Pilih maksimal 3 varian untuk 1 box.');
            return;
        }
        selectedToppings.push(menuName);
        button.classList.add('active');
        button.textContent = '✓';
    }

    updateSelectionSummary();

    if (selectedToppings.length === 3) {
        addSelectedBoxToCart();
    }
}

function addSelectedBoxToCart() {
    cartBoxes.push({
        id: Date.now(),
        variants: [...selectedToppings],
        price: PRICE_PER_BOX
    });
    alert('3 varian telah dipilih dan box otomatis ditambahkan ke keranjang.');
    resetSelections();
    renderCart();
}

document.querySelectorAll('.btn-select-variant').forEach(button => {
    button.addEventListener('click', () => {
        const menuName = button.dataset.menu;
        toggleToppingSelection(menuName, button);
    });
});

if (addBoxBtn) {
    addBoxBtn.addEventListener('click', () => {
        if (selectedToppings.length !== 3) {
            alert('Silakan pilih 3 topping terlebih dahulu.');
            return;
        }

        cartBoxes.push({
            id: Date.now(),
            variants: [...selectedToppings],
            price: PRICE_PER_BOX
        });

        resetSelections();
        renderCart();
    });
}

if (cartItemsContainer) {
    cartItemsContainer.addEventListener('click', (event) => {
        const removeBtn = event.target.closest('.btn-remove');
        if (!removeBtn) return;

        const id = Number(removeBtn.dataset.id);
        cartBoxes = cartBoxes.filter(box => box.id !== id);
        renderCart();
    });
}

if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
        if (cartBoxes.length === 0) {
            alert('Keranjang masih kosong.');
            return;
        }

        const name = customerNameInput?.value.trim();
        const phone = customerPhoneInput?.value.trim();
        const address = customerAddressInput?.value.trim();

        if (!name || !phone || !address) {
            alert('Mohon lengkapi Nama, No. HP, dan Alamat terlebih dahulu.');
            return;
        }

        let message = `Halo Martabak Gemoy, saya ingin memesan:%0A%0A`;
        cartBoxes.forEach((box, idx) => {
            message += `${idx + 1}. Box ${idx + 1}%0A`;
            message += `   Varian: ${box.variants.join(', ')}%0A`;
            message += `   Harga: Rp ${box.price.toLocaleString()}%0A%0A`;
        });
        const totalPrice = cartBoxes.reduce((sum, box) => sum + box.price, 0);
        message += `TOTAL HARGA: Rp ${totalPrice.toLocaleString()}%0A%0A`;
        message += `Nama: ${name}%0A`;
        message += `No. HP: ${phone}%0A`;
        message += `Alamat: ${address}%0A`;

        const orderRecord = {
            id: Date.now(),
            timestamp: new Date().toISOString(),
            displayName: `${name}`,
            customer: {
                name,
                phone,
                address
            },
            boxes: cartBoxes.map(box => ({
                variants: box.variants,
                price: box.price
            })),
            total: totalPrice
        };

        orderHistory.unshift(orderRecord);
        if (orderHistory.length > 12) {
            orderHistory.length = 12;
        }
        saveOrderHistory();
        renderOrderHistory();

        window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, '_blank');
    });
}

if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener('click', () => {
        const confirmed = confirm('Hapus semua riwayat pemesanan?');
        if (!confirmed) return;
        orderHistory = [];
        saveOrderHistory();
        renderOrderHistory();
    });
}

function createMenuCardActions() {
    document.querySelectorAll('.menu-card').forEach(card => {
        const titleEl = card.querySelector('h3');
        if (titleEl) titleEl.classList.add('menu-title');
        const descEl = card.querySelector('p');
        if (descEl) descEl.classList.add('menu-desc');

        let actions = card.querySelector('.menu-actions');
        if (!actions) {
            actions = document.createElement('div');
            actions.className = 'menu-actions';
            card.appendChild(actions);
        }

        const priceEl = card.querySelector('.price');
        if (priceEl && priceEl.parentElement !== actions) {
            actions.appendChild(priceEl);
        }

        // if (!card.querySelector('.add-cart')) {
        //     const addBtn = document.createElement('button');
        //     addBtn.className = 'add-cart';
        //     addBtn.innerHTML = '+ Tambah ke Keranjang';
        //     addBtn.addEventListener('click', () => {
        //         const name = titleEl ? titleEl.textContent.trim() : 'Item';
        //         cartBoxes.push({ id: Date.now(), variants: [name], price: PRICE_PER_BOX });
        //         renderCart();
        //     });
        //     actions.appendChild(addBtn);
        // }

        // if (!card.querySelector('.order-now')) {
        //     const orderBtn = document.createElement('button');
        //     orderBtn.className = 'order-now';
        //     orderBtn.textContent = 'Pesan';
        //     orderBtn.addEventListener('click', () => {
        //         const name = titleEl ? titleEl.textContent.trim() : 'Item';
        //         const message = `Halo Martabak Gemoy, saya ingin memesan 1 box ${name}`;
        //         window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank');
        //     });
        //     actions.appendChild(orderBtn);
        // }
    });
}

loadOrderHistory();
function renderAdminVariants() {

    const container =
        document.getElementById('admin-variant-list');

    if (!container) return;

    container.innerHTML = '';

    menuVariants.forEach((item,index)=>{

        const div = document.createElement('div');

        div.className = 'admin-variant-item';

        div.innerHTML = `
            <div>
                <strong>${item.name}</strong>
                <p>${item.desc}</p>
            </div>

            <div class="admin-variant-actions">
                <button class="btn-edit"
                    onclick="editVariant(${index})">
                    Edit
                </button>

                <button class="btn-delete"
                    onclick="deleteVariant(${index})">
                    Hapus
                </button>
            </div>
        `;

        container.appendChild(div);
    });
}

const addVariantBtn =
document.getElementById('add-variant-btn');

addVariantBtn?.addEventListener('click',()=>{

    const name =
    document.getElementById('new-variant-name').value;

    const desc =
    document.getElementById('new-variant-desc').value;

    if(!name || !desc){
        alert('Lengkapi data varian');
        return;
    }

    menuVariants.push({
        name,
        desc
    });

    saveVariants();
    renderAdminVariants();

    document.getElementById('new-variant-name').value='';
    document.getElementById('new-variant-desc').value='';
});

function deleteVariant(index){

    if(!confirm('Hapus varian ini?'))
        return;

    menuVariants.splice(index,1);

    saveVariants();

    renderAdminVariants();
}

function editVariant(index){

    const current = menuVariants[index];

    const newName =
    prompt('Nama Varian', current.name);

    if(!newName) return;

    const newDesc =
    prompt('Deskripsi', current.desc);

    if(!newDesc) return;

    menuVariants[index] = {
        name:newName,
        desc:newDesc
    };

    saveVariants();

    renderAdminVariants();
}

createMenuCardActions();
updateSelectionSummary();
renderCart();
renderOrderHistory();