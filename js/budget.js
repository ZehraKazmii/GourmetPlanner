// budget.js - Budget Tracker & Visualizations Manager
import { AppStore } from './state.js';

export function initBudget(container) {
    function render() {
        const state = AppStore.state;
        const budget = state.budget;
        const shoppingList = state.shoppingList;

        const limit = budget.limit;
        const spent = budget.spentThisMonth;
        
        // Calculate pending costs
        let pending = 0;
        shoppingList.forEach(item => {
            if (!item.checked) {
                pending += (item.quantity * item.estimatedPrice);
            }
        });

        const totalProjected = spent + pending;
        const remaining = Math.max(0, limit - spent);
        const percentSpent = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
        const percentProjected = limit > 0 ? Math.min(100, Math.round((totalProjected / limit) * 100)) : 0;

        // Calculate Category Breakdown based on Shopping List & Pantry purchases
        // For simplicity, we calculate from the current Shopping list + historical mock categories
        const categoryCost = {
            "Produce": 15.50,
            "Dairy & Eggs": 18.20,
            "Meat & Seafood": 32.99,
            "Bakery": 6.50,
            "Pantry": 12.31,
            "Other": 0
        };

        // Add current shopping list costs to the category distribution
        shoppingList.forEach(item => {
            const cost = item.quantity * item.estimatedPrice;
            const cat = item.category === "Dairy & Eggs" || item.category === "Produce" || item.category === "Meat & Seafood" || item.category === "Bakery" || item.category === "Pantry" ? item.category : "Other";
            categoryCost[cat] = (categoryCost[cat] || 0) + cost;
        });

        const totalCatCost = Object.values(categoryCost).reduce((a, b) => a + b, 0) || 1;

        // SVG ring setup
        const radius = 80;
        const circumference = 2 * Math.PI * radius;
        const strokeDashoffset = circumference - (percentSpent / 100) * circumference;

        // Gauge color
        let gaugeColor = '#10b981'; // green
        if (percentSpent > 90) gaugeColor = '#ef4444'; // red
        else if (percentSpent > 70) gaugeColor = '#f59e0b'; // amber

        container.innerHTML = `
            <div class="view-header">
                <div>
                    <h2>Budget Estimator & Tracker</h2>
                    <p class="subtitle">Set your limit boundaries, analyze purchases, and monitor visual cost distributions.</p>
                </div>
            </div>

            <div class="budget-layout">
                <!-- Visual Circle Gauge & Config -->
                <div class="glass-panel budget-card main-budget-card">
                    <div class="budget-gauge-wrapper">
                        <svg class="gauge-svg" width="200" height="200" viewBox="0 0 200 200">
                            <circle class="gauge-track" cx="100" cy="100" r="${radius}" stroke="#1e293b" stroke-width="16" fill="transparent"/>
                            <circle class="gauge-fill" cx="100" cy="100" r="${radius}" 
                                stroke="${gaugeColor}" stroke-width="16" fill="transparent"
                                stroke-dasharray="${circumference}" 
                                stroke-dashoffset="${strokeDashoffset}"
                                stroke-linecap="round"
                                transform="rotate(-90 100 100)"/>
                        </svg>
                        <div class="gauge-center-text">
                            <span class="gauge-percent">${percentSpent}%</span>
                            <span class="gauge-label">Spent</span>
                        </div>
                    </div>

                    <div class="budget-quick-details">
                        <div class="budget-stat-row">
                            <span>Monthly Budget Limit:</span>
                            <strong id="display-limit">$${limit.toFixed(2)}</strong>
                        </div>
                        <div class="budget-stat-row">
                            <span>Amount Spent:</span>
                            <strong class="text-success">$${spent.toFixed(2)}</strong>
                        </div>
                        <div class="budget-stat-row">
                            <span>Remaining Balance:</span>
                            <strong class="${remaining <= 0 ? 'text-danger' : 'text-success'}">$${remaining.toFixed(2)}</strong>
                        </div>
                        <div class="budget-stat-row border-top">
                            <span>Pending Shopping items:</span>
                            <strong class="text-warning">$${pending.toFixed(2)}</strong>
                        </div>
                        <div class="budget-stat-row">
                            <span>Projected Total:</span>
                            <strong>$${totalProjected.toFixed(2)}</strong>
                        </div>
                    </div>

                    <!-- Config limit inputs -->
                    <div class="budget-config-form">
                        <div class="form-group">
                            <label for="input-budget-limit">Set Monthly Budget Limit ($)</label>
                            <div class="input-action-row">
                                <input type="number" id="input-budget-limit" class="form-input" min="0" step="10" value="${limit.toFixed(2)}">
                                <button class="btn btn-primary" id="btn-save-limit">Save</button>
                            </div>
                        </div>
                        <button class="btn btn-secondary btn-full" id="btn-reset-spent">Reset Spent Counter</button>
                    </div>
                </div>

                <!-- Category Visual Breakdown Chart -->
                <div class="glass-panel budget-card category-breakdown-card">
                    <h3 style="margin-bottom: 20px;">Category Distribution</h3>
                    <div class="category-bars-container">
                        ${Object.keys(categoryCost).map(cat => {
                            const cost = categoryCost[cat];
                            const catPercent = Math.round((cost / totalCatCost) * 100);
                            return `
                                <div class="category-bar-row">
                                    <div class="category-bar-label">
                                        <span>${cat}</span>
                                        <strong>$${cost.toFixed(2)} (${catPercent}%)</strong>
                                    </div>
                                    <div class="category-bar-track">
                                        <div class="category-bar-fill bar-${cat.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-')}" style="width: ${catPercent}%"></div>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>

                    <div class="budget-insights glass-panel" style="margin-top: 25px; border: 1px solid rgba(255, 255, 255, 0.05); background: rgba(255,255,255,0.01);">
                        <h5>💡 Smart Insights</h5>
                        <p style="font-size: 0.85rem; color: #94a3b8; margin-top: 5px; line-height: 1.4;">
                            ${percentSpent > 80 ? 
                                `Your spending has reached ${percentSpent}% of your limit. Consider prioritizing essential items and postponing gourmet recipes to stay within bounds.` :
                                `You've utilized ${percentSpent}% of your monthly limit. Keep cooking from pantry ingredients to maintain healthy savings!`
                            }
                        </p>
                    </div>
                </div>
            </div>
        `;

        // Wire inputs and actions
        document.getElementById("btn-save-limit").addEventListener("click", () => {
            const limitVal = parseFloat(document.getElementById("input-budget-limit").value) || 0;
            AppStore.updateBudgetLimit(limitVal);
            alert(`Budget limit updated to $${limitVal.toFixed(2)}`);
            render();
        });

        document.getElementById("btn-reset-spent").addEventListener("click", () => {
            if (confirm("Reset current spent tracker to $0.00? This cannot be undone.")) {
                AppStore.resetBudgetSpent();
                render();
            }
        });
    }

    render();
}
