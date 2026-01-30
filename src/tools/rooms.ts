/**
 * Room Tools
 *
 * MCP tools for Webex room/space management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { WebexClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all room-related tools
 */
export function registerRoomTools(server: McpServer, client: WebexClient): void {
  // ===========================================================================
  // List Rooms
  // ===========================================================================
  server.tool(
    'webex_list_rooms',
    `List rooms/spaces the authenticated user belongs to.

Args:
  - teamId: Filter by team ID
  - type: Filter by room type ('direct' or 'group')
  - sortBy: Sort by 'id', 'lastactivity', or 'created'
  - max: Maximum results (1-1000, default: 100)
  - format: Response format ('json' or 'markdown')

Returns:
  Paginated list of rooms with id, title, type, lock status, and team ID.`,
    {
      teamId: z.string().optional().describe('Filter by team ID'),
      type: z.enum(['direct', 'group']).optional().describe('Room type filter'),
      sortBy: z.enum(['id', 'lastactivity', 'created']).optional().describe('Sort field'),
      max: z.number().int().min(1).max(1000).default(100).describe('Maximum results'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ teamId, type, sortBy, max, format }) => {
      try {
        const result = await client.listRooms({ teamId, type, sortBy, max });
        return formatResponse(result, format, 'rooms');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Room
  // ===========================================================================
  server.tool(
    'webex_get_room',
    `Get details for a specific room by ID.

Args:
  - roomId: The room ID (required)
  - format: Response format ('json' or 'markdown')

Returns:
  Room details including title, type, lock status, team association, and timestamps.`,
    {
      roomId: z.string().describe('Room ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ roomId, format }) => {
      try {
        const room = await client.getRoom(roomId);
        return formatResponse(room, format, 'room');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Room
  // ===========================================================================
  server.tool(
    'webex_create_room',
    `Create a new room/space.

Args:
  - title: Room title (required)
  - teamId: Add room to a team
  - isLocked: Lock the room
  - isPublic: Make room public
  - description: Room description
  - isAnnouncementOnly: Only moderators can post

Returns:
  The created room object.`,
    {
      title: z.string().describe('Room title'),
      teamId: z.string().optional().describe('Team ID to add room to'),
      isLocked: z.boolean().optional().describe('Lock the room'),
      isPublic: z.boolean().optional().describe('Make room public'),
      description: z.string().optional().describe('Room description'),
      isAnnouncementOnly: z.boolean().optional().describe('Announcement only mode'),
    },
    async (input) => {
      try {
        const room = await client.createRoom(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Room created', room }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Room
  // ===========================================================================
  server.tool(
    'webex_update_room',
    `Update a room's properties.

Args:
  - roomId: Room ID to update (required)
  - title: New room title (required)
  - isLocked: Lock/unlock the room
  - isPublic: Make room public/private
  - description: Updated description
  - isAnnouncementOnly: Toggle announcement only mode
  - isReadOnly: Make room read-only

Returns:
  The updated room object.`,
    {
      roomId: z.string().describe('Room ID to update'),
      title: z.string().describe('New room title'),
      isLocked: z.boolean().optional(),
      isPublic: z.boolean().optional(),
      description: z.string().optional(),
      isAnnouncementOnly: z.boolean().optional(),
      isReadOnly: z.boolean().optional(),
    },
    async ({ roomId, ...input }) => {
      try {
        const room = await client.updateRoom(roomId, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Room updated', room }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Room
  // ===========================================================================
  server.tool(
    'webex_delete_room',
    `Delete a room permanently. Team rooms are archived instead.

Args:
  - roomId: Room ID to delete (required)

Returns:
  Confirmation of deletion.`,
    {
      roomId: z.string().describe('Room ID to delete'),
    },
    async ({ roomId }) => {
      try {
        await client.deleteRoom(roomId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Room ${roomId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Room Meeting Info
  // ===========================================================================
  server.tool(
    'webex_get_room_meeting_info',
    `Get meeting information for a room including SIP address and dial-in numbers.

Args:
  - roomId: Room ID (required)
  - format: Response format ('json' or 'markdown')

Returns:
  Meeting link, SIP address, meeting number, and dial-in numbers.`,
    {
      roomId: z.string().describe('Room ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ roomId, format }) => {
      try {
        const info = await client.getRoomMeetingInfo(roomId);
        return formatResponse(info, format, 'roomMeetingInfo');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
