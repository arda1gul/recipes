const recipesContainer = document.getElementById('recipes');
const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');

// safe null-checks
if (!recipesContainer) {
    console.error('recipes element not found');
}
if (!searchForm || !searchInput) {
    console.error('searchForm or searchInput not found');
}

// Function to fetch recipes
async function getRecipes(query = 'chicken') {
    try {
        if (!recipesContainer) return;
        recipesContainer.innerHTML = '<p class="text-center text-muted">Loading…</p>';
        const url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        showRecipes(data.meals);
    } catch (err) {
        console.error('Error loading recipes:', err);
        if (recipesContainer) recipesContainer.innerHTML = `<p class="text-center text-danger">Error loading recipes: ${err.message}</p>`;
    }
}

// Function to render recipe cards
function showRecipes(meals) {
    recipesContainer.innerHTML = ''; // clear first
    if (!meals) {
        recipesContainer.innerHTML = '<p class="text-center text-muted">No recipes found 😔</p>';
        return;
    }

    meals.forEach(meal => {
        const card = document.createElement('div');
        card.className = 'col-md-4 col-lg-3';
        card.innerHTML = `
      <div class="card h-100 shadow-sm">
        <img src="${meal.strMealThumb}" class="card-img-top" alt="${meal.strMeal}">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${meal.strMeal}</h5>
          <p class="text-muted">${meal.strArea} | ${meal.strCategory}</p>
          <button class="btn btn-success mt-auto view-btn" data-id="${meal.idMeal}">View recipe</button>
        </div>
      </div>
    `;
        recipesContainer.appendChild(card);
    });
}

// Event delegation for "View recipe" buttons
if (recipesContainer) {
    recipesContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('.view-btn');
        if (!btn) return;
        const id = btn.dataset.id;
        if (id) openRecipeModal(id);
    });
}

// Fetch full recipe details and show in modal
async function openRecipeModal(id) {
    try {
        const url = `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${encodeURIComponent(id)}`;
        const resp = await fetch(url);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const data = await resp.json();
        const meal = data.meals && data.meals[0];
        if (!meal) throw new Error('Recipe not found');

        // fill elements
        const modalEl = document.getElementById('recipeModal');
        if (!modalEl) return;
        const modalTitle = modalEl.querySelector('.modal-title');
        const modalThumb = document.getElementById('modalMealThumb');
        const modalArea = document.getElementById('modalMealArea');
        const modalCategory = document.getElementById('modalMealCategory');
        const modalIngredients = document.getElementById('modalIngredients');
        const modalInstructions = document.getElementById('modalInstructions');
        const modalSource = document.getElementById('modalSource');
        const modalSourceWrapper = document.getElementById('modalSourceWrapper');

        modalTitle.textContent = meal.strMeal || 'Recipe';
        modalThumb.src = meal.strMealThumb || '';
        modalThumb.alt = meal.strMeal || 'Dish photo';
        modalArea.textContent = meal.strArea || '-';
        modalCategory.textContent = meal.strCategory || '-';

        // ingredients
        modalIngredients.innerHTML = '';
        for (let i = 1; i <= 20; i++) {
            const ingr = meal[`strIngredient${i}`];
            const measure = meal[`strMeasure${i}`];
            if (ingr && ingr.trim()) {
                const li = document.createElement('li');
                li.className = 'list-group-item';
                li.textContent = `${measure ? measure + ' ' : ''}${ingr}`;
                modalIngredients.appendChild(li);
            }
        }

        // instructions
        modalInstructions.textContent = meal.strInstructions || 'No instructions available.';

        // source link
        if (meal.strSource) {
            modalSource.href = meal.strSource;
            modalSource.textContent = 'View source';
            modalSourceWrapper.style.display = '';
        } else {
            modalSource.href = '#';
            modalSource.textContent = '';
            modalSourceWrapper.style.display = 'none';
        }

        // show modal (Bootstrap)
        const bsModal = new bootstrap.Modal(modalEl);
        bsModal.show();

    } catch (err) {
        console.error('Error opening recipe modal:', err);
        alert('Could not load recipe: ' + err.message);
    }
}

// Search (submit + button)
if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const query = searchInput.value.trim();
        if (query) getRecipes(query);
    });
}
if (searchBtn) {
    searchBtn.addEventListener('click', (e) => {
        // extra safeguard for click (submit handler already prevents default)
        e.preventDefault();
        const query = searchInput.value.trim();
        if (query) getRecipes(query);
    });
}

// Load default recipes
getRecipes();
