const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
    _id: { type: String, required: true }, // Using the generated 10-digit ID as _id
    service_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Service' },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String },
    start_date: { type: Date, required: true },
    end_date: { type: Date, required: true },
    duration: { type: String },
    details: { type: String },
    status: { type: String, enum: ['Pending', 'Approved', 'Rejected', 'Cancelled'], default: 'Pending' },
    rejection_reason: { type: String },
    created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Booking', BookingSchema);
