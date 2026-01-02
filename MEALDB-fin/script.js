const categoriesDiv = document.getElementById("categories");
const listPopup = document.getElementById("listPopup");
const popupMeals = document.getElementById("popupMeals");
const popupTitle = document.getElementById("popupTitle");

const detailPopup = document.getElementById("detailPopup");
const detailBody = document.getElementById("detailBody");

function toggleMode() {
    document.body.classList.toggle("dark");
    document.body.classList.toggle("light");
}


function countIngredients(meal) {
    let c = 0;
    for (let i = 1; i <= 20; i++) {
        if (meal[`strIngredient${i}`]?.trim()) c++;
    }
    return c;
}


async function loadCategories() {
    const res = await fetch("https://www.themealdb.com/api/json/v1/1/categories.php");
    const data = await res.json();

    data.categories.forEach(cat => {
        categoriesDiv.innerHTML += `
            <div class="card" onclick="openCategory('${cat.strCategory}')">
                <img src="${cat.strCategoryThumb}">
                <h3>${cat.strCategory}</h3>
            </div>
        `;
    });
}


async function openCategory(category) {
    popupTitle.innerText = `🍱 ${category} Meals`;
    popupMeals.innerHTML = "Loading...";
    listPopup.style.display = "block";

    const res = await fetch(
        `https://www.themealdb.com/api/json/v1/1/filter.php?c=${category}`
    );
    const data = await res.json();

    const meals = await Promise.all(
        data.meals.map(async m => {
            const r = await fetch(
                `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${m.idMeal}`
            );
            return (await r.json()).meals[0];
        })
    );

    renderMealCards(meals);
}


async function searchMeal() {
    const q = document.getElementById("searchInput").value.trim();
    if (!q) return;

    popupTitle.innerText = `🔍 Search Results for "${q}"`;
    popupMeals.innerHTML = "Loading...";
    listPopup.style.display = "block";

    let res = await fetch(
        `https://www.themealdb.com/api/json/v1/1/search.php?s=${q}`
    );
    let data = await res.json();
    let meals = data.meals || [];

    if (meals.length === 0) {
        res = await fetch(
            `https://www.themealdb.com/api/json/v1/1/filter.php?i=${q}`
        );
        data = await res.json();
        if (!data.meals) {
            popupMeals.innerHTML = "No meals found ❌";
            return;
        }

        meals = await Promise.all(
            data.meals.map(async m => {
                const r = await fetch(
                    `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${m.idMeal}`
                );
                return (await r.json()).meals[0];
            })
        );
    }

    renderMealCards(meals);
}


function renderMealCards(meals) {
    meals.sort((a, b) => countIngredients(a) - countIngredients(b));
    const min = countIngredients(meals[0]);
    popupMeals.innerHTML = "";

    meals.forEach(meal => {
        const c = countIngredients(meal);
        popupMeals.innerHTML += `
            <div class="card ${c === min ? "highlight" : ""}"
                 onclick="openDetail('${meal.idMeal}')">
                <img src="${meal.strMealThumb}">
                <h3>${meal.strMeal}</h3>
                <p>Ingredients: ${c}</p>
            </div>
        `;
    });
}


async function openDetail(id) {
    const res = await fetch(
        `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`
    );
    const meal = (await res.json()).meals[0];

    let list = "";
    for (let i = 1; i <= 20; i++) {
        let ing = meal[`strIngredient${i}`];
        let qty = meal[`strMeasure${i}`];
        if (ing?.trim()) list += `<li>${ing} - ${qty}</li>`;
    }

    detailBody.innerHTML = `
        <h2>${meal.strMeal}</h2>
        <img class="detail-img" src="${meal.strMealThumb}">
        <h3>Ingredients</h3>
        <ul class="ingredients">${list}</ul>
        <h3>Instructions</h3>
        <p>${meal.strInstructions}</p>
    `;

    detailPopup.style.display = "block";
}


window.addEventListener('click', function(event) {
  
    if (event.target === listPopup) {
        closeListPopup();
    }
    
    if (event.target === detailPopup) {
        closeDetail();
    }
});


function closeListPopup() {
    listPopup.style.display = "none";
}
function closeDetail() {
    detailPopup.style.display = "none";
}

loadCategories();

const searchInput = document.getElementById("searchInput");

searchInput.addEventListener("keypress", function(event) {
    if (event.key === "Enter") {   
        event.preventDefault();     
        searchMeal();               
    }
});



