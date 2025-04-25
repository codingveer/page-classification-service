import mongoose from "mongoose";
import { ProductSchema, VehicleFitmentSchema, PageTypeSchema } from "../schema";

const Products = mongoose.models.Products || mongoose.model('catalog_2025-04-24', ProductSchema);
const VehicleFitments = mongoose.models.Fitments || mongoose.model('Fitments', VehicleFitmentSchema);
const PageType = mongoose.model('pagetypes_2025-04-24', PageTypeSchema);

export {
    Products,
    VehicleFitments,
    PageType
}