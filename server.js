/* =========================================================
   Smart Recipe Finder - Backend Server (Node.js + Express)
   Searches the web via Tavily Search API and extracts real
   Schema.org Recipe JSON-LD data from accessible pages.
   ========================================================= */

require("dotenv").config();

const express = require("express");
const path = require("path");
const cheerio = require("cheerio");

const app = express();
const PORT = Number(process.env.PORT) || 3000;

const TAVILY_SEARCH_ENDPOINT = "https://api.tavily.com/search";
const SEARCH_TIMEOUT_MS = 5000;
const PAGE_FETCH_TIMEOUT_MS = 4000;
const MAX_SEARCH_INGREDIENTS = 6;
const MAX_CANDIDATE_PAGES = 8;
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

// In-memory caches to reduce redundant external API and page requests
const searchCache = new Map();
const pageCache = new Map();

// Non-recipe domains to exclude from web search results
const EXCLUDED_DOMAINS = new Set([
  "youtube.com",
  "youtu.be",
  "pinterest.com",
  "tiktok.com",
  "instagram.com",
  "facebook.com",
  "twitter.com",
  "x.com",
  "reddit.com",
  "amazon.com",
  "walmart.com",
  "target.com",
  "wikipedia.org",
]);

// Popular recipe domains given higher ranking priority before fetching
const PREFERRED_RECIPE_DOMAINS = [
  "allrecipes.com",
  "bbcgoodfood.com",
  "bbc.co.uk",
  "seriouseats.com",
  "simplyrecipes.com",
  "bonappetit.com",
  "delish.com",
  "epicurious.com",
  "foodnetwork.com",
  "kingarthurbaking.com",
  "loveandlemons.com",
  "minimalistbaker.com",
  "recipetineats.com",
  "sallysbakingaddiction.com",
  "skinnytaste.com",
  "spendwithpennies.com",
  "tasteofhome.com",
  "thekitchn.com",
  "cookieandkate.com",
  "budgetbytes.com",
  "inspiredtaste.net",
  "onceuponachef.com",
  "downshiftology.com",
];

/* =========================================================
   1. Safe Static Frontend Serving
   (Only serve frontend files; never expose .env or server.js)
   ========================================================= */

const PUBLIC_FILES = new Map([
  ["/", "index.html"],
  ["/index.html", "index.html"],
  ["/styles.css", "styles.css"],
  ["/illustrations.js", "illustrations.js"],
  ["/app.js", "app.js"],
]);

app.get(Array.from(PUBLIC_FILES.keys()), (req, res) => {
  const filename = PUBLIC_FILES.get(req.path);
  res.sendFile(path.join(__dirname, filename));
});

/* =========================================================
   2. Health & Recipe Search API Endpoints
   ========================================================= */

app.get("/api/health", (req, res) => {
  const apiKey = getConfiguredTavilyApiKey();
  res.json({
    ok: true,
    provider: "tavily-web-search",
    searchConfigured: Boolean(apiKey),
  });
});

/**
 * GET /api/recipes/search?ingredients=egg,potato,mushrooms
 * 1. Validates entered ingredients.
 * 2. Searches the web via Tavily Search API.
 * 3. Fetches accessible recipe pages and extracts Schema.org Recipe JSON-LD.
 * 4. Returns deduplicated recipe objects with original source URLs.
 */
app.get("/api/recipes/search", async (req, res) => {
  const rawIngredients = String(req.query.ingredients || "");
  const ingredients = parseIngredientsQuery(rawIngredients);

  if (ingredients.length === 0) {
    return res.status(400).json({
      error: "EMPTY_INGREDIENTS",
      message: "Please enter at least one ingredient to search for recipes.",
    });
  }

  const apiKey = getConfiguredTavilyApiKey();
  if (!apiKey) {
    return res.status(503).json({
      error: "MISSING_API_KEY",
      message:
        "Tavily API key is not configured. Add TAVILY_API_KEY to your .env file and restart the server.",
    });
  }

  try {
    const query = buildSearchQuery(ingredients);
    const cacheKey = query.toLowerCase();
    const cached = getCachedValue(searchCache, cacheKey);

    if (cached) {
      return res.json({
        query,
        ingredients,
        recipes: cached,
        cached: true,
      });
    }

    // Step 1: Search the web using Tavily Search API
    const candidates = await searchTavilyWebRecipes(query, apiKey);

    if (candidates.length === 0) {
      return res.json({
        query,
        ingredients,
        recipes: [],
      });
    }

    // Step 2: Fetch each accessible candidate page and extract Schema.org Recipe JSON-LD
    const extracted = await Promise.all(
      candidates.slice(0, MAX_CANDIDATE_PAGES).map((candidate) =>
        fetchAndExtractRecipe(candidate)
      )
    );

    // Step 3: Deduplicate recipes by URL and title+domain
    const deduplicated = deduplicateRecipes(extracted.filter(Boolean));

    setCachedValue(searchCache, cacheKey, deduplicated);

    return res.json({
      query,
      ingredients,
      recipes: deduplicated,
    });
  } catch (error) {
    console.error("Recipe search error:", error.message || error);

    if (error.code === "TAVILY_AUTH_ERROR") {
      return res.status(502).json({
        error: "SEARCH_AUTH_ERROR",
        message: "Your Tavily API key was rejected. Please verify TAVILY_API_KEY in .env.",
      });
    }

    if (error.code === "TAVILY_RATE_LIMIT") {
      return res.status(429).json({
        error: "SEARCH_RATE_LIMIT",
        message: "Web search quota or rate limit reached. Please try again shortly.",
      });
    }

    return res.status(502).json({
      error: "SEARCH_FAILED",
      message: "Could not complete web recipe search right now. Please try again shortly.",
    });
  }
});

/* =========================================================
   3. Tavily Web Search Integration
   ========================================================= */

function getConfiguredTavilyApiKey() {
  const key = (process.env.TAVILY_API_KEY || "").trim();
  if (!key || key === "your_tavily_api_key_here") {
    return "";
  }
  return key;
}

function parseIngredientsQuery(raw) {
  return raw
    .split(",")
    .map((item) => item.replace(/\s+/g, " ").trim().toLowerCase())
    .filter(Boolean)
    .slice(0, MAX_SEARCH_INGREDIENTS);
}

/**
 * Construct a focused recipe web search query from the user's ingredients.
 */
function buildSearchQuery(ingredients) {
  return `${ingredients.join(" ")} recipe`;
}

/**
 * Call Tavily Search API and filter/rank results toward real recipe pages.
 */
async function searchTavilyWebRecipes(query, apiKey) {
  const response = await fetch(TAVILY_SEARCH_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      query,
      search_depth: "basic",
      max_results: 15,
      include_answer: false,
      exclude_domains: Array.from(EXCLUDED_DOMAINS),
    }),
    signal: AbortSignal.timeout(SEARCH_TIMEOUT_MS),
  });

  if (response.status === 401 || response.status === 403) {
    const err = new Error("Tavily API authentication failed");
    err.code = "TAVILY_AUTH_ERROR";
    throw err;
  }

  if (response.status === 429) {
    const err = new Error("Tavily API rate limit reached");
    err.code = "TAVILY_RATE_LIMIT";
    throw err;
  }

  if (!response.ok) {
    throw new Error(`Tavily Search API returned HTTP ${response.status}`);
  }

  const data = await response.json();
  return normalizeSearchCandidates(data && data.results);
}

/**
 * Filter out non-recipe domains, deduplicate URLs, and rank recipe websites first.
 */
function normalizeSearchCandidates(rawResults) {
  const results = Array.isArray(rawResults) ? rawResults : [];
  const seenUrls = new Set();
  const scoredCandidates = [];

  results.forEach((item) => {
    if (!item || !item.url || !item.title) return;

    const cleanUrl = normalizeUrl(item.url);
    if (!cleanUrl || seenUrls.has(cleanUrl)) return;

    const hostname = extractHostname(cleanUrl);
    if (!hostname || isExcludedDomain(hostname)) return;

    seenUrls.add(cleanUrl);

    const title = decodeHtmlEntities(String(item.title).trim());
    const score = scoreRecipeCandidate(cleanUrl, hostname, title);

    scoredCandidates.push({
      url: cleanUrl,
      title,
      hostname,
      score,
    });
  });

  scoredCandidates.sort((a, b) => b.score - a.score);
  return scoredCandidates;
}

function normalizeUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "";
    }
    ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "fbclid", "gclid"].forEach(
      (param) => parsed.searchParams.delete(param)
    );
    parsed.hash = "";
    return parsed.toString().replace(/\/$/, "");
  } catch {
    return "";
  }
}

function extractHostname(urlString) {
  try {
    return new URL(urlString).hostname.replace(/^www\./i, "").toLowerCase();
  } catch {
    return "";
  }
}

function isExcludedDomain(hostname) {
  for (const domain of EXCLUDED_DOMAINS) {
    if (hostname === domain || hostname.endsWith(`.${domain}`)) {
      return true;
    }
  }
  return false;
}

function scoreRecipeCandidate(url, hostname, title) {
  let score = 0;
  const lowerUrl = url.toLowerCase();
  const lowerTitle = title.toLowerCase();

  if (PREFERRED_RECIPE_DOMAINS.some((d) => hostname === d || hostname.endsWith(`.${d}`))) {
    score += 50;
  }
  if (/\/recipe(s)?\b/i.test(lowerUrl)) {
    score += 25;
  }
  if (lowerTitle.includes("recipe")) {
    score += 15;
  }
  if (/\b\d+\s+(best|easy|top|great|amazing)\b/i.test(lowerTitle) || /\brecipes\b/i.test(lowerTitle)) {
    score -= 10;
  }

  return score;
}

/* =========================================================
   4. Accessible Recipe Page Fetching & JSON-LD Extraction
   ========================================================= */

/**
 * Fetch an accessible recipe page and extract Schema.org Recipe JSON-LD.
 * Never bypasses paywalls, CAPTCHAs, or access restrictions.
 * If structured recipe data is unavailable, returns title + original source link only.
 */
async function fetchAndExtractRecipe(candidate) {
  const cached = getCachedValue(pageCache, candidate.url);
  if (cached) {
    return cached;
  }

  const fallbackRecipe = buildUnavailableRecipe(candidate, candidate.url, candidate.title);

  try {
    const response = await fetch(candidate.url, {
      method: "GET",
      headers: {
        "User-Agent": "SmartRecipeFinder/1.0 (+http://localhost)",
        Accept: "text/html,application/xhtml+xml",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(PAGE_FETCH_TIMEOUT_MS),
    });

    const finalUrl = normalizeUrl(response.url) || candidate.url;
    const finalHost = extractHostname(finalUrl) || candidate.hostname;

    if (isExcludedDomain(finalHost)) {
      return null;
    }

    if (!response.ok) {
      return buildUnavailableRecipe(candidate, finalUrl, candidate.title);
    }

    const contentType = (response.headers.get("content-type") || "").toLowerCase();
    if (!contentType.includes("text/html") && !contentType.includes("application/xhtml+xml")) {
      return buildUnavailableRecipe(candidate, finalUrl, candidate.title);
    }

    const html = await response.text();
    const extracted = extractRecipeFromHtml(html, finalUrl, candidate.title);

    if (extracted) {
      setCachedValue(pageCache, candidate.url, extracted);
      return extracted;
    }

    const htmlTitle = extractHtmlPageTitle(html) || candidate.title;
    const unavailable = buildUnavailableRecipe(candidate, finalUrl, htmlTitle);
    setCachedValue(pageCache, candidate.url, unavailable);
    return unavailable;
  } catch {
    return fallbackRecipe;
  }
}

function buildUnavailableRecipe(candidate, resolvedUrl, resolvedTitle) {
  const finalUrl = resolvedUrl || candidate.url;
  const host = extractHostname(finalUrl) || candidate.hostname || "web";
  return {
    id: makeRecipeId(finalUrl),
    name: resolvedTitle || candidate.title || host,
    image: null,
    ingredients: [],
    instructions: [],
    prepTime: null,
    cookTime: null,
    totalTime: null,
    rawCategory: "Web Recipe",
    displayCategory: "Dinner",
    appCategories: ["Lunch", "Dinner"],
    sourceWebsite: host,
    sourceUrl: finalUrl,
    structuredDataAvailable: false,
  };
}

function extractHtmlPageTitle(html) {
  try {
    const $ = cheerio.load(html);
    return cleanText($("title").first().text());
  } catch {
    return "";
  }
}

/**
 * Parse Schema.org Recipe JSON-LD blocks from an HTML page.
 * Returns null if no accessible Recipe JSON-LD with ingredients exists.
 */
function extractRecipeFromHtml(html, pageUrl, fallbackTitle = "") {
  if (!html || typeof html !== "string") return null;

  const $ = cheerio.load(html);
  const jsonLdScripts = $('script[type="application/ld+json"]');
  let recipeNode = null;

  jsonLdScripts.each((_, el) => {
    if (recipeNode) return;
    const rawJson = $(el).html();
    if (!rawJson) return;

    try {
      const parsed = JSON.parse(rawJson.trim());
      recipeNode = findRecipeNode(parsed);
    } catch {
      // Skip malformed JSON-LD script blocks safely
    }
  });

  if (!recipeNode) {
    return null;
  }

  const extractedIngredients = extractIngredientsList(
    recipeNode.recipeIngredient || recipeNode.ingredients
  );

  if (extractedIngredients.length === 0) {
    return null;
  }

  const name =
    cleanText(recipeNode.name) || cleanText(fallbackTitle) || "Untitled Recipe";
  const image = extractImageUrl(recipeNode.image);
  const instructions = extractInstructionsList(recipeNode.recipeInstructions);
  const prepTime = formatIsoDuration(recipeNode.prepTime);
  const cookTime = formatIsoDuration(recipeNode.cookTime);
  const totalTime = formatIsoDuration(recipeNode.totalTime);
  const rawCategory = extractCategoryText(recipeNode.recipeCategory, recipeNode.recipeCuisine);
  const categoryInfo = mapRecipeToAppCategories(rawCategory, name);
  const sourceWebsite = extractHostname(pageUrl) || "web";

  return {
    id: makeRecipeId(pageUrl),
    name,
    image,
    ingredients: extractedIngredients.map((text) => ({
      name: text,
      displayText: text,
    })),
    instructions,
    prepTime,
    cookTime,
    totalTime,
    rawCategory: rawCategory || "Recipe",
    displayCategory: categoryInfo.primary,
    appCategories: categoryInfo.groups,
    sourceWebsite,
    sourceUrl: pageUrl,
    structuredDataAvailable: true,
  };
}

/**
 * Recursively find the Schema.org Recipe object in JSON-LD (handles arrays & @graph).
 */
function findRecipeNode(node) {
  if (!node || typeof node !== "object") return null;

  if (Array.isArray(node)) {
    for (const item of node) {
      const found = findRecipeNode(item);
      if (found) return found;
    }
    return null;
  }

  const typeValue = node["@type"];
  const types = Array.isArray(typeValue) ? typeValue : [typeValue];
  const isRecipeType = types.some(
    (t) =>
      typeof t === "string" &&
      (t.toLowerCase() === "recipe" || t.toLowerCase().endsWith("/recipe"))
  );

  if (isRecipeType) {
    return node;
  }

  if (Array.isArray(node["@graph"])) {
    return findRecipeNode(node["@graph"]);
  }

  return null;
}

function extractIngredientsList(rawIngredients) {
  if (!rawIngredients) return [];
  const list = Array.isArray(rawIngredients) ? rawIngredients : [rawIngredients];

  return list
    .map((item) => {
      if (typeof item === "string") return cleanText(item);
      if (item && typeof item === "object" && item.name) return cleanText(item.name);
      return "";
    })
    .filter(Boolean);
}

function extractInstructionsList(rawInstructions) {
  if (!rawInstructions) return [];

  if (typeof rawInstructions === "string") {
    return cleanText(rawInstructions)
      .split(/\n+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 2);
  }

  if (!Array.isArray(rawInstructions)) {
    if (typeof rawInstructions === "object" && rawInstructions.text) {
      const t = cleanText(rawInstructions.text);
      return t ? [t] : [];
    }
    return [];
  }

  const steps = [];
  rawInstructions.forEach((entry) => {
    if (!entry) return;
    if (typeof entry === "string") {
      const cleaned = cleanText(entry);
      if (cleaned) steps.push(cleaned);
    } else if (Array.isArray(entry.itemListElement)) {
      steps.push(...extractInstructionsList(entry.itemListElement));
    } else if (entry.text) {
      const cleaned = cleanText(entry.text);
      if (cleaned) steps.push(cleaned);
    } else if (entry.name) {
      const cleaned = cleanText(entry.name);
      if (cleaned) steps.push(cleaned);
    }
  });

  return steps;
}

function extractImageUrl(rawImage) {
  if (!rawImage) return null;

  if (typeof rawImage === "string") {
    return isValidHttpUrl(rawImage) ? rawImage : null;
  }

  if (Array.isArray(rawImage)) {
    for (const item of rawImage) {
      const url = extractImageUrl(item);
      if (url) return url;
    }
    return null;
  }

  if (typeof rawImage === "object") {
    const candidate = rawImage.url || rawImage.contentUrl;
    return typeof candidate === "string" && isValidHttpUrl(candidate) ? candidate : null;
  }

  return null;
}

function isValidHttpUrl(str) {
  try {
    const u = new URL(str);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Convert ISO-8601 duration (e.g., "PT1H20M", "PT15M") to readable text.
 */
function formatIsoDuration(iso) {
  if (!iso || typeof iso !== "string") return null;
  const match = iso.trim().match(/^P(?:\d+D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/i);
  if (!match) return null;

  const hours = Number(match[1] || 0);
  const mins = Number(match[2] || 0);
  const parts = [];

  if (hours > 0) parts.push(`${hours} ${hours === 1 ? "hr" : "hrs"}`);
  if (mins > 0) parts.push(`${mins} ${mins === 1 ? "min" : "mins"}`);

  return parts.length > 0 ? parts.join(" ") : null;
}

function extractCategoryText(rawCategory, rawCuisine) {
  const pickFirst = (val) => {
    if (!val) return "";
    if (Array.isArray(val)) return cleanText(val[0] || "");
    return cleanText(String(val));
  };
  return pickFirst(rawCategory) || pickFirst(rawCuisine) || "";
}

function mapRecipeToAppCategories(rawCategory, recipeName) {
  const combined = `${rawCategory} ${recipeName}`.toLowerCase();

  if (/breakfast|brunch|omelette|frittata|pancake|waffle|oatmeal|granola/.test(combined)) {
    return { primary: "Breakfast", groups: ["Breakfast"] };
  }
  if (/snack|appetizer|starter|side|dessert|cake|cookie|dip|finger food/.test(combined)) {
    return { primary: "Snacks", groups: ["Snacks", "Lunch"] };
  }
  if (/salad|sandwich|wrap|soup|lunch|pasta|bowl/.test(combined)) {
    return { primary: "Lunch", groups: ["Lunch", "Dinner"] };
  }
  return { primary: "Dinner", groups: ["Dinner", "Lunch"] };
}

/* =========================================================
   5. Utilities & Caching
   ========================================================= */

function deduplicateRecipes(recipes) {
  const seenUrls = new Set();
  const seenTitleHosts = new Set();
  const result = [];

  recipes.forEach((recipe) => {
    const urlKey = (recipe.sourceUrl || "").toLowerCase();
    const titleHostKey = `${(recipe.name || "").toLowerCase().trim()}@${recipe.sourceWebsite}`;

    if (seenUrls.has(urlKey) || seenTitleHosts.has(titleHostKey)) {
      return;
    }
    seenUrls.add(urlKey);
    seenTitleHosts.add(titleHostKey);
    result.push(recipe);
  });

  return result;
}

function makeRecipeId(url) {
  let hash = 0;
  for (let i = 0; i < url.length; i++) {
    hash = (hash * 31 + url.charCodeAt(i)) >>> 0;
  }
  return `web-${hash.toString(36)}`;
}

function cleanText(str) {
  if (!str || typeof str !== "string") return "";
  return decodeHtmlEntities(str.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim());
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function getCachedValue(cacheMap, key) {
  const entry = cacheMap.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
    cacheMap.delete(key);
    return null;
  }
  return entry.value;
}

function setCachedValue(cacheMap, key, value) {
  cacheMap.set(key, { value, timestamp: Date.now() });
}

function startServer(port, attemptsLeft = 10) {
  const server = app.listen(port, () => {
    console.log(`Smart Recipe Finder running at http://localhost:${port}`);
  });

  server.on("error", (err) => {
    if (err.code === "EADDRINUSE" && attemptsLeft > 0) {
      const nextPort = port + 1;
      console.warn(`Port ${port} is already in use. Trying port ${nextPort}...`);
      startServer(nextPort, attemptsLeft - 1);
      return;
    }
    console.error("Failed to start server:", err.message);
    process.exit(1);
  });
}

if (require.main === module) {
  startServer(PORT);
}

// Export Express app directly for Vercel Serverless Functions,
// while attaching helpers so test scripts can import them cleanly.
app.app = app;
app.buildSearchQuery = buildSearchQuery;
app.extractRecipeFromHtml = extractRecipeFromHtml;
app.formatIsoDuration = formatIsoDuration;
app.mapRecipeToAppCategories = mapRecipeToAppCategories;
app.normalizeSearchCandidates = normalizeSearchCandidates;
app.parseIngredientsQuery = parseIngredientsQuery;

module.exports = app;
