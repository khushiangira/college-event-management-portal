# CEMP Backend
### College Event Management Portal — Express + MongoDB

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# → edit MONGO_URI to point to your MongoDB instance

# 3. Run in development
npm run dev

# 4. Run in production
npm start
```

Server starts at **http://localhost:3000**

---

## Project Structure

```
cemp-backend/
├── src/
│   ├── server.js                  ← Entry point, middleware, route mounting
│   ├── config/
│   │   └── db.js                  ← Mongoose connection
│   ├── models/
│   │   ├── Event.js               ← Events schema
│   │   └── Registration.js        ← Registrations schema
│   ├── controllers/
│   │   ├── eventController.js     ← CRUD for events
│   │   ├── registrationController.js ← Register / cancel / attend
│   │   └── dashboardController.js ← KPI aggregations
│   └── routes/
│       ├── events.js
│       ├── registrations.js
│       └── dashboard.js
├── docs/
│   └── API_REFERENCE.md           ← Full endpoint table
├── .env.example
└── package.json
```

---

## Database Schema

### Collection: `events`

```
┌─────────────────────────────────────────────────────────┐
│  events                                                  │
├────────────────────┬───────────────┬────────────────────┤
│  Field             │  Type         │  Source            │
├────────────────────┼───────────────┼────────────────────┤
│  _id               │  ObjectId PK  │  auto              │
│  title             │  String       │  configure.html    │
│  description       │  String       │  configure.html    │
│  date              │  Date         │  configure.html    │
│  startTime         │  String       │  configure.html    │
│  department        │  String enum  │  configure.html    │
│  category          │  String enum  │  event.html badge  │
│  venue.name        │  String       │  configure.html    │
│  venue.block       │  String       │  registration.html │
│  coverImage        │  String (URL) │  configure.html    │
│  capacity          │  Number       │  configure.html    │
│  registrationCount │  Number       │  auto-incremented  │
│  status            │  String enum  │  event.html        │
│  revenue           │  Number       │  event.html table  │
│  tags              │  [String]     │  home.html badges  │
│  isRecurring       │  Boolean      │  event.html log    │
│  createdBy         │  String       │  admin user        │
│  createdAt         │  Date         │  auto              │
│  updatedAt         │  Date         │  auto              │
└────────────────────┴───────────────┴────────────────────┘
```

### Collection: `registrations`

```
┌─────────────────────────────────────────────────────────┐
│  registrations                                           │
├────────────────────┬───────────────┬────────────────────┤
│  Field             │  Type         │  Source            │
├────────────────────┼───────────────┼────────────────────┤
│  _id               │  ObjectId PK  │  auto              │
│  event             │  ObjectId FK  │  → events._id      │
│  fullName          │  String       │  registration.html │
│  classYear         │  String       │  registration.html │
│  rollNo            │  String       │  registration.html │
│  stream            │  String enum  │  registration.html │
│  email             │  String       │  registration.html │
│  status            │  String enum  │  system logic      │
│  attended          │  Boolean      │  admin action      │
│  createdAt         │  Date         │  auto              │
│  updatedAt         │  Date         │  auto              │
└────────────────────┴───────────────┴────────────────────┘

Unique index: { event, rollNo }  ← prevents duplicate registrations
```

### Entity Relationship

```
events  1 ──────────── ∞  registrations
  _id  ←───────────────── event (FK)
```

---

## Status Enums

| Entity | Field | Allowed Values |
|--------|-------|----------------|
| Event | status | `Pending Approval`, `Upcoming`, `Live Now`, `Completed`, `Cancelled` |
| Event | category | `Workshop`, `Social`, `Academic`, `Technical`, `Cultural`, `Sports` |
| Event | department | `Architecture & Design`, `Computer Science`, `Fine Arts`, `Social Sciences`, `Engineering`, `Other` |
| Registration | status | `Confirmed`, `Waitlisted`, `Cancelled` |
| Registration | stream | `Engineering`, `Arts`, `Science`, `Design`, `Other` |

---

## Connecting the Frontend

Replace hardcoded values in your HTML files with fetch calls. Example for registration.html:

```js
// "Confirm Registration" button handler
document.querySelector('button[type="button"]').addEventListener('click', async () => {
  const payload = {
    eventId: document.querySelector('select').value,   // from dropdown
    fullName: document.querySelector('input[type="text"]').value,
    classYear: ...,
    rollNo: ...,
    stream: document.querySelector('input[name="stream"]:checked')?.nextElementSibling.textContent.trim(),
  };

  const res = await fetch('http://localhost:3000/api/registrations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (data.success) alert('Registration confirmed!');
  else alert(data.message);
});
```
