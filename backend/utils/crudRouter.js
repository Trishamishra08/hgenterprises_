const express = require('express');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

/**
 * Standard content routes for admin-managed collections:
 *   GET    /            public list (active items only), filterable by `publicFilters`
 *   GET    /admin/all   admin list (everything)
 *   POST   /            admin create
 *   PUT    /:id         admin update
 *   DELETE /:id         admin delete
 *
 * @param {mongoose.Model} Model
 * @param {object} opts
 * @param {object} opts.sort            default sort
 * @param {string[]} opts.publicFilters query params copied into the public filter
 * @param {function} opts.beforeList    (filter, req) => filter, to add custom filtering
 * @param {string} opts.populate        path(s) to populate
 */
function crudRouter(Model, { sort = { order: 1, createdAt: -1 }, publicFilters = [], beforeList, populate } = {}) {
    const router = express.Router();
    const admin = [authMiddleware, adminMiddleware];

    const run = (fn) => async (req, res) => {
        try {
            await fn(req, res);
        } catch (err) {
            const status = err.name === 'ValidationError' || err.name === 'CastError' ? 400 : 500;
            res.status(status).json({ message: err.message });
        }
    };

    router.get('/', run(async (req, res) => {
        let filter = { isActive: true };
        publicFilters.forEach((key) => {
            if (req.query[key]) filter[key] = req.query[key];
        });
        if (beforeList) filter = beforeList(filter, req);
        let q = Model.find(filter).sort(sort);
        if (populate) q = q.populate(populate);
        res.json(await q.lean());
    }));

    router.get('/admin/all', ...admin, run(async (req, res) => {
        const filter = {};
        publicFilters.forEach((key) => {
            if (req.query[key]) filter[key] = req.query[key];
        });
        res.json(await Model.find(filter).sort(sort).lean());
    }));

    router.post('/', ...admin, run(async (req, res) => {
        const doc = await Model.create(req.body);
        res.status(201).json(doc);
    }));

    router.put('/:id', ...admin, run(async (req, res) => {
        const doc = await Model.findById(req.params.id);
        if (!doc) return res.status(404).json({ message: 'Not found' });
        doc.set(req.body);
        await doc.save(); // runs validators with the full document (needed for dependent fields)
        res.json(doc);
    }));

    router.delete('/:id', ...admin, run(async (req, res) => {
        const doc = await Model.findByIdAndDelete(req.params.id);
        if (!doc) return res.status(404).json({ message: 'Not found' });
        res.json({ message: 'Deleted' });
    }));

    return router;
}

module.exports = crudRouter;
