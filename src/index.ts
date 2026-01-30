/**
 * Webex MCP Server - Main Entry Point
 *
 * This file sets up the MCP server using Cloudflare's Agents SDK.
 * It supports both stateless (McpServer) and stateful (McpAgent) modes.
 *
 * MULTI-TENANT ARCHITECTURE:
 * Tenant credentials (Webex access tokens) are parsed from request headers,
 * allowing a single server deployment to serve multiple customers.
 *
 * Required Headers:
 * - X-Webex-Access-Token: Webex API access token
 *
 * Optional Headers:
 * - X-Webex-Base-URL: Override the default Webex API base URL
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { McpAgent } from 'agents/mcp';
import { createWebexClient } from './client.js';
import {
  registerAttachmentTools,
  registerDeviceTools,
  registerMeetingTools,
  registerMembershipTools,
  registerMessageTools,
  registerPeopleTools,
  registerRecordingTools,
  registerRoomTools,
  registerTeamMembershipTools,
  registerTeamTools,
  registerWebhookTools,
} from './tools/index.js';
import {
  type Env,
  type TenantCredentials,
  parseTenantCredentials,
  validateCredentials,
} from './types/env.js';

// =============================================================================
// MCP Server Configuration
// =============================================================================

const SERVER_NAME = 'primrose-mcp-webex';
const SERVER_VERSION = '1.0.0';

// =============================================================================
// MCP Agent (Stateful - uses Durable Objects)
// =============================================================================

/**
 * McpAgent provides stateful MCP sessions backed by Durable Objects.
 *
 * NOTE: For multi-tenant deployments, use the stateless mode instead.
 * The stateful McpAgent is better suited for single-tenant deployments.
 *
 * @deprecated For multi-tenant support, use stateless mode with per-request credentials
 */
export class WebexMcpAgent extends McpAgent<Env> {
  server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  async init() {
    throw new Error(
      'Stateful mode (McpAgent) is not supported for multi-tenant deployments. ' +
        'Use the stateless /mcp endpoint with X-Webex-Access-Token header instead.'
    );
  }
}

// =============================================================================
// Stateless MCP Server (Recommended - no Durable Objects needed)
// =============================================================================

/**
 * Creates a stateless MCP server instance with tenant-specific credentials.
 *
 * MULTI-TENANT: Each request provides credentials via headers, allowing
 * a single server deployment to serve multiple tenants.
 *
 * @param credentials - Tenant credentials parsed from request headers
 */
function createStatelessServer(credentials: TenantCredentials): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  // Create client with tenant-specific credentials
  const client = createWebexClient(credentials);

  // Register all Webex tools
  registerRoomTools(server, client);
  registerMessageTools(server, client);
  registerPeopleTools(server, client);
  registerTeamTools(server, client);
  registerMembershipTools(server, client);
  registerTeamMembershipTools(server, client);
  registerMeetingTools(server, client);
  registerWebhookTools(server, client);
  registerRecordingTools(server, client);
  registerAttachmentTools(server, client);
  registerDeviceTools(server, client);

  // Test connection tool
  server.tool('webex_test_connection', 'Test the connection to the Webex API', {}, async () => {
    try {
      const result = await client.testConnection();
      return {
        content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
          },
        ],
        isError: true,
      };
    }
  });

  return server;
}

// =============================================================================
// Worker Export
// =============================================================================

export default {
  /**
   * Main fetch handler for the Worker
   */
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Health check endpoint
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ status: 'ok', server: SERVER_NAME }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // ==========================================================================
    // Stateless MCP with Streamable HTTP (Recommended for multi-tenant)
    // ==========================================================================
    if (url.pathname === '/mcp' && request.method === 'POST') {
      // Parse tenant credentials from request headers
      const credentials = parseTenantCredentials(request);

      // Validate credentials are present
      try {
        validateCredentials(credentials);
      } catch (error) {
        return new Response(
          JSON.stringify({
            error: 'Unauthorized',
            message: error instanceof Error ? error.message : 'Invalid credentials',
            required_headers: ['X-Webex-Access-Token'],
          }),
          {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }

      // Create server with tenant-specific credentials
      const server = createStatelessServer(credentials);

      // Import and use createMcpHandler for streamable HTTP
      const { createMcpHandler } = await import('agents/mcp');
      const handler = createMcpHandler(server);
      return handler(request, env, ctx);
    }

    // SSE endpoint for legacy clients
    if (url.pathname === '/sse') {
      return new Response('SSE endpoint requires Durable Objects. Enable in wrangler.jsonc.', {
        status: 501,
      });
    }

    // Default response
    return new Response(
      JSON.stringify({
        name: SERVER_NAME,
        version: SERVER_VERSION,
        description: 'Multi-tenant Webex MCP Server',
        endpoints: {
          mcp: '/mcp (POST) - Streamable HTTP MCP endpoint',
          health: '/health - Health check',
        },
        authentication: {
          description: 'Pass tenant credentials via request headers',
          required_headers: {
            'X-Webex-Access-Token': 'Webex API access token',
          },
          optional_headers: {
            'X-Webex-Base-URL': 'Override the default Webex API base URL (https://webexapis.com/v1)',
          },
        },
        tools: {
          rooms: [
            'webex_list_rooms',
            'webex_get_room',
            'webex_create_room',
            'webex_update_room',
            'webex_delete_room',
            'webex_get_room_meeting_info',
          ],
          messages: [
            'webex_list_messages',
            'webex_get_message',
            'webex_send_message',
            'webex_edit_message',
            'webex_delete_message',
            'webex_list_direct_messages',
          ],
          people: [
            'webex_list_people',
            'webex_get_person',
            'webex_get_me',
            'webex_create_person',
            'webex_update_person',
            'webex_delete_person',
          ],
          teams: [
            'webex_list_teams',
            'webex_get_team',
            'webex_create_team',
            'webex_update_team',
            'webex_delete_team',
          ],
          memberships: [
            'webex_list_memberships',
            'webex_get_membership',
            'webex_add_member',
            'webex_update_membership',
            'webex_remove_member',
          ],
          teamMemberships: [
            'webex_list_team_memberships',
            'webex_get_team_membership',
            'webex_add_team_member',
            'webex_update_team_membership',
            'webex_remove_team_member',
          ],
          meetings: [
            'webex_list_meetings',
            'webex_get_meeting',
            'webex_create_meeting',
            'webex_update_meeting',
            'webex_delete_meeting',
          ],
          webhooks: [
            'webex_list_webhooks',
            'webex_get_webhook',
            'webex_create_webhook',
            'webex_update_webhook',
            'webex_delete_webhook',
          ],
          recordings: [
            'webex_list_recordings',
            'webex_get_recording',
            'webex_delete_recording',
          ],
          attachments: [
            'webex_create_attachment_action',
            'webex_get_attachment_action',
          ],
          devices: [
            'webex_list_devices',
            'webex_get_device',
            'webex_delete_device',
            'webex_create_device_activation_code',
          ],
          utility: ['webex_test_connection'],
        },
      }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  },
};
