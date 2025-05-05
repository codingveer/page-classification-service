import mongoose from 'mongoose';

const LiveCollectionSchema = new mongoose.Schema({
    catalog: String,
    fitment: String,
    pagetypes: String,
}, { _id: false });

export default LiveCollectionSchema;
