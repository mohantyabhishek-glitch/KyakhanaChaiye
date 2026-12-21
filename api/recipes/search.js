// Vercel Serverless Function for GET /api/recipes/search
const app = require("../../server");

module.exports = (req, res) => {
  if (!req.url || !req.url.startsWith("/api/recipes/search")) {
    const q = req.url && req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "";
    req.url = `/api/recipes/search${q}`;
  }
  return app(req, res);
};
