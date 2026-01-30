/**
 * Device Tools
 *
 * MCP tools for Webex device management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { WebexClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all device-related tools
 */
export function registerDeviceTools(server: McpServer, client: WebexClient): void {
  // ===========================================================================
  // List Devices
  // ===========================================================================
  server.tool(
    'webex_list_devices',
    `List devices in the organization (admin only).

Args:
  - personId: Filter by person ID
  - workspaceId: Filter by workspace ID
  - placeId: Filter by place ID
  - orgId: Filter by organization ID
  - displayName: Filter by display name
  - product: Filter by product type
  - type: Filter by device type
  - tag: Filter by tag
  - connectionStatus: Filter by status ('connected', 'disconnected', 'connected_with_issues', 'unknown')
  - serial: Filter by serial number
  - max: Maximum results (default: 100)
  - format: Response format ('json' or 'markdown')

Returns:
  Paginated list of devices with id, display name, product, status, and connection info.`,
    {
      personId: z.string().optional().describe('Filter by person ID'),
      workspaceId: z.string().optional().describe('Filter by workspace ID'),
      placeId: z.string().optional().describe('Filter by place ID'),
      orgId: z.string().optional().describe('Filter by organization ID'),
      displayName: z.string().optional().describe('Filter by display name'),
      product: z.string().optional().describe('Filter by product type'),
      type: z.string().optional().describe('Filter by device type'),
      tag: z.string().optional().describe('Filter by tag'),
      connectionStatus: z.enum(['connected', 'disconnected', 'connected_with_issues', 'unknown']).optional(),
      serial: z.string().optional().describe('Filter by serial number'),
      max: z.number().int().min(1).max(1000).default(100).describe('Maximum results'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ personId, workspaceId, placeId, orgId, displayName, product, type, tag, connectionStatus, serial, max, format }) => {
      try {
        const result = await client.listDevices({
          personId,
          workspaceId,
          placeId,
          orgId,
          displayName,
          product,
          type,
          tag,
          connectionStatus,
          serial,
          max,
        });
        return formatResponse(result, format, 'devices');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Device
  // ===========================================================================
  server.tool(
    'webex_get_device',
    `Get details for a specific device by ID.

Args:
  - deviceId: Device ID (required)
  - format: Response format ('json' or 'markdown')

Returns:
  Device details including display name, product, capabilities, connection status, IP, MAC, serial, and software version.`,
    {
      deviceId: z.string().describe('Device ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ deviceId, format }) => {
      try {
        const device = await client.getDevice(deviceId);
        return formatResponse(device, format, 'device');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Device
  // ===========================================================================
  server.tool(
    'webex_delete_device',
    `Delete a device from the organization.

Args:
  - deviceId: Device ID to delete (required)

Returns:
  Confirmation of deletion.`,
    {
      deviceId: z.string().describe('Device ID to delete'),
    },
    async ({ deviceId }) => {
      try {
        await client.deleteDevice(deviceId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Device ${deviceId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Device Activation Code
  // ===========================================================================
  server.tool(
    'webex_create_device_activation_code',
    `Generate an activation code to onboard a new device.

Args:
  - workspaceId: Workspace ID to associate device with
  - placeId: Place ID to associate device with

  (Use workspaceId OR placeId, not both)

Returns:
  Activation code object with code and expiry time.`,
    {
      workspaceId: z.string().optional().describe('Workspace ID'),
      placeId: z.string().optional().describe('Place ID'),
    },
    async ({ workspaceId, placeId }) => {
      try {
        const activationCode = await client.createDeviceActivationCode({ workspaceId, placeId });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Activation code created', activationCode }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
