// meals.js - Meal Planner View Manager
import { AppStore } from './state.js';

export function initMeals(container) {
    let activeDay = null;
    let activeType = null;

    function render() {
        const state = AppStore.state;
        const mealPlan = state.mealPlan;
        const recipes = state.recipes;

        const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
        const mealTypes = ["Breakfast", "Lunch", "Dinner", "Snack"];

        container.innerHTML = `
            <div class="view-header">
                <div>
                    <h2>Weekly Meal Planner</h2>
                    <p class="subtitle">Plan your weekly nutrition schedule and automatically import recipe ingredients.</p>
                </div>
                <div class="header-actions">
                    <button class="btn btn-secondary" id="btn-clear-meals">🧹 Clear Week</button>
                    <button class="btn btn-primary" id="btn-import-meals-ingredients">🛒 Get Shopping Ingredients</button>
                </div>
            </div>

            <!-- Meal Planner Weekly Grid -->
            <div class="meal-planner-grid">
                ${days.map(day => `
                    <div class="meal-day-card glass-panel">
                        <div class="meal-day-header">${day}</div>
                        <div class="meal-day-slots">
                            ${mealTypes.map(type => {
                                const mealId = mealPlan[day] ? mealPlan[day][type] : null;
                                const isRecipe = mealId && mealId.startsWith('rec-');
                                const recipe = isRecipe ? recipes.find(r => r.id === mealId) : null;
                                const displayValue = recipe ? recipe.name : (mealId || '');
                                const emoji = recipe ? recipe.image : '🍽️';

                                return `
                                    <div class="meal-slot-row" data-day="${day}" data-type="${type}">
                                        <div class="meal-slot-info">
                                            <span class="meal-slot-label">${type}</span>
                                            <div class="meal-slot-value ${recipe ? 'meal-assigned-recipe' : (mealId ? 'meal-assigned-custom' : 'meal-empty')}">
                                                <span class="meal-icon">${emoji}</span>
                                                <span class="meal-text">${displayValue || 'Unplanned'}</span>
                                            </div>
                                        </div>
                                        <button class="btn-edit-slot" data-day="${day}" data-type="${type}" title="Set meal">✏️</button>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </div>
                `).join('')}
            </div>

            <!-- Meal Assigner Modal -->
            <div id="meal-modal" class="modal">
                <div class="modal-content glass-panel" style="max-width: 500px;">
                    <div class="modal-header">
                        <h3 id="meal-modal-title">Plan Meal</h3>
                        <button class="modal-close" id="meal-modal-close">×</button>
                    </div>
                    <form id="meal-form" class="modal-form">
                        <div class="form-group">
                            <label>Choose a Recipe</label>
                            <select id="meal-recipe-select" class="form-input select-input">
                                <option value="">-- Or enter custom food below --</option>
                                ${recipes.map(r => `<option value="${r.id}">${r.image} ${r.name} (${r.category})</option>`).join('')}
                            </select>
                        </div>

                        <div class="divider-text">OR</div>

                        <div class="form-group">
                            <label for="meal-custom-text">Enter Custom Meal</label>
                            <input type="text" id="meal-custom-text" placeholder="e.g. Scrambled Eggs with toast, Pasta leftovers" class="form-input">
                        </div>

                        <div class="modal-footer" style="padding-top: 15px;">
                            <button type="button" class="btn btn-secondary" id="btn-meal-cancel">Cancel</button>
                            <button type="button" class="btn btn-danger" id="btn-meal-clear">Remove</button>
                            <button type="submit" class="btn btn-primary">Save Plan</button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        // Wire events
        container.querySelectorAll(".btn-edit-slot").forEach(btn => {
            btn.addEventListener("click", handleSlotClick);
        });

        // Slot block click handler
        container.querySelectorAll(".meal-slot-row").forEach(row => {
            row.addEventListener("click", (e) => {
                // If clicked button, let button handler execute
                if (e.target.closest('.btn-edit-slot')) return;
                handleSlotClick({ target: row.querySelector('.btn-edit-slot') });
            });
        });

        document.getElementById("meal-modal-close").addEventListener("click", closeModal);
        document.getElementById("btn-meal-cancel").addEventListener("click", closeModal);
        document.getElementById("btn-meal-clear").addEventListener("click", removeMeal);
        document.getElementById("meal-form").addEventListener("submit", saveMealPlan);
        document.getElementById("btn-clear-meals").addEventListener("click", clearWeeklyPlan);
        document.getElementById("btn-import-meals-ingredients").addEventListener("click", importMealIngredients);
    }

    function handleSlotClick(e) {
        const btn = e.target;
        activeDay = btn.dataset.day;
        activeType = btn.dataset.type;

        const currentVal = AppStore.state.mealPlan[activeDay]?.[activeType] || '';
        const select = document.getElementById("meal-recipe-select");
        const customInput = document.getElementById("meal-custom-text");

        document.getElementById("meal-modal-title").textContent = `Plan ${activeDay} - ${activeType}`;
        
        if (currentVal.startsWith('rec-')) {
            select.value = currentVal;
            customInput.value = '';
        } else {
            select.value = '';
            customInput.value = currentVal;
        }

        document.getElementById("meal-modal").classList.add("show");
    }

    function closeModal() {
        document.getElementById("meal-modal").classList.remove("show");
    }

    function saveMealPlan(e) {
        e.preventDefault();
        const selectVal = document.getElementById("meal-recipe-select").value;
        const customVal = document.getElementById("meal-custom-text").value;

        const finalVal = selectVal || customVal || '';
        AppStore.updateMeal(activeDay, activeType, finalVal);
        closeModal();
        render();
    }

    function removeMeal() {
        AppStore.updateMeal(activeDay, activeType, '');
        closeModal();
        render();
    }

    function clearWeeklyPlan() {
        if (confirm("Are you sure you want to clear the entire week's meal plan?")) {
            AppStore.clearMealPlan();
            render();
        }
    }

    function importMealIngredients() {
        const state = AppStore.state;
        let importedCount = 0;

        // Iterate all slots and find recipe ids
        const plannedRecipes = new Set();
        Object.values(state.mealPlan).forEach(daySlot => {
            Object.values(daySlot).forEach(mealVal => {
                if (mealVal && mealVal.startsWith('rec-')) {
                    plannedRecipes.add(mealVal);
                }
            });
        });

        if (plannedRecipes.size === 0) {
            alert("No recipes currently assigned in your weekly meal planner! Assign recipes to slots first.");
            return;
        }

        plannedRecipes.forEach(recipeId => {
            const recipe = state.recipes.find(r => r.id === recipeId);
            if (recipe) {
                recipe.ingredients.forEach(ing => {
                    // Check if already in pantry with status NOT low
                    const inPantry = state.pantry.find(p => p.name.toLowerCase() === ing.name.toLowerCase() && p.status !== 'low');
                    if (!inPantry) {
                        // Check if already on shopping list (not checked)
                        const inShopping = state.shoppingList.find(s => s.name.toLowerCase() === ing.name.toLowerCase() && !s.checked);
                        if (!inShopping) {
                            AppStore.addShoppingItem({
                                name: ing.name,
                                category: AppStore.guessCategory(ing.name),
                                quantity: ing.quantity,
                                unit: ing.unit,
                                estimatedPrice: AppStore.guessPrice(ing.name)
                            });
                            importedCount++;
                        }
                    }
                });
            }
        });

        alert(`Successfully scanned planned recipes and added ${importedCount} missing ingredient(s) to your Shopping List!`);
    }

    render();
}
