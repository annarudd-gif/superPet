
const cart_counter = document.querySelector("#cart-count");
const cart = document.querySelector("#cart");

// Отримання товарів із localStorage
function getCartItems() {
    const savedCart = localStorage.getItem("cartItems");

    if (savedCart !== null) {
        try {
            const parsedCart = JSON.parse(savedCart);

            if (Array.isArray(parsedCart)) {
                return parsedCart;
            }
        } catch (error) {
            console.error("Помилка читання кошика:", error);
        }
    }

    // Перенесення даних зі старого формату кошика
    const oldProducts = JSON.parse(
        localStorage.getItem("addedProducts") || "[]"
    );

    const oldQuantities = JSON.parse(
        localStorage.getItem("productQuantities") || "{}"
    );

    const migratedProducts = [];

    document.querySelectorAll(".card").forEach(card => {

        const id = card.dataset.productId;

        if (oldProducts.includes(id)) {

            const productInfo = collectProductInfo(card);

            productInfo.quantity = Math.max(
                1,
                Number(oldQuantities[id]) || 1
            );

            productInfo.withCaps = false;

            migratedProducts.push(productInfo);
        }
    });

    localStorage.setItem(
        "cartItems",
        JSON.stringify(migratedProducts)
    );

    return migratedProducts;
}


// Збір інформації з картки товару
function collectProductInfo(card) {

    const image = card.querySelector(".product-image");
    const name = card.querySelector(".product-name");
    const info = card.querySelector(".product-info");

    const productInfo = {
        id: card.dataset.productId,
        name: name.textContent.trim(),
        image: image.getAttribute("src"),
        alt: image.alt,
        info: info.innerText.trim(),

        unitPrice: Number(card.dataset.unitPrice),
        priceVariant: card.dataset.priceVariant || "",

        bottlesPerPack: Number(card.dataset.bottlesPerPack),

        quantity: 1,
        withCaps: false
    };

    return productInfo;
}


// Збереження кошика
function saveCartItems(cartItems) {
    localStorage.setItem(
        "cartItems",
        JSON.stringify(cartItems)
    );
}


// Оновлення стану каталогу
function syncCatalogState() {

    const cartItems = getCartItems();

    // Оновлюємо кількість товарів у кошику
    cart_counter.textContent = cartItems.length;

    // Оновлюємо кнопки товарів
    document.querySelectorAll("[data-cart]").forEach(button => {

        const card = button.closest(".card");
        const productId = card.dataset.productId;

        const isAdded = cartItems.some(
            product => product.id === productId
        );

        button.classList.toggle("is-added", isAdded);

        button.textContent = isAdded
            ? "У кошику"
            : "До кошика";
    });
}


// Делегування події натискання на сторінці
window.addEventListener("click", function(event) {

    // Перевіряємо, чи натиснули на кнопку додавання до кошика
    if (!(event.target instanceof Element)) {
        return;
    }

    const cartButton = event.target.closest("[data-cart]");

    if (!cartButton || !cartButton.hasAttribute("data-cart")) {
        return;
    }

    // Знаходимо картку вибраного товару
    const card = cartButton.closest(".card");

    if (!card) {
        return;
    }

    // Створюємо об'єкт із даними товару
    const productInfo = collectProductInfo(card);

    // Перевіряємо створений об'єкт
    console.log("Інформація про товар:", productInfo);

    // Отримуємо поточний кошик
    const cartItems = getCartItems();

    // Перевіряємо, чи товар уже доданий
    const existingProduct = cartItems.find(
        product => product.id === productInfo.id
    );

    if (existingProduct) {
        window.location.href = "cart.html";
        return;
    }

    // Додаємо товар до кошика
    cartItems.push(productInfo);

    // Зберігаємо оновлений кошик
    saveCartItems(cartItems);

    // Оновлюємо каталог
    syncCatalogState();
});


// Перехід до кошика
cart.addEventListener("click", function() {
    window.location.href = "cart.html";
});


// Оновлення каталогу при відкритті та поверненні на сторінку
syncCatalogState();

window.addEventListener("pageshow", syncCatalogState);
