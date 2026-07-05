// app.js - Main Application Controller & View Router
import { AppStore } from './js/state.js';
import { initPantry } from './js/pantry.js';
import { initShopping } from './js/shopping.js';
import { initMeals } from './js/meals.js';
import { initRecipes } from './js/recipes.js';
import { initBudget } from './js/budget.js';

document.addEventListener("DOMContentLoaded", () => {
    initApp();
});

function initApp() {
    const mainContent = document.getElementById("main-content");
    const navLinks = document.querySelectorAll(".nav-link");

    // Manage Routing / View Switching
    function navigate(viewName) {
        // Update navigation active state
        navLinks.forEach(link => {
            if (link.dataset.view === viewName) {
                link.classList.add("active");
            } else {
                link.classList.remove("active");
            }
        });

        // Initialize component in main view area
        switch (viewName) {
            case "dashboard":
                renderDashboard(mainContent);
                break;
            case "pantry":
                initPantry(mainContent);
                break;
            case "shopping":
                initShopping(mainContent);
                break;
            case "meals":
                initMeals(mainContent);
                break;
            case "recipes":
                initRecipes(mainContent);
                break;
            case "budget":
                initBudget(mainContent);
                break;
            default:
                renderDashboard(mainContent);
        }

        // Save active route to hash
        window.location.hash = viewName;
    }

    // Bind navigation click listeners
    navLinks.forEach(link => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            const view = link.dataset.view;
            navigate(view);
        });
    });

    // Check URL Hash for initial route
    const initialView = window.location.hash.replace("#", "") || "dashboard";
    navigate(initialView);

    // Dynamic state subscription to update overall dashboard warning indicators
    AppStore.subscribe((state) => {
        updateNavbarNotifications(state);
    });

    // Initial Navbar notifications setup
    updateNavbarNotifications(AppStore.state);
}

function updateNavbarNotifications(state) {
    const today = new Date();
    const threeDays = new Date();
    threeDays.setDate(today.getDate() + 3);

    // Count pantry warnings
    const lowStock = state.pantry.filter(i => i.status === 'low').length;
    const expiredOrSoon = state.pantry.filter(i => {
        if (!i.expiryDate) return false;
        const exp = new Date(i.expiryDate);
        return exp <= threeDays;
    }).length;

    // Count remaining shopping items
    const shoppingCount = state.shoppingList.filter(i => !i.checked).length;

    // Badges update
    const pantryBadge = document.getElementById("badge-pantry");
    if (pantryBadge) {
        const warnings = lowStock + expiredOrSoon;
        if (warnings > 0) {
            pantryBadge.textContent = warnings;
            pantryBadge.style.display = "inline-flex";
        } else {
            pantryBadge.style.display = "none";
        }
    }

    const shopBadge = document.getElementById("badge-shopping");
    if (shopBadge) {
        if (shoppingCount > 0) {
            shopBadge.textContent = shoppingCount;
            shopBadge.style.display = "inline-flex";
        } else {
            shopBadge.style.display = "none";
        }
    }
}

function renderDashboard(container) {
    const state = AppStore.state;
    const pantry = state.pantry;
    const shoppingList = state.shoppingList;
    const budget = state.budget;
    const mealPlan = state.mealPlan;
    const recipes = state.recipes;

    // Get current day of week
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const todayDayName = days[new Date().getDay()];

    // Today's meal plan list
    const todaysMeals = mealPlan[todayDayName] || {};
    const mealTypes = ["Breakfast", "Lunch", "Dinner", "Snack"];

    // Expiration details
    const today = new Date();
    const threeDays = new Date();
    threeDays.setDate(today.getDate() + 3);
    const expiredCount = pantry.filter(i => i.expiryDate && new Date(i.expiryDate) <= today).length;
    const expiringSoonCount = pantry.filter(i => i.expiryDate && new Date(i.expiryDate) > today && new Date(i.expiryDate) <= threeDays).length;
    const lowStockCount = pantry.filter(i => i.status === 'low').length;

    // Shopping progress details
    const uncheckedShopping = shoppingList.filter(i => !i.checked);
    const totalShoppingCost = uncheckedShopping.reduce((sum, item) => sum + (item.quantity * item.estimatedPrice), 0);

    // Budget utilization percent
    const budgetPercent = budget.limit > 0 ? Math.min(100, Math.round((budget.spentThisMonth / budget.limit) * 100)) : 0;
    const budgetRemaining = Math.max(0, budget.limit - budget.spentThisMonth);

    container.innerHTML = `
        <div class="view-header">
            <div>
                <h2>Welcome back to Grocery Planner! 🍏</h2>
                <p class="subtitle">Here is a summary of your pantry health, today's meal schedule, and current expenses.</p>
            </div>
        </div>

        <!-- Dashboard Summary Grid -->
        <div class="dashboard-grid">
            
            <!-- Left Side: Health metrics -->
            <div class="dashboard-col">
                
                <!-- Pantry Overview Card -->
                <div class="glass-panel dash-card dash-pantry-health">
                    <h3>Pantry Stock Health</h3>
                    <div class="dash-pantry-indicators">
                        <div class="indicator-box border-danger">
                            <span class="indicator-icon text-danger">⚠️</span>
                            <span class="indicator-number">${expiredCount}</span>
                            <span class="indicator-label">Expired Items</span>
                        </div>
                        <div class="indicator-box border-warning">
                            <span class="indicator-icon text-warning">🔔</span>
                            <span class="indicator-number">${expiringSoonCount}</span>
                            <span class="indicator-label">Expiring Soon</span>
                        </div>
                        <div class="indicator-box border-primary">
                            <span class="indicator-icon text-primary">🥫</span>
                            <span class="indicator-number">${lowStockCount}</span>
                            <span class="indicator-label">Low In Stock</span>
                        </div>
                    </div>
                    <div class="dash-card-footer">
                        <button class="btn btn-secondary btn-full" id="dash-goto-pantry">Manage Inventory</button>
                    </div>
                </div>

                <!-- Budget Summary Card -->
                <div class="glass-panel dash-card dash-budget-status">
                    <h3>Monthly Budget Monitor</h3>
                    <div class="dash-budget-progress-wrapper">
                        <div class="dash-progress-headers">
                            <span>Spent: <strong>$${budget.spentThisMonth.toFixed(2)}</strong></span>
                            <span>Limit: $${budget.limit.toFixed(2)}</span>
                        </div>
                        <div class="dash-progress-bar-bg">
                            <div class="dash-progress-bar-fill ${budgetPercent > 90 ? 'bg-danger' : (budgetPercent > 70 ? 'bg-warning' : 'bg-success')}" style="width: ${budgetPercent}%"></div>
                        </div>
                        <div class="dash-budget-info-labels">
                            <span>Remaining: <strong class="text-success">$${budgetRemaining.toFixed(2)}</strong></span>
                            <span>${budgetPercent}% utilized</span>
                        </div>
                    </div>
                    <div class="dash-card-footer">
                        <button class="btn btn-secondary btn-full" id="dash-goto-budget">Review Budget details</button>
                    </div>
                </div>
            </div>

            <!-- Right Side: Schedules -->
            <div class="dashboard-col">
                
                <!-- Today's Meal Plan Card -->
                <div class="glass-panel dash-card dash-today-meals">
                    <div class="dash-meals-header">
                        <h3>Today's Meals (${todayDayName})</h3>
                        <span class="day-badge">Today</span>
                    </div>
                    <div class="dash-meals-list">
                        ${mealTypes.map(type => {
                            const mealVal = todaysMeals[type] || '';
                            const isRecipe = mealVal.startsWith('rec-');
                            const recipe = isRecipe ? recipes.find(r => r.id === mealVal) : null;
                            const displayName = recipe ? recipe.name : (mealVal || 'Not Planned');
                            const emoji = recipe ? recipe.image : '🍽️';

                            return `
                                <div class="dash-meal-item">
                                    <div class="dash-meal-type">${type}</div>
                                    <div class="dash-meal-details ${recipe ? 'recipe' : (mealVal ? 'custom' : 'empty')}">
                                        <span class="dash-meal-emoji">${emoji}</span>
                                        <span class="dash-meal-name">${displayName}</span>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                    <div class="dash-card-footer">
                        <button class="btn btn-secondary btn-full" id="dash-goto-meals">Edit Weekly Schedule</button>
                    </div>
                </div>

                <!-- Quick Shopping summary -->
                <div class="glass-panel dash-card dash-shopping-summary">
                    <h3>Shopping List Summary</h3>
                    <div class="dash-shopping-details">
                        <div class="dash-shop-stat">
                            <span class="num">${uncheckedShopping.length}</span>
                            <span class="lbl">Pending Items</span>
                        </div>
                        <div class="dash-shop-stat">
                            <span class="num">$${totalShoppingCost.toFixed(2)}</span>
                            <span class="lbl">Estimated Total</span>
                        </div>
                    </div>
                    <div class="dash-card-footer">
                        <button class="btn btn-primary btn-full" id="dash-goto-shopping">Go to Shopping List</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Wire Go-to button actions
    document.getElementById("dash-goto-pantry").addEventListener("click", () => document.querySelector(".nav-link[data-view='pantry']").click());
    document.getElementById("dash-goto-budget").addEventListener("click", () => document.querySelector(".nav-link[data-view='budget']").click());
    document.getElementById("dash-goto-meals").addEventListener("click", () => document.querySelector(".nav-link[data-view='meals']").click());
    document.getElementById("dash-goto-shopping").addEventListener("click", () => document.querySelector(".nav-link[data-view='shopping']").click());
}
