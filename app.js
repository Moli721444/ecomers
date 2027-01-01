"use strict";

const products = [
    {
        id: 1,
        name: "Daily Notes Notebook",
        price: 150,
        category: "Stationery",
        imageText: "📓",
        tone: "teal"
    },
    {
        id: 2,
        name: "Smooth Ink Pen Set",
        price: 120,
        category: "Stationery",
        imageText: "🖊️",
        tone: "blue"
    },
    {
        id: 3,
        name: "Color Markers",
        price: 180,
        category: "Stationery",
        imageText: "🖍️",
        tone: "violet"
    },
    {
        id: 4,
        name: "Precision Ruler",
        price: 80,
        category: "Stationery",
        imageText: "📏",
        tone: "warm"
    },
    {
        id: 5,
        name: "Desk Paper Clips",
        price: 90,
        category: "Desk Accessories",
        imageText: "📎",
        tone: "violet"
    },
    {
        id: 6,
        name: "File Organizer",
        price: 260,
        category: "Desk Accessories",
        imageText: "🗂️",
        tone: "warm"
    },
    {
        id: 7,
        name: "Compact Desk Lamp",
        price: 450,
        category: "Desk Accessories",
        imageText: "💡",
        tone: "blue"
    },
    {
        id: 8,
        name: "Storage Box",
        price: 240,
        category: "Desk Accessories",
        imageText: "📦",
        tone: "teal"
    }
];

const sarmilaStorageKey = "sarmila-shop-cart";

const sarmilaProducts = document.getElementById("sarmila-products");
const sarmilaCategory = document.getElementById("sarmila-category");
const sarmilaProductCount = document.getElementById("sarmila-product-count");
const sarmilaCount = document.getElementById("sarmila-count");
const sarmilaCartSummary = document.getElementById("sarmila-cart-summary");
const sarmilaCartItems = document.getElementById("sarmila-cart-items");
const sarmilaEmpty = document.getElementById("sarmila-empty");
const sarmilaTableWrap = document.getElementById("sarmila-table-wrap");
const sarmilaSubtotal = document.getElementById("sarmila-subtotal");
const sarmilaDelivery = document.getElementById("sarmila-delivery");
const sarmilaTotal = document.getElementById("sarmila-total");
const sarmilaCheckout = document.getElementById("sarmila-checkout");
const sarmilaClear = document.getElementById("sarmila-clear");
const sarmilaStorage = document.getElementById("sarmila-storage");
const sarmilaStatus = document.getElementById("sarmila-status");
const sarmilaDialog = document.getElementById("sarmila-dialog");
const sarmilaClose = document.getElementById("sarmila-close");
const sarmilaContinue = document.getElementById("sarmila-continue");
const sarmilaOrderList = document.getElementById("sarmila-order-list");
const sarmilaOrderSubtotal = document.getElementById("sarmila-order-subtotal");
const sarmilaOrderDelivery = document.getElementById("sarmila-order-delivery");
const sarmilaOrderTotal = document.getElementById("sarmila-order-total");

let cart = loadCart();

function formatMoney(amount) {
    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    });
}

function createElement(tag, className = "", text = "") {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    element.textContent = text;

    return element;
}

function loadCart() {
    const validCart = Object.create(null);

    try {
        const savedCart = JSON.parse(
            localStorage.getItem(sarmilaStorageKey) || "{}"
        );

        if (
            !savedCart ||
            typeof savedCart !== "object" ||
            Array.isArray(savedCart)
        ) {
            return validCart;
        }

        products.forEach(product => {
            const quantity = savedCart[product.id];

            if (
                Number.isInteger(quantity) &&
                quantity > 0 &&
                quantity <= 99
            ) {
                validCart[product.id] = quantity;
            }
        });

    } catch (error) {
        sarmilaStorage.textContent = "Unable to load saved cart.";
    }

    return validCart;
}

function saveCart() {
    try {
        localStorage.setItem(
            sarmilaStorageKey,
            JSON.stringify(cart)
        );

        sarmilaStorage.textContent =
            "Your cart is saved in this browser.";

    } catch (error) {
        sarmilaStorage.textContent =
            "Storage unavailable. Cart may not survive reload.";
    }
}

function getProduct(id) {
    return products.find(product => product.id === id);
}

function getCartItems() {
    return products
        .filter(product => cart[product.id] > 0)
        .map(product => ({
            product: product,
            quantity: cart[product.id]
        }));
}

function calculateTotals() {
    const items = getCartItems();

    const count = items.reduce((sum, item) => {
        return sum + item.quantity;
    }, 0);

    const subtotal = items.reduce((sum, item) => {
        return sum + item.product.price * item.quantity;
    }, 0);

    const delivery = subtotal > 0 && subtotal < 500 ? 40 : 0;

    return {
        count: count,
        subtotal: subtotal,
        delivery: delivery,
        total: subtotal + delivery
    };
}

function updateCart(message) {
    saveCart();
    renderCart();
    sarmilaStatus.textContent = message;
}

function addToCart(id) {
    const product = getProduct(id);

    if (!product) {
        return;
    }

    const quantity = cart[id] || 0;

    if (quantity >= 99) {
        sarmilaStatus.textContent =
            "Maximum quantity is 99 per product.";
        return;
    }

    cart[id] = quantity + 1;

    updateCart(product.name + " added to cart.");
}

function changeQuantity(id, delta) {
    const product = getProduct(id);

    if (!product || !cart[id] || ![-1, 1].includes(delta)) {
        return;
    }

    const quantity = cart[id] + delta;

    if (quantity <= 0) {
        removeItem(id);
        return;
    }

    if (quantity > 99) {
        return;
    }

    cart[id] = quantity;

    updateCart(product.name + " quantity updated.");
}

function removeItem(id) {
    const product = getProduct(id);

    if (!product || !cart[id]) {
        return;
    }

    delete cart[id];

    updateCart(product.name + " removed.");
}

function renderProducts() {
    sarmilaProducts.replaceChildren();

    const selectedCategory = sarmilaCategory.value;

    const filteredProducts = products.filter(product => {
        return selectedCategory === "all" ||
            product.category === selectedCategory;
    });

    sarmilaProductCount.textContent =
        filteredProducts.length + " Products";

    filteredProducts.forEach(product => {
        const card = createElement(
            "article",
            "sarmila-product"
        );

        const image = createElement(
            "div",
            "sarmila-art",
            product.imageText
        );

        image.dataset.tone = product.tone;
        image.setAttribute("aria-hidden", "true");

        const information = createElement(
            "div",
            "sarmila-product-info"
        );

        const category = createElement(
            "p",
            "sarmila-product-category",
            product.category
        );

        const name = createElement(
            "h3",
            "",
            product.name
        );

        const price = createElement(
            "p",
            "sarmila-product-price",
            formatMoney(product.price)
        );

        const button = createElement(
            "button",
            "sarmila-button",
            "Add to Cart"
        );

        button.type = "button";
        button.dataset.id = product.id;

        button.setAttribute(
            "aria-label",
            "Add " + product.name + " to cart"
        );

        information.append(category, name, price, button);
        card.append(image, information);
        sarmilaProducts.append(card);
    });
}

function createActionButton(text, action, product, className = "") {
    const button = createElement(
        "button",
        className,
        text
    );

    button.type = "button";
    button.dataset.action = action;
    button.dataset.id = product.id;

    const labels = {
        minus: "Decrease quantity of ",
        plus: "Increase quantity of ",
        remove: "Remove "
    };

    button.setAttribute(
        "aria-label",
        labels[action] + product.name
    );

    return button;
}

function renderCart() {
    sarmilaCartItems.replaceChildren();

    const items = getCartItems();
    const totals = calculateTotals();

    items.forEach(item => {
        const product = item.product;
        const quantity = item.quantity;

        const row = document.createElement("tr");
        const nameCell = document.createElement("td");

        const name = createElement(
            "span",
            "sarmila-cart-name",
            product.name
        );

        const removeButton = createActionButton(
            "Remove",
            "remove",
            product,
            "sarmila-remove"
        );

        nameCell.append(name, removeButton);

        const quantityCell = document.createElement("td");

        const quantityGroup = createElement(
            "div",
            "sarmila-quantity"
        );

        const minusButton = createActionButton(
            "−",
            "minus",
            product
        );

        const quantityText = createElement(
            "span",
            "",
            quantity.toString()
        );

        const plusButton = createActionButton(
            "+",
            "plus",
            product
        );

        plusButton.disabled = quantity >= 99;

        quantityGroup.append(
            minusButton,
            quantityText,
            plusButton
        );

        quantityCell.append(quantityGroup);

        const totalCell = createElement(
            "td",
            "",
            formatMoney(product.price * quantity)
        );

        row.append(nameCell, quantityCell, totalCell);
        sarmilaCartItems.append(row);
    });

    sarmilaCount.textContent = totals.count;

    sarmilaCartSummary.textContent =
        totals.count + (totals.count === 1 ? " item" : " items");

    sarmilaSubtotal.textContent =
        formatMoney(totals.subtotal);

    sarmilaDelivery.textContent =
        totals.subtotal >= 500
            ? "Free"
            : formatMoney(totals.delivery);

    sarmilaTotal.textContent =
        formatMoney(totals.total);

    sarmilaEmpty.hidden = items.length > 0;
    sarmilaTableWrap.hidden = items.length === 0;
    sarmilaCheckout.disabled = items.length === 0;
    sarmilaClear.disabled = items.length === 0;
}

function openCheckout() {
    const items = getCartItems();

    if (items.length === 0) {
        return;
    }

    const totals = calculateTotals();

    sarmilaOrderList.replaceChildren();

    items.forEach(item => {
        const row = document.createElement("li");

        const name = createElement(
            "span",
            "",
            item.product.name + " × " + item.quantity
        );

        const price = createElement(
            "span",
            "",
            formatMoney(item.product.price * item.quantity)
        );

        row.append(name, price);
        sarmilaOrderList.append(row);
    });

    sarmilaOrderSubtotal.textContent =
        formatMoney(totals.subtotal);

    sarmilaOrderDelivery.textContent =
        totals.subtotal >= 500
            ? "Free"
            : formatMoney(totals.delivery);

    sarmilaOrderTotal.textContent =
        formatMoney(totals.total);

    sarmilaDialog.showModal();
}

sarmilaProducts.addEventListener("click", event => {
    const button = event.target.closest("button[data-id]");

    if (!button || !sarmilaProducts.contains(button)) {
        return;
    }

    addToCart(Number(button.dataset.id));
});

sarmilaCartItems.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button || !sarmilaCartItems.contains(button)) {
        return;
    }

    const id = Number(button.dataset.id);
    const action = button.dataset.action;

    if (action === "plus") {
        changeQuantity(id, 1);
    }

    if (action === "minus") {
        changeQuantity(id, -1);
    }

    if (action === "remove") {
        removeItem(id);
    }

    const restoredButton = sarmilaCartItems.querySelector(
        `button[data-id="${id}"][data-action="${action}"]`
    );

    if (restoredButton && !restoredButton.disabled) {
        restoredButton.focus();
    }
});

sarmilaCategory.addEventListener("change", renderProducts);

sarmilaClear.addEventListener("click", () => {
    cart = Object.create(null);
    updateCart("Cart cleared successfully.");
});

sarmilaCheckout.addEventListener("click", openCheckout);

sarmilaClose.addEventListener("click", () => {
    sarmilaDialog.close();
});

sarmilaContinue.addEventListener("click", () => {
    sarmilaDialog.close();
});

sarmilaDialog.addEventListener("close", () => {
    sarmilaCheckout.focus();
});

renderProducts();
renderCart();