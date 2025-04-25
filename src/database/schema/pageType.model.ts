import { Schema } from "mongoose";

const PageTypeSchema = new Schema(
    {
        id: { type: Number, required: true },
        value: { type: String, required: true },
        type: { type: String, required: true },
        key: { type: String, required: true },
    }
);

export default PageTypeSchema
