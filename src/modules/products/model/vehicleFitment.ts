const mongoose = require('mongoose');

const VehicleFitmentSchema = new mongoose.Schema({
    year: String,
    make: String,
    model: String,
    submodel: String,
    engine: String,
    fnotes: String,
    sku: String
}, { _id: false });

const VehicleFitment = mongoose.model('Fitments', VehicleFitmentSchema);

export default VehicleFitment;
