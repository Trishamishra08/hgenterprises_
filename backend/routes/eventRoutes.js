const Event = require('../models/Event');
const crudRouter = require('../utils/crudRouter');

// GET /api/events?when=upcoming|past — upcoming = today or later (an event that ends today is still upcoming)
module.exports = crudRouter(Event, {
    sort: { date: 1 },
    beforeList(filter, req) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (req.query.when === 'upcoming') filter.$or = [{ date: { $gte: today } }, { endDate: { $gte: today } }];
        if (req.query.when === 'past') filter.$and = [{ date: { $lt: today } }, { $or: [{ endDate: null }, { endDate: { $lt: today } }] }];
        return filter;
    },
});
