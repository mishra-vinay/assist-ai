# API Overview

## Public

`GET /api/health`

Returns service status.

`POST /api/chat/message`

Request:

```json
{
  "sessionId": "browser-session-id",
  "message": "How much does a chatbot cost?"
}
```

Response includes the bot reply, matched FAQ references, session memory, and lead status when a lead is saved.

## Admin

All admin routes require:

```txt
Authorization: Bearer <jwt>
```

`POST /api/auth/login`

Returns the admin profile and token.

`GET /api/auth/me`

Returns the authenticated admin.

`GET /api/dashboard`

Returns FAQ, lead, and chat session totals with recent leads.

`GET /api/knowledge`

Lists all saved knowledge items.

`POST /api/knowledge`

Creates a FAQ or knowledge item.

`PUT /api/knowledge/:id`

Updates a FAQ or knowledge item.

`DELETE /api/knowledge/:id`

Deletes a FAQ or knowledge item.

`GET /api/leads`

Lists recent leads.

`PATCH /api/leads/:id/status`

Updates lead status to `new`, `contacted`, `qualified`, or `closed`.
