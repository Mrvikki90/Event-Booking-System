const express = require("express");
const router = express.Router();
const {
  getMyBookings,
  bookTickets,
} = require("../controllers/bookingController");
const { protect, authorize } = require("../middlewares/auth");

router.get("/mybookings", protect, getMyBookings);

// User booking route
router.post("/:id/event/book", protect, authorize("user"), bookTickets);

module.exports = router;
