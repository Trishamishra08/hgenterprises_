const CompanyDocument = require('../models/CompanyDocument');
const crudRouter = require('../utils/crudRouter');

// GET /api/documents?group=catalogue|company&section=...
module.exports = crudRouter(CompanyDocument, { sort: { order: 1, date: -1, createdAt: -1 }, publicFilters: ['group', 'section'] });
