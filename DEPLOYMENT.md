# Deploy Queue Cure

This guide uses Render for both parts of the app:

- Backend: Render Web Service for Node.js, Express, and Socket.io
- Frontend: Render Static Site for React/Vite

Render is a good fit because its web services support public WebSocket
connections, which Queue Cure needs for live Socket.io updates.

## Before You Start

Push the project to GitHub first. Render deploys from a Git repository.

Make sure the repository includes:

- `server/`
- `client/`
- `README.md`
- `DEPLOYMENT.md`
- `SOCKET_EVENT_DIAGRAM.md`
- `THOUGHT_PROCESS.md`

Do not upload `node_modules/` or `client/dist/`.

## Step 1: Deploy The Backend

1. Go to the Render dashboard.
2. Select **New > Web Service**.
3. Connect your GitHub repository.
4. Use these settings:

```text
Name: queue-cure-server
Language / Runtime: Node
Root Directory: server
Build Command: npm ci
Start Command: npm start
```

5. Add this environment variable after the frontend URL is created:

```text
CLIENT_ORIGIN=https://your-frontend-name.onrender.com
```

For local development plus production, you can allow both origins:

```text
CLIENT_ORIGIN=http://localhost:5173,https://your-frontend-name.onrender.com
```

6. Deploy the service.
7. Copy the backend URL. It will look like:

```text
https://queue-cure-server.onrender.com
```

Test it by opening:

```text
https://queue-cure-server.onrender.com/api/state
```

You should see JSON queue state.

## Step 2: Deploy The Frontend

1. In Render, select **New > Static Site**.
2. Connect the same GitHub repository.
3. Use these settings:

```text
Name: queue-cure-client
Root Directory: client
Build Command: npm ci && npm run build
Publish Directory: dist
```

4. Add this environment variable:

```text
VITE_API_URL=https://queue-cure-server.onrender.com
```

Use your real backend URL from Step 1.

5. Add a rewrite rule for the React routes:

```text
Source Path: /*
Destination Path: /index.html
Action: Rewrite
```

6. Deploy the static site.
7. Open the frontend URL. It will look like:

```text
https://queue-cure-client.onrender.com
```

## Step 3: Update Backend CORS

After the frontend deploys, copy the frontend URL and update the backend
environment variable:

```text
CLIENT_ORIGIN=https://queue-cure-client.onrender.com
```

Redeploy the backend.

## Step 4: Final Test

Open both pages in two tabs:

```text
https://queue-cure-client.onrender.com/receptionist
https://queue-cure-client.onrender.com/waiting-room
```

Test this flow:

1. Add a patient in the Receptionist view.
2. Confirm the waiting room count updates.
3. Click **Call Next Patient**.
4. Confirm the waiting room immediately shows the new token.
5. Try token lookup.

## Troubleshooting

### Frontend says Failed to fetch

Check `VITE_API_URL` on the frontend static site. It must be the backend URL,
without a trailing slash.

### Socket.io does not update live

Check `CLIENT_ORIGIN` on the backend. It must include the exact frontend URL.

### Direct /receptionist URL shows 404

Add the static site rewrite:

```text
/* -> /index.html
```

### Backend sleeps on free hosting

Free instances may take time to wake up after inactivity. Open
`/api/state` once and wait for the backend to respond, then reload the frontend.

## Submission Links

After deployment, submit:

- Receptionist: `https://queue-cure-client.onrender.com/receptionist`
- Waiting Room: `https://queue-cure-client.onrender.com/waiting-room`
- GitHub repository URL
- `SOCKET_EVENT_DIAGRAM.md`
- `THOUGHT_PROCESS.md`
