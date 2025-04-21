import mongoose from "mongoose";
import { ProductSchema, VehicleFitmentSchema } from "../schema";

const Products = mongoose.models.Products || mongoose.model('Products', ProductSchema);
const VehicleFitments = mongoose.models.Fitments || mongoose.model('Fitments', VehicleFitmentSchema);

export {
    Products,
    VehicleFitments
}