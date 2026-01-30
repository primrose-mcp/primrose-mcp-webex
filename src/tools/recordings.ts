/**
 * Recording Tools
 *
 * MCP tools for Webex recording management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { WebexClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all recording-related tools
 */
export function registerRecordingTools(server: McpServer, client: WebexClient): void {
  // ===========================================================================
  // List Recordings
  // ===========================================================================
  server.tool(
    'webex_list_recordings',
    `List recordings with optional filters.

Args:
  - from: Start date (ISO 8601)
  - to: End date (ISO 8601)
  - meetingId: Filter by meeting ID
  - hostEmail: Filter by host email (admin only)
  - siteUrl: Filter by Webex site
  - status: Filter by status ('available', 'deleted', 'purged')
  - max: Maximum results (1-100, default: 10)
  - format: Response format ('json' or 'markdown')

Returns:
  Paginated list of recordings with id, topic, duration, status, and download info.`,
    {
      from: z.string().optional().describe('Start date (ISO 8601)'),
      to: z.string().optional().describe('End date (ISO 8601)'),
      meetingId: z.string().optional().describe('Filter by meeting ID'),
      hostEmail: z.string().optional().describe('Filter by host email'),
      siteUrl: z.string().optional().describe('Filter by Webex site'),
      status: z.enum(['available', 'deleted', 'purged']).optional().describe('Status filter'),
      max: z.number().int().min(1).max(100).default(10).describe('Maximum results'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ from, to, meetingId, hostEmail, siteUrl, status, max, format }) => {
      try {
        const result = await client.listRecordings({
          from,
          to,
          meetingId,
          hostEmail,
          siteUrl,
          status,
          max,
        });
        return formatResponse(result, format, 'recordings');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Recording
  // ===========================================================================
  server.tool(
    'webex_get_recording',
    `Get details for a specific recording by ID.

Args:
  - recordingId: Recording ID (required)
  - format: Response format ('json' or 'markdown')

Returns:
  Recording details including topic, duration, size, download URLs, and playback URL.`,
    {
      recordingId: z.string().describe('Recording ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ recordingId, format }) => {
      try {
        const recording = await client.getRecording(recordingId);
        return formatResponse(recording, format, 'recording');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Recording
  // ===========================================================================
  server.tool(
    'webex_delete_recording',
    `Delete a recording permanently (cannot be recovered).

Args:
  - recordingId: Recording ID to delete (required)

Returns:
  Confirmation of deletion.`,
    {
      recordingId: z.string().describe('Recording ID to delete'),
    },
    async ({ recordingId }) => {
      try {
        await client.deleteRecording(recordingId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Recording ${recordingId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
