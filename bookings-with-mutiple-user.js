const fetch = require("node-fetch");

const EVENT_ID = "69eb396c71a0fa5b82f7da60";
const BASE_URL = "http://localhost:5000";
const TOTAL_USERS = 10; //

// Step 1 — Create a user and return their token
const createUserAndLogin = async (index) => {
  const email = `testuser${index}@gmail.com`;
  const password = "test123456";

  // Signup
  await fetch(`${BASE_URL}/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: `Test User ${index}`,
      email,
      password,
    }),
  });

  // Login
  const loginRes = await fetch(`${BASE_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const loginData = await loginRes.json();
  return { userId: index, token: loginData.data.token };
};

// Step 2 — Book a ticket
const bookTicket = async ({ userId, token }) => {
  const res = await fetch(`${BASE_URL}/events/${EVENT_ID}/book`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ ticketsBooked: 1 }),
  });

  const data = await res.json();
  console.log(`User ${userId}: [${res.status}] ${data.message}`);
  return res.status;
};

const runTest = async () => {
  console.log(`\n1. Creating ${TOTAL_USERS} users...\n`);
  const users = [];
  for (let i = 1; i <= TOTAL_USERS; i++) {
    const user = await createUserAndLogin(i);
    users.push(user);
    console.log(` User ${i} created and logged in`);
  }

  console.log(
    `\n2. Firing all ${TOTAL_USERS} booking requests simultaneously...\n`,
  );
  const requests = users.map((user) => bookTicket(user));
  const results = await Promise.all(requests);

  const successful = results.filter((s) => s === 201).length;
  const failed = results.filter((s) => s !== 201).length;

  console.log(`\n─── RESULT ───────────────────────────────`);
  console.log(` Successful bookings : ${successful}`);
  console.log(` Failed bookings     : ${failed}`);
  console.log(`──────────────────────────────────────────`);
};

runTest();
