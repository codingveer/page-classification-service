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

        isConnected = true;
        console.info('Data base connected', isConnected)
    } catch (error) {
        console.error('Database issue', error)
    }
}

export default connectToDatabase 
