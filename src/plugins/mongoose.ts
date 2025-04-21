import fp from 'fastify-plugin';
import mongoose from 'mongoose';
import connectToDatabase from '../database';

async function mongoosePlugin(fastify, options) {
    await connectToDatabase()
    fastify.decorate('mongoose', { mongoose });
}

export default fp(mongoosePlugin);
