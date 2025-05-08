import { Schema } from "mongoose";

const PageTypeSchema = new Schema(
    {
        id: { type: Number, required: true },
        value: { type: String, required: true },
        type: { type: String, required: true, enum : ['part', 'brand', 'year', 'make', 'model', 'submodel', 'engine'] },
        key: { type: String, required: true },
        make_key: { type: String },
        make_id: { type: String },
    }
);

export default PageTypeSchema;
