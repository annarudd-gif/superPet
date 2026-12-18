
const main_cart = document.querySelector("#main-cart");
const cart_total = document.querySelector("#cart-total");

// Отримуємо збережені товари
let cartItems = JSON.parse(
    localStorage.getItem("cartItems") || "[]"
);

// Вартість однієї кришки
const capPrice = 0.55;


// Форматування ціни
function formatPrice(value) {
    return `${value.toFixed(2)} грн`;
}


// Розрахунок вартості окремого товару
function calculateItemPrice(product) {

    const unitPrice = Number(product.unitPrice);
    const bottlesPerPack = Number(product.bottlesPerPack);
    const quantity = Number(product.quantity);

    const selectedCapPrice = product.withCaps ? capPrice : 0;

    const total =
        (unitPrice + selectedCapPrice) *
        bottlesPerPack *
        quantity;

    return Math.round(total * 100) / 100;
}


// Оновлення загальної вартості кошика
function updateCartTotal() {

    const total = cartItems.reduce(
        (sum, product) => sum + calculateItemPrice(product),
        0
    );

    cart_total.textContent = formatPrice(total);
}


// Екранування даних для HTML-шаблону
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}


// Збереження кошика
function saveCart() {
    localStorage.setItem(
        "cartItems",
        JSON.stringify(cartItems)
    );
}


// Відображення кошика
function renderCart() {

    main_cart.innerHTML = "";

    // Перевіряємо, чи є товари в кошику
    if (cartItems.length === 0) {

        main_cart.innerHTML = `
            <p class="empty-cart">Кошик порожній</p>
        `;

        updateCartTotal();
        return;
    }

    // Перебираємо всі товари
    for (const product of cartItems) {

        const id = escapeHTML(product.id);
        const name = escapeHTML(product.name);
        const image = escapeHTML(product.image);
        const alt = escapeHTML(product.alt || product.name);
        const info = escapeHTML(product.info);

        const quantity = Math.max(
            1,
            Number(product.quantity) || 1
        );

        const itemTotal = calculateItemPrice({
            ...product,
            quantity
        });

        // Створюємо HTML-шаблон обраного товару
        const cartItemHTML = `
            <article class="cart-item"
                     data-cart-item
                     data-product-id="${id}">

                <img
                    class="image-in-cart"
                    src="${image}"
                    alt="${alt}"
                >

                <div class="inf-container">

                    <h2 class="cart-product-name">
                        ${name}
                    </h2>

                    <p class="inf">
                        ${info}
                    </p>

                    <p class="cart-product-price">
                        Вартість: ${formatPrice(itemTotal)}
                    </p>

                </div>

                <div class="container-column-3">

                    <div class="container-by-counter">

                        <button
                            class="buttons button-minus"
                            type="button"
                            data-action="minus"
                            aria-label="Зменшити кількість"
                        >−</button>

                        <span class="product-counter">
                            ${quantity}
                        </span>

                        <button
                            class="buttons button-plus"
                            type="button"
                            data-action="plus"
                            aria-label="Збільшити кількість"
                        >+</button>

                        <button
                            class="buttons button-remove"
                            type="button"
                            data-action="remove"
                        >Remove</button>

                    </div>

                    <div class="cap-switcher">

                        <h3 class="zag">Кришки</h3>

                        <div class="variant-switcher">

                            <label class="variant-option">

                                <input
                                    type="radio"
                                    name="caps-${id}"
                                    value="yes"
                                    data-caps
                                    ${product.withCaps ? "checked" : ""}
                                >

                                <span>З кришками</span>

                            </label>

                            <label class="variant-option">

                                <input
                                    type="radio"
                                    name="caps-${id}"
                                    value="no"
                                    data-caps
                                    ${!product.withCaps ? "checked" : ""}
                                >

                                <span>Без кришок</span>

                            </label>

                        </div>

                    </div>

                </div>

            </article>
        `;

        // Додаємо HTML-шаблон на сторінку
        main_cart.insertAdjacentHTML(
            "beforeend",
            cartItemHTML
        );
    }

    // Оновлюємо загальну суму
    updateCartTotal();
}


// Делегування подій для кнопок кошика
main_cart.addEventListener("click", function(event) {

    if (!(event.target instanceof Element)) {
        return;
    }

    const button = event.target.closest("[data-action]");

    if (!button) {
        return;
    }

    // Знаходимо картку товару
    const item = button.closest("[data-cart-item]");

    if (!item) {
        return;
    }

    const productId = item.dataset.productId;

    const product = cartItems.find(
        product => product.id === productId
    );

    if (!product) {
        return;
    }

    // Збільшення кількості упаковок
    if (button.dataset.action === "plus") {
        product.quantity++;
    }

    // Зменшення кількості упаковок
    if (button.dataset.action === "minus") {

        if (product.quantity > 1) {
            product.quantity--;
        }
    }

    // Видалення товару
    if (button.dataset.action === "remove") {

        cartItems = cartItems.filter(
            product => product.id !== productId
        );
    }

    // Зберігаємо зміни та оновлюємо кошик
    saveCart();
    renderCart();
});


// Обробка вибору кришок
main_cart.addEventListener("change", function(event) {

    if (!(event.target instanceof HTMLInputElement)) {
        return;
    }

    if (!event.target.matches("[data-caps]")) {
        return;
    }

    // Знаходимо картку вибраного товару
    const item = event.target.closest("[data-cart-item]");

    if (!item) {
        return;
    }

    const productId = item.dataset.productId;

    const product = cartItems.find(
        product => product.id === productId
    );

    if (!product) {
        return;
    }

    // Запам'ятовуємо вибір користувача
    product.withCaps = event.target.value === "yes";

    saveCart();
    renderCart();
});


// Початкове відображення кошика
renderCart();
