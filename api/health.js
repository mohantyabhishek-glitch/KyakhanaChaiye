// Vercel Serverless Function for GET /api/health
const app = require("../server");

module.exports = (req, res) => {
  if (!req.url || !req.url.startsWith("/api/health")) {
    const q = req.url && req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "";
    req.url = `/api/health${q}`;
  }
  return app(req, res);
};
