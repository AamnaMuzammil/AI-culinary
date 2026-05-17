// DOM Elements
const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const recipeGrid = document.getElementById('recipeGrid');
const loadingIndicator = document.getElementById('loading');
const toast = document.getElementById('toast');

// Modal Elements
const recipeModal = document.getElementById('recipeModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const modalBody = document.getElementById('modalBody');

// API Endpoint
const API_URL = 'https://www.themealdb.com/api/json/v1/1/search.php?s=';

// State
let allMeals = [];

// Event Listeners
searchForm.addEventListener('submit', handleSearch);
closeModalBtn.addEventListener('click', closeModal);
recipeModal.addEventListener('click', (e) => {
    if(e.target === recipeModal) closeModal();
});

// Event Handler
async function handleSearch(event) {
    event.preventDefault(); 

    const searchTerm = searchInput.value.trim();

    if (!searchTerm) {
        showToast('Please enter a meal to search for.', 'error');
        return;
    }

    recipeGrid.innerHTML = ''; 
    loadingIndicator.classList.remove('hidden'); 

    try {
        const data = await fetchRecipes(searchTerm);
        loadingIndicator.classList.add('hidden'); 

        if (data.meals) {
            allMeals = data.meals; // Save meals for modal reference
            displayRecipes(data.meals);
            showToast(`Discovered ${data.meals.length} exquisite recipes!`);
        } else {
            showToast('No recipes found. Try a different search.', 'error');
        }
    } catch (error) {
        loadingIndicator.classList.add('hidden');
        showToast('Error fetching data. Please try again.', 'error');
    }
}

async function fetchRecipes(query) {
    const response = await fetch(`${API_URL}${query}`);
    if (!response.ok) throw new Error(`HTTP Error! status: ${response.status}`);
    return await response.json();
}

function displayRecipes(meals) {
    meals.forEach((meal, index) => {
        const card = document.createElement('div');
        card.classList.add('recipe-card');
        card.style.animationDelay = `${index * 0.05}s`; // Staggered animation
        
        // Add click listener to open modal with specific meal data
        card.addEventListener('click', () => openModal(meal));

        card.innerHTML = `
            <div class="recipe-image-wrapper">
                <img src="${meal.strMealThumb}" alt="${meal.strMeal}" class="recipe-image" loading="lazy">
            </div>
            <div class="recipe-content">
                <h3 class="recipe-title">${meal.strMeal}</h3>
                <span class="recipe-category">${meal.strCategory} | ${meal.strArea}</span>
            </div>
        `;

        recipeGrid.appendChild(card);
    });
}

// Modal Logic
function openModal(meal) {
    // Generate Ingredients List HTML
    let ingredientsHTML = '';
    for(let i=1; i<=20; i++) {
        const ingredient = meal[`strIngredient${i}`];
        const measure = meal[`strMeasure${i}`];
        if(ingredient && ingredient.trim() !== '') {
            ingredientsHTML += `<li><span>${ingredient}</span> <span>${measure}</span></li>`;
        }
    }

    modalBody.innerHTML = `
        <img src="${meal.strMealThumb}" alt="${meal.strMeal}" class="modal-header-img">
        <div class="modal-details">
            <h2 class="modal-title">${meal.strMeal}</h2>
            <div class="modal-tags">${meal.strCategory} | ${meal.strArea}</div>
            
            <div class="recipe-grid-split">
                <div class="ingredients-list">
                    <h4>Ingredients</h4>
                    <ul>${ingredientsHTML}</ul>
                </div>
                <div class="instructions-area">
                    <h4>Instructions</h4>
                    <p class="instructions-text">${meal.strInstructions}</p>
                </div>
            </div>
        </div>
    `;

    document.body.style.overflow = 'hidden'; // Prevent background scrolling
    recipeModal.classList.remove('hidden');
}

function closeModal() {
    recipeModal.classList.add('hidden');
    document.body.style.overflow = 'auto'; // Restore scrolling
    // Clear modal content after animation finishes
    setTimeout(() => { modalBody.innerHTML = ''; }, 300);
}

// Toast Notifications
let toastTimeout;
function showToast(message, type = 'success') {
    toast.textContent = message;
    toast.style.background = type === 'error' ? 'linear-gradient(135deg, #ef4444, #b91c1c)' : 'var(--primary-gradient)';
    toast.classList.add('show');

    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => { toast.classList.remove('show'); }, 3000);
}
