const MarketingBanner = require('../models/MarketingBanner');
const crudRouter = require('../utils/crudRouter');

// GET /api/marketing-banners  (public, active only)  ·  admin: /admin/all, POST, PUT /:id, DELETE /:id
module.exports = crudRouter(MarketingBanner, { sort: { order: 1, createdAt: -1 } });
