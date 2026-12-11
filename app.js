
const recipeContainer = document.getElementById("recipeContainer");

// 1. Get all recipes from API
async function getRecipes() {
    try {
        console.time("Recipe API Time");

        const response = await fetch("http://localhost:3000/api/recipes");
        const data = await response.json();

        console.timeEnd("Recipe API Time");

        displayRecipes(data.recipes);

    } catch (error) {
        recipeContainer.innerHTML = "<p>Unable to load recipes.</p>";
        console.log(error);
    }
}


// 2. Display recipe cards
function displayRecipes(recipes) {

    recipeContainer.innerHTML = recipes.map(function (recipe, index) {

        return `
            <div class="col-12 col-md-6 col-lg-4 mb-4"
                 data-difficulty="${recipe.difficulty}">

                <div class="card h-100">

                    <img
    src="${recipe.image}"
    class="card-img-top"
    alt="${recipe.name}"
    loading="${index < 6 ? "eager" : "lazy"}"
    fetchpriority="${index === 0 ? "high" : "auto"}"
    decoding="async"
    style="height: 200px; object-fit: cover;"
>

                    <div class="card-body">

                        <h5 class="card-title">${recipe.name}</h5>

                        <p>Cuisine: ${recipe.cuisine}</p>
                        <p>Rating: ${recipe.rating}</p>
                        <p>Difficulty: ${recipe.difficulty}</p>

                        <p>Total Time:
                            ${recipe.prepTimeMinutes + recipe.cookTimeMinutes} minutes
                        </p>

                        <button
                            class="btn btn-primary viewBtn"
                            data-id="${recipe.id}">
                            View Recipe
                        </button>

                        <button
                            class="btn btn-danger favoriteBtn mt-2"
                            data-id="${recipe.id}">
                            Add to Favourites
                        </button>

                              <button
    class="btn btn-warning editBtn mt-2"
    data-id="${recipe.id}">
    Edit Recipe
</button>

<button class="btn btn-danger deleteBtn" data-id="${recipe.id}">
    Delete Recipe
</button>
                    </div>
                </div>
            </div>
        `;

    }).join("");

}

getRecipes();


// 3. Search recipes
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");

searchForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const searchValue = searchInput.value.trim();

    try {
        const response = await fetch(
            `http://localhost:3000/api/recipes/search?q=${encodeURIComponent(searchValue)}`
        );

        const data = await response.json();

        displayRecipes(data.recipes);

    } catch (error) {
        console.log("Search Error:", error);
    }

});


// 4. Filter recipes by difficulty
const allBtn = document.getElementById("allBtn");
const easyBtn = document.getElementById("easyBtn");
const mediumBtn = document.getElementById("mediumBtn");

function filterRecipes(difficulty) {

    const recipes = document.querySelectorAll(
        "#recipeContainer [data-difficulty]"
    );

    recipes.forEach(function (recipe) {

        if (
            difficulty === "All" ||
            recipe.dataset.difficulty === difficulty
        ) {
            recipe.style.display = "";
        } else {
            recipe.style.display = "none";
        }

    });

}

allBtn.addEventListener("click", function () {
    filterRecipes("All");
});

easyBtn.addEventListener("click", function () {
    filterRecipes("Easy");
});

mediumBtn.addEventListener("click", function () {
    filterRecipes("Medium");
});


// 5. View recipe details
const recipeDetails = document.getElementById("recipeDetails");
const ingredientsList = document.getElementById("ingredientsList");
const stepsList = document.getElementById("stepsList");

recipeContainer.addEventListener("click", async function (event) {

    const button = event.target.closest(".viewBtn");

    if (!button) return;

    const id = button.dataset.id;

    try {
        const response = await fetch(
            `http://localhost:3000/api/recipes/${id}`
        );

        const recipe = await response.json();

        ingredientsList.innerHTML = recipe.ingredients.map(function (ingredient) {
            return `<li>${ingredient}</li>`;
        }).join("");

        stepsList.innerHTML = recipe.instructions.map(function (step) {
            return `<li>${step}</li>`;
        }).join("");

        recipeDetails.hidden = false;

        recipeDetails.scrollIntoView({ behavior: "smooth" });

    } catch (error) {
        console.log("Recipe Details Error:", error);
    }

});


// 6. Dark mode
const themeBtn = document.getElementById("themeBtn");

themeBtn.addEventListener("click", function () {

    document.body.classList.toggle("dark");

});


// 7. Favourites
let favourites = [];

const favoriteCount = document.getElementById("favoriteCount");
const favouritesContainer = document.getElementById("favouritesContainer");


// Handle Add to Favourites button
recipeContainer.addEventListener("click", function (event) {

    const button = event.target.closest(".favoriteBtn");

    if (!button) return;

    const id = Number(button.dataset.id);

    const card = button.closest(".card");

    const recipeName = card.querySelector(".card-title").textContent;

    const alreadyAdded = favourites.some(function (recipe) {
        return recipe.id === id;
    });

    if (alreadyAdded) {
        alert("Already added to favourites!");
        return;
    }

    const recipe = {
        id: id,
        name: recipeName,
        cuisine: card.querySelector("p").textContent.replace("Cuisine: ", ""),
        rating: Number(card.querySelectorAll("p")[1].textContent.replace("Rating: ", ""))
    };

    favourites.push(recipe);

    button.textContent = "Saved!";

    showFavourites();

    setTimeout(function () {
        button.textContent = "Add to Favourites";
    }, 1500);

});


// Display favourites
function showFavourites() {

    favouritesContainer.innerHTML = "";

    favoriteCount.textContent = favourites.length;

    if (favourites.length === 0) {

        favouritesContainer.innerHTML =
            "<p>No favourite recipes added yet.</p>";

    } else {

        favourites.forEach(function (recipe) {

            favouritesContainer.innerHTML += `
                <div class="col-md-4">
                    <div class="card mb-3">
                        <div class="card-body">

                            <h5>${recipe.name}</h5>

                            <p>Cuisine: ${recipe.cuisine}</p>

                            <p>Rating: ${recipe.rating}</p>

                            <button
                                class="btn btn-danger removeBtn"
                                data-id="${recipe.id}">
                                Remove
                            </button>

                        </div>
                    </div>
                </div>
            `;

        });

    }

    // Calculate average rating
    let totalRating = 0;

    for (let i = 0; i < favourites.length; i++) {
        totalRating += favourites[i].rating;
    }

    let averageRating = 0;

    if (favourites.length > 0) {
        averageRating = totalRating / favourites.length;
    }

    console.log("Average Rating:", averageRating);

}


// 8. Remove favourites
favouritesContainer.addEventListener("click", function (event) {

    const button = event.target.closest(".removeBtn");

    if (!button) return;

    const id = Number(button.dataset.id);

    favourites = favourites.filter(function (recipe) {
        return recipe.id !== id;
    });

    showFavourites();

});

// 9. Edit recipe using PATCH
recipeContainer.addEventListener("click", async function (event) {

    const button = event.target.closest(".editBtn");

    if (!button) return;

    const id = button.dataset.id;

    try {
        const response = await fetch(
            `https://dummyjson.com/recipes/${id}`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: "Updated Recipe Name"
                })
            }
        );

        const updatedRecipe = await response.json();

        console.log("Updated Recipe:", updatedRecipe);

        alert("Recipe updated successfully!");

    } catch (error) {
        console.log("Edit Error:", error);
    }

});

recipeContainer.addEventListener("click", async function (event) {
    const button = event.target.closest(".deleteBtn");

    if (!button) return;

    const id = button.dataset.id;

    try {
        const response = await fetch(`https://dummyjson.com/recipes/${id}`, {
            method: "DELETE"
        });

        const deletedRecipe = await response.json();

        console.log("Deleted Recipe:", deletedRecipe);
        alert("Recipe deleted successfully!");

    } catch (error) {
        console.log("Delete Error:", error);
    }
});
