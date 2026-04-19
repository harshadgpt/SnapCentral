const mongoose = require('mongoose');

const PricingSchema = new mongoose.Schema({
    plan_name: { type: String, required: true },
    price: { type: Number, required: true },
    features: { type: String, required: true }, // Storing as string to match SQL text field, or could be array
    is_active: { type: Boolean, default: true }
});

module.exports = mongoose.model('Pricing', PricingSchema);
