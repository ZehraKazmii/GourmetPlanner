// pantry.js - Pantry Inventory View Manager
import { AppStore } from './state.js';

export function initPantry(container) {
    function render() {
        const state = AppStore.state;
        const pantryItems = state.pantry;
        
        // Calculate expiring items count
        const today = new Date();
        const threeDaysFromNow = new Date();
        threeDaysFromNow.setDate(today.getDate() + 3);

        const expiringSoon = pantryItems.filter(item => {
            if (!item.expiryDate) return false;
            const exp = new Date(item.expiryDate);
            return exp > today && exp <= threeDaysFromNow;
        });

        const expired = pantryItems.filter(item => {
            if (!item.expiryDate) return false;
            const exp = new Date(item.expiryDate);
            return exp <= today;
        });

        const lowStock = pantryItems.filter(item => item.status === 'low');

        // Categories list
        const categories = ["Produce", "Dairy & Eggs", "Meat & Seafood", "Bakery", "Pantry", "Frozen", "Other"];

        container.innerHTML = `
            <div class="view-header">
                <div>
                    <h2>Pantry Inventory</h2>
                    <p class="subtitle">Track your stock levels, item expirations, and replenish timely.</p>
                </div>
                <button class="btn btn-primary" id="btn-add-pantry">
                    <span class="icon">＋</span> Add Pantry Item
                </button>
            </div>

            <!-- Dashboard alert banners -->
            ${expiringSoon.length > 0 || expired.length > 0 || lowStock.length > 0 ? `
                <div class="alerts-container">
                    ${expired.length > 0 ? `
                        <div class="alert alert-danger">
                            <span class="alert-icon">⚠️</span>
                            <div class="alert-content">
                                <strong>Expired Items Alert:</strong> You have ${expired.length} item(s) that have expired. Consider discarding or replacing them.
                            </div>
                        </div>
                    ` : ''}
                    ${expiringSoon.length > 0 ? `
                        <div class="alert alert-warning">
                            <span class="alert-icon">🔔</span>
                            <div class="alert-content">
                                <strong>Expiring Soon:</strong> ${expiringSoon.length} item(s) will expire in the next 3 days. Use them in your upcoming meal plan!
                            </div>
                        </div>
                    ` : ''}
                </div>
            ` : ''}

            <!-- Filter and search bar -->
            <div class="pantry-controls glass-panel">
                <div class="search-input-wrapper">
                    <span class="search-icon">🔍</span>
                    <input type="text" id="pantry-search" placeholder="Search pantry items..." class="form-input">
                </div>
                <div class="filters-wrapper">
                    <select id="pantry-filter-category" class="form-input select-input">
                        <option value="">All Categories</option>
                        ${categories.map(cat => `<option value="${cat}">${cat}</option>`).join('')}
                    </select>
                    <select id="pantry-filter-stock" class="form-input select-input">
                        <option value="">All Stock Levels</option>
                        <option value="high">High Stock</option>
                        <option value="medium">Medium Stock</option>
                        <option value="low">Low Stock</option>
                    </select>
                </div>
            </div>

            <!-- Pantry Table / Grid -->
            <div class="glass-panel pantry-table-wrapper">
                <table class="pantry-table">
                    <thead>
                        <tr>
                            <th>Item Name</th>
                            <th>Category</th>
                            <th>Current Stock</th>
                            <th>Status</th>
                            <th>Expiration Date</th>
                            <th class="actions-header">Actions</th>
                        </tr>
                    </thead>
                    <tbody id="pantry-list-body">
                        <!-- Dynamic items -->
                    </tbody>
                </table>
            </div>

            <!-- Add/Edit Modal (hidden by default) -->
            <div id="pantry-modal" class="modal">
                <div class="modal-content glass-panel">
                    <div class="modal-header">
                        <h3 id="pantry-modal-title">Add Pantry Item</h3>
                        <button class="modal-close" id="pantry-modal-close">×</button>
                    </div>
                    <form id="pantry-form" class="modal-form">
                        <input type="hidden" id="pantry-item-id">
                        
                        <div class="form-group">
                            <label for="pantry-name">Item Name</label>
                            <input type="text" id="pantry-name" required placeholder="e.g. Milk, Spinach, Chicken" class="form-input">
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label for="pantry-category">Category</label>
                                <select id="pantry-category" required class="form-input">
                                    ${categories.map(cat => `<option value="${cat}">${cat}</option>`).join('')}
                                </select>
                            </div>
                            <div class="form-group">
                                <label for="pantry-expiry">Expiration Date</label>
                                <input type="date" id="pantry-expiry" class="form-input">
                            </div>
                        </div>

                        <div class="form-row">
                            <div class="form-group">
                                <label for="pantry-qty">Quantity</label>
                                <input type="number" id="pantry-qty" min="0" step="any" required value="1" class="form-input">
                            </div>
                            <div class="form-group">
                                <label for="pantry-unit">Unit</label>
                                <input type="text" id="pantry-unit" placeholder="e.g. pcs, g, loaf, can" required value="pcs" class="form-input">
                            </div>
                        </div>

                        <div class="form-group">
                            <label>Stock Level Status</label>
                            <div class="stock-status-options">
                                <label class="radio-label">
                                    <input type="radio" name="pantry-status" value="high" checked>
                                    <span class="status-pill status-high">High</span>
                                </label>
                                <label class="radio-label">
                                    <input type="radio" name="pantry-status" value="medium">
                                    <span class="status-pill status-medium">Medium</span>
                                </label>
                                <label class="radio-label">
                                    <input type="radio" name="pantry-status" value="low">
                                    <span class="status-pill status-low">Low</span>
                                </label>
                            </div>
                        </div>

                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" id="btn-pantry-cancel">Cancel</button>
                            <button type="submit" class="btn btn-primary" id="btn-pantry-submit">Save Item</button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        // Event hooks
        document.getElementById("btn-add-pantry").addEventListener("click", () => openModal());
        document.getElementById("pantry-modal-close").addEventListener("click", closeModal);
        document.getElementById("btn-pantry-cancel").addEventListener("click", closeModal);
        document.getElementById("pantry-form").addEventListener("submit", savePantryItem);
        
        document.getElementById("pantry-search").addEventListener("input", filterPantryList);
        document.getElementById("pantry-filter-category").addEventListener("change", filterPantryList);
        document.getElementById("pantry-filter-stock").addEventListener("change", filterPantryList);

        // Populate table first time
        renderList(pantryItems);
    }

    function renderList(items) {
        const tbody = document.getElementById("pantry-list-body");
        if (!tbody) return;

        if (items.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="table-empty">
                        <div class="empty-state">
                            <span class="empty-state-icon">🥫</span>
                            <p>No pantry items found. Add items to your inventory to start tracking.</p>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = items.map(item => {
            const isExpired = item.expiryDate && new Date(item.expiryDate) <= new Date();
            const formatExpiry = item.expiryDate ? new Date(item.expiryDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A';
            
            return `
                <tr class="pantry-item-row" data-id="${item.id}">
                    <td><strong>${item.name}</strong></td>
                    <td><span class="category-tag">${item.category}</span></td>
                    <td>
                        <div class="qty-adjuster">
                            <button class="qty-btn btn-minus" data-id="${item.id}">−</button>
                            <span class="qty-value">${item.quantity} ${item.unit}</span>
                            <button class="qty-btn btn-plus" data-id="${item.id}">＋</button>
                        </div>
                    </td>
                    <td>
                        <span class="status-pill status-${item.status}">${item.status.toUpperCase()}</span>
                    </td>
                    <td>
                        <span class="expiry-badge ${isExpired ? 'expired' : ''}">
                            ${formatExpiry}
                        </span>
                    </td>
                    <td>
                        <div class="action-buttons">
                            ${item.status === 'low' ? `
                                <button class="btn btn-icon btn-add-shopping" data-id="${item.id}" title="Add to shopping list">
                                    🛒 Add to List
                                </button>
                            ` : ''}
                            <button class="btn btn-icon btn-edit" data-id="${item.id}" title="Edit item">✏️</button>
                            <button class="btn btn-icon btn-delete" data-id="${item.id}" title="Delete item">🗑️</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');

        // Wire list actions
        tbody.querySelectorAll('.qty-btn').forEach(btn => {
            btn.addEventListener('click', handleQuantityChange);
        });

        tbody.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', handleEditClick);
        });

        tbody.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', handleDeleteClick);
        });

        tbody.querySelectorAll('.btn-add-shopping').forEach(btn => {
            btn.addEventListener('click', handleAddToShoppingClick);
        });
    }

    function filterPantryList() {
        const search = document.getElementById("pantry-search").value.toLowerCase();
        const catFilter = document.getElementById("pantry-filter-category").value;
        const stockFilter = document.getElementById("pantry-filter-stock").value;

        const filtered = AppStore.state.pantry.filter(item => {
            const matchesSearch = item.name.toLowerCase().includes(search);
            const matchesCategory = !catFilter || item.category === catFilter;
            const matchesStock = !stockFilter || item.status === stockFilter;
            return matchesSearch && matchesCategory && matchesStock;
        });

        renderList(filtered);
    }

    function handleQuantityChange(e) {
        const id = e.target.dataset.id;
        const isPlus = e.target.classList.contains('btn-plus');
        const item = AppStore.state.pantry.find(p => p.id === id);
        if (!item) return;

        let newQty = isPlus ? item.quantity + 1 : item.quantity - 1;
        if (newQty < 0) newQty = 0;

        // Auto-update status based on qty threshold
        let newStatus = item.status;
        if (newQty === 0) newStatus = 'low';
        else if (newQty > 5) newStatus = 'high';
        else if (newQty > 2) newStatus = 'medium';
        else newStatus = 'low';

        AppStore.updatePantryItem(id, { quantity: newQty, status: newStatus });
        render();
    }

    function handleAddToShoppingClick(e) {
        const id = e.target.dataset.id;
        const item = AppStore.state.pantry.find(p => p.id === id);
        if (!item) return;

        // Check if already in shopping list to prevent duplicates
        const existing = AppStore.state.shoppingList.find(s => s.name.toLowerCase() === item.name.toLowerCase() && !s.checked);
        if (!existing) {
            AppStore.addShoppingItem({
                name: item.name,
                category: item.category,
                quantity: item.quantity === 0 ? 1 : item.quantity,
                unit: item.unit,
                estimatedPrice: AppStore.guessPrice(item.name)
            });
            alert(`Added "${item.name}" to your shopping list!`);
        } else {
            alert(`"${item.name}" is already in your shopping list.`);
        }
    }

    function handleEditClick(e) {
        const id = e.target.dataset.id;
        const item = AppStore.state.pantry.find(p => p.id === id);
        if (!item) return;

        openModal(item);
    }

    function handleDeleteClick(e) {
        const id = e.target.dataset.id;
        const item = AppStore.state.pantry.find(p => p.id === id);
        if (!item) return;

        if (confirm(`Are you sure you want to delete "${item.name}" from your pantry?`)) {
            AppStore.deletePantryItem(id);
            render();
        }
    }

    function openModal(item = null) {
        const modal = document.getElementById("pantry-modal");
        const form = document.getElementById("pantry-form");
        const title = document.getElementById("pantry-modal-title");
        const submitBtn = document.getElementById("btn-pantry-submit");
        
        form.reset();
        
        if (item) {
            title.textContent = "Edit Pantry Item";
            submitBtn.textContent = "Update Item";
            document.getElementById("pantry-item-id").value = item.id;
            document.getElementById("pantry-name").value = item.name;
            document.getElementById("pantry-category").value = item.category;
            document.getElementById("pantry-qty").value = item.quantity;
            document.getElementById("pantry-unit").value = item.unit;
            document.getElementById("pantry-expiry").value = item.expiryDate || '';
            
            // Set status radio
            const radios = document.getElementsByName("pantry-status");
            for (let r of radios) {
                if (r.value === item.status) r.checked = true;
            }
        } else {
            title.textContent = "Add Pantry Item";
            submitBtn.textContent = "Add Item";
            document.getElementById("pantry-item-id").value = "";
        }
        
        modal.classList.add("show");
    }

    function closeModal() {
        document.getElementById("pantry-modal").classList.remove("show");
    }

    function savePantryItem(e) {
        e.preventDefault();
        
        const id = document.getElementById("pantry-item-id").value;
        const name = document.getElementById("pantry-name").value;
        const category = document.getElementById("pantry-category").value;
        const quantity = parseFloat(document.getElementById("pantry-qty").value);
        const unit = document.getElementById("pantry-unit").value;
        const expiryDate = document.getElementById("pantry-expiry").value || null;
        
        // Find checked status
        const statusRadios = document.getElementsByName("pantry-status");
        let status = "high";
        for (let r of statusRadios) {
            if (r.checked) status = r.value;
        }

        const data = { name, category, quantity, unit, expiryDate, status };

        if (id) {
            AppStore.updatePantryItem(id, data);
        } else {
            AppStore.addPantryItem(data);
        }

        closeModal();
        render();
    }

    // Initialize layout and events
    render();
}
