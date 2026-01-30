/**
 * Webhook Tools
 *
 * MCP tools for Webex webhook management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { WebexClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

// Webhook resource and event types
const resourceTypes = z.enum([
  'messages',
  'rooms',
  'memberships',
  'meetings',
  'recordings',
  'meetingParticipants',
  'meetingTranscripts',
  'attachmentActions',
  'telephonyCalls',
  'all',
]);

const eventTypes = z.enum([
  'created',
  'updated',
  'deleted',
  'started',
  'ended',
  'joined',
  'left',
  'migrated',
  'all',
]);

/**
 * Register all webhook-related tools
 */
export function registerWebhookTools(server: McpServer, client: WebexClient): void {
  // ===========================================================================
  // List Webhooks
  // ===========================================================================
  server.tool(
    'webex_list_webhooks',
    `List webhooks for the authenticated user.

Args:
  - max: Maximum results (default: 100)
  - format: Response format ('json' or 'markdown')

Returns:
  Paginated list of webhooks with id, name, target URL, resource, event, and status.`,
    {
      max: z.number().int().min(1).max(100).default(100).describe('Maximum results'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ max, format }) => {
      try {
        const result = await client.listWebhooks({ max });
        return formatResponse(result, format, 'webhooks');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Webhook
  // ===========================================================================
  server.tool(
    'webex_get_webhook',
    `Get details for a specific webhook by ID.

Args:
  - webhookId: Webhook ID (required)
  - format: Response format ('json' or 'markdown')

Returns:
  Webhook details including name, target URL, resource, event, filter, and status.`,
    {
      webhookId: z.string().describe('Webhook ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ webhookId, format }) => {
      try {
        const webhook = await client.getWebhook(webhookId);
        return formatResponse(webhook, format, 'webhook');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Webhook
  // ===========================================================================
  server.tool(
    'webex_create_webhook',
    `Create a new webhook to receive notifications.

Args:
  - name: Webhook name (required)
  - targetUrl: URL to receive POST notifications (required)
  - resource: Resource to monitor (required):
    'messages', 'rooms', 'memberships', 'meetings', 'recordings',
    'meetingParticipants', 'meetingTranscripts', 'attachmentActions',
    'telephonyCalls', 'all'
  - event: Event to trigger webhook (required):
    'created', 'updated', 'deleted', 'started', 'ended',
    'joined', 'left', 'migrated', 'all'
  - filter: Filter criteria (e.g., 'roomId=...')
  - secret: Secret for signature verification
  - ownedBy: Set to 'org' for organization-level webhook

Returns:
  The created webhook object.`,
    {
      name: z.string().describe('Webhook name'),
      targetUrl: z.string().url().describe('Target URL for notifications'),
      resource: resourceTypes.describe('Resource to monitor'),
      event: eventTypes.describe('Event to trigger on'),
      filter: z.string().optional().describe('Filter criteria'),
      secret: z.string().optional().describe('Secret for signature'),
      ownedBy: z.enum(['org']).optional().describe('Org-level webhook'),
    },
    async (input) => {
      try {
        const webhook = await client.createWebhook(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Webhook created', webhook }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Webhook
  // ===========================================================================
  server.tool(
    'webex_update_webhook',
    `Update a webhook's properties.

Args:
  - webhookId: Webhook ID to update (required)
  - name: New webhook name (required)
  - targetUrl: New target URL (required)
  - secret: New secret for signature
  - status: Set to 'active' to reactivate

Returns:
  The updated webhook object.`,
    {
      webhookId: z.string().describe('Webhook ID to update'),
      name: z.string().describe('New name'),
      targetUrl: z.string().url().describe('New target URL'),
      secret: z.string().optional().describe('New secret'),
      status: z.enum(['active']).optional().describe('Reactivate webhook'),
    },
    async ({ webhookId, name, targetUrl, secret, status }) => {
      try {
        const webhook = await client.updateWebhook(webhookId, { name, targetUrl, secret, status });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Webhook updated', webhook }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Webhook
  // ===========================================================================
  server.tool(
    'webex_delete_webhook',
    `Delete a webhook.

Args:
  - webhookId: Webhook ID to delete (required)

Returns:
  Confirmation of deletion.`,
    {
      webhookId: z.string().describe('Webhook ID to delete'),
    },
    async ({ webhookId }) => {
      try {
        await client.deleteWebhook(webhookId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Webhook ${webhookId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
