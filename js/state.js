// state.js - Global App State Manager

const DEFAULT_RECIPES = [
    {
        id: "rec-1",
        name: "Classic Avocado Toast",
        category: "Breakfast",
        prepTime: 5,
        cookTime: 5,
        image: "🥑",
        ingredients: [
            { name: "Avocado", quantity: 1, unit: "pcs" },
            { name: "Whole Wheat Bread", quantity: 2, unit: "slices" },
            { name: "Eggs", quantity: 2, unit: "pcs" },
            { name: "Salt & Pepper", quantity: 1, unit: "pinch" }
        ],
        instructions: [
            "Toast the bread slices to your desired crispness.",
            "Mash the avocado in a small bowl, seasoning with salt and pepper.",
            "Fry or poach the eggs to your preference.",
            "Spread the mashed avocado over the toast, top with eggs, and add another pinch of pepper."
        ],
        tags: ["Quick", "Healthy", "Vegetarian"]
    },
    {
        id: "rec-2",
        name: "Creamy Tomato Pasta",
        category: "Dinner",
        prepTime: 10,
        cookTime: 15,
        image: "🍝",
        ingredients: [
            { name: "Pasta", quantity: 200, unit: "g" },
            { name: "Tomato Sauce", quantity: 1, unit: "can" },
            { name: "Garlic", quantity: 2, unit: "cloves" },
            { name: "Parmesan Cheese", quantity: 30, unit: "g" },
            { name: "Olive Oil", quantity: 1, unit: "tbsp" }
        ],
        instructions: [
            "Cook pasta in salted boiling water according to package instructions.",
            "In a pan, heat olive oil and sauté minced garlic until fragrant.",
            "Add tomato sauce and simmer for 5-7 minutes on low heat.",
            "Drain pasta and toss it directly into the sauce.",
            "Serve hot, topped generously with grated Parmesan cheese."
        ],
        tags: ["Easy", "Comfort Food", "Italian"]
    },
    {
        id: "rec-3",
        name: "Garlic Butter Salmon",
        category: "Dinner",
        prepTime: 10,
        cookTime: 12,
        image: "🐟",
        ingredients: [
            { name: "Salmon Fillets", quantity: 2, unit: "pcs" },
            { name: "Butter", quantity: 2, unit: "tbsp" },
            { name: "Garlic", quantity: 3, unit: "cloves" },
            { name: "Lemon", quantity: 1, unit: "pcs" },
            { name: "Asparagus", quantity: 200, unit: "g" }
        ],
        instructions: [
            "Season salmon fillets with salt, pepper, and a squeeze of lemon.",
            "Melt butter in a pan over medium-high heat, add minced garlic.",
            "Sear salmon skin-side down for 4-5 minutes, then flip and cook another 3-4 minutes.",
            "Add asparagus to the same pan and sauté until tender-crisp.",
            "Spoon garlic butter over salmon and serve with fresh lemon wedges."
        ],
        tags: ["Low Carb", "High Protein", "Gourmet"]
    },
    {
        id: "rec-4",
        name: "Chicken Caesar Salad",
        category: "Lunch",
        prepTime: 15,
        cookTime: 10,
        image: "🥗",
        ingredients: [
            { name: "Chicken Breast", quantity: 1, unit: "pcs" },
            { name: "Romaine Lettuce", quantity: 1, unit: "head" },
            { name: "Caesar Dressing", quantity: 3, unit: "tbsp" },
            { name: "Croutons", quantity: 0.5, unit: "cup" },
            { name: "Parmesan Cheese", quantity: 20, unit: "g" }
        ],
        instructions: [
            "Season and grill chicken breast in a skillet until fully cooked, then slice into strips.",
            "Wash and chop romaine lettuce into bite-size pieces.",
            "In a large bowl, toss lettuce with Caesar dressing, croutons, and Parmesan cheese.",
            "Top with the warm grilled chicken slices and extra cheese if desired."
        ],
        tags: ["Fresh", "High Protein", "Quick"]
    },
    {
        id: "rec-5",
        name: "Berry Yogurt Parfait",
        category: "Snack",
        prepTime: 5,
        cookTime: 0,
        image: "🍧",
        ingredients: [
            { name: "Greek Yogurt", quantity: 200, unit: "g" },
            { name: "Mixed Berries", quantity: 100, unit: "g" },
            { name: "Granola", quantity: 0.25, unit: "cup" },
            { name: "Honey", quantity: 1, unit: "tsp" }
        ],
        instructions: [
            "In a glass or bowl, spoon a layer of Greek yogurt.",
            "Add a layer of mixed berries, then a layer of crunchy granola.",
            "Repeat the layers.",
            "Drizzle honey over the top layer of berries and serve cold."
        ],
        tags: ["No Cook", "Sweet", "Breakfast"]
    }
];

const DEFAULT_PANTRY = [
    { id: "pan-1", name: "Whole Wheat Bread", category: "Bakery", quantity: 1, unit: "loaf", status: "high", expiryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] },
    { id: "pan-2", name: "Eggs", category: "Dairy & Eggs", quantity: 4, unit: "pcs", status: "low", expiryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] },
    { id: "pan-3", name: "Olive Oil", category: "Pantry", quantity: 1, unit: "bottle", status: "high", expiryDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] },
    { id: "pan-4", name: "Garlic", category: "Produce", quantity: 1, unit: "bulb", status: "medium", expiryDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] },
    { id: "pan-5", name: "Pasta", category: "Pantry", quantity: 500, unit: "g", status: "high", expiryDate: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] }
];

const DEFAULT_SHOPPING = [
    { id: "shop-1", name: "Avocado", category: "Produce", quantity: 2, unit: "pcs", estimatedPrice: 1.50, checked: false },
    { id: "shop-2", name: "Salmon Fillets", category: "Meat & Seafood", quantity: 2, unit: "pcs", estimatedPrice: 12.99, checked: false },
    { id: "shop-3", name: "Greek Yogurt", category: "Dairy & Eggs", quantity: 1, unit: "tub", estimatedPrice: 3.49, checked: false },
    { id: "shop-4", name: "Mixed Berries", category: "Produce", quantity: 1, unit: "pack", estimatedPrice: 4.99, checked: true }
];

const DEFAULT_MEALS = {
    Monday: { Breakfast: "rec-1", Lunch: "rec-4", Dinner: "rec-2", Snack: "rec-5" },
    Tuesday: { Breakfast: "rec-5", Lunch: "Leftovers", Dinner: "rec-3", Snack: "Fruit" },
    Wednesday: { Breakfast: "rec-1", Lunch: "rec-4", Dinner: "Out", Snack: "rec-5" },
    Thursday: { Breakfast: "rec-5", Lunch: "Leftovers", Dinner: "rec-2", Snack: "Granola Bar" },
    Friday: { Breakfast: "rec-1", Lunch: "rec-4", Dinner: "rec-3", Snack: "rec-5" },
    Saturday: { Breakfast: "Pancakes", Lunch: "Sandwich", Dinner: "Pizza Night", Snack: "Popcorn" },
    Sunday: { Breakfast: "Omelette", Lunch: "Salad", Dinner: "Roast Chicken", Snack: "Fruit" }
};

const DEFAULT_BUDGET = {
    limit: 150.00,
    spentThisMonth: 85.50
};

class StateStore {
    constructor() {
        this.listeners = [];
        this.loadState();
    }

    loadState() {
        try {
            this.state = {
                pantry: JSON.parse(localStorage.getItem("gp_pantry")) || DEFAULT_PANTRY,
                shoppingList: JSON.parse(localStorage.getItem("gp_shopping")) || DEFAULT_SHOPPING,
                mealPlan: JSON.parse(localStorage.getItem("gp_meals")) || DEFAULT_MEALS,
                budget: JSON.parse(localStorage.getItem("gp_budget")) || DEFAULT_BUDGET,
                recipes: JSON.parse(localStorage.getItem("gp_recipes")) || DEFAULT_RECIPES
            };
        } catch (e) {
            console.error("Failed to load state from localStorage, using defaults", e);
            this.state = {
                pantry: DEFAULT_PANTRY,
                shoppingList: DEFAULT_SHOPPING,
                mealPlan: DEFAULT_MEALS,
                budget: DEFAULT_BUDGET,
                recipes: DEFAULT_RECIPES
            };
        }
    }

    saveState() {
        localStorage.setItem("gp_pantry", JSON.stringify(this.state.pantry));
        localStorage.setItem("gp_shopping", JSON.stringify(this.state.shoppingList));
        localStorage.setItem("gp_meals", JSON.stringify(this.state.mealPlan));
        localStorage.setItem("gp_budget", JSON.stringify(this.state.budget));
        localStorage.setItem("gp_recipes", JSON.stringify(this.state.recipes));
        
        // Notify listeners
        this.notify();
    }

    // Subscribe to state updates
    subscribe(listener) {
        this.listeners.push(listener);
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }

    notify() {
        this.listeners.forEach(listener => listener(this.state));
    }

    // --- Pantry Actions ---
    addPantryItem(item) {
        const newItem = {
            id: `pan-${Date.now()}`,
            ...item
        };
        this.state.pantry.push(newItem);
        this.saveState();
        return newItem;
    }

    updatePantryItem(id, updates) {
        this.state.pantry = this.state.pantry.map(item => 
            item.id === id ? { ...item, ...updates } : item
        );
        this.saveState();
    }

    deletePantryItem(id) {
        this.state.pantry = this.state.pantry.filter(item => item.id !== id);
        this.saveState();
    }

    // --- Shopping List Actions ---
    addShoppingItem(item) {
        const newItem = {
            id: `shop-${Date.now()}`,
            checked: false,
            estimatedPrice: parseFloat(item.estimatedPrice) || 0.00,
            quantity: parseFloat(item.quantity) || 1,
            unit: item.unit || "pcs",
            ...item
        };
        this.state.shoppingList.push(newItem);
        this.saveState();
        return newItem;
    }

    updateShoppingItem(id, updates) {
        this.state.shoppingList = this.state.shoppingList.map(item => {
            if (item.id === id) {
                const updated = { ...item, ...updates };
                if (updates.quantity !== undefined) updated.quantity = parseFloat(updates.quantity) || 1;
                if (updates.estimatedPrice !== undefined) updated.estimatedPrice = parseFloat(updates.estimatedPrice) || 0;
                return updated;
            }
            return item;
        });
        this.saveState();
    }

    deleteShoppingItem(id) {
        this.state.shoppingList = this.state.shoppingList.filter(item => item.id !== id);
        this.saveState();
    }

    toggleShoppingItem(id) {
        this.state.shoppingList = this.state.shoppingList.map(item => 
            item.id === id ? { ...item, checked: !item.checked } : item
        );
        this.saveState();
    }

    clearCheckedShopping() {
        this.state.shoppingList = this.state.shoppingList.filter(item => !item.checked);
        this.saveState();
    }

    clearAllShopping() {
        this.state.shoppingList = [];
        this.saveState();
    }

    checkoutPurchasedItems() {
        const checkedItems = this.state.shoppingList.filter(item => item.checked);
        let totalCost = 0;

        checkedItems.forEach(item => {
            totalCost += (item.estimatedPrice * item.quantity);

            // Add or merge into pantry
            const existingPantryItem = this.state.pantry.find(p => p.name.toLowerCase() === item.name.toLowerCase());
            if (existingPantryItem) {
                const newQuantity = existingPantryItem.quantity + item.quantity;
                this.updatePantryItem(existingPantryItem.id, {
                    quantity: newQuantity,
                    status: newQuantity > 5 ? "high" : (newQuantity > 2 ? "medium" : "low")
                });
            } else {
                this.addPantryItem({
                    name: item.name,
                    category: item.category,
                    quantity: item.quantity,
                    unit: item.unit,
                    status: item.quantity > 5 ? "high" : (item.quantity > 2 ? "medium" : "low"),
                    expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] // default 1 week
                });
            }
        });

        // Add to spent budget
        this.state.budget.spentThisMonth += totalCost;
        
        // Remove checked from shopping list
        this.state.shoppingList = this.state.shoppingList.filter(item => !item.checked);
        this.saveState();
    }

    // --- Meal Plan Actions ---
    updateMeal(day, mealType, mealContent) {
        if (!this.state.mealPlan[day]) {
            this.state.mealPlan[day] = {};
        }
        this.state.mealPlan[day][mealType] = mealContent;
        this.saveState();
    }

    clearMealPlan() {
        const emptyPlan = {
            Monday: {}, Tuesday: {}, Wednesday: {}, Thursday: {}, Friday: {}, Saturday: {}, Sunday: {}
        };
        this.state.mealPlan = emptyPlan;
        this.saveState();
    }

    // Import recipe ingredients to shopping list
    importRecipeIngredients(recipeId) {
        const recipe = this.state.recipes.find(r => r.id === recipeId);
        if (!recipe) return;

        recipe.ingredients.forEach(ing => {
            // Check if we already have it in pantry (status is not low)
            const inPantry = this.state.pantry.find(p => p.name.toLowerCase() === ing.name.toLowerCase() && p.status !== 'low');
            if (!inPantry) {
                // Check if already in shopping list
                const inShopping = this.state.shoppingList.find(s => s.name.toLowerCase() === ing.name.toLowerCase() && !s.checked);
                if (!inShopping) {
                    this.addShoppingItem({
                        name: ing.name,
                        category: this.guessCategory(ing.name),
                        quantity: ing.quantity,
                        unit: ing.unit,
                        estimatedPrice: this.guessPrice(ing.name)
                    });
                }
            }
        });
    }

    guessCategory(name) {
        const n = name.toLowerCase();
        if (n.includes("avocado") || n.includes("berry") || n.includes("lemon") || n.includes("asparagus") || n.includes("garlic") || n.includes("lettuce") || n.includes("tomato") || n.includes("banana")) return "Produce";
        if (n.includes("egg") || n.includes("yogurt") || n.includes("cheese") || n.includes("butter") || n.includes("milk")) return "Dairy & Eggs";
        if (n.includes("salmon") || n.includes("chicken") || n.includes("beef") || n.includes("meat")) return "Meat & Seafood";
        if (n.includes("bread") || n.includes("bun") || n.includes("toast")) return "Bakery";
        if (n.includes("pasta") || n.includes("oil") || n.includes("sauce") || n.includes("honey") || n.includes("salt") || n.includes("pepper")) return "Pantry";
        return "Other";
    }

    guessPrice(name) {
        const n = name.toLowerCase();
        if (n.includes("salmon")) return 12.99;
        if (n.includes("chicken")) return 6.99;
        if (n.includes("avocado")) return 1.50;
        if (n.includes("yogurt")) return 3.49;
        if (n.includes("berry")) return 4.99;
        if (n.includes("pasta")) return 1.20;
        if (n.includes("bread")) return 2.50;
        if (n.includes("egg")) return 0.25;
        if (n.includes("cheese")) return 3.00;
        if (n.includes("milk")) return 2.80;
        return 1.99;
    }

    // --- Budget Actions ---
    updateBudgetLimit(limit) {
        this.state.budget.limit = parseFloat(limit) || 0.00;
        this.saveState();
    }

    resetBudgetSpent() {
        this.state.budget.spentThisMonth = 0.00;
        this.saveState();
    }

    // --- Recipe Actions ---
    addCustomRecipe(recipe) {
        const newRecipe = {
            id: `rec-${Date.now()}`,
            ...recipe
        };
        this.state.recipes.push(newRecipe);
        this.saveState();
        return newRecipe;
    }
}

// Export a single global instance
export const AppStore = new StateStore();
