# Event Booking System API

Built for **Digiflux Technologies Private Limited** practical assessment.

## Tech Stack

- **Node.js** + **Express**
- **MongoDB** + **Mongoose**
- **JWT** Authentication
- **Winston** for logging
- **bcryptjs** for password hashing

---

## Project Structure

```
event-booking-api/
├── src/
│   ├── app.js                    # Entry point
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js     # signup, login
│   │   ├── eventController.js    # CRUD for events
│   │   └── bookingController.js  # book tickets, my bookings
│   ├── middlewares/
│   │   ├── auth.js               # JWT protect + role authorize
│   │   ├── errorHandler.js       # Global error handler
│   │   └── requestLogger.js      # HTTP request logger
│   ├── models/
│   │   ├── User.js               # User schema
│   │   ├── Event.js              # Event schema
│   │   └── Booking.js            # Booking schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── eventRoutes.js
│   │   └── bookingRoutes.js
│   └── utils/
│       ├── apiResponse.js        # Standardized success/error responses
│       └── logger.js             # Winston logger config
├── logs/                         # Auto-created log files
├── .env.example
├── .gitignore
└── package.json
```

---

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
```

```
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/event_booking?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

### 3. Start the server
```bash
npm run dev
```

---

## All APIs with Payloads

---

### 1. User Signup
**POST** `http://localhost:5000/signup`

No token needed.

**Body:**
```json
{
  "name": "Hitesh Sharma",
  "email": "hitesh@gmail.com",
  "password": "hitesh123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "665f1b2c3e4a5b6c7d8e9f00",
      "name": "Hitesh Sharma",
      "email": "hitesh@gmail.com",
      "role": "user"
    }
  }
}
```

---

### 2. User Login
**POST** `http://localhost:5000/login`

No token needed.

**Body:**
```json
{
  "email": "hitesh@gmail.com",
  "password": "hitesh123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "665f1b2c3e4a5b6c7d8e9f00",
      "name": "Hitesh Sharma",
      "email": "hitesh@gmail.com",
      "role": "user"
    }
  }
}
```

> Copy the `token` from login response and use it as `Authorization: Bearer <token>` in all protected routes.

---

### 3. Admin Setup

Admin cannot be created via API (security by design). Follow these steps:

1. Signup normally using the signup API
2. Go to **MongoDB Atlas** → Collections → `users`
3. Find your user document → click Edit
4. Change `role: "user"` to `role: "admin"` → Save
5. Login again to get a fresh admin token

---

### 4. Create Event (Admin only)
**POST** `http://localhost:5000/events`

**Header:**
```
Authorization: Bearer <admin_token>
```

**Body:**
```json
{
  "title": "Tech Conference 2025",
  "description": "Annual developer meetup for latest tech trends",
  "date": "2025-09-15T09:00:00.000Z",
  "location": "Bangalore, India",
  "totalTickets": 100,
  "price": 499
}
```

**Response:**
```json
{
  "success": true,
  "message": "Event created successfully.",
  "data": {
    "_id": "665f1b2c3e4a5b6c7d8e9f01",
    "title": "Tech Conference 2025",
    "availableTickets": 100,
    "totalTickets": 100,
    "price": 499,
    "isSoldOut": false
  }
}
```

---

### 5. Get All Events (Public)
**GET** `http://localhost:5000/events`

No token, no body needed.

**Response:**
```json
{
  "success": true,
  "message": "Events fetched successfully.",
  "data": {
    "count": 1,
    "events": [...]
  }
}
```

---

### 6. Get Event By ID (Public)
**GET** `http://localhost:5000/events/:id`

Replace `:id` with the event `_id`. No token, no body needed.

---

### 7. Update Event (Admin only)
**PUT** `http://localhost:5000/events/:id`

**Header:**
```
Authorization: Bearer <admin_token>
```

**Body** (send only fields you want to update):
```json
{
  "title": "Tech Conference 2025 - Updated",
  "price": 599,
  "location": "Mumbai, India"
}
```

---

### 8. Delete Event (Admin only)
**DELETE** `http://localhost:5000/events/:id`

**Header:**
```
Authorization: Bearer <admin_token>
```

No body needed.

---

### 9. Book Tickets (User only)
**POST** `http://localhost:5000/bookings/:id/event/book`

Replace `:id` with the event `_id`.

**Header:**
```
Authorization: Bearer <user_token>
```

**Body:**
```json
{
  "ticketsBooked": 2
}
```

**Response:**
```json
{
  "success": true,
  "message": "Booking confirmed successfully.",
  "data": {
    "booking": {
      "_id": "665f1b2c3e4a5b6c7d8e9f02",
      "ticketsBooked": 2,
      "status": "confirmed",
      "totalPrice": 998
    },
    "event": {
      "title": "Tech Conference 2025",
      "remainingTickets": 98
    }
  }
}
```

**Possible error responses:**
```json
{ "success": false, "message": "You have already booked this event." }
{ "success": false, "message": "Sorry, this event is sold out." }
{ "success": false, "message": "Only 1 ticket(s) remaining." }
```

---

### 10. Get My Bookings (User only)
**GET** `http://localhost:5000/bookings/mybookings`

**Header:**
```
Authorization: Bearer <user_token>
```

No body needed.

**Response:**
```json
{
  "success": true,
  "message": "Bookings fetched successfully.",
  "data": {
    "count": 1,
    "bookings": [
      {
        "_id": "665f1b2c3e4a5b6c7d8e9f02",
        "ticketsBooked": 2,
        "status": "confirmed",
        "totalPrice": 998,
        "event": {
          "title": "Tech Conference 2025",
          "date": "2025-09-15T09:00:00.000Z",
          "location": "Bangalore, India",
          "price": 499
        }
      }
    ]
  }
}
```

---

## All Routes Summary

| Method | Route                        | Access     | Description           |
|--------|------------------------------|------------|-----------------------|
| POST   | /signup                      | Public     | Register new user     |
| POST   | /login                       | Public     | Login, get JWT token  |
| POST   | /events                      | Admin only | Create event          |
| GET    | /events                      | Public     | List all events       |
| GET    | /events/:id                  | Public     | Get single event      |
| PUT    | /events/:id                  | Admin only | Update event          |
| DELETE | /events/:id                  | Admin only | Delete event          |
| POST   | /bookings/:id/event/book     | User only  | Book tickets          |
| GET    | /bookings/mybookings         | User only  | Get my bookings       |

---

## Race Condition Handling

The booking endpoint uses **MongoDB's atomic `findOneAndUpdate`** with a condition:

```js
Event.findOneAndUpdate(
  { _id: eventId, availableTickets: { $gte: ticketsBooked } },
  { $inc: { availableTickets: -ticketsBooked } },
  { new: true }
)
```

This guarantees that even if two users simultaneously try to book the last ticket:
- MongoDB processes one request at a time at the document level
- If `availableTickets >= ticketsBooked` condition fails, the update returns `null`
- The second user gets a clear "sold out" error
- `availableTickets` can never go below `0`

---

## Response Format

All responses follow this structure:

**Success:**
```json
{
  "success": true,
  "message": "...",
  "data": { ... }
}
```

**Error:**
```json
{
  "success": false,
  "message": "..."
}
```
