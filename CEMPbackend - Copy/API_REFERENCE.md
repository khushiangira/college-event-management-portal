# CEMP Backend — API Reference
## College Event Management Portal

---

## Base URL
```
http://localhost:3000/api
```

---

## 1. Events  `/api/events`

| Method | Endpoint | Frontend Trigger | Description |
|--------|----------|-----------------|-------------|
| GET | `/events` | home.html Trending grid, event.html card grid | List all events (filterable) |
| GET | `/events/:id` | "View Full Report" button | Get single event details |
| POST | `/events` | configure.html "Save Event" button | Create a new event |
| PUT | `/events/:id` | configure.html edit mode "Save Event" | Update an existing event |
| DELETE | `/events/:id` | event.html trash icon + "Delete Draft" | Remove event + its registrations |
| GET | `/events/:id/registrations` | "View Full Report" → attendee list | All registrations for one event |

### GET `/events` — Query Params
| Param | Example | Description |
|-------|---------|-------------|
| status | `Upcoming` | Filter by event status |
| category | `Workshop` | Filter by category badge |
| department | `Computer Science` | Filter by department |
| search | `hackathon` | Full-text search on title |

### POST `/events` — Request Body
```json
{
  "title": "Next-Gen Architecture Symposium",
  "description": "A deep dive into sustainable urban design...",
  "date": "2024-10-15",
  "startTime": "14:00",
  "department": "Architecture & Design",
  "category": "Academic",
  "venue": {
    "name": "The Nebula Commons - West Wing",
    "block": "Main Campus Block A"
  },
  "coverImage": "https://cdn.example.com/event-cover.jpg",
  "capacity": 200,
  "tags": ["High Priority", "Faculty"],
  "isRecurring": false,
  "createdBy": "Dr. Aris Thorne"
}
```

---

## 2. Registrations  `/api/registrations`

| Method | Endpoint | Frontend Trigger | Description |
|--------|----------|-----------------|-------------|
| POST | `/registrations` | "Confirm Registration 🚀" button | Register a student for an event |
| GET | `/registrations` | "My Registrations" nav link | List registrations (filter by rollNo) |
| GET | `/registrations/:id` | Registration detail view | Single registration record |
| DELETE | `/registrations/:id` | Cancel/withdraw button | Cancel a registration |
| PATCH | `/registrations/:id/attend` | Attendance tracking (admin) | Mark student as attended |

### POST `/registrations` — Request Body
```json
{
  "eventId": "64f3c1a2b3d4e5f678901234",
  "fullName": "Khushi Angira",
  "classYear": "BCA-III",
  "rollNo": "1231068067",
  "stream": "Science",
  "email": "khushi@college.edu"
}
```

### GET `/registrations` — Query Params
| Param | Example | Description |
|-------|---------|-------------|
| rollNo | `1231068067` | Filter by student's roll number |
| event | `64f3c1a2...` | Filter by event ID |

---

## 3. Dashboard  `/api/dashboard`

| Method | Endpoint | Frontend Trigger | Description |
|--------|----------|-----------------|-------------|
| GET | `/dashboard/stats` | event.html three KPI cards | Aggregate stats (registrations, active events, engagement rate, revenue) |
| GET | `/dashboard/event-log` | event.html Event Log table | Recent/completed events with revenue |

### GET `/dashboard/stats` — Response
```json
{
  "success": true,
  "data": {
    "totalRegistrations": 1284,
    "activeEvents": 14,
    "pendingApproval": 4,
    "totalEvents": 28,
    "engagementRate": 92,
    "totalRevenue": 6550.00
  }
}
```

---

## 4. Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Server + timestamp status |

---

## Error Response Format (all endpoints)
```json
{
  "success": false,
  "message": "Human-readable error message"
}
```

## Success Response Format
```json
{
  "success": true,
  "count": 14,
  "data": [ ... ]
}
```
