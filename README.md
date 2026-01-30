# Webex MCP Server

[![Primrose MCP](https://img.shields.io/badge/Primrose-MCP-blue)](https://primrose.dev/mcp/webex)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A Model Context Protocol (MCP) server for Cisco Webex, enabling AI assistants to manage meetings, messaging, teams, and collaboration features.

## Features

- **Rooms** - Create and manage Webex spaces/rooms
- **Messages** - Send and receive messages in rooms
- **People** - Look up user profiles and information
- **Teams** - Manage Webex teams
- **Memberships** - Manage room memberships
- **Team Memberships** - Manage team memberships
- **Meetings** - Schedule and manage meetings
- **Webhooks** - Configure event webhooks
- **Recordings** - Access meeting recordings
- **Attachments** - Handle file attachments
- **Devices** - Manage Webex devices

## Quick Start

### Recommended: Use Primrose SDK

The easiest way to use this MCP server is with the Primrose SDK:

```bash
npm install primrose-mcp
```

```typescript
import { PrimroseMCP } from 'primrose-mcp';

const primrose = new PrimroseMCP({
  apiKey: process.env.PRIMROSE_API_KEY,
});

const webexClient = primrose.getClient('webex', {
  accessToken: process.env.WEBEX_ACCESS_TOKEN,
});
```

## Manual Installation

### Prerequisites

- Node.js 18+
- Wrangler CLI (`npm install -g wrangler`)
- Webex account with API access

### Setup

1. Clone and install dependencies:

```bash
git clone <repository-url>
cd primrose-mcp-webex
npm install
```

2. Deploy to Cloudflare Workers:

```bash
npx wrangler deploy
```

## Configuration

### Required Headers

| Header | Description |
|--------|-------------|
| `X-Webex-Access-Token` | Webex API access token |

### Optional Headers

| Header | Description |
|--------|-------------|
| `X-Webex-Base-URL` | Override the default Webex API base URL |

### Example Request

```bash
curl -X POST https://your-worker.workers.dev/mcp \
  -H "Content-Type: application/json" \
  -H "X-Webex-Access-Token: your-access-token" \
  -d '{"jsonrpc":"2.0","method":"tools/list","id":1}'
```

## Available Tools

### Room Tools
- `webex_list_rooms` - List rooms/spaces
- `webex_get_room` - Get room details
- `webex_create_room` - Create a new room
- `webex_update_room` - Update room settings
- `webex_delete_room` - Delete a room

### Message Tools
- `webex_list_messages` - List messages in a room
- `webex_get_message` - Get message details
- `webex_create_message` - Send a message
- `webex_delete_message` - Delete a message

### People Tools
- `webex_list_people` - List people in organization
- `webex_get_person` - Get person details
- `webex_get_me` - Get current user info

### Team Tools
- `webex_list_teams` - List teams
- `webex_get_team` - Get team details
- `webex_create_team` - Create a team
- `webex_update_team` - Update team settings
- `webex_delete_team` - Delete a team

### Membership Tools
- `webex_list_memberships` - List room memberships
- `webex_get_membership` - Get membership details
- `webex_create_membership` - Add member to room
- `webex_update_membership` - Update membership
- `webex_delete_membership` - Remove member from room

### Team Membership Tools
- `webex_list_team_memberships` - List team memberships
- `webex_create_team_membership` - Add member to team
- `webex_update_team_membership` - Update team membership
- `webex_delete_team_membership` - Remove member from team

### Meeting Tools
- `webex_list_meetings` - List scheduled meetings
- `webex_get_meeting` - Get meeting details
- `webex_create_meeting` - Schedule a meeting
- `webex_update_meeting` - Update meeting
- `webex_delete_meeting` - Cancel a meeting

### Webhook Tools
- `webex_list_webhooks` - List webhooks
- `webex_get_webhook` - Get webhook details
- `webex_create_webhook` - Create a webhook
- `webex_update_webhook` - Update webhook
- `webex_delete_webhook` - Delete a webhook

### Recording Tools
- `webex_list_recordings` - List meeting recordings
- `webex_get_recording` - Get recording details
- `webex_delete_recording` - Delete a recording

### Attachment Tools
- `webex_get_attachment_action` - Get attachment action details

### Device Tools
- `webex_list_devices` - List Webex devices
- `webex_get_device` - Get device details

## Development

```bash
# Install dependencies
npm install

# Run locally
npm run dev

# Type check
npm run typecheck

# Deploy
npm run deploy
```

## Related Resources

- [Primrose SDK Documentation](https://primrose.dev/docs)
- [Webex Developer Documentation](https://developer.webex.com/docs)
- [Webex Developer Portal](https://developer.webex.com)
- [Model Context Protocol](https://modelcontextprotocol.io)
