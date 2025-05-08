import fp from 'fastify-plugin';
import mongoose from 'mongoose';
import connectToDatabase from '../database';
import { setLiveData } from '../database/lib/liveStore';
import { LiveCollectionSchema } from '../database/schema';

async function mongoosePlugin(fastify) {
    try {

        await connectToDatabase()

        fastify.decorate('mongoose', { mongoose });

        const LiveCollection = mongoose.model('Live_collections', LiveCollectionSchema);
        const doc = await LiveCollection.findOne();

        if (doc) {
            setLiveData({ catalogName: doc.catalog, fitmentName: doc.fitment, pageTypeName: doc.pagetypes });
            fastify.log.info('Live config loaded into memory.');
        } else {
            fastify.log.warn('No live config found in live_collections.');
        }
    } catch (error) {
        fastify.log.error({
            plugin: 'mongoosePlugin',
            message: error.message,
            stack: error.stack,
        });

        // Optional: add fallback or null mongoose
        fastify.decorate('mongoose', null);
    }
}

export default fp(mongoosePlugin);
