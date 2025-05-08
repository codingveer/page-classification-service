import mongoose from 'mongoose';

let isConnected;

async function connectToDatabase() {
    if (isConnected) {
        return;
    }

    try {
        await mongoose.connect(process.env.DOCDB_URI, {
            serverSelectionTimeoutMS: 5000,
        });

        isConnected = true;
        console.info('Database connected', isConnected);
    } catch (error) {
        console.error('Database issues', JSON.stringify(error));
        throw error; // ← rethrow so the plugin can handle it
    }
}

export default connectToDatabase;
