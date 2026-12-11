const GalleryItem = require('../models/GalleryItem');
const crudRouter = require('../utils/crudRouter');

// GET /api/gallery?category=factory-manufacturing
module.exports = crudRouter(GalleryItem, { sort: { order: 1, date: -1, createdAt: -1 }, publicFilters: ['category'] });
