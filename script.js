

const cart_counter = document.querySelector("#cart-count");
let addedProducts = JSON.parse(localStorage.getItem("addedProducts") || "[]");



async function loadProducts() {
    const response = await fetch("products.json");
    const products = await response.json();
    
    return products;
}

async function initializeCatalog() {
    const products =await loadProducts();

    let count = addedProducts.length;
cart_counter.textContent = count;
const buttons = document.querySelectorAll(".add-to-cart");
const cart = document.querySelector("#cart"); 

for(let a = 0; a<buttons.length; a++){

    if(addedProducts.includes(buttons[a].dataset.productId)){
        buttons[a].classList.add("is-added");
        buttons[a].textContent = "У кошику";

    }
    buttons[a].addEventListener("click", function(){

        if(buttons[a].classList.contains("is-added") ){
            window.location.href="cart.html";
        }
        else{
            const product = products.find(item => item.id === buttons[a].dataset.productId)
            console.log(product);
            addedProducts.push(buttons[a].dataset.productId);
            localStorage.setItem("addedProducts",JSON.stringify(addedProducts));
            count = addedProducts.length;
            cart_counter.textContent = count;
            buttons[a].classList.add("is-added");
            buttons[a].textContent = "У кошику";
        }
    })

} 
cart.addEventListener("click", function(){
    window.location.href = "cart.html";
})
}

initializeCatalog();


