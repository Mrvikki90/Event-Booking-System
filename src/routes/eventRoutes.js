const express = require("express");
const router = express.Router();
const {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
} = require("../controllers/eventController");
const { bookTickets } = require("../controllers/bookingController");
const { protect, authorize } = require("../middlewares/auth");

// Public routes
router.get("/", getAllEvents);
router.get("/:id", getEventById);

// Admin only routes
router.post("/", protect, authorize("admin"), createEvent);
router.put("/:id", protect, authorize("admin"), updateEvent);
router.delete("/:id", protect, authorize("admin"), deleteEvent);

module.exports = router;
