const mongoose = require('mongoose');

const VehicleFitmentSchema = new mongoose.Schema({
    year: String,
    make: String,
    model: String,
    submodel: String,
    engine: String,
    fnotes: String,
    sku: String,
    fitments: mongoose.Schema.Types.Mixed
}, { _id: false });

export default VehicleFitmentSchema;
