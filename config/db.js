const mongoose = require('mongoose');

// Track connection status
let isConnected = false;

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.databaseURL, {
            serverSelectionTimeoutMS: 30000,
            socketTimeoutMS: 45000,
            connectTimeoutMS: 30000,
        });
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
        isConnected = true;
        return true;
    } catch (error) {
        console.log('❌ Database connection error:', error.message);
        console.log('⚠️  Please check MongoDB Atlas connection string');
        isConnected = false;
        return false;
    }
}

// Export connection check function
const checkConnection = () => isConnected;

module.exports = connectDB;
module.exports.checkConnection = checkConnection;

