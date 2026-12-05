const initialProducts = [
    { id: 1, name: "Wireless Mouse", price: 499, category: "Electronics", stock: 15, image: "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=400&q=80" },
    { id: 2, name: "Mechanical Keyboard", price: 1999, category: "Electronics", stock: 8, image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&q=80" },
    { id: 3, name: "Wooden Table", price: 899, category: "Furniture", stock: 10, image: "https://images.unsplash.com/photo-1532372320572-cda25653a26d?w=400&q=80" },
    { id: 4, name: "A4 Notebook Pack", price: 250, category: "Stationery", stock: 30, image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80" },
    { id: 5, name: "LED Monitor", price: 7499, category: "Electronics", stock: 6, image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&q=80" },
    { id: 6, name: "Blue Gel Pen Set", price: 120, category: "Stationery", stock: 50, image: "https://images.unsplash.com/photo-1585336261022-680e295ce3fe?w=400&q=80" },
    { id: 7, name: "Herbal Shampoo", price: 199, category: "Personal Care", stock: 25, image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400&q=80" },
    { id: 8, name: "Men Cotton T-Shirt", price: 399, category: "Garments", stock: 20, image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&q=80" },
    { id: 9, name: "Denim Jeans", price: 999, category: "Garments", stock: 14, image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&q=80" },
    { id: 10, name: "Kids Winter Outfit", price: 699, category: "Garments", stock: 12, image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=400&q=80" },
    { id: 11, name: "Girls Party Dress", price: 799, category: "Garments", stock: 10, image: "https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=400&q=80" }
];

function getOnlineProductImage(productName) {
    const keyword = encodeURIComponent(productName.trim() || "product");
    return `https://loremflickr.com/400/300/${keyword}`;
}

if (!localStorage.getItem('products')) localStorage.setItem('products', JSON.stringify(initialProducts));
if (!localStorage.getItem('cart')) localStorage.setItem('cart', JSON.stringify([]));
if (!localStorage.getItem('orders')) localStorage.setItem('orders', JSON.stringify([]));
if (!localStorage.getItem('returns')) localStorage.setItem('returns', JSON.stringify([]));

let pendingOrderData = null;

function showSection(sectionId) {
    document.querySelectorAll('.page-section').forEach(sec => sec.classList.remove('active'));
    document.getElementById(sectionId).classList.add('active');
    if (sectionId === 'shop') renderProducts();
    if (sectionId === 'cart') renderCart();
    if (sectionId === 'orders') renderOrders();
    if (sectionId === 'returns') renderReturnsPage();
    if (sectionId === 'admin') renderAdmin();
}

function renderProducts(filterList = null) {
    const products = filterList || JSON.parse(localStorage.getItem('products'));
    const container = document.getElementById('product-list');
    container.innerHTML = '';
    products.forEach(p => {
        const fallbackImg = `https://placehold.co/400x300/e2e8f0/1e293b?text=${encodeURIComponent(p.name)}`;
        const imgSrc = (p.image && p.image.startsWith('http')) ? p.image : getOnlineProductImage(p.name);
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div>
                <img src="${imgSrc}" onerror="this.onerror=null; this.src='${fallbackImg}';" style="width:100%; height:140px; object-fit:cover; border-radius:4px; margin-bottom:8px;">
                <h3>${p.name}</h3>
                <p style="font-size:13px; color:#666;">Cat: ${p.category}</p>
                <p><strong>Price: ₹${p.price}</strong></p>
                <p style="font-size:13px;">Stock: ${p.stock}</p>
            </div>
            <button class="btn-primary" style="margin-top:10px; width:100%;" 
                onclick="addToCart(${p.id})" ${p.stock <= 0 ? 'disabled' : ''}>
                ${p.stock > 0 ? 'Add to Cart 🛒' : 'Out of Stock'}
            </button>
        `;
        container.appendChild(card);
    });
}

function addToCart(productId) {
    let products = JSON.parse(localStorage.getItem('products'));
    let cart = JSON.parse(localStorage.getItem('cart'));
    const product = products.find(p => p.id === productId);
    const cartItem = cart.find(item => item.id === productId);
    if (cartItem) {
        if (cartItem.qty < product.stock) cartItem.qty += 1;
        else { alert("No more stock available!"); return; }
    } else {
        cart.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    alert(`${product.name} added to cart!`);
}

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart'));
    document.getElementById('cart-count').innerText = cart.reduce((sum, item) => sum + item.qty, 0);
}

function renderCart() {
    const cart = JSON.parse(localStorage.getItem('cart'));
    const tbody = document.getElementById('cart-items');
    let total = 0;
    tbody.innerHTML = '';
    cart.forEach(item => {
        const itemTotal = item.price * item.qty;
        total += itemTotal;
        tbody.innerHTML += `<tr><td>${item.name}</td><td>₹${item.price}</td><td>${item.qty}</td><td>₹${itemTotal}</td></tr>`;
    });
    document.getElementById('cart-total').innerText = total;
}

function placeOrder() {
    const name = document.getElementById('customer-name').value;
    const cart = JSON.parse(localStorage.getItem('cart'));
    if (!name.trim() || cart.length === 0) { alert("Please complete name and cart details!"); return; }
    const totalAmount = cart.reduce((sum, i) => sum + (i.price * i.qty), 0);
    pendingOrderData = { name, cart, totalAmount };
    const upiId = "store@upi";
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=upi://pay?pa=${upiId}%26pn=ShopZone%26am=${totalAmount}%26cu=INR`;
    document.getElementById('qr-img').src = qrUrl;
    document.getElementById('modal-total-amount').innerText = totalAmount;
    document.getElementById('payment-modal').style.display = 'flex';
}

function togglePaymentUI(type) {
    document.getElementById('upi-qr-box').style.display = type === 'upi' ? 'block' : 'none';
    document.getElementById('card-box').style.display = type === 'card' ? 'block' : 'none';
}

function closePaymentModal() {
    document.getElementById('payment-modal').style.display = 'none';
}

function confirmPayment() {
    const selectedMethod = document.querySelector('input[name="pay-method"]:checked').value;
    let products = JSON.parse(localStorage.getItem('products'));
    let orders = JSON.parse(localStorage.getItem('orders'));
    pendingOrderData.cart.forEach(item => {
        let p = products.find(prod => prod.id === item.id);
        if (p) p.stock -= item.qty;
    });
    orders.push({
        id: Date.now(),
        customer: pendingOrderData.name,
        items: pendingOrderData.cart,
        total: pendingOrderData.totalAmount,
        paymentMethod: selectedMethod,
        status: "Delivered",
        date: new Date().toLocaleDateString()
    });
    localStorage.setItem('products', JSON.stringify(products));
    localStorage.setItem('orders', JSON.stringify(orders));
    localStorage.setItem('cart', JSON.stringify([]));
    closePaymentModal();
    updateCartCount();
    alert(`Payment Successful via ${selectedMethod}! Order Placed ✅`);
    showSection('orders');
}

function renderOrders() {
    const orders = JSON.parse(localStorage.getItem('orders'));
    const container = document.getElementById('order-list');
    container.innerHTML = orders.length === 0 ? '<p>No past orders placed.</p>' : '';
    orders.forEach(o => {
        const status = o.status || "Delivered";
        const badgeClass = status === "Returned" ? "status-returned" : "status-delivered";
        const itemSummary = o.items ? o.items.map(i => `${i.name} (x${i.qty})`).join(', ') : '';
        const actionBtn = status !== "Returned"
            ? `<button class="btn-danger btn-sm" style="margin-top:8px;" onclick="initiateReturnFromOrder(${o.id})">Return This Order ↩️</button>`
            : `<span style="font-size:12px; color:#991b1b; font-weight:600; display:block; margin-top:6px;">Return Initiated</span>`;

        container.innerHTML += `
            <div style="background:white; padding:1rem; margin-top:1rem; border-left:4px solid #0b2545; border-radius:6px; box-shadow:0 2px 6px rgba(0,0,0,0.05);">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                    <h4>Order #${o.id} | Date: ${o.date}</h4>
                    <span class="status-badge ${badgeClass}">${status}</span>
                </div>
                <p style="margin-top:4px;">Customer: <strong>${o.customer}</strong> | Payment: ${o.paymentMethod}</p>
                <p style="font-size:13px; color:#555; margin-top:2px;">Items: ${itemSummary}</p>
                <p style="margin-top:4px;">Total Paid: <strong>₹${o.total}</strong></p>
                ${actionBtn}
            </div>`;
    });
}

function initiateReturnFromOrder(orderId) {
    showSection('returns');
    const select = document.getElementById('return-order-select');
    if (select) select.value = String(orderId);
}

function renderReturnsPage() {
    const orders = JSON.parse(localStorage.getItem('orders'));
    const returns = JSON.parse(localStorage.getItem('returns'));
    const select = document.getElementById('return-order-select');
    const listContainer = document.getElementById('return-list');

    if (select) {
        select.innerHTML = '<option value="">-- Select an Order ID --</option>';
        orders.forEach(o => {
            if (o.status !== "Returned") {
                select.innerHTML += `<option value="${o.id}">Order #${o.id} — ${o.customer} (₹${o.total} on ${o.date})</option>`;
            }
        });
    }

    if (listContainer) {
        if (returns.length === 0) {
            listContainer.innerHTML = '<p style="margin-top:8px; color:#555;">No return requests submitted yet.</p>';
            return;
        }
        listContainer.innerHTML = returns.map(r => {
            const badgeClass = r.status === "Approved & Stock Restored" ? "status-delivered" : "status-pending";
            return `
                <div style="background:white; padding:1rem; margin-top:1rem; border-left:4px solid #ef4444; border-radius:6px; box-shadow:0 2px 6px rgba(0,0,0,0.05);">
                    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                        <h4>Return ID #${r.returnId} (Order #${r.orderId})</h4>
                        <span class="status-badge ${badgeClass}">${r.status}</span>
                    </div>
                    <p style="margin-top:4px;">Customer: <strong>${r.customer}</strong> | Refund Amount: <strong>₹${r.refundAmount}</strong></p>
                    <p style="font-size:13px; color:#555;">Reason: ${r.reason} ${r.notes ? '— ' + r.notes : ''}</p>
                    <p style="font-size:12px; color:#777; margin-top:2px;">Requested on: ${r.date}</p>
                </div>`;
        }).join('');
    }
}

function submitReturnOrder(event) {
    event.preventDefault();
    const orderId = Number(document.getElementById('return-order-select').value);
    const reason = document.getElementById('return-reason').value;
    const notes = document.getElementById('return-notes').value.trim();

    if (!orderId) {
        alert("Please select a valid order to return.");
        return;
    }

    let orders = JSON.parse(localStorage.getItem('orders'));
    let returns = JSON.parse(localStorage.getItem('returns'));
    const order = orders.find(o => o.id === orderId);

    if (!order) {
        alert("Order not found!");
        return;
    }

    order.status = "Returned";
    returns.push({
        returnId: "RET-" + String(Date.now()).slice(-6),
        orderId: order.id,
        customer: order.customer,
        items: order.items,
        refundAmount: order.total,
        reason,
        notes,
        status: "Pending Admin Approval",
        date: new Date().toLocaleDateString()
    });

    localStorage.setItem('orders', JSON.stringify(orders));
    localStorage.setItem('returns', JSON.stringify(returns));
    document.getElementById('return-order-form').reset();
    alert(`Return request submitted for Order #${order.id}!`);
    renderReturnsPage();
}

function approveReturn(returnId) {
    let returns = JSON.parse(localStorage.getItem('returns'));
    let products = JSON.parse(localStorage.getItem('products'));
    const req = returns.find(r => r.returnId === returnId);
    if (!req || req.status === "Approved & Stock Restored") return;

    if (req.items) {
        req.items.forEach(item => {
            const p = products.find(prod => prod.id === item.id);
            if (p) p.stock += item.qty;
        });
    }
    req.status = "Approved & Stock Restored";

    localStorage.setItem('products', JSON.stringify(products));
    localStorage.setItem('returns', JSON.stringify(returns));
    alert(`Return ${returnId} approved and inventory stock restored!`);
    renderAdmin();
}

function filterProducts() {
    const query = document.getElementById('search-input').value.toLowerCase();
    const products = JSON.parse(localStorage.getItem('products'));
    const filtered = products.filter(p =>
        p.name.toLowerCase().includes(query) || p.category.toLowerCase().includes(query)
    );
    showSection('shop');
    renderProducts(filtered);
}

function filterByCategory(category) {
    const products = JSON.parse(localStorage.getItem('products'));
    const filtered = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
    showSection('shop');
    renderProducts(filtered);
}

function addNewProduct(event) {
    event.preventDefault();
    const name = document.getElementById('p-name').value.trim();
    const price = Number(document.getElementById('p-price').value);
    const category = document.getElementById('p-cat').value.trim();
    const stock = Number(document.getElementById('p-stock').value);
    const customImageUrl = document.getElementById('p-image').value.trim();

    let products = JSON.parse(localStorage.getItem('products'));
    const nextId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
    const finalImage = customImageUrl.startsWith('http') ? customImageUrl : getOnlineProductImage(name);

    products.push({
        id: nextId,
        name,
        price,
        category,
        stock,
        image: finalImage
    });
    localStorage.setItem('products', JSON.stringify(products));
    document.getElementById('add-product-form').reset();
    alert(`${name} added to inventory!`);
    renderAdmin();
}

function updateProductCatalog(productId) {
    const newPrice = Number(document.getElementById(`edit-price-${productId}`).value);
    const newStock = Number(document.getElementById(`edit-stock-${productId}`).value);

    if (isNaN(newPrice) || newPrice <= 0) {
        alert("Please enter a valid price greater than 0.");
        return;
    }
    if (isNaN(newStock) || newStock < 0) {
        alert("Stock cannot be negative.");
        return;
    }

    let products = JSON.parse(localStorage.getItem('products'));
    const product = products.find(p => p.id === productId);
    if (!product) return;

    product.price = newPrice;
    product.stock = newStock;
    localStorage.setItem('products', JSON.stringify(products));

    alert(`Updated "${product.name}" — New Price: ₹${newPrice}, Stock: ${newStock}`);
    renderAdmin();
    renderProducts();
}

function renderAdmin() {
    const products = JSON.parse(localStorage.getItem('products'));
    const returns = JSON.parse(localStorage.getItem('returns'));
    const container = document.getElementById('admin-inventory');
    const adminReturnsContainer = document.getElementById('admin-returns');

    if (container) {
        let rows = products.map(p =>
            `<tr>
                <td>${p.id}</td>
                <td><img src="${p.image}" style="width:40px; height:40px; object-fit:cover; border-radius:4px;"></td>
                <td><strong>${p.name}</strong></td>
                <td>${p.category}</td>
                <td><input type="number" id="edit-price-${p.id}" class="inline-edit-input" value="${p.price}" min="1"></td>
                <td><input type="number" id="edit-stock-${p.id}" class="inline-edit-input" value="${p.stock}" min="0"></td>
                <td><button class="btn-success btn-sm" onclick="updateProductCatalog(${p.id})">Update 💾</button></td>
            </tr>`
        ).join('');
        container.innerHTML = `
            <table class="cart-table">
                <thead>
                    <tr><th>ID</th><th>Image</th><th>Product</th><th>Category</th><th>Price (₹)</th><th>Stock</th><th>Action</th></tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>`;
    }

    if (adminReturnsContainer) {
        if (returns.length === 0) {
            adminReturnsContainer.innerHTML = '<p style="margin-top:8px; color:#555;">No customer return requests yet.</p>';
        } else {
            let returnRows = returns.map(r => {
                const actionCell = r.status === "Pending Admin Approval"
                    ? `<button class="btn-primary btn-sm" onclick="approveReturn('${r.returnId}')">Approve & Restock ✅</button>`
                    : `<span class="status-badge status-delivered">Approved</span>`;
                return `
                    <tr>
                        <td><strong>${r.returnId}</strong></td>
                        <td>#${r.orderId}</td>
                        <td>${r.customer}</td>
                        <td>${r.reason}</td>
                        <td>₹${r.refundAmount}</td>
                        <td>${actionCell}</td>
                    </tr>`;
            }).join('');
            adminReturnsContainer.innerHTML = `
                <table class="cart-table">
                    <thead>
                        <tr><th>Return ID</th><th>Order ID</th><th>Customer</th><th>Reason</th><th>Refund</th><th>Action</th></tr>
                    </thead>
                    <tbody>${returnRows}</tbody>
                </table>`;
        }
    }
}

renderProducts();
updateCartCount();
