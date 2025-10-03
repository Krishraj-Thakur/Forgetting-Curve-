const mongoose = require('mongoose');

const studyentryschema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    topic: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Topic",   
        required: true, 
    },
    reviewedate: {
        type: Date,
        default: Date.now,
    },
    quality: {
        type: Number,
        required: true,
        min: 0,
        max: 5,
    },
    notes: {
        type: String,
    },
    ef: {
        type: Number,
    },
    intervaldays: {
        type: Number,
    },
    
}, { timestamps: true });   

const Studyentry = mongoose.model("Studyentry",studyentryschema);
module.exports = Studyentry;