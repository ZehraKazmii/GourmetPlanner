# GourmetPlanner - Kitchen Inventory, Meals & Budget Suite

GourmetPlanner is a premium, feature-rich Single Page Application (SPA) designed to manage pantry inventories, plan weekly nutrition, construct smart shopping lists with dynamic cost calculations, manage household grocery budgets, and generate custom culinary recipes using a simulated AI compiler.

---

## 📸 Application Flow & Workflow Architecture

The application is built on a unidirectional data-flow model where `AppStore` in `state.js` acts as the single source of truth. Any component modification triggers a state save to `localStorage` and immediately updates all other views.

```mermaid
graph TD
    %% Define Styles
    classDef state fill:#1e293b,stroke:#8b5cf6,stroke-width:2px,color:#fff;
    classDef view fill:#0f172a,stroke:#10b981,stroke-width:1px,color:#cbd5e1;
    classDef flow fill:#1e1b4b,stroke:#f59e0b,stroke-width:1.5px,color:#fbbf24;

    %% Elements
    Store[(AppState State Store <br/> state.js + localStorage)]:::state
    
    Dashboard[📊 Dashboard View]:::view
    Pantry[🥫 Pantry Inventory]:::view
    Shopping[🛒 Shopping List]:::view
    Meals[📅 Weekly Meal Planner]:::view
    Recipes[🍳 Recipe Database & AI]:::view
    Budget[💰 Budget Estimator]:::view

    %% Sub-flows
    LowStock[Low Stock Alert]:::flow
    MealScan[Scan Meal Ingredients]:::flow
    CheckoutFlow[Checkout Purchase Transaction]:::flow

    %% Connections
    Store -->|Syncs UI State| Dashboard
    Store -->|Syncs UI State| Pantry
    Store -->|Syncs UI State| Shopping
    Store -->|Syncs UI State| Meals
    Store -->|Syncs UI State| Recipes
    Store -->|Syncs UI State| Budget

    %% Workflows
    Pantry -->|If stock is Low| LowStock
    LowStock -->|Appends item| Shopping

    Meals -->|Scan scheduled meals| MealScan
    MealScan -->|Fills missing items| Shopping

    Recipes -->|Add ingredients| Shopping
    Recipes -->|Assign to schedule| Meals

    Shopping -->|Check items & complete| CheckoutFlow
    CheckoutFlow -->|1. Increases spent value| Budget
    CheckoutFlow -->|2. Restocks items| Pantry
    CheckoutFlow -->|3. Clears list| Shopping
```

### Core Workflows Explained
1. **Pantry Low-Stock Replenish**: When pantry items fall below a quantity threshold or are manually set to **Low** status, the system triggers alerts on the Dashboard and provides a direct "Add to List" shortcut. Clicking it adds the items to the Shopping List with estimated prices.
2. **Meal Plan Grocery Compiler**: Planning a recipe in the weekly grid updates the planner. Clicking "Get Shopping Ingredients" scans all scheduled recipes for the week, matches the ingredients list against your current Pantry stock, and appends any missing items to the Shopping List automatically.
3. **Shopping Trip & Budget Checkout**: As you check items off your list during a shopping trip, the app estimates the total cost. If unchecked items exceed the remaining budget, a budget warning banner flashes. Once you click "Complete Checkout", the items are wiped from the shopping list, added/merged into your Pantry stock, and the total cost is added to your Monthly Budget spent counter.
4. **Smart AI Recipe Generator**: Select any ingredients currently in your pantry, input dietary requirements (e.g., *Vegan, Low-carb, Gluten-free*), and click "Compile". The system simulates a multi-step AI connection progress bar and compiles a recipe matching your selected stock, which you can save to your database.

---

## 🛠️ Detailed Component Directory Guide

The codebase is organized as a modular front-end architecture:
- **`index.html`**: Root structure containing the sidebar, top statistics bar, view navigation, and component rendering container.
- **`style.css`**: Design system tokens containing fonts (Outfit), custom glassmorphism overlays, color variables, progress bars, responsive grids, and animations.
- **`app.js`**: Client-side router. Listens to navbar navigation clicks, renders the corresponding view function into the main layout container, and updates top-bar notification badges.
- **`js/state.js`**: Application store. Seeds data on first load, saves state modifications, and triggers automatic synchronization back to the browser's local storage.
- **`js/pantry.js`**: Handles stock increments, search/filter fields, expiration trackers, and low-stock additions.
- **`js/shopping.js`**: Builds category grouping layouts, checkboxes, estimated cost equations, and checkout routines.
- **`js/meals.js`**: Manages the weekly grid, assignments popup, and weekly scan compiler.
- **`js/recipes.js`**: Compares ingredients against pantry lists to calculate percentage match scores, renders instruction modals, and houses the AI recipe compiler.
- **`js/budget.js`**: Renders SVG circular spent progress rings, configuration inputs, and categorical bar charts.

---

## 💻 Complete Source Code Reference

For backing up or copying the full application structure, the complete source files are referenced below.

### 1. Main HTML Frame (`index.html`)
```html
<!-- index.html -->
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>GourmetPlanner - Kitchen Inventory, Meals & Budget</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <div class="app-layout">
        <aside class="sidebar glass-panel">
            <div class="brand">
                <span class="brand-logo">🍏</span>
                <div class="brand-text">
                    <h1>GourmetPlanner</h1>
                    <span class="brand-tag">Kitchen Suite</span>
                </div>
            </div>
            <nav class="sidebar-nav">
                <a href="#dashboard" class="nav-link active" data-view="dashboard">📊 Dashboard</a>
                <a href="#pantry" class="nav-link" data-view="pantry">
                    🥫 Pantry Stock <span class="badge" id="badge-pantry" style="display: none;">0</span>
                </a>
                <a href="#shopping" class="nav-link" data-view="shopping">
                    🛒 Shopping List <span class="badge" id="badge-shopping" style="display: none;">0</span>
                </a>
                <a href="#meals" class="nav-link" data-view="meals">📅 Meal Planner</a>
                <a href="#recipes" class="nav-link" data-view="recipes">🍳 Recipes & AI</a>
                <a href="#budget" class="nav-link" data-view="budget">💰 Budget Tracker</a>
            </nav>
        </aside>
        <main class="main-workspace">
            <header class="topbar glass-panel">
                <h3 id="current-date-time">Sunday, July 5, 2026</h3>
                <div class="quick-status-widget">
                    <span>💵 Spent: <strong id="topbar-budget-spent">$0.00</strong></span>
                </div>
            </header>
            <section class="content-viewport" id="main-content"></section>
        </main>
    </div>
    <script type="module" src="app.js"></script>
</body>
</html>
```

### 2. State Store (`js/state.js`)
```javascript
// state.js
// Handles AppStore state, default seed recipes, pantry stocks, shopping list items, and localStorage sync.
// Refer to good/js/state.js for full implementation details.
```

### 3. CSS Stylesheet (`style.css`)
```css
/* style.css */
/* Full design tokens, dark themes, and layout definitions. */
/* Refer to good/style.css for full implementation details. */
```

*(Note: The full implementation files are located in your local project folder under `js/` for clean modular inclusion).*

---

## 🚀 Running and Deploying

### Prerequisites
Make sure you have [Node.js](https://nodejs.org) installed on your system.

### Running Locally
To launch the developer web server locally:

1. **Open your terminal** in the workspace directory.
2. **Install development server (Vite)**:
   ```bash
   npm install
   ```
3. **Start the local server**:
   ```bash
   npm run dev
   ```
4. **Access the app**: Open [http://localhost:5173](http://localhost:5173) in your browser.

### Production Build
To build the application bundle for production distribution:
```bash
npm run build
```
The optimized bundle will be compiled into the `dist/` directory, which can be deployed to static hosting solutions (GitHub Pages, Netlify, Vercel, etc.).
