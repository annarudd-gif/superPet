const main_cart = document.querySelector("#main-cart");

let addedProducts = JSON.parse(localStorage.getItem("addedProducts") || "[]");
let productQuantities = JSON.parse(localStorage.getItem("productQuantities") || "{}");

async function loadCart() {
    const response = await fetch("products.json");
    const products = await response.json();

    const selectedProducts = products.filter(product => addedProducts.includes(product.id));
    

    for(const product of selectedProducts){
        const item = document.createElement("div");
        item.classList.add("cart-item");

        const image = document.createElement("img");
        image.src = product.image;
        image.alt = product.name;
        image.classList.add("image-in-cart");

        const name = document.createElement("h2");
        name.textContent = product.name;
        name.classList.add("cart-product-name");

        const container_by_counter = document.createElement("div");
        container_by_counter.classList.add("container-by-counter");
        const button_minus = document.createElement("button");
        button_minus.classList.add("button_minus", "buttons");
        const counter = document.createElement("span");
        counter.classList.add("product-counter");
        const button_plus = document. createElement("button");
        button_plus.classList.add("button-plus","buttons");
        const trash = document.createElement("button");
        trash.classList.add("buttons");

        button_minus.textContent = "-";
        button_minus.type ="button";
        button_plus.textContent = "+";
        button_plus.type = "button";
        counter.textContent = productQuantities[product.id] || 1;
        trash.textContent = "trash";
        trash.type = "button";

        function saveQuantity(quantity){
            counter.textContent = quantity;

            productQuantities[product.id] = quantity;

            localStorage.setItem("productQuantities", JSON.stringify(productQuantities));
        }

        button_plus.addEventListener("click", function(){
            saveQuantity(Number(counter.textContent)+1);
        });

        button_minus.addEventListener("click", function(){

            if(Number(counter.textContent)>1){
                saveQuantity(Number(counter.textContent)-1);
            }

            
        });

        trash.addEventListener("click", function(){
            addedProducts = addedProducts.filter(id => id !== product.id);
            localStorage.setItem("addedProducts", JSON.stringify(addedProducts));

            delete productQuantities[product.id];
            localStorage.setItem("productQuantities", JSON.stringify(productQuantities));

            item.remove();
        });
        




        item.append(image, name, container_by_counter);
        container_by_counter.append(button_minus, counter, button_plus, trash);
        main_cart.append(item);
    }

    return products;
}

loadCart();