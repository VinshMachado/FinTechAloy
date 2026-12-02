const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: {
        values: ['buyer', 'distributor', 'seller'],
        message: '{VALUE} is not a valid role',
      },
      required: [true, 'role is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'phone is required'],
      trim: true,
    },
    balance: {
      type: Number,
      default: 0,
      min: [0, 'balance cannot be negative'],
    },
    address: {
      type: String,
      required: [true, 'address is required'],
      trim: true,
    },
    reviews: {
      type: [
        {
          reviewer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
          },
          rating: {
            type: Number,
            min: 1,
            max: 5,
          },
          comment: {
            type: String,
            trim: true,
          },
          createdAt: {
            type: Date,
            default: Date.now,
          },
        },
      ],
      default: [],
    },
    successful: {
      type: Number,
      default: 0,
      min: [0, 'successful count cannot be negative'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);