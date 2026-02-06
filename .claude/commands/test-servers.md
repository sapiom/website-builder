# Test Servers

Start frontend and backend dev servers on ticket-based ports for isolated manual testing.

## Context

You are in a worktree for a feature branch (e.g., `sap-83-transactions-jsonapi`). Extract the ticket number from the branch name to determine ports.

## Port Convention

- **Backend**: 3100 + ticket number (e.g., SAP-83 → port 3183)
- **Frontend**: 2900 + ticket number (e.g., SAP-83 → port 2983)

## Steps

1. Extract ticket number from current branch (e.g., `sap-83-*` → `83`)

2. Start backend as a background task with all env vars inline:
```bash
cd backend && PORT=31$TICKET_NUM BACKEND_HOST=http://localhost:31$TICKET_NUM FRONTEND_HOST=http://localhost:29$TICKET_NUM ALLOWED_CORS_ORIGINS=http://localhost:29$TICKET_NUM pnpm start:dev 2>&1
```

3. Wait for backend to be ready (check for "Nest application successfully started" in output)

4. Start frontend as a background task pointing to the backend:
```bash
cd frontend && NEXT_PUBLIC_BACKEND_HOST=http://localhost:31$TICKET_NUM pnpm next dev --turbopack -p 29$TICKET_NUM 2>&1
```

5. Tell the user the frontend is available at `http://localhost:29$TICKET_NUM`

## Example for SAP-83

```bash
# Background task 1 - Backend (all env vars inline - no file modification needed)
cd backend && PORT=3183 BACKEND_HOST=http://localhost:3183 FRONTEND_HOST=http://localhost:2983 ALLOWED_CORS_ORIGINS=http://localhost:2983 pnpm start:dev 2>&1

# Background task 2 - Frontend (after backend is ready)
cd frontend && NEXT_PUBLIC_BACKEND_HOST=http://localhost:3183 pnpm next dev --turbopack -p 2983 2>&1
```

Frontend available at: http://localhost:2983

## Hot Reload

Both servers support hot reload - file changes are automatically detected and applied:
- **Frontend**: Turbopack watches for changes and updates instantly
- **Backend**: NestJS watches and restarts on changes

**Do NOT run build commands** (`pnpm frontend:build`, etc.) while dev servers are running - this breaks hot reload. Just save your files and refresh the browser.

## Environment Variables

**Do NOT modify `backend/.env`** - pass env vars inline instead. This allows running multiple test servers in parallel without conflicts.

The backend command above passes all necessary env vars:
- `PORT` - Backend server port
- `BACKEND_HOST` - Full URL for SDK integrations
- `FRONTEND_HOST` - For CORS and redirects
- `ALLOWED_CORS_ORIGINS` - For CORS validation

## Cleanup

When testing is complete, kill both background shells using KillShell tool.
