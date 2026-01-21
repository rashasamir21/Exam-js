////////////////////start///////////////////////////////////////////
class NutriPlanApp{
    constructor() {
        this.apiBase = "https://www.themealdb.com/api/json/v1/1/";

        this.cuisineBtns = document.querySelectorAll('.cuisine-tab');
        this.categoryCards = document.querySelectorAll('.category-card');
        this.mealsContainer = document.getElementById('mealsContainer');
        this.searchInput = document.getElementById('recipeSearchInput');
        this.init();
    }

    init() {
        console.log("NutriPlan App is Ready!");
        this.setupEventListeners();
        this.loadDefaultContent();
    }

    async loadDefaultContent() {
        const meals = await this.fetchMealsByCategory('Beef');
        this.displayMeals(meals ? meals.slice(0, 25) : null, 'Beef');
    }

    async fetchMealsByCategory(category) {
        try {
            const response = await fetch(`${this.apiBase}filter.php?c=${category}`);
            const data = await response.json();
            return data.meals;
        } 
        catch (error) {
        }
    }

    async fetchMealsByArea(area) {
        try {
            const response = await fetch(`${this.apiBase}filter.php?a=${area}`);
            const data = await response.json();
            return data.meals;
        } catch (error) {
        }
    }

    async fetchMealsByName(name) {
        try {
            const response = await fetch(`${this.apiBase}search.php?s=${name}`);
            const data = await response.json();
            return data.meals;
        } catch (error) {
        }
    }

    async displayMeals(meals, label) {
        if (!this.mealsContainer) return;

        this.mealsContainer.innerHTML = "";

        if (!meals || meals.length === 0) {
            this.mealsContainer.innerHTML = `
                 <div style="grid-column: 1/-1; text-align: center; padding: 40px;">
                     <i class="fas fa-search-minus" style="font-size: 40px; color: #ccc;"></i>
                     <p style="margin-top: 10px; color: #777;">No recipes found for "${label}"</p>
                 </div>`;
            return;
        }

        const headerHTML = `
             <div class="results-header" style="grid-column: 1 / -1; width: 100%; margin-bottom: 20px;">
                 <h2 style="font-size: 24px; color: #1a1a1a; margin-bottom: 5px;">All Recipes</h2>
                 <p style="color: #777; font-size: 14px;">Showing ${meals.length} ${label} recipes</p>
             </div>
         `;
        this.mealsContainer.innerHTML = headerHTML;

        const limitedMeals = meals.slice(0, 12);

        for (const meal of limitedMeals) {
            try {
                const response = await fetch(`${this.apiBase}lookup.php?i=${meal.idMeal}`);
                const data = await response.json();
                const d = data.meals[0];

                const description = d.strInstructions ? d.strInstructions.substring(0, 100) + "..." : "";
                const mealCard = `
                     <div class="meal-card" onclick="window.app.getMealDetails('${meal.idMeal}')">
                         <div class="meal-image-wrapper">
                             <img src="${meal.strMealThumb}" alt="${meal.strMeal}" loading="lazy">
                             <div class="meal-tags">
                                 <span class="tag-chip"><i class="fas fa-tag"></i> ${d.strCategory}</span>
                                 <span class="tag-chip"><i class="fas fa-globe"></i> ${d.strArea}</span>
                             </div>
                         </div>
                         <div class="meal-info">
                             <h3>${meal.strMeal}</h3>
                             <p class="meal-desc">${description}</p>
                             <div class="meal-footer-meta">
                                 <span><i class="fas fa-utensils"></i> ${d.strCategory}</span>
                                 <span><i class="fas fa-globe"></i> ${d.strArea}</span>
                             </div>
                         </div>
                     </div>
                 `;
                this.mealsContainer.insertAdjacentHTML('beforeend', mealCard);
            } 
            catch (err) {
            }
        }
    }

// =========================================================================================================
    async searchProduct(query) {
        if (!query) return;
        this.scannerResults = document.getElementById('scannerResults');
        this.scannerResults.innerHTML = "<p>Searching for product...</p>";

        try {
            const response = await fetch(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${query}&json=true&page_size=12`);
            const data = await response.json();
            this.displayProductResults(data.products);
        } 
        catch (error) {
            console.error("Scanner Error:", error);
        }
    }


    displayProductResults(products, categoryName = "") {
        this.scannerResults = document.getElementById('scannerResults');
        this.scannerResults.innerHTML = "";

        if (categoryName) {
            this.scannerResults.insertAdjacentHTML('beforeend', `<p style="grid-column: 1/-1; color: #666; font-size: 16px; margin-bottom: 20px;">Found ${products.length} products in ${categoryName}</p>`);
        }

        products.forEach(product => {
            const nutriments = product.nutriments || {};
            const energy = nutriments['energy-kcal_100g'] || 0;
            const protein = nutriments.proteins_100g || 0;
            const carbs = nutriments.carbohydrates_100g || 0;
            const fat = nutriments.fat_100g || 0;
            const sugars = nutriments.sugars_100g || 0;
            const html = `
             <div class="product-card">
                 <div class="product-badge score-${(product.nutriscore_grade || 'unknown').toLowerCase()}">
                     NUTRI-SCORE ${(product.nutriscore_grade || 'N/A').toUpperCase()}
                 </div>
                
                 <div class="product-image">
                     <img src="${product.image_url || 'image/placeholder.png'}" alt="${product.product_name}">
                 </div>

                 <div class="product-info">
                     <span class="brand-name">${product.brands || 'Generic'}</span>
                     <h3 class="product-title">${product.product_name || 'Unknown'}</h3>
                    
                     <div class="product-meta">
                         <span><i class="fas fa-weight-hanging"></i> ${product.quantity || 'N/A'}</span>
                         <span><i class="fas fa-fire"></i> ${energy} kcal/100g</span>
                     </div>

                     <div class="nutrition-grid-mini">
                         <div class="nut-box green"><strong>${protein}g</strong><span>Protein</span></div>
                         <div class="nut-box blue"><strong>${carbs}g</strong><span>Carbs</span></div>
                         <div class="nut-box purple"><strong>${fat}g</strong><span>Fat</span></div>
                         <div class="nut-box orange"><strong>${sugars}g</strong><span>Sugar</span></div>
                     </div>
                 </div>
             </div>`;

            this.scannerResults.insertAdjacentHTML('beforeend', html);
        });
    }

// ============================================================================================
    async searchProductByCategory(category) {
        this.scannerResults = document.getElementById('scannerResults');
        this.scannerResults.innerHTML = `<div class="loading">Searching in ${category}...</div>`;

        try {
            const response = await fetch(`https://world.openfoodfacts.org/category/${category}.json?page_size=12`);
            const data = await response.json();

            if (data.products && data.products.length > 0) {
                this.displayProductResults(data.products, category);
            } else {
                this.showNoProductsMessage();
            }
        } catch (error) {
            console.error("Category Search Error:", error);
            this.showNoProductsMessage();
        }
    }

    showNoProductsMessage() {
        this.scannerResults = document.getElementById('scannerResults');
        this.scannerResults.innerHTML = `
         <div class="no-products-container" style="text-align: center; padding: 100px 20px;">
             <div class="empty-icon" style="margin-bottom: 20px;">
                 <i class="fas fa-box-open" style="font-size: 60px; color: #ccc;"></i>
             </div>
             <h3 style="color: #444; font-weight: 500; margin-bottom: 10px;">No products to display</h3>
             <p style="color: #888; font-size: 15px;">Search for a product or browse by category</p>
         </div>`;
    }

    async getMealDetails(id) {
        const modal = document.getElementById('recipeModal');
        modal.style.display = 'block';
        document.querySelector(`.main-display`).scrollTo(0, 0);
        try {
            const res = await fetch(`${this.apiBase}lookup.php?i=${id}`);
            const data = await res.json();
            const meal = data.meals[0];
            this.fillModalData(meal);
        } catch (err) {
            console.error("Error loading details:", err);
        }
    }

    // =========================meal=============================================================================

    fillModalData(meal) {
        document.getElementById('modalImageContainer').innerHTML = `
         <div class="content-card hero-card">
             <div class="hero-image-wrapper">
                 <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
                 <div style="position: absolute; bottom: 20px; left: 20px; z-index: 2; color: white;">
                     <div style="display: flex; gap: 8px; margin-bottom: 10px;">
                         <span style="background: #2e7d32; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: bold;">${meal.strCategory}</span>
                         <span style="background: #2563eb; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: bold;">${meal.strArea}</span>
                     </div>
                     <h1 style="font-size: 32px; margin: 0; font-weight: 800; line-height: 1.1;">${meal.strMeal}</h1>
                     <div style="margin-top: 8px; display: flex; gap: 15px; font-size: 13px; opacity: 0.9;">
                         <span><i class="fas fa-clock"></i> 30 min</span>
                         <span><i class="fas fa-users"></i> 4 servings</span>
                         <span><i class="fas fa-fire"></i> 2379 cal/serving</span>
                     </div>
                 </div>
             </div>
         </div>
         `;
        const mainLogBtn = document.getElementById('mainLogBtn');
        if (mainLogBtn) {
            mainLogBtn.onclick = () => openLogModal(meal);
        }

        const ingredientsList = document.getElementById('ingredientsList');
        ingredientsList.innerHTML = "";
        let count = 0;
        for (let i = 1; i <= 20; i++) {
            const ing = meal[`strIngredient${i}`];
            const measure = meal[`strMeasure${i}`];
            if (ing && ing.trim() !== "") {
                count++;
                ingredientsList.innerHTML += `
                 <label style="display: flex; align-items: center; gap: 10px; padding: 8px 0; border-bottom: 1px solid #f9f9f9;">
                     <input type="checkbox" style="width:18px; height:18px; accent-color: #2e7d32;">
                     <span style="font-size: 14px; color: #444;">${measure} ${ing}</span>
                 </label>
             `;
            }
        }

        const itemCountSpan = document.querySelector('.item-count');
        if (itemCountSpan) itemCountSpan.innerText = `${count} items`;
// ===========================================nutrition facts==============================================
        const steps = meal.strInstructions.split('\r\n').filter(s => s.trim().length > 5);
        document.getElementById('instructionsSteps').innerHTML = steps.map((step, index) => `
         <div style="display: flex; gap: 15px; margin-bottom: 20px;">
             <div style="background: #2e7d32; color: white; width: 26px; height: 26px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 13px;">
                 ${index + 1}
             </div>
             <p style="margin: 0; color: #555; line-height: 1.6; font-size: 15px;">${step}</p>
         </div>
     `).join('');
        this.NutritionFacts();
    }

    closeModal() {
        document.getElementById('recipeModal').style.display = 'none';
        document.body.style.overflow = 'auto';
    }

    saveToLog(currentActiveMeal) {
        let currentLog = JSON.parse(localStorage.getItem('nutriPlanLog')) || [];

        const newEntry = {
            id: Date.now(),
            name: meal.strMeal || meal.product_name,
            image: meal.strMealThumb || meal.image_url,
            calories: 2379,
            date: new Date().toLocaleDateString()
        };

        currentLog.push(newEntry);
        localStorage.setItem('nutriPlanLog', JSON.stringify(currentLog));

        alert('Meal logged successfully to your Food Log!');
        this.closeLogModal();
    }


    NutritionFacts() {
        const facts = [
            { name: 'Protein', val: '51g', color: '#2e7d32', w: '70%' },
            { name: 'Carbs', val: '158g', color: '#2e7d32', w: '45%' },
            { name: 'Fat', val: '175g', color: '#2e7d32', w: '85%' },
            { name: 'Fiber', val: '13g', color: '#2e7d32', w: '30%' },
            { name: 'Sugar', val: '25g', color: '#2e7d32', w: '50%' },

        ];

        const container = document.getElementById('nutritionBars');
        container.innerHTML = facts.map(f => `
        <div class="nut-row">
            <div class="nut-info">
                <span><i class="fas fa-circle" style="color:${f.color}; font-size:8px; margin-right:5px;"></i> ${f.name}</span>
                <span>${f.val}</span>
            </div>
            <div class="progress-bar">
                <div class="progress-fill" style="background: ${f.color}; width: ${f.w};"></div>
            </div>
        </div>
    `).join('');
    }

    setupEventListeners() {
        this.searchInput?.addEventListener('input', async (e) => {
            const query = e.target.value.trim();
            if (query.length > 2) {
                const meals = await this.fetchMealsByName(query);
                this.displayMeals(meals, query);
            } else if (query.length === 0) {
                this.loadDefaultContent();
            }
        });

        this.cuisineBtns.forEach(btn => {
            btn.addEventListener('click', async () => {
                this.cuisineBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const areaName = btn.getAttribute('data-area');
                let meals;

                if (areaName === 'all') {
                    meals = await this.fetchMealsByCategory('Beef');
                    this.displayMeals(meals ? meals.slice(0, 25) : null, 'Beef');
                } else {
                    meals = await this.fetchMealsByArea(areaName);
                    this.displayMeals(meals ? meals.slice(0, 12) : null, areaName);
                }
            });
        });

        this.categoryCards.forEach(card => {
            card.addEventListener('click', async () => {
                const categoryName = card.getAttribute('data-cat');
                const meals = await this.fetchMealsByCategory(categoryName);
                this.displayMeals(meals ? meals.slice(0, 20) : null, categoryName);
                this.mealsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        });

        const scannerNavBtn = document.querySelector('[data-view="scanner"]');
        const homeNavBtn = document.querySelector('[data-view="home"]');
        const logNavBtn = document.querySelector('[data-view="log"]');

        const mainSearchContainer = document.querySelector('.search-container');
        const homeSection = document.querySelector('.meals-section');
        const mealsContainer = document.getElementById('mealsContainer');
        const filterWrapper = document.querySelector('.cuisine-filters-wrapper');
        const scannerView = document.getElementById('scannerView');
        const recipesHeader = document.querySelector('.recipes-header');

        homeNavBtn.addEventListener('click', () => {
            homeSection.style.display = 'block';
            mealsContainer.style.display = 'grid';
            filterWrapper.style.display = 'block';
            recipesHeader.style.display = 'block';
            mainSearchContainer.style.display = 'block';
            document.querySelectorAll('.full-line').forEach(line => line.style.display = 'block');
            scannerView.style.display = 'none';
            scannerNavBtn.classList.remove('active');
            homeNavBtn.classList.add('active');
            window.history.pushState({}, '', 'home');
        });

        scannerNavBtn.addEventListener('click', () => {
            homeSection.style.display = 'none';
            mealsContainer.style.display = 'none';
            filterWrapper.style.display = 'none';
            recipesHeader.style.display = 'none';
            mainSearchContainer.style.display = 'none';
            document.querySelectorAll('.full-line').forEach(line => line.style.display = 'none');
            scannerView.style.display = 'block';
            homeNavBtn.classList.remove('active');
            scannerNavBtn.classList.add('active');
            window.history.pushState({}, '', '#product-scanner');
        });

        const pCatBtns = document.querySelectorAll('.p-cat-btn');
        pCatBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const catName = btn.getAttribute('data-pcat');
                this.searchProductByCategory(catName);
            });
        });

    }

}

let currentActiveMeal = null;
function openLogModal(meal) {
    currentActiveMeal = meal;
    document.getElementById('miniMealImg').src = meal.strMealThumb;
    document.getElementById('miniMealName').innerText = meal.strMeal;
    document.getElementById('logMealModal').style.display = 'flex';
}

function closeLogModal() {
    document.getElementById('logMealModal').style.display = 'none';
}


let servingCount = 1;
function updateServings(change) {
    servingCount = Math.max(1, servingCount + change);
    document.getElementById('servingCount').innerText = servingCount;
}



document.addEventListener('DOMContentLoaded', () => {
    window.app = new NutriPlanApp();

});

// =================================================================================================