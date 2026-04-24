const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Event title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
    },
    description: {
      type: String,
      required: [true, "Event description is required"],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, "Event date is required"],
    },
    location: {
      type: String,
      required: [true, "Event location is required"],
      trim: true,
    },
    totalTickets: {
      type: Number,
      required: [true, "Total tickets count is required"],
      min: [1, "Total tickets must be at least 1"],
    },
    availableTickets: {
      type: Number,
      min: [0, "Available tickets cannot be negative"],
    },
    price: {
      type: Number,
      required: [true, "Ticket price is required"],
      min: [0, "Price cannot be negative"],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

// Set availableTickets = totalTickets on first create
eventSchema.pre("save", function (next) {
  if (this.isNew) {
    this.availableTickets = this.totalTickets;
  }
  next();
});

// Virtual: isSoldOut
eventSchema.virtual("isSoldOut").get(function () {
  return this.availableTickets === 0;
});

eventSchema.set("toJSON", { virtuals: true });
eventSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Event", eventSchema);
