/**
 * Meeting Tools
 *
 * MCP tools for Webex meeting management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { WebexClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

// Invitee schema for meeting creation/update
const inviteeSchema = z.object({
  email: z.string().email(),
  displayName: z.string().optional(),
  coHost: z.boolean().optional(),
  panelist: z.boolean().optional(),
});

/**
 * Register all meeting-related tools
 */
export function registerMeetingTools(server: McpServer, client: WebexClient): void {
  // ===========================================================================
  // List Meetings
  // ===========================================================================
  server.tool(
    'webex_list_meetings',
    `List meetings with optional filters.

Args:
  - meetingNumber: Filter by meeting number
  - roomId: Filter by room ID
  - meetingType: Filter by type ('meetingSeries', 'scheduledMeeting', 'meeting')
  - state: Filter by state ('active', 'scheduled', 'ready', 'lobby', 'inProgress', 'ended', 'missed', 'expired')
  - scheduledType: Filter by scheduled type ('meeting', 'webinar', 'personalRoomMeeting')
  - from: Start date (ISO 8601)
  - to: End date (ISO 8601)
  - max: Maximum results (default: 100)
  - format: Response format ('json' or 'markdown')

Returns:
  Paginated list of meetings with id, title, start/end times, state, and more.`,
    {
      meetingNumber: z.string().optional().describe('Filter by meeting number'),
      roomId: z.string().optional().describe('Filter by room ID'),
      meetingType: z.enum(['meetingSeries', 'scheduledMeeting', 'meeting']).optional(),
      state: z.enum(['active', 'scheduled', 'ready', 'lobby', 'inProgress', 'ended', 'missed', 'expired']).optional(),
      scheduledType: z.enum(['meeting', 'webinar', 'personalRoomMeeting']).optional(),
      from: z.string().optional().describe('Start date (ISO 8601)'),
      to: z.string().optional().describe('End date (ISO 8601)'),
      max: z.number().int().min(1).max(100).default(100).describe('Maximum results'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ meetingNumber, roomId, meetingType, state, scheduledType, from, to, max, format }) => {
      try {
        const result = await client.listMeetings({
          meetingNumber,
          roomId,
          meetingType,
          state,
          scheduledType,
          from,
          to,
          max,
        });
        return formatResponse(result, format, 'meetings');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Meeting
  // ===========================================================================
  server.tool(
    'webex_get_meeting',
    `Get details for a specific meeting by ID.

Args:
  - meetingId: Meeting ID (required)
  - format: Response format ('json' or 'markdown')

Returns:
  Meeting details including title, start/end times, host info, dial-in numbers, and settings.`,
    {
      meetingId: z.string().describe('Meeting ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ meetingId, format }) => {
      try {
        const meeting = await client.getMeeting(meetingId);
        return formatResponse(meeting, format, 'meeting');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Meeting
  // ===========================================================================
  server.tool(
    'webex_create_meeting',
    `Schedule a new meeting.

Args:
  - title: Meeting title (required)
  - start: Start time (ISO 8601, required)
  - end: End time (ISO 8601, required)
  - agenda: Meeting agenda
  - password: Meeting password
  - timezone: Timezone (e.g., 'America/New_York')
  - recurrence: Recurrence pattern (RFC 5545)
  - enabledAutoRecordMeeting: Auto-record the meeting
  - enabledJoinBeforeHost: Allow joining before host
  - joinBeforeHostMinutes: Minutes before host can join
  - publicMeeting: Make meeting public
  - invitees: Array of invitee objects with email, displayName, coHost, panelist
  - sendEmail: Send email notifications

Returns:
  The created meeting object with dial-in info and web link.`,
    {
      title: z.string().describe('Meeting title'),
      start: z.string().describe('Start time (ISO 8601)'),
      end: z.string().describe('End time (ISO 8601)'),
      agenda: z.string().optional().describe('Meeting agenda'),
      password: z.string().optional().describe('Meeting password'),
      timezone: z.string().optional().describe('Timezone'),
      recurrence: z.string().optional().describe('Recurrence pattern (RFC 5545)'),
      enabledAutoRecordMeeting: z.boolean().optional().describe('Auto-record'),
      enabledJoinBeforeHost: z.boolean().optional().describe('Join before host'),
      joinBeforeHostMinutes: z.number().optional().describe('Minutes before host'),
      publicMeeting: z.boolean().optional().describe('Public meeting'),
      invitees: z.array(inviteeSchema).optional().describe('Invitees'),
      sendEmail: z.boolean().optional().describe('Send email notifications'),
    },
    async (input) => {
      try {
        const meeting = await client.createMeeting(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Meeting created', meeting }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Meeting
  // ===========================================================================
  server.tool(
    'webex_update_meeting',
    `Update an existing meeting.

Args:
  - meetingId: Meeting ID to update (required)
  - title: New meeting title
  - start: New start time (ISO 8601)
  - end: New end time (ISO 8601)
  - agenda: Updated agenda
  - password: New password
  - timezone: New timezone
  - enabledAutoRecordMeeting: Toggle auto-record
  - enabledJoinBeforeHost: Toggle join before host
  - publicMeeting: Toggle public status
  - invitees: Updated invitees
  - sendEmail: Send email notifications

Returns:
  The updated meeting object.`,
    {
      meetingId: z.string().describe('Meeting ID to update'),
      title: z.string().optional(),
      start: z.string().optional(),
      end: z.string().optional(),
      agenda: z.string().optional(),
      password: z.string().optional(),
      timezone: z.string().optional(),
      enabledAutoRecordMeeting: z.boolean().optional(),
      enabledJoinBeforeHost: z.boolean().optional(),
      publicMeeting: z.boolean().optional(),
      invitees: z.array(inviteeSchema).optional(),
      sendEmail: z.boolean().optional(),
    },
    async ({ meetingId, ...input }) => {
      try {
        const meeting = await client.updateMeeting(meetingId, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Meeting updated', meeting }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Meeting
  // ===========================================================================
  server.tool(
    'webex_delete_meeting',
    `Cancel/delete a meeting.

Args:
  - meetingId: Meeting ID to delete (required)

Returns:
  Confirmation of deletion.`,
    {
      meetingId: z.string().describe('Meeting ID to delete'),
    },
    async ({ meetingId }) => {
      try {
        await client.deleteMeeting(meetingId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Meeting ${meetingId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
