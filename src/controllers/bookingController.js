const Event = require("../models/Event");
const Booking = require("../models/Booking");
const { successResponse, errorResponse } = require("../utils/apiResponse");
const logger = require("../utils/logger");

// Book tickets for an event

//
// Race condition strategy:
// To prevent multiple users from booking the same tickets at the same time,
// we use MongoDB's atomic findOneAndUpdate with a check on available tickets.
// This makes sure that if two users try to book at the exact same moment,
// only one booking will succeed.

const bookTickets = async (req, res, next) => {
  try {
    const { ticketsBooked = 1 } = req.body;
    const eventId = req.params.id;
    const userId = req.user._id;

    if (!Number.isInteger(ticketsBooked) || ticketsBooked < 1) {
      return errorResponse(
        res,
        400,
        "ticketsBooked must be a positive integer.",
      );
    }

    // Check for existing confirmed booking by this user for this event
    const existingBooking = await Booking.findOne({
      user: userId,
      event: eventId,
      status: "confirmed",
    });

    if (existingBooking) {
      return errorResponse(res, 409, "You have already booked this event.");
    }

    // Decrease ticket count only if enough tickets are available.
    // MongoDB does the check and update in one step,
    // so two users cannot book the same last ticket at the same time.

    const event = await Event.findOneAndUpdate(
      {
        _id: eventId,
        availableTickets: { $gte: ticketsBooked }, // condition: must have enough tickets
      },
      {
        $inc: { availableTickets: -ticketsBooked }, // atomically decrement
      },
      { new: true },
    );

    if (!event) {
      // Either event doesn't exist or not enough tickets
      const eventExists = await Event.findById(eventId);

      if (!eventExists) {
        return errorResponse(res, 404, "Event not found.");
      }
      return errorResponse(
        res,
        400,
        eventExists.availableTickets === 0
          ? "Sorry, this event is sold out."
          : `Only ${eventExists.availableTickets} ticket(s) remaining.`,
      );
    }

    // Create the booking record
    const booking = await Booking.create({
      user: userId,
      event: eventId,
      ticketsBooked,
      status: "confirmed",
      totalPrice: event.price * ticketsBooked,
    });

    logger.info(
      `Booking confirmed: User ${req.user.email} booked ${ticketsBooked} ticket(s) for "${event.title}"`,
    );

    return successResponse(res, 201, "Booking confirmed successfully.", {
      booking,
      event: {
        id: event._id,
        title: event.title,
        date: event.date,
        location: event.location,
        remainingTickets: event.availableTickets,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get all bookings for the logged-in user
const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("event", "title date location price")
      .sort({ createdAt: -1 });

    return successResponse(res, 200, "Bookings fetched successfully.", {
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { bookTickets, getMyBookings };
