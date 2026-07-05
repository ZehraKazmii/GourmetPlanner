// recipes.js - Recipes & AI Generator View Manager
import { AppStore } from './state.js';

export function initRecipes(container) {
    let filterCategory = '';
    let filterPantryMatch = false;

    function render() {
        const state = AppStore.state;
        const recipes = state.recipes;
        const pantry = state.pantry;

        // Calculate matching percentages for each recipe
        const recipesWithMatches = recipes.map(recipe => {
            const totalIngs = recipe.ingredients.length;
            let matchingIngs = 0;

            recipe.ingredients.forEach(ing => {
                const found = pantry.find(p => p.name.toLowerCase() === ing.name.toLowerCase() && p.status !== 'low');
                if (found) matchingIngs++;
            });

            const percent = totalIngs > 0 ? Math.round((matchingIngs / totalIngs) * 100) : 0;
            return {
                ...recipe,
                matchPercent: percent,
                matchCount: matchingIngs,
                totalCount: totalIngs
            };
        });

        // Filter recipes
        let filteredRecipes = recipesWithMatches;
        if (filterCategory) {
            filteredRecipes = filteredRecipes.filter(r => r.category === filterCategory);
        }
        if (filterPantryMatch) {
            // Sort by highest match percent and filter where matchPercent > 0
            filteredRecipes = filteredRecipes.filter(r => r.matchPercent > 0).sort((a, b) => b.matchPercent - a.matchPercent);
        }

        container.innerHTML = `
            <div class="view-header">
                <div>
                    <h2>Recipe Database</h2>
                    <p class="subtitle">Discover culinary suggestions, review pantry matching metrics, or request custom AI compilations.</p>
                </div>
                <button class="btn btn-purple" id="btn-open-generator">
                    <span class="icon">✨</span> Smart AI Generator
                </button>
            </div>

            <!-- Recipe Categories & Matching Filter -->
            <div class="recipe-controls glass-panel">
                <div class="recipe-tags-filters" id="recipe-category-filters">
                    <button class="tag-btn ${!filterCategory && !filterPantryMatch ? 'active' : ''}" data-cat="">All Recipes</button>
                    <button class="tag-btn ${filterCategory === 'Breakfast' ? 'active' : ''}" data-cat="Breakfast">Breakfast</button>
                    <button class="tag-btn ${filterCategory === 'Lunch' ? 'active' : ''}" data-cat="Lunch">Lunch</button>
                    <button class="tag-btn ${filterCategory === 'Dinner' ? 'active' : ''}" data-cat="Dinner">Dinner</button>
                    <button class="tag-btn ${filterCategory === 'Snack' ? 'active' : ''}" data-cat="Snack">Snacks</button>
                </div>
                <div>
                    <button class="btn ${filterPantryMatch ? 'btn-success' : 'btn-secondary'}" id="btn-toggle-pantry-match">
                        🥗 Match Pantry Items (${filterPantryMatch ? 'ON' : 'OFF'})
                    </button>
                </div>
            </div>

            <!-- Recipes Grid -->
            <div class="recipes-grid">
                ${filteredRecipes.length === 0 ? `
                    <div class="glass-panel empty-state" style="grid-column: 1 / -1; padding: 60px 20px;">
                        <span class="empty-state-icon">🍳</span>
                        <h3>No recipes found</h3>
                        <p>Adjust your filters or generate a custom meal recipe using the AI Generator.</p>
                    </div>
                ` : filteredRecipes.map(recipe => {
                    let matchClass = 'match-low';
                    if (recipe.matchPercent > 70) matchClass = 'match-high';
                    else if (recipe.matchPercent > 40) matchClass = 'match-medium';

                    return `
                        <div class="recipe-card glass-panel animate-fade-in" data-id="${recipe.id}">
                            <div class="recipe-card-header">
                                <span class="recipe-emoji">${recipe.image || '🥗'}</span>
                                <div class="recipe-time">⏱️ ${recipe.prepTime + recipe.cookTime} mins</div>
                            </div>
                            <div class="recipe-card-body">
                                <span class="recipe-cat">${recipe.category}</span>
                                <h4>${recipe.name}</h4>
                                <div class="pantry-match-meter">
                                    <div class="match-text">Pantry Ingredients: <strong>${recipe.matchCount}/${recipe.totalCount}</strong></div>
                                    <div class="match-bar-bg">
                                        <div class="match-bar-fill ${matchClass}" style="width: ${recipe.matchPercent}%"></div>
                                    </div>
                                    <span class="match-percent-pill ${matchClass}">${recipe.matchPercent}% Match</span>
                                </div>
                                <div class="recipe-tags">
                                    ${recipe.tags.map(tag => `<span class="recipe-tag">${tag}</span>`).join('')}
                                </div>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>

            <!-- Recipe Detail Modal -->
            <div id="recipe-modal" class="modal">
                <div class="modal-content glass-panel" style="max-width: 650px;">
                    <div class="modal-header">
                        <h3 id="recipe-detail-title">Recipe Details</h3>
                        <button class="modal-close" id="recipe-modal-close">×</button>
                    </div>
                    <div class="recipe-detail-content" id="recipe-modal-body">
                        <!-- Dynamic -->
                    </div>
                </div>
            </div>

            <!-- AI Recipe Generator Panel (modal-like) -->
            <div id="generator-modal" class="modal">
                <div class="modal-content glass-panel" style="max-width: 600px;">
                    <div class="modal-header">
                        <h3>✨ Smart AI Recipe Generator</h3>
                        <button class="modal-close" id="generator-modal-close">×</button>
                    </div>
                    <div id="generator-stage-input">
                        <p class="subtitle" style="margin-bottom: 20px;">Use items in your pantry to conjure a custom recipe.</p>
                        <form id="generator-form" class="modal-form">
                            <div class="form-group">
                                <label>1. Select Primary Pantry Ingredients</label>
                                <div class="pantry-chips-grid">
                                    ${pantry.map(p => `
                                        <label class="chip-label">
                                            <input type="checkbox" name="gen-ingredients" value="${p.name}">
                                            <span class="chip-text">${p.name} (${p.quantity} ${p.unit})</span>
                                        </label>
                                    `).join('')}
                                    <label class="chip-label chip-custom-trigger">
                                        <input type="checkbox" disabled>
                                        <span class="chip-text" id="btn-add-custom-chip">＋ Add Other...</span>
                                    </label>
                                </div>
                            </div>

                            <div class="form-row">
                                <div class="form-group">
                                    <label for="gen-category">Meal Course Type</label>
                                    <select id="gen-category" class="form-input">
                                        <option value="Breakfast">Breakfast</option>
                                        <option value="Lunch">Lunch</option>
                                        <option value="Dinner" selected>Dinner</option>
                                        <option value="Snack">Snack</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label for="gen-prep">Max Cook Time (Mins)</label>
                                    <input type="number" id="gen-prep" min="5" max="120" value="30" class="form-input">
                                </div>
                            </div>

                            <div class="form-group">
                                <label for="gen-preference">Dietary Restrictions / Keywords</label>
                                <input type="text" id="gen-preference" placeholder="e.g. Vegan, Gluten-free, Low-sodium, Spicy" class="form-input">
                            </div>

                            <div class="modal-footer" style="padding-top: 15px;">
                                <button type="button" class="btn btn-secondary" id="btn-gen-cancel">Cancel</button>
                                <button type="submit" class="btn btn-purple">✨ Compile AI Recipe</button>
                            </div>
                        </form>
                    </div>

                    <div id="generator-stage-loading" style="display: none; padding: 40px 20px; text-align: center;">
                        <div class="loading-animation">🤖</div>
                        <h4 style="margin-top: 20px; font-size: 1.25rem;" id="loading-step-text">Connecting to Antigravity AI Engine...</h4>
                        <div class="loading-progress-bar">
                            <div class="loading-progress-fill" id="loading-progress-fill"></div>
                        </div>
                    </div>

                    <div id="generator-stage-output" style="display: none; padding-top: 10px;">
                        <!-- Dynamic output -->
                    </div>
                </div>
            </div>
        `;

        // Wire recipe card clicks
        container.querySelectorAll(".recipe-card").forEach(card => {
            card.addEventListener("click", () => {
                const id = card.dataset.id;
                openRecipeDetail(id);
            });
        });

        // Wire Category buttons
        container.querySelectorAll("#recipe-category-filters button").forEach(btn => {
            btn.addEventListener("click", () => {
                filterCategory = btn.dataset.cat;
                filterPantryMatch = false; // toggle off pantry match if picking a strict course
                render();
            });
        });

        // Wire pantry matching button
        document.getElementById("btn-toggle-pantry-match").addEventListener("click", () => {
            filterPantryMatch = !filterPantryMatch;
            if (filterPantryMatch) filterCategory = ''; // disable strict category filters for sorting matches
            render();
        });

        // Wire modals
        document.getElementById("btn-open-generator").addEventListener("click", openGenerator);
        document.getElementById("recipe-modal-close").addEventListener("click", () => document.getElementById("recipe-modal").classList.remove("show"));
        document.getElementById("generator-modal-close").addEventListener("click", () => document.getElementById("generator-modal").classList.remove("show"));
        document.getElementById("btn-gen-cancel").addEventListener("click", () => document.getElementById("generator-modal").classList.remove("show"));
        document.getElementById("generator-form").addEventListener("submit", startRecipeCompilation);

        const customChipBtn = document.getElementById("btn-add-custom-chip");
        if (customChipBtn) {
            customChipBtn.addEventListener("click", () => {
                const name = prompt("Enter extra ingredient name:");
                if (name && name.trim()) {
                    const label = document.createElement("label");
                    label.className = "chip-label";
                    label.innerHTML = `
                        <input type="checkbox" name="gen-ingredients" value="${name}" checked>
                        <span class="chip-text">${name} (Custom)</span>
                    `;
                    const container = document.querySelector(".pantry-chips-grid");
                    container.insertBefore(label, container.lastElementChild);
                }
            });
        }
    }

    function openRecipeDetail(id) {
        const recipe = AppStore.state.recipes.find(r => r.id === id);
        if (!recipe) return;

        const body = document.getElementById("recipe-modal-body");
        body.innerHTML = `
            <div class="recipe-detail-header">
                <span class="recipe-detail-emoji">${recipe.image || '🥗'}</span>
                <div>
                    <h4>${recipe.name}</h4>
                    <div class="recipe-meta-details">
                        <span class="category-tag">${recipe.category}</span>
                        <span>⏱️ Prep: ${recipe.prepTime}m | Cook: ${recipe.cookTime}m</span>
                    </div>
                </div>
            </div>

            <div class="recipe-detail-sections">
                <div class="detail-section">
                    <h5>Ingredients Needed</h5>
                    <ul class="detail-ingredients-list">
                        ${recipe.ingredients.map(ing => {
                            // Check if available in pantry
                            const pantryItem = AppStore.state.pantry.find(p => p.name.toLowerCase() === ing.name.toLowerCase() && p.status !== 'low');
                            return `
                                <li class="${pantryItem ? 'has-ingredient' : 'missing-ingredient'}">
                                    <span class="check-icon">${pantryItem ? '✅' : '❌'}</span>
                                    <span>${ing.quantity} ${ing.unit} ${ing.name}</span>
                                    ${pantryItem ? `<span class="instock-label">(In Pantry)</span>` : ''}
                                </li>
                            `;
                        }).join('')}
                    </ul>
                </div>
                <div class="detail-section">
                    <h5>Preparation Steps</h5>
                    <ol class="detail-instructions-list">
                        ${recipe.instructions.map(step => `<li>${step}</li>`).join('')}
                    </ol>
                </div>
            </div>

            <div class="recipe-modal-actions">
                <button class="btn btn-secondary" id="btn-recipe-plan-assign" data-id="${recipe.id}">📅 Add to Meal Plan</button>
                <button class="btn btn-primary" id="btn-recipe-import-shop" data-id="${recipe.id}">🛒 Add Missing to Shopping List</button>
            </div>
        `;

        document.getElementById("btn-recipe-import-shop").addEventListener("click", () => {
            AppStore.importRecipeIngredients(recipe.id);
            alert(`Ingredients added to shopping list!`);
            document.getElementById("recipe-modal").classList.remove("show");
            render();
        });

        document.getElementById("btn-recipe-plan-assign").addEventListener("click", () => {
            const day = prompt("Choose day (Monday-Sunday):", "Monday");
            const type = prompt("Choose slot (Breakfast, Lunch, Dinner, Snack):", "Dinner");
            const validDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
            const validTypes = ["Breakfast", "Lunch", "Dinner", "Snack"];

            if (day && type && validDays.includes(day) && validTypes.includes(type)) {
                AppStore.updateMeal(day, type, recipe.id);
                alert(`Assigned ${recipe.name} to ${day} ${type}!`);
                document.getElementById("recipe-modal").classList.remove("show");
            } else if (day || type) {
                alert("Invalid day or slot entered.");
            }
        });

        document.getElementById("recipe-modal").classList.add("show");
    }

    function openGenerator() {
        document.getElementById("generator-stage-input").style.display = "block";
        document.getElementById("generator-stage-loading").style.display = "none";
        document.getElementById("generator-stage-output").style.display = "none";
        document.getElementById("generator-modal").classList.add("show");
    }

    function startRecipeCompilation(e) {
        e.preventDefault();

        // Collect ingredients
        const checkboxes = document.getElementsByName("gen-ingredients");
        const selectedIngredients = [];
        checkboxes.forEach(c => {
            if (c.checked) selectedIngredients.push(c.value);
        });

        const category = document.getElementById("gen-category").value;
        const timeLimit = parseInt(document.getElementById("gen-prep").value) || 30;
        const note = document.getElementById("gen-preference").value || "Delicious";

        if (selectedIngredients.length === 0) {
            alert("Please select at least 1 ingredient from your pantry list!");
            return;
        }

        // Show loading screen
        document.getElementById("generator-stage-input").style.display = "none";
        document.getElementById("generator-stage-loading").style.display = "block";

        const steps = [
            { text: "Connecting to Antigravity AI Engine...", progress: 20 },
            { text: "Scanning pantry stock and matching items...", progress: 50 },
            { text: "Optimizing instructions for a cooking limit of " + timeLimit + " minutes...", progress: 75 },
            { text: "Formulating gourmet nutritional estimates...", progress: 95 }
        ];

        let currentStep = 0;
        const progressFill = document.getElementById("loading-progress-fill");
        const progressText = document.getElementById("loading-step-text");

        const interval = setInterval(() => {
            if (currentStep < steps.length) {
                progressText.textContent = steps[currentStep].text;
                progressFill.style.width = steps[currentStep].progress + "%";
                currentStep++;
            } else {
                clearInterval(interval);
                generateFakeRecipe(selectedIngredients, category, timeLimit, note);
            }
        }, 1200);
    }

    function generateFakeRecipe(ings, category, maxTime, notes) {
        // Compile mock AI generated recipe
        const name = `${notes.charAt(0).toUpperCase() + notes.slice(1)} ${ings[0]} & ${ings[1] || 'Herb'} Stir-fry`;
        const prepTime = Math.round(maxTime * 0.3);
        const cookTime = Math.round(maxTime * 0.7);
        const emojis = ["🍲", "🍳", "🥗", "🥘", "🍱", "🍛"];
        const image = emojis[Math.floor(Math.random() * emojis.length)];

        // Generate ingredients list
        const recipeIngredients = ings.map(name => {
            return {
                name: name,
                quantity: Math.floor(Math.random() * 2) + 1,
                unit: name.toLowerCase().includes("spinach") || name.toLowerCase().includes("cheese") ? "g" : "pcs"
            };
        });

        // Add matching extra items
        if (!recipeIngredients.some(i => i.name.toLowerCase() === "olive oil")) {
            recipeIngredients.push({ name: "Olive Oil", quantity: 1, unit: "tbsp" });
        }
        if (!recipeIngredients.some(i => i.name.toLowerCase() === "garlic")) {
            recipeIngredients.push({ name: "Garlic", quantity: 2, unit: "cloves" });
        }

        const instructions = [
            `Prep and wash your main ingredients: ${ings.join(', ')}.`,
            `Heat olive oil in a pan over medium heat. Sauté minced garlic until sizzling and aromatic.`,
            `Add the ingredients into the skillet, cooking for ${cookTime - 4} minutes. Toss frequently.`,
            `Season generously with salt, pepper, and your favorite sauces.`,
            `Serve hot on a platter. Cooking completed in under ${prepTime + cookTime} minutes.`
        ];

        const generatedRecipe = {
            id: `rec-${Date.now()}`,
            name,
            category,
            prepTime,
            cookTime,
            image,
            ingredients: recipeIngredients,
            instructions,
            tags: ["AI Generated", notes || "Quick"]
        };

        // Render generated output
        document.getElementById("generator-stage-loading").style.display = "none";
        const output = document.getElementById("generator-stage-output");
        output.innerHTML = `
            <div class="recipe-detail-header" style="background: rgba(147, 51, 234, 0.1); border: 1px solid rgba(147, 51, 234, 0.2); border-radius: 12px; padding: 15px; margin-bottom: 20px;">
                <span class="recipe-detail-emoji">${image}</span>
                <div>
                    <h4 class="text-purple">✨ AI Generation Successful!</h4>
                    <h5 style="margin-top: 5px; font-size: 1.1rem; color: #fff;">${name}</h5>
                    <p class="subtitle" style="margin-top: 3px;">Course: ${category} | Time: ${prepTime + cookTime} mins</p>
                </div>
            </div>

            <div style="max-height: 250px; overflow-y: auto; margin-bottom: 20px;">
                <h5 style="color: #cbd5e1; margin-bottom: 8px;">Generated Ingredients</h5>
                <ul class="detail-ingredients-list" style="margin-bottom: 15px;">
                    ${recipeIngredients.map(ing => `
                        <li>
                            <span class="check-icon">✓</span>
                            <span>${ing.quantity} ${ing.unit} ${ing.name}</span>
                        </li>
                    `).join('')}
                </ul>
                <h5 style="color: #cbd5e1; margin-bottom: 8px;">Cooking Instructions</h5>
                <ol class="detail-instructions-list">
                    ${instructions.map(step => `<li>${step}</li>`).join('')}
                </ol>
            </div>

            <div class="modal-footer" style="border-top: 1px solid rgba(255, 255, 255, 0.1); padding-top: 15px;">
                <button class="btn btn-secondary" id="btn-gen-dismiss">Dismiss</button>
                <button class="btn btn-purple" id="btn-gen-save">💾 Save to My Recipes</button>
            </div>
        `;

        document.getElementById("btn-gen-dismiss").addEventListener("click", () => {
            document.getElementById("generator-modal").classList.remove("show");
        });

        document.getElementById("btn-gen-save").addEventListener("click", () => {
            AppStore.addCustomRecipe(generatedRecipe);
            alert(`Recipe "${name}" has been saved to your collection!`);
            document.getElementById("generator-modal").classList.remove("show");
            render();
        });

        output.style.display = "block";
    }

    render();
}
