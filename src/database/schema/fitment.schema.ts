import mongoose from 'mongoose';

const VehicleFitmentSchema = new mongoose.Schema({
    sku: String,
    fitments: mongoose.Schema.Types.Mixed,
    fnote: mongoose.Schema.Types.Mixed,
    titles: mongoose.Schema.Types.Mixed,

}, { _id: false });

export default VehicleFitmentSchema;
