// shopping.js - Shopping List View Manager
import { AppStore } from './state.js';

export function initShopping(container) {
    function render() {
        const state = AppStore.state;
        const shoppingList = state.shoppingList;
        const budget = state.budget;

        // Group items by category
        const groupedItems = {};
        shoppingList.forEach(item => {
            if (!groupedItems[item.category]) {
                groupedItems[item.category] = [];
            }
            groupedItems[item.category].push(item);
        });

        // Compute total shopping costs
        let checkedTotal = 0;
        let uncheckedTotal = 0;
        let grandTotal = 0;

        shoppingList.forEach(item => {
            const cost = item.quantity * item.estimatedPrice;
            grandTotal += cost;
            if (item.checked) {
                checkedTotal += cost;
            } else {
                uncheckedTotal += cost;
            }
        });

        const remainingBudget = budget.limit - budget.spentThisMonth;
        const budgetExceeded = uncheckedTotal > remainingBudget;

        const categories = ["Produce", "Dairy & Eggs", "Meat & Seafood", "Bakery", "Pantry", "Frozen", "Other"];

        container.innerHTML = `
            <div class="view-header">
                <div>
                    <h2>Shopping List</h2>
                    <p class="subtitle">Organize your shopping trip and estimate costs prior to purchase.</p>
                </div>
                <div class="header-actions">
                    <button class="btn btn-secondary" id="btn-clear-checked">🗑️ Clear Checked</button>
                    <button class="btn btn-secondary" id="btn-clear-all">🗑️ Clear All</button>
                    <button class="btn btn-primary" id="btn-add-shop-item">＋ Add Item</button>
                </div>
            </div>

            <!-- Cost Analytics Dashboard -->
            <div class="shopping-analytics-grid">
                <div class="glass-panel stats-card">
                    <span class="stats-icon">🛒</span>
                    <div>
                        <div class="stats-num">$${grandTotal.toFixed(2)}</div>
                        <div class="stats-label">Grand Total Cost</div>
                    </div>
                </div>
                <div class="glass-panel stats-card">
                    <span class="stats-icon text-success">✅</span>
                    <div>
                        <div class="stats-num">$${checkedTotal.toFixed(2)}</div>
                        <div class="stats-label">Checked Items Cost</div>
                    </div>
                </div>
                <div class="glass-panel stats-card ${budgetExceeded ? 'border-danger' : ''}">
                    <span class="stats-icon ${budgetExceeded ? 'text-danger' : 'text-warning'}">💰</span>
                    <div>
                        <div class="stats-num ${budgetExceeded ? 'text-danger' : ''}">$${remainingBudget.toFixed(2)}</div>
                        <div class="stats-label">Remaining Budget</div>
                    </div>
                </div>
            </div>

            ${budgetExceeded ? `
                <div class="alert alert-danger" style="margin-bottom: 20px;">
                    <span class="alert-icon">⚠️</span>
                    <div class="alert-content">
                        <strong>Budget Warning:</strong> Your pending shopping items ($${uncheckedTotal.toFixed(2)}) exceed your remaining budget ($${remainingBudget.toFixed(2)}) by <strong>$${(uncheckedTotal - remainingBudget).toFixed(2)}</strong>.
                    </div>
                </div>
            ` : ''}

            <!-- Checked checkout bar -->
            ${checkedTotal > 0 ? `
                <div class="checkout-bar glass-panel animate-fade-in">
                    <div>
                        <span>Selected items total: <strong>$${checkedTotal.toFixed(2)}</strong></span>
                    </div>
                    <button class="btn btn-success" id="btn-checkout">
                        Complete Checkout & Add to Pantry
                    </button>
                </div>
            ` : ''}

            <!-- Shopping Categories & Lists -->
            <div class="shopping-list-container">
                ${shoppingList.length === 0 ? `
                    <div class="glass-panel empty-state" style="padding: 60px 20px;">
                        <span class="empty-state-icon">📝</span>
                        <h3>Your shopping list is empty!</h3>
                        <p>Items added from recipes, pantry low-stock alerts, or manually will appear here.</p>
                        <button class="btn btn-primary" id="btn-empty-add-item" style="margin-top: 15px;">Add First Item</button>
                    </div>
                ` : Object.keys(groupedItems).map(category => `
                    <div class="glass-panel category-group">
                        <h3 class="category-group-header">${category}</h3>
                        <div class="shopping-items-list">
                            ${groupedItems[category].map(item => `
                                <div class="shopping-item-row ${item.checked ? 'checked' : ''}" data-id="${item.id}">
                                    <div class="shopping-item-left">
                                        <label class="checkbox-container">
                                            <input type="checkbox" class="shop-checkbox" data-id="${item.id}" ${item.checked ? 'checked' : ''}>
                                            <span class="checkmark"></span>
                                        </label>
                                        <span class="shop-item-name">${item.name}</span>
                                    </div>
                                    <div class="shopping-item-right">
                                        <div class="shop-numeric-inputs">
                                            <div class="qty-field">
                                                <input type="number" class="shop-input-qty" data-id="${item.id}" min="0.1" step="any" value="${item.quantity}">
                                                <span class="shop-unit">${item.unit}</span>
                                            </div>
                                            <div class="price-field">
                                                <span class="price-symbol">$</span>
                                                <input type="number" class="shop-input-price" data-id="${item.id}" min="0" step="0.01" value="${item.estimatedPrice.toFixed(2)}">
                                            </div>
                                        </div>
                                        <div class="shop-subtotal">
                                            $${(item.quantity * item.estimatedPrice).toFixed(2)}
                                        </div>
                                        <button class="btn-delete-shop" data-id="${item.id}" title="Remove item">×</button>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `).join('')}
            </div>

            <!-- Add Shopping Item Modal -->
            <div id="shopping-modal" class="modal">
                <div class="modal-content glass-panel">
                    <div class="modal-header">
                        <h3>Add Shopping Item</h3>
                        <button class="modal-close" id="shopping-modal-close">×</button>
                    </div>
                    <form id="shopping-form" class="modal-form">
                        <div class="form-group">
                            <label for="shop-name">Item Name</label>
                            <input type="text" id="shop-name" required placeholder="e.g. Avocado, Whole Milk" class="form-input">
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label for="shop-category">Category</label>
                                <select id="shop-category" required class="form-input">
                                    ${categories.map(cat => `<option value="${cat}">${cat}</option>`).join('')}
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="shop-price">Estimated Price ($)</label>
                                <input type="number" id="shop-price" min="0" step="0.01" value="1.99" required class="form-input">
                            </div>
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label for="shop-qty">Quantity</label>
                                <input type="number" id="shop-qty" min="0.1" step="any" value="1" required class="form-input">
                            </div>
                            <div class="form-group">
                                <label for="shop-unit">Unit</label>
                                <input type="text" id="shop-unit" placeholder="pcs, g, can, bag" value="pcs" required class="form-input">
                            </div>
                        </div>

                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" id="btn-shop-cancel">Cancel</button>
                            <button type="submit" class="btn btn-primary">Add to List</button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        // Wire Event Listeners
        const btnAdd = document.getElementById("btn-add-shop-item");
        if (btnAdd) btnAdd.addEventListener("click", openModal);

        const btnEmptyAdd = document.getElementById("btn-empty-add-item");
        if (btnEmptyAdd) btnEmptyAdd.addEventListener("click", openModal);

        const modalClose = document.getElementById("shopping-modal-close");
        if (modalClose) modalClose.addEventListener("click", closeModal);

        const btnCancel = document.getElementById("btn-shop-cancel");
        if (btnCancel) btnCancel.addEventListener("click", closeModal);

        const form = document.getElementById("shopping-form");
        if (form) form.addEventListener("submit", addShoppingItem);

        const btnClearChecked = document.getElementById("btn-clear-checked");
        if (btnClearChecked) btnClearChecked.addEventListener("click", clearCheckedItems);

        const btnClearAll = document.getElementById("btn-clear-all");
        if (btnClearAll) btnClearAll.addEventListener("click", clearAllItems);

        const btnCheckout = document.getElementById("btn-checkout");
        if (btnCheckout) btnCheckout.addEventListener("click", checkoutItems);

        // Checkbox events
        container.querySelectorAll(".shop-checkbox").forEach(chk => {
            chk.addEventListener("change", handleCheckboxChange);
        });

        // Delete events
        container.querySelectorAll(".btn-delete-shop").forEach(btn => {
            btn.addEventListener("click", handleDeleteClick);
        });

        // Inline inputs
        container.querySelectorAll(".shop-input-qty").forEach(input => {
            input.addEventListener("change", handleQtyChange);
        });
        container.querySelectorAll(".shop-input-price").forEach(input => {
            input.addEventListener("change", handlePriceChange);
        });
    }

    function openModal() {
        document.getElementById("shopping-modal").classList.add("show");
    }

    function closeModal() {
        document.getElementById("shopping-modal").classList.remove("show");
    }

    function addShoppingItem(e) {
        e.preventDefault();
        const name = document.getElementById("shop-name").value;
        const category = document.getElementById("shop-category").value;
        const estimatedPrice = parseFloat(document.getElementById("shop-price").value);
        const quantity = parseFloat(document.getElementById("shop-qty").value);
        const unit = document.getElementById("shop-unit").value;

        AppStore.addShoppingItem({ name, category, estimatedPrice, quantity, unit });
        closeModal();
        render();
    }

    function handleCheckboxChange(e) {
        const id = e.target.dataset.id;
        AppStore.toggleShoppingItem(id);
        render();
    }

    function handleDeleteClick(e) {
        const id = e.target.dataset.id;
        AppStore.deleteShoppingItem(id);
        render();
    }

    function handleQtyChange(e) {
        const id = e.target.dataset.id;
        const quantity = parseFloat(e.target.value) || 1;
        AppStore.updateShoppingItem(id, { quantity });
        render();
    }

    function handlePriceChange(e) {
        const id = e.target.dataset.id;
        const estimatedPrice = parseFloat(e.target.value) || 0;
        AppStore.updateShoppingItem(id, { estimatedPrice });
        render();
    }

    function clearCheckedItems() {
        if (confirm("Are you sure you want to clear all checked items?")) {
            AppStore.clearCheckedShopping();
            render();
        }
    }

    function clearAllItems() {
        if (confirm("Are you sure you want to clear the entire shopping list?")) {
            AppStore.clearAllShopping();
            render();
        }
    }

    function checkoutItems() {
        const checkedCount = AppStore.state.shoppingList.filter(item => item.checked).length;
        if (checkedCount === 0) return;

        if (confirm(`Checkout ${checkedCount} item(s)? This will add them to your pantry stock and record the expenses.`)) {
            AppStore.checkoutPurchasedItems();
            render();
        }
    }

    // Initial render
    render();
}
