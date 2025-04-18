const mongoose = require('mongoose');

let isConnected;

async function connectToDatabase() {
    if (isConnected) {
        return;
    }

    try {
        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 5000
        });

        // Get the database object
        const db = mongoose.connection.db;

        // Get the database name
        const dbName = db.databaseName;
        console.log('Database Name:', dbName);

        // Fetch all collections
        const collections = await db.listCollections().toArray();
        // Extract collection names
        const collectionNames = collections.map(collection => collection.name);
        console.log('Collections:', collectionNames);

        isConnected = true;
        console.info('Data base connected', isConnected)
    } catch (error) {
        console.error('Database issue', error)
    }
}

export default connectToDatabase 
