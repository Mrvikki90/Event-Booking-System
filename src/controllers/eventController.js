const Event = require("../models/Event");
const { successResponse, errorResponse } = require("../utils/apiResponse");
const logger = require("../utils/logger");

// Create a new event ||  Admin only
const createEvent = async (req, res, next) => {
  try {
    const { title, description, date, location, totalTickets, price } =
      req.body;

    if (
      !title ||
      !description ||
      !date ||
      !location ||
      !totalTickets ||
      price === undefined
    ) {
      return errorResponse(
        res,
        400,
        "All fields are required: title, description, date, location, totalTickets, price.",
      );
    }

    const event = await Event.create({
      title,
      description,
      date,
      location,
      totalTickets,
      price,
      createdBy: req.user._id,
    });

    logger.info(`Event created: "${title}" by admin ${req.user.email}`);

    return successResponse(res, 201, "Event created successfully.", event);
  } catch (error) {
    next(error);
  }
};

// Get all events
const getAllEvents = async (req, res, next) => {
  try {
    const events = await Event.find()
      .populate("createdBy", "name email")
      .sort({ date: 1 });

    return successResponse(res, 200, "Events fetched successfully.", {
      count: events.length,
      events,
    });
  } catch (error) {
    next(error);
  }
};

// Get single event by ID
const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id).populate(
      "createdBy",
      "name email",
    );

    if (!event) {
      return errorResponse(res, 404, "Event not found.");
    }

    return successResponse(res, 200, "Event fetched successfully.", event);
  } catch (error) {
    next(error);
  }
};

// Update an event
const updateEvent = async (req, res, next) => {
  try {
    const allowedFields = ["title", "description", "date", "location", "price"];
    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    // totalTickets update: also adjust availableTickets proportionally
    if (req.body.totalTickets !== undefined) {
      const event = await Event.findById(req.params.id);
      if (!event) return errorResponse(res, 404, "Event not found.");

      const diff = req.body.totalTickets - event.totalTickets;
      updates.totalTickets = req.body.totalTickets;
      updates.availableTickets = Math.max(0, event.availableTickets + diff);
    }

    const event = await Event.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!event) {
      return errorResponse(res, 404, "Event not found.");
    }

    logger.info(`Event updated: "${event.title}" by admin ${req.user.email}`);

    return successResponse(res, 200, "Event updated successfully.", event);
  } catch (error) {
    next(error);
  }
};

// Delete an event
const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);

    if (!event) {
      return errorResponse(res, 404, "Event not found.");
    }

    logger.info(`Event deleted: "${event.title}" by admin ${req.user.email}`);

    return successResponse(res, 200, "Event deleted successfully.");
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
