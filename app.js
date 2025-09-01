document.addEventListener("DOMContentLoaded", function () {
    const categoryId = getCurrentCategoryId();
    if (categoryId) {
        loadCategoryproducts(categoryId);
    }
})

function getCurrentCategoryId() {
    const path = window.location.pathname;
    const file = path.substring(path.lastIndexOf('/') + 1);
    if (file === 'homeappliances.html') return 1;
    if (file === 'menswear.html') return 2;
    if (file === 'womenswear.html') return 3;
    if (file === 'foods.html') return 4;
    if (file === 'books.html') return 5;
    return null;
}

function loadCategoryproducts(categoryId) {
    fetch('data.json')
        .then(response => response.json())
        .then(alldata => {
            const category = alldata.categories.find(cat => cat.filter_id === categoryId);
            if (category) {
                renderProducts(category.products);
            }
        })
        .catch(error => console.error("Error loading products", error));
}


function renderProducts(products) {
    const productGrids = document.querySelector('.product-grids .row');
    productGrids.innerHTML = '';

    products.forEach(product => {
        const productCol = document.createElement('div');
        productCol.className = 'col-lg-3 col-md-4 col-sm-6';
        productCol.innerHTML = `
            <div class="card product-card">
                <img src="${product.imgSrc}" class="card-img-top" style="object-position: 50% 0%;">
                <div class="card-body text-center">
                    <h5 class="card-title">${product.product_name}</h5>
                    <div class="price">&#8377;${product.price}</div>
                    <button class="btn btn-dark btn-sm add-to-cart">Add to Cart</button>
                </div>
            </div>`;

        // Append the product card
        productGrids.appendChild(productCol);

        // Add event listener for Add to Cart button
        const addBtn = productCol.querySelector('.add-to-cart');
        addBtn.addEventListener('click', function () {
            addToCart(product);
        });
    });
}

function addToCart(product) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];

    // check if product already exists
    let existing = cart.find(item => item.product_id === product.product_id);
    if (existing) {
        existing.quantity += 1; // increase quantity
    } else {
        cart.push({
            product_id: product.product_id,
            product_name: product.product_name,
            price: product.price,
            imgSrc: product.imgSrc,
            quantity: 1
        });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    alert(product.product_name + " added to cart!");
}

document.addEventListener('DOMContentLoaded', loadCart);

function loadCart() {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const cartTableBody = document.getElementById('cartTableBody');
    const cartTotal = document.getElementById('cartTotal');
    cartTableBody.innerHTML = '';
    let total = 0;

    if (cart.length === 0) {
        cartTableBody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">Your cart is empty</td></tr>';
        cartTotal.textContent = 0;
        return;
    }

    cart.forEach((item, index) => {
        let subtotal = item.price * item.quantity;
        total += subtotal;

        let row = `
          <tr class="tr-css">
            <td>${item.product_name}</td>
            <td><img src="${item.imgSrc}" style="width:60px;height:60px;"></td>
            <td>₹${item.price}</td>
            <td>
              <input type="number" min="1" value="${item.quantity}" 
                class="form-control form-control-sm text-center" 
                onchange="updateQuantity(${index}, this.value)">
            </td>
            <td>₹${subtotal}</td>
            <td>
              <button class="btn btn-danger btn-sm" onclick="removeItem(${index})">Remove</button>
            </td>
          </tr>
        `;
        cartTableBody.innerHTML += row;
    });

    cartTotal.textContent = total;
}

// Update Quantity
function updateQuantity(index, newQty) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (newQty < 1) newQty = 1;
    cart[index].quantity = parseInt(newQty);
    localStorage.setItem('cart', JSON.stringify(cart));
    loadCart(); // refresh table
}

// Remove Item
function removeItem(index) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    loadCart(); // refresh table
}


function goToPayment() {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    // Save total amount in localStorage for payment page
    localStorage.setItem("billTotal", document.getElementById("cartTotal").textContent);

    // Redirect to payment page
    window.location.href = "payment.html";
}


// Load bill summary
document.addEventListener("DOMContentLoaded", function () {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    let total = localStorage.getItem("billTotal") || 0;
    let billDiv = document.getElementById("billSummary");

    if (cart.length === 0) {
        billDiv.innerHTML = "<p>Your cart is empty</p>";
        return;
    }

    let billHTML = `<table class="table table-bordered">
                        <thead class="thead-dark">
                          <tr><th>Product</th><th>Qty</th><th>Price</th><th>Subtotal</th></tr>
                        </thead><tbody>`;

    cart.forEach(item => {
        billHTML += `<tr>
                      <td>${item.product_name}</td>
                      <td>${item.quantity}</td>
                      <td>₹${item.price}</td>
                      <td>₹${item.price * item.quantity}</td>
                     </tr>`;
    });

    billHTML += `</tbody></table>
                   <h4 class="text-right">Total: ₹${total}</h4>`;
    billDiv.innerHTML = billHTML;
});

// Confirm payment
function confirmPayment(e) {
    e.preventDefault();
    alert("✅ Payment Successful! Bill generated.");

    // Clear cart after payment
    localStorage.removeItem("cart");
    localStorage.removeItem("billTotal");

    // Redirect to Thank You page or home
    window.location.href = "thankyou.html";
    return false;
}




