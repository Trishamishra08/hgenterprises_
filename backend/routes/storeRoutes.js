const express = require('express');
const Store = require('../models/Store');
const Product = require('../models/Product');
const crudRouter = require('../utils/crudRouter');

const router = express.Router();

/** How close a store's pincode is to the customer's: same pincode, then same area/district/region prefix. */
const closeness = (storePin = '', pin = '') => {
    if (!pin || !storePin) return 0;
    for (let n = 6; n >= 2; n -= 1) {
        if (storePin.slice(0, n) === pin.slice(0, n)) return n;
    }
    return 0;
};

/**
 * GET /api/stores/nearby?pincode=400703&product=<id>&city=Mumbai
 * Stores sorted nearest-first. With `product`, only stores that carry that design
 * (or every store, when the product has no store list).
 */
router.get('/nearby', async (req, res) => {
    try {
        const pin = String(req.query.pincode || '').replace(/\D/g, '').slice(0, 6);
        const city = String(req.query.city || '').trim().toLowerCase();
        const filter = { isActive: true };

        if (req.query.product) {
            const product = await Product.findById(req.query.product).select('availableInStores department').lean().catch(() => null);
            if (product?.availableInStores?.length) filter._id = { $in: product.availableInStores };
            else if (product?.department) filter.$or = [{ departments: product.department }, { departments: { $size: 0 } }];
        }

        const stores = await Store.find(filter).sort({ order: 1, name: 1 }).lean();
        const ranked = stores
            .map((s) => ({ ...s, match: closeness(s.pincode, pin) + (city && s.city?.toLowerCase() === city ? 1 : 0) }))
            .sort((a, b) => b.match - a.match);
        const nearest = pin || city ? ranked.filter((s) => s.match >= 2) : ranked;
        res.json({ stores: nearest.length ? nearest : ranked, exact: nearest.length > 0, total: stores.length });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET /api/stores/cities — city cards with store counts for the Store Locator
router.get('/cities', async (req, res) => {
    try {
        const rows = await Store.aggregate([
            { $match: { isActive: true } },
            { $group: { _id: '$city', count: { $sum: 1 } } },
            { $sort: { count: -1, _id: 1 } },
        ]);
        res.json(rows.map((r) => ({ city: r._id, count: r.count })));
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.use('/', crudRouter(Store, { sort: { order: 1, city: 1, name: 1 }, publicFilters: ['city'] }));

module.exports = router;
