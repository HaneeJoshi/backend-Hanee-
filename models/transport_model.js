import mongoose from "mongoose";

const transportPostSchema = new mongoose.Schema({
    destination: {
        type: String,
        required: true,
        trim: true,
    },
    dateTime: {
        type: Date,
        required: true,
    },
    // The name of the student who posted (e.g., "John")
    author: {
        type: String,
        required: true,
    },
    // The user ID of the student who posted (links to user_model)
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    // An array of User IDs who have joined/liked this post
    joinedBy: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }]
}, { timestamps: true });

export default mongoose.model('TransportPost', transportPostSchema);