const mongoose = require('mongoose');

const topicschema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    title: {
        type: String,
        required: true,
        trim: true,
    },
    notes: {
        type: String,
        required: false,
    },
    tags: {
        type: [String],
        default: [],
    },
    schedule: {
        ef: {
            type: Number,
            default: 2.5,
        },
        repetitions: {
            type: Number,
            default: 0,
        },
        intervaldays: {
            type: Number,
            default: 0,
        },
        nextreviewdate: {
            type: Date,
            default: Date.now,
        }, 
    }
}, { timestamps: true });

const Topic = mongoose.model("Topic",topicschema);
module.exports = Topic;