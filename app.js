/* =========================================================
   Smart Recipe Finder - Frontend Application Logic
   HTML + CSS + Vanilla JavaScript (Backend Web Search + JSON-LD)
   ========================================================= */

const API_SEARCH_ENDPOINT = "/api/recipes/search";
const FAVOURITES_STORAGE_KEY = "smartRecipeFinder_favourites";
const MAX_SEARCH_INGREDIENTS = 6;

// App State
const state = {
  userIngredients: ["tomato", "onion"],
  activeCategory: "All",
  matchMode: "exact", // "exact" (default, verified 100% only) | "flexible" (partial matches allowed)
  allowSubstitutes: false,
  viewMode: "suggestions", // "suggestions" | "favourites"
  recipes: [],
  favourites: [],
  activeModalRecipeId: null,
  isLoading: false,
  errorMessage: "",
  lastQueryIngredientsKey: "",
};

// In-memory cache of search responses by normalized query key to avoid redundant API calls
const clientSearchCache = new Map();
let latestSearchToken = 0;

// Words indicating condiments/by-products rather than the core ingredient
const SECONDARY_INGREDIENT_MODIFIERS = new Set([
  "sauce",
  "stock",
  "seasoning",
  "broth",
  "bouillon",
  "powder",
  "paste",
  "extract",
  "salt",
  "oil",
  "starch",
  "bun",
  "ketchup",
  "chip",
]);

// DOM Element References
const dom = {
  headerLogoSlot: document.getElementById("headerLogoSlot"),
  heroChefSlot: document.getElementById("heroChefSlot"),
  heroPotSlot: document.getElementById("heroPotSlot"),
  loadingPotSlot: document.getElementById("loadingPotSlot"),
  emptyBowlSlot: document.getElementById("emptyBowlSlot"),
  veggieTomato: document.getElementById("veggieTomato"),
  veggieCarrot: document.getElementById("veggieCarrot"),
  veggieOnion: document.getElementById("veggieOnion"),
  veggiePotato: document.getElementById("veggiePotato"),
  veggieBroccoli: document.getElementById("veggieBroccoli"),

  brandHomeBtn: document.getElementById("brandHomeBtn"),
  navFavouritesBtn: document.getElementById("navFavouritesBtn"),
  favCountBadge: document.getElementById("favCountBadge"),

  searchForm: document.getElementById("searchForm"),
  ingredientInput: document.getElementById("ingredientInput"),
  clearSearchBtn: document.getElementById("clearSearchBtn"),
  quickChips: document.querySelectorAll(".quick-chip"),
  categoryPills: document.querySelectorAll(".category-pill"),

  matchModeBar: document.getElementById("matchModeBar"),
  exactModeBtn: document.getElementById("exactModeBtn"),
  flexibleModeBtn: document.getElementById("flexibleModeBtn"),
  allowSubstitutesCheckbox: document.getElementById("allowSubstitutesCheckbox"),

  recipesSectionHeading: document.getElementById("recipesSectionHeading"),
  recipesSectionSubheading: document.getElementById("recipesSectionSubheading"),
  backToSuggestionsBtn: document.getElementById("backToSuggestionsBtn"),
  resultsCountPill: document.getElementById("resultsCountPill"),
  loadingState: document.getElementById("loadingState"),
  recipesGrid: document.getElementById("recipesGrid"),
  emptyState: document.getElementById("emptyState"),
  emptyTitle: document.getElementById("emptyTitle"),
  emptyMessage: document.getElementById("emptyMessage"),
  emptyResetBtn: document.getElementById("emptyResetBtn"),

  modalBackdrop: document.getElementById("recipeModalBackdrop"),
  modalCloseBtn: document.getElementById("modalCloseBtn"),
  modalIllustrationSlot: document.getElementById("modalIllustrationSlot"),
  modalMatchBadge: document.getElementById("modalMatchBadge"),
  modalCategoryBadge: document.getElementById("modalCategoryBadge"),
  modalRecipeTitle: document.getElementById("modalRecipeTitle"),
  modalCuisine: document.getElementById("modalCuisine"),
  modalSaveFavBtn: document.getElementById("modalSaveFavBtn"),
  modalSaveFavText: document.getElementById("modalSaveFavText"),
  modalSourceLink: document.getElementById("modalSourceLink"),
  modalIngredientStats: document.getElementById("modalIngredientStats"),
  modalIngredientsList: document.getElementById("modalIngredientsList"),
  modalInstructionsList: document.getElementById("modalInstructionsList"),
};

/* =========================================================
   1. Initialization
   ========================================================= */

function init() {
  injectStaticIllustrations();
  state.favourites = loadFavouritesFromStorage();
  updateFavouritesBadge();
  syncQuickChipHighlights();
  syncMatchModeUI();
  bindEvents();

  // Run initial web recipe search for the starter ingredients
  searchRecipesByIngredients(state.userIngredients);
}

/**
 * Place all 2D cartoon vector SVG illustrations into their slots.
 */
function injectStaticIllustrations() {
  dom.headerLogoSlot.innerHTML = Illustrations.chefHatLogo();
  dom.heroChefSlot.innerHTML = Illustrations.chefCharacter();
  dom.heroPotSlot.innerHTML = Illustrations.cookingPot();
  dom.loadingPotSlot.innerHTML = Illustrations.cookingPot();
  dom.emptyBowlSlot.innerHTML = Illustrations.emptyBowl();

  dom.veggieTomato.innerHTML = Illustrations.tomato();
  dom.veggieCarrot.innerHTML = Illustrations.carrot();
  dom.veggieOnion.innerHTML = Illustrations.onion();
  dom.veggiePotato.innerHTML = Illustrations.potato();
  dom.veggieBroccoli.innerHTML = Illustrations.broccoli();
}

/* =========================================================
   2. Event Listeners
   ========================================================= */

function bindEvents() {
  // Search form submit
  dom.searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    state.viewMode = "suggestions";
    updateNavigationUI();

    state.userIngredients = parseUserInput(dom.ingredientInput.value);
    syncQuickChipHighlights();
    searchRecipesByIngredients(state.userIngredients);
  });

  // Clear search input button
  dom.clearSearchBtn.addEventListener("click", () => {
    dom.ingredientInput.value = "";
    state.userIngredients = [];
    state.recipes = [];
    state.errorMessage = "";
    syncQuickChipHighlights();
    dom.ingredientInput.focus();
    renderCurrentView();
  });

  // Quick-add pantry ingredient chips
  dom.quickChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const ingredient = chip.dataset.ingredient;
      const currentList = parseUserInput(dom.ingredientInput.value);
      const normalizedTarget = normalizePhrase(ingredient);

      const alreadySelected = currentList.some(
        (item) => normalizePhrase(item) === normalizedTarget
      );

      if (alreadySelected) {
        const updated = currentList.filter(
          (item) => normalizePhrase(item) !== normalizedTarget
        );
        dom.ingredientInput.value = updated.join(", ");
      } else {
        currentList.push(ingredient);
        dom.ingredientInput.value = currentList.join(", ");
      }

      state.userIngredients = parseUserInput(dom.ingredientInput.value);
      syncQuickChipHighlights();
      state.viewMode = "suggestions";
      updateNavigationUI();
      searchRecipesByIngredients(state.userIngredients);
    });
  });

  // Food Category Filter Pills (All, Breakfast, Lunch, Dinner, Snacks)
  dom.categoryPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      state.activeCategory = pill.dataset.category;
      dom.categoryPills.forEach((btn) => {
        const isActive = btn === pill;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-selected", String(isActive));
      });
      renderCurrentView();
    });
  });

  // Exact Match vs Flexible Match mode toggle
  dom.exactModeBtn.addEventListener("click", () => setMatchMode("exact"));
  dom.flexibleModeBtn.addEventListener("click", () => setMatchMode("flexible"));

  // Explicit substitution preference (e.g., Sweet Potato for Potato)
  dom.allowSubstitutesCheckbox.addEventListener("change", () => {
    state.allowSubstitutes = dom.allowSubstitutesCheckbox.checked;
    renderCurrentView();
  });

  // Header "My Favourites" toggle button
  dom.navFavouritesBtn.addEventListener("click", () => {
    state.viewMode = state.viewMode === "favourites" ? "suggestions" : "favourites";
    updateNavigationUI();
    renderCurrentView();
  });

  // Brand logo returns to Recipe Suggestions
  dom.brandHomeBtn.addEventListener("click", () => {
    state.viewMode = "suggestions";
    updateNavigationUI();
    renderCurrentView();
  });

  // "Back to Suggestions" button
  dom.backToSuggestionsBtn.addEventListener("click", () => {
    state.viewMode = "suggestions";
    updateNavigationUI();
    renderCurrentView();
  });

  // Empty state action button
  dom.emptyResetBtn.addEventListener("click", () => {
    if (
      state.viewMode === "suggestions" &&
      state.matchMode === "exact" &&
      state.userIngredients.length > 0 &&
      !state.errorMessage &&
      state.recipes.length > 0
    ) {
      setMatchMode("flexible");
      return;
    }

    if (state.viewMode === "favourites") {
      state.viewMode = "suggestions";
      updateNavigationUI();
      renderCurrentView();
      return;
    }

    state.viewMode = "suggestions";
    state.activeCategory = "All";
    dom.categoryPills.forEach((btn) => {
      const isAll = btn.dataset.category === "All";
      btn.classList.toggle("active", isAll);
      btn.setAttribute("aria-selected", String(isAll));
    });

    dom.ingredientInput.value = "tomato, onion";
    state.userIngredients = ["tomato", "onion"];
    syncQuickChipHighlights();
    updateNavigationUI();
    searchRecipesByIngredients(state.userIngredients);
  });

  // Modal close controls
  dom.modalCloseBtn.addEventListener("click", closeRecipeModal);
  dom.modalBackdrop.addEventListener("click", (event) => {
    if (event.target === dom.modalBackdrop) {
      closeRecipeModal();
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !dom.modalBackdrop.classList.contains("hidden")) {
      closeRecipeModal();
    }
  });

  // Save to Favourites button inside Recipe Details Modal
  dom.modalSaveFavBtn.addEventListener("click", () => {
    if (!state.activeModalRecipeId) return;
    const recipe = findRecipeById(state.activeModalRecipeId);
    if (!recipe) return;

    toggleFavourite(recipe);
    updateModalSaveButton(recipe.id);
    renderCurrentView();
  });
}

function setMatchMode(newMode) {
  if (state.matchMode === newMode) return;
  state.matchMode = newMode;
  syncMatchModeUI();
  renderCurrentView();
}

function syncMatchModeUI() {
  const isExact = state.matchMode === "exact";
  dom.exactModeBtn.classList.toggle("active", isExact);
  dom.exactModeBtn.setAttribute("aria-pressed", String(isExact));
  dom.flexibleModeBtn.classList.toggle("active", !isExact);
  dom.flexibleModeBtn.setAttribute("aria-pressed", String(!isExact));
}

/* =========================================================
   3. Backend Web Search Communication
   ========================================================= */

/**
 * Send entered ingredients to our Node.js + Express backend,
 * which searches the web and extracts Schema.org Recipe JSON-LD data.
 */
async function searchRecipesByIngredients(ingredients) {
  const searchToken = ++latestSearchToken;
  const cleanedIngredients = ingredients.slice(0, MAX_SEARCH_INGREDIENTS);

  state.errorMessage = "";

  if (cleanedIngredients.length === 0) {
    state.recipes = [];
    state.lastQueryIngredientsKey = "";
    setLoading(false);
    renderCurrentView();
    return;
  }

  const queryKey = cleanedIngredients.map(normalizePhrase).sort().join("|");
  if (clientSearchCache.has(queryKey)) {
    state.recipes = clientSearchCache.get(queryKey);
    state.lastQueryIngredientsKey = queryKey;
    setLoading(false);
    renderCurrentView();
    return;
  }

  setLoading(true);

  try {
    const url = `${API_SEARCH_ENDPOINT}?ingredients=${encodeURIComponent(
      cleanedIngredients.join(",")
    )}`;
    const response = await fetch(url);
    const data = await response.json().catch(() => ({}));

    if (searchToken !== latestSearchToken) return;

    if (!response.ok) {
      state.recipes = [];
      state.errorMessage =
        data.message || "Unable to search web recipes right now. Please try again.";
      setLoading(false);
      renderCurrentView();
      return;
    }

    const recipes = Array.isArray(data.recipes) ? data.recipes : [];
    const unique = deduplicateById(recipes);

    clientSearchCache.set(queryKey, unique);
    state.recipes = unique;
    state.lastQueryIngredientsKey = queryKey;
  } catch (error) {
    console.error("Failed to reach backend recipe search API:", error);
    if (searchToken !== latestSearchToken) return;
    state.recipes = [];
    state.errorMessage =
      "Could not connect to the recipe server. Make sure the Node server is running (npm run dev) and try again.";
  }

  setLoading(false);
  renderCurrentView();
}

function deduplicateById(recipes) {
  const seen = new Map();
  recipes.forEach((recipe) => {
    if (recipe && recipe.id && !seen.has(recipe.id)) {
      seen.set(recipe.id, recipe);
    }
  });
  return Array.from(seen.values());
}

/* =========================================================
   4. Ingredient Normalization, Strict Matching & Scoring
   ========================================================= */

/**
 * Normalize a single English ingredient word (handles plurals & common variants).
 * Examples: "mushrooms" -> "mushroom", "potatoes" -> "potato", "eggs" -> "egg".
 */
function normalizeWord(word) {
  let clean = word.toLowerCase().trim();
  if (!clean) return "";

  if (clean === "potatoe" || clean === "potatoes") return "potato";
  if (clean === "tomatoe" || clean === "tomatoes" || clean === "tomatos") return "tomato";
  if (
    clean === "chili" ||
    clean === "chilis" ||
    clean === "chilies" ||
    clean === "chilli" ||
    clean === "chillies"
  ) {
    return "chili";
  }
  if (clean === "leaves") return "leaf";
  if (clean === "halves") return "half";

  if (clean.endsWith("oes") && clean.length > 4) {
    return clean.slice(0, -2);
  }
  if (clean.endsWith("ies") && clean.length > 4) {
    return clean.slice(0, -3) + "y";
  }
  if (clean.endsWith("ves") && clean.length > 4) {
    return clean.slice(0, -3) + "f";
  }
  if (clean.endsWith("s") && !clean.endsWith("ss") && clean.length > 3) {
    return clean.slice(0, -1);
  }
  return clean;
}

/**
 * Clean punctuation, collapse spaces, and normalize each word into tokens.
 */
function tokenizeNormalized(text) {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(normalizeWord);
}

/**
 * Join normalized tokens into a canonical phrase string for deduplication.
 */
function normalizePhrase(text) {
  return tokenizeNormalized(text).join(" ");
}

/**
 * Parse comma-separated user input into clean, lowercase, deduplicated ingredient strings.
 */
function parseUserInput(inputValue) {
  const seenNormalized = new Set();
  const parsed = [];

  String(inputValue || "")
    .split(",")
    .map((item) => item.replace(/\s+/g, " ").trim().toLowerCase())
    .filter((item) => item.length > 0)
    .forEach((item) => {
      const key = normalizePhrase(item);
      if (key && !seenNormalized.has(key)) {
        seenNormalized.add(key);
        parsed.push(item);
      }
    });

  return parsed;
}

/**
 * Strictly check whether a user-entered ingredient matches an extracted recipe ingredient.
 * - "egg" matches "2 large eggs", NEVER "eggplant" / "egg plant" / "egg noodles" / "egg rolls"
 * - "potato" matches "1 lb Yukon Gold potatoes", NEVER "sweet potato" (unless allowSubstitutes is true)
 * - "mushroom" and "mushrooms" are treated as equivalent
 */
function doesIngredientMatch(recipeIngredientName, userIngredient, allowSubstitutes = false) {
  const recipeTokens = tokenizeNormalized(recipeIngredientName);
  const userTokens = tokenizeNormalized(userIngredient);

  if (recipeTokens.length === 0 || userTokens.length === 0) {
    return false;
  }

  const recipeNormPhrase = recipeTokens.join(" ");
  const userNormPhrase = userTokens.join(" ");

  if (userTokens.length === 1) {
    const core = userTokens[0];

    if (core === "egg") {
      if (
        recipeTokens.includes("eggplant") ||
        recipeNormPhrase.includes("egg plant") ||
        recipeNormPhrase.includes("flax egg") ||
        recipeNormPhrase.includes("egg noodle") ||
        recipeNormPhrase.includes("egg roll")
      ) {
        return false;
      }
    }

    if (core === "potato") {
      if (
        recipeNormPhrase.includes("potato starch") ||
        recipeNormPhrase.includes("potato bun") ||
        recipeNormPhrase.includes("potatoe bun")
      ) {
        return false;
      }
      if (!allowSubstitutes && recipeNormPhrase.includes("sweet potato")) {
        return false;
      }
    }

    if (core === "fish" || core === "chicken" || core === "beef") {
      const isOnlyCondiment = recipeTokens.some(
        (token) =>
          token === "sauce" ||
          token === "stock" ||
          token === "seasoning" ||
          token === "broth" ||
          token === "bouillon"
      );
      if (isOnlyCondiment) {
        return false;
      }
    }

    return recipeTokens.includes(core);
  }

  // Multi-word ingredient: match contiguous token sequence
  for (let i = 0; i <= recipeTokens.length - userTokens.length; i++) {
    let allMatch = true;
    for (let j = 0; j < userTokens.length; j++) {
      if (recipeTokens[i + j] !== userTokens[j]) {
        allMatch = false;
        break;
      }
    }
    if (allMatch) return true;
  }

  return recipeNormPhrase === userNormPhrase;
}

/**
 * Check whether an extracted recipe ingredient is matched by ANY entered user ingredient.
 */
function isRecipeIngredientOwned(
  recipeIngredientName,
  userIngredients,
  allowSubstitutes = state.allowSubstitutes
) {
  if (!userIngredients || userIngredients.length === 0) return false;
  return userIngredients.some((userItem) =>
    doesIngredientMatch(recipeIngredientName, userItem, allowSubstitutes)
  );
}

/**
 * Calculate match score using the exact formula:
 * Matching Percentage = (Number of user-entered ingredients found in the recipe / Total number of user-entered ingredients) * 100
 * Never claims 100% matching when structured recipe information is incomplete.
 */
function calculateIngredientMatch(
  recipe,
  userIngredients,
  allowSubstitutes = state.allowSubstitutes
) {
  const totalUserCount = Array.isArray(userIngredients) ? userIngredients.length : 0;
  const hasCompleteIngredients =
    recipe &&
    recipe.structuredDataAvailable !== false &&
    Array.isArray(recipe.ingredients) &&
    recipe.ingredients.length > 0;

  if (totalUserCount === 0 || !hasCompleteIngredients) {
    return {
      matchedCount: 0,
      totalUserCount,
      percentage: 0,
      matchedIngredients: [],
      missingIngredients: totalUserCount > 0 ? [...userIngredients] : [],
      incompleteData: !hasCompleteIngredients,
    };
  }

  const matchedIngredients = [];
  const missingIngredients = [];

  userIngredients.forEach((userItem) => {
    const foundInRecipe = recipe.ingredients.some((recipeIng) =>
      doesIngredientMatch(recipeIng.name, userItem, allowSubstitutes)
    );
    if (foundInRecipe) {
      matchedIngredients.push(userItem);
    } else {
      missingIngredients.push(userItem);
    }
  });

  const matchedCount = matchedIngredients.length;
  // Round to at most 2 decimals (e.g. 2/3 -> 66.67, 3/3 -> 100)
  const percentage = Math.round((matchedCount / totalUserCount) * 10000) / 100;

  return {
    matchedCount,
    totalUserCount,
    percentage,
    matchedIngredients,
    missingIngredients,
    incompleteData: false,
  };
}

/* =========================================================
   5. Local Storage for Favourites
   ========================================================= */

function loadFavouritesFromStorage() {
  try {
    const raw = localStorage.getItem(FAVOURITES_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];

    // Filter out legacy entries without valid sourceUrl or structure, deduplicate by ID
    const unique = new Map();
    parsed.forEach((fav) => {
      if (fav && fav.id && !unique.has(fav.id)) {
        unique.set(fav.id, fav);
      }
    });
    return Array.from(unique.values());
  } catch {
    return [];
  }
}

function saveFavouritesToStorage() {
  try {
    localStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(state.favourites));
  } catch (error) {
    console.warn("Could not save favourites to Local Storage:", error);
  }
}

function isFavourite(recipeId) {
  return state.favourites.some((fav) => fav.id === recipeId);
}

function toggleFavourite(recipe) {
  if (isFavourite(recipe.id)) {
    state.favourites = state.favourites.filter((fav) => fav.id !== recipe.id);
  } else {
    state.favourites.unshift(recipe);
  }
  saveFavouritesToStorage();
  updateFavouritesBadge();
}

function updateFavouritesBadge() {
  dom.favCountBadge.textContent = String(state.favourites.length);
}

/* =========================================================
   6. Rendering UI
   ========================================================= */

function setLoading(loading) {
  state.isLoading = loading;
  dom.loadingState.classList.toggle("hidden", !loading);
  if (loading) {
    dom.recipesGrid.classList.add("hidden");
    dom.emptyState.classList.add("hidden");
  }
}

function updateNavigationUI() {
  const inFavMode = state.viewMode === "favourites";
  dom.navFavouritesBtn.classList.toggle("active", inFavMode);
  dom.navFavouritesBtn.setAttribute("aria-pressed", String(inFavMode));
  dom.backToSuggestionsBtn.classList.toggle("hidden", !inFavMode);
  dom.matchModeBar.classList.toggle("hidden", inFavMode);

  if (inFavMode) {
    dom.recipesSectionHeading.textContent = "My Favourites";
    dom.recipesSectionSubheading.textContent = "Your saved recipes, ready whenever you are";
  } else {
    dom.recipesSectionHeading.textContent = "Recipe Suggestions";
    if (state.userIngredients.length === 0) {
      dom.recipesSectionSubheading.textContent =
        "Enter your available ingredients above to search the web for recipes";
    } else if (state.matchMode === "exact") {
      dom.recipesSectionSubheading.textContent =
        `Exact matches containing all entered ingredients: ${state.userIngredients.join(", ")}`;
    } else {
      dom.recipesSectionSubheading.textContent =
        `Flexible matches for: ${state.userIngredients.join(", ")}`;
    }
  }
}

function syncQuickChipHighlights() {
  const normalizedSelected = new Set(
    state.userIngredients.map((item) => normalizePhrase(item))
  );
  dom.quickChips.forEach((chip) => {
    const ingNorm = normalizePhrase(chip.dataset.ingredient);
    chip.classList.toggle("active", normalizedSelected.has(ingNorm));
  });
}

/**
 * Filter, score, sort, and render recipe cards or the empty state.
 */
function renderCurrentView() {
  if (state.isLoading) return;

  updateNavigationUI();
  syncMatchModeUI();

  const sourceList =
    state.viewMode === "favourites" ? state.favourites : state.recipes;

  const uniqueRecipes = deduplicateById(sourceList);

  // Apply food category filter (All, Breakfast, Lunch, Dinner, Snacks)
  const categoryFiltered = uniqueRecipes.filter((recipe) => {
    if (state.activeCategory === "All") return true;
    return (
      Array.isArray(recipe.appCategories) &&
      recipe.appCategories.includes(state.activeCategory)
    );
  });

  // Compute match scores against actual extracted recipe ingredients
  let scoredRecipes = categoryFiltered.map((recipe) => {
    const matchInfo = calculateIngredientMatch(
      recipe,
      state.userIngredients,
      state.allowSubstitutes
    );
    return {
      ...recipe,
      matchPercentage: matchInfo.percentage,
      matchedCount: matchInfo.matchedCount,
      totalUserCount: matchInfo.totalUserCount,
      matchedIngredients: matchInfo.matchedIngredients,
      missingIngredients: matchInfo.missingIngredients,
      incompleteData: matchInfo.incompleteData,
    };
  });

  if (state.viewMode === "suggestions" && state.userIngredients.length > 0) {
    if (state.matchMode === "exact") {
      // Exact Match: require verified structured data AND 100% of entered ingredients
      scoredRecipes = scoredRecipes.filter(
        (recipe) =>
          !recipe.incompleteData &&
          recipe.matchedCount === state.userIngredients.length
      );
    } else {
      // Flexible Match: keep verified partial matches first, plus any unparsed web sources clearly marked
      scoredRecipes = scoredRecipes.filter(
        (recipe) => recipe.incompleteData || recipe.matchedCount >= 1
      );
    }
  }

  // Sort: verified matches by highest matchPercentage first, incomplete-data pages at the end
  scoredRecipes.sort((a, b) => {
    if (a.incompleteData !== b.incompleteData) {
      return a.incompleteData ? 1 : -1;
    }
    if (b.matchPercentage !== a.matchPercentage) {
      return b.matchPercentage - a.matchPercentage;
    }
    return b.matchedCount - a.matchedCount;
  });

  const count = scoredRecipes.length;
  dom.resultsCountPill.textContent = `${count} ${count === 1 ? "recipe" : "recipes"}`;

  // Empty State handling
  if (count === 0) {
    dom.recipesGrid.innerHTML = "";
    dom.recipesGrid.classList.add("hidden");
    dom.emptyState.classList.remove("hidden");

    if (state.viewMode === "favourites") {
      dom.emptyTitle.textContent = "No favourite recipes saved yet!";
      dom.emptyMessage.textContent =
        state.activeCategory === "All"
          ? "Tap the heart icon on any recipe card to save your favourite dishes here."
          : `You have no saved ${state.activeCategory} recipes yet. Try switching to "All" or explore suggestions!`;
      dom.emptyResetBtn.textContent = "Browse Recipe Suggestions";
    } else if (state.errorMessage) {
      dom.emptyTitle.textContent = "Web recipe search unavailable";
      dom.emptyMessage.textContent = state.errorMessage;
      dom.emptyResetBtn.textContent = "Retry Search";
    } else if (state.userIngredients.length === 0) {
      dom.emptyTitle.textContent = "Ready to search the web!";
      dom.emptyMessage.textContent =
        "Enter ingredients in the search bar above (e.g., tomato, onion or egg, potato, mushrooms) to discover real recipes.";
      dom.emptyResetBtn.textContent = "Try Sample Ingredients";
    } else if (state.matchMode === "exact") {
      dom.emptyTitle.textContent = "No exact matches found!";
      const hasFlexibleCandidates = state.recipes.some(
        (r) => r.structuredDataAvailable !== false
      );
      dom.emptyMessage.textContent = hasFlexibleCandidates
        ? `No verified recipe contained all of: ${state.userIngredients.join(", ")}. Try changing ingredients or switch to Flexible Match to see partial matches.`
        : `No verified exact match was available for: ${state.userIngredients.join(", ")}. Try adding or changing ingredients!`;
      dom.emptyResetBtn.textContent = hasFlexibleCandidates
        ? "Try Flexible Match"
        : "Try Sample Ingredients";
    } else {
      dom.emptyTitle.textContent = "No matching recipes found!";
      dom.emptyMessage.textContent =
        "We couldn't find matching recipes for those ingredients. Try more common ingredients or switch back to \"All\" categories.";
      dom.emptyResetBtn.textContent = "Try Sample Ingredients";
    }
    return;
  }

  dom.emptyState.classList.add("hidden");
  dom.recipesGrid.classList.remove("hidden");
  dom.recipesGrid.innerHTML = scoredRecipes.map(createRecipeCardHTML).join("");

  // Attach image fallback handlers cleanly (replaces broken external images with cute SVG)
  dom.recipesGrid.querySelectorAll(".card-thumb-img").forEach((imgEl) => {
    imgEl.addEventListener("error", () => {
      const recipe = findRecipeById(imgEl.dataset.id);
      const wrap = imgEl.parentElement;
      if (!wrap) return;
      imgEl.remove();
      const svgHolder = document.createElement("div");
      svgHolder.className = "card-thumb-svg";
      svgHolder.setAttribute("aria-hidden", "true");
      svgHolder.innerHTML = Illustrations.getRecipeIllustration(recipe || {});
      wrap.appendChild(svgHolder);
    });
  });

  // Attach card button listeners
  dom.recipesGrid.querySelectorAll(".view-recipe-btn").forEach((btn) => {
    btn.addEventListener("click", () => openRecipeModal(btn.dataset.id));
  });

  dom.recipesGrid.querySelectorAll(".card-fav-btn").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      const recipe = findRecipeById(btn.dataset.id);
      if (!recipe) return;
      toggleFavourite(recipe);
      renderCurrentView();
    });
  });
}

function getMatchTierClass(percentage) {
  if (percentage === 100) return "high-match";
  if (percentage >= 50) return "medium-match";
  return "low-match";
}

function formatIngredientListLabel(items) {
  return items
    .map((item) => item.replace(/\b\w/g, (ch) => ch.toUpperCase()))
    .join(", ");
}

function createRecipeCardHTML(recipe) {
  const favActive = isFavourite(recipe.id);
  const illustrationSvg = Illustrations.getRecipeIllustration(recipe);

  const thumbContent = recipe.image
    ? `<img class="card-thumb-img" src="${escapeHTML(recipe.image)}" alt="${escapeHTML(
        recipe.name
      )}" data-id="${escapeHTML(recipe.id)}" loading="lazy" />`
    : `<div class="card-thumb-svg" aria-hidden="true">${illustrationSvg}</div>`;

  let badgeHTML = "";
  let metaText = "";
  let extraNoteHTML = "";

  if (recipe.incompleteData) {
    badgeHTML = `<span class="match-badge unavailable-badge">Details unavailable</span>`;
    metaText = escapeHTML(recipe.sourceWebsite || "Web source");
    extraNoteHTML = `<p class="card-unavailable-note">Full recipe details unavailable on source page.</p>`;
  } else {
    const matchTier = getMatchTierClass(recipe.matchPercentage);
    badgeHTML = `<span class="match-badge ${matchTier}">${recipe.matchPercentage}% Match</span>`;
    metaText =
      recipe.totalUserCount > 0
        ? `${recipe.matchedCount}/${recipe.totalUserCount} matched`
        : `${recipe.ingredients.length} ingredients`;

    if (
      state.matchMode === "flexible" &&
      Array.isArray(recipe.missingIngredients) &&
      recipe.missingIngredients.length > 0
    ) {
      extraNoteHTML = `<p class="card-missing-info">Missing: ${escapeHTML(
        formatIngredientListLabel(recipe.missingIngredients)
      )}</p>`;
    }
  }

  const sourceLineHTML = recipe.sourceWebsite
    ? `<p class="card-source-domain">Source: ${escapeHTML(recipe.sourceWebsite)}${
        recipe.prepTime ? ` &bull; Prep: ${escapeHTML(recipe.prepTime)}` : ""
      }</p>`
    : "";

  return `
    <article class="recipe-card">
      <div class="card-thumb-wrap">
        <span class="card-category-tag">${escapeHTML(
          recipe.displayCategory || recipe.rawCategory || "Recipe"
        )}</span>
        <button
          type="button"
          class="card-fav-btn ${favActive ? "is-favourite" : ""}"
          data-id="${escapeHTML(recipe.id)}"
          aria-label="${favActive ? "Remove from favourites" : "Save to favourites"}"
          title="${favActive ? "Remove from favourites" : "Save to favourites"}"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
          </svg>
        </button>
        ${thumbContent}
      </div>

      <div class="card-body">
        <div class="card-match-row">
          ${badgeHTML}
          <span class="card-ingredient-count">${metaText}</span>
        </div>

        <h3 class="card-title">${escapeHTML(recipe.name)}</h3>
        ${sourceLineHTML}
        ${extraNoteHTML}

        <button
          type="button"
          class="view-recipe-btn"
          data-id="${escapeHTML(recipe.id)}"
        >
          View Recipe
        </button>
      </div>
    </article>
  `;
}

/* =========================================================
   7. Recipe Details Modal
   ========================================================= */

function findRecipeById(id) {
  return (
    state.recipes.find((r) => r.id === id) ||
    state.favourites.find((r) => r.id === id) ||
    null
  );
}

function openRecipeModal(recipeId) {
  const recipe = findRecipeById(recipeId);
  if (!recipe) return;

  state.activeModalRecipeId = recipe.id;
  const matchInfo = calculateIngredientMatch(
    recipe,
    state.userIngredients,
    state.allowSubstitutes
  );

  // Render actual recipe image if available, falling back to cute SVG on error/missing
  dom.modalIllustrationSlot.classList.toggle("has-photo", Boolean(recipe.image));
  if (recipe.image) {
    dom.modalIllustrationSlot.innerHTML = `<img src="${escapeHTML(recipe.image)}" alt="${escapeHTML(
      recipe.name
    )}" />`;
    const modalImg = dom.modalIllustrationSlot.querySelector("img");
    if (modalImg) {
      modalImg.addEventListener("error", () => {
        dom.modalIllustrationSlot.classList.remove("has-photo");
        dom.modalIllustrationSlot.innerHTML = Illustrations.getRecipeIllustration(recipe);
      });
    }
  } else {
    dom.modalIllustrationSlot.innerHTML = Illustrations.getRecipeIllustration(recipe);
  }

  dom.modalRecipeTitle.textContent = recipe.name;

  if (matchInfo.incompleteData) {
    dom.modalMatchBadge.textContent = "Details unavailable";
  } else if (matchInfo.totalUserCount > 0) {
    dom.modalMatchBadge.textContent = `${matchInfo.percentage}% Match (${matchInfo.matchedCount}/${matchInfo.totalUserCount} entered)`;
  } else {
    dom.modalMatchBadge.textContent = `${recipe.ingredients.length} ingredients`;
  }

  dom.modalCategoryBadge.textContent = recipe.rawCategory || recipe.displayCategory || "Recipe";

  const metaParts = [];
  if (recipe.sourceWebsite) metaParts.push(`Source: ${recipe.sourceWebsite}`);
  if (recipe.prepTime) metaParts.push(`Prep: ${recipe.prepTime}`);
  if (recipe.cookTime) metaParts.push(`Cook: ${recipe.cookTime}`);
  if (!matchInfo.incompleteData && matchInfo.missingIngredients.length > 0) {
    metaParts.push(`Missing: ${formatIngredientListLabel(matchInfo.missingIngredients)}`);
  }
  dom.modalCuisine.textContent = metaParts.join(" • ") || "Web Recipe";

  if (recipe.sourceUrl) {
    dom.modalSourceLink.href = recipe.sourceUrl;
    dom.modalSourceLink.classList.remove("hidden");
  } else {
    dom.modalSourceLink.classList.add("hidden");
  }

  updateModalSaveButton(recipe.id);
  renderModalIngredientsChecklist(recipe);
  renderModalInstructions(recipe);

  dom.modalBackdrop.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeRecipeModal() {
  dom.modalBackdrop.classList.add("hidden");
  document.body.style.overflow = "";
  state.activeModalRecipeId = null;
}

function updateModalSaveButton(recipeId) {
  const saved = isFavourite(recipeId);
  dom.modalSaveFavBtn.classList.toggle("is-saved", saved);
  dom.modalSaveFavText.textContent = saved
    ? "Saved in Favourites"
    : "Save to Favourites";
}

function renderModalIngredientsChecklist(recipe) {
  dom.modalIngredientsList.innerHTML = "";
  const ingredients = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];

  if (ingredients.length === 0) {
    dom.modalIngredientStats.textContent = "Unavailable";
    dom.modalIngredientsList.innerHTML =
      `<li class="unavailable-notice">Full ingredient details were not exposed in structured format by this website. Use "View Original Source" above to read the complete recipe.</li>`;
    return;
  }

  ingredients.forEach((ing, index) => {
    const matched = isRecipeIngredientOwned(
      ing.name,
      state.userIngredients,
      state.allowSubstitutes
    );
    const checkboxId = `ing-check-${index}`;

    const li = document.createElement("li");
    li.className = `ingredient-check-item ${matched ? "matched-item checked-off" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = checkboxId;
    checkbox.checked = matched;

    checkbox.addEventListener("change", () => {
      li.classList.toggle("checked-off", checkbox.checked);
      updateIngredientProgress();
    });

    const label = document.createElement("label");
    label.htmlFor = checkboxId;
    label.textContent = ing.displayText || ing.name;

    li.appendChild(checkbox);
    li.appendChild(label);

    if (matched) {
      const badge = document.createElement("span");
      badge.className = "ingredient-have-tag";
      badge.textContent = "Have";
      li.appendChild(badge);
    }

    dom.modalIngredientsList.appendChild(li);
  });

  updateIngredientProgress();
}

function updateIngredientProgress() {
  const checkboxes = dom.modalIngredientsList.querySelectorAll('input[type="checkbox"]');
  const checkedCount = Array.from(checkboxes).filter((cb) => cb.checked).length;
  dom.modalIngredientStats.textContent = `${checkedCount} of ${checkboxes.length} ready`;
}

function renderModalInstructions(recipe) {
  const steps = Array.isArray(recipe.instructions) ? recipe.instructions : [];
  if (steps.length === 0) {
    dom.modalInstructionsList.innerHTML =
      `<li class="unavailable-notice">Cooking instructions were not provided in structured data on this page. Please open the original recipe link above to follow the steps.</li>`;
    return;
  }

  dom.modalInstructionsList.innerHTML = steps
    .map((step) => `<li class="instruction-step"><span>${escapeHTML(step)}</span></li>`)
    .join("");
}

/* =========================================================
   8. Small Utilities
   ========================================================= */

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str == null ? "" : String(str);
  return div.innerHTML;
}

// Start the app once the DOM is ready
if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", init);
}
