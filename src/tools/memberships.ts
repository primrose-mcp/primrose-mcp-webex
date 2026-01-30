/**
 * Membership Tools
 *
 * MCP tools for Webex room membership management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { WebexClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all membership-related tools
 */
export function registerMembershipTools(server: McpServer, client: WebexClient): void {
  // ===========================================================================
  // List Memberships
  // ===========================================================================
  server.tool(
    'webex_list_memberships',
    `List room memberships with optional filters.

Args:
  - roomId: Filter by room ID
  - personId: Filter by person ID
  - personEmail: Filter by person email
  - max: Maximum results (default: 100)
  - format: Response format ('json' or 'markdown')

Returns:
  Paginated list of memberships with id, person info, room, moderator status, and creation date.`,
    {
      roomId: z.string().optional().describe('Filter by room ID'),
      personId: z.string().optional().describe('Filter by person ID'),
      personEmail: z.string().optional().describe('Filter by person email'),
      max: z.number().int().min(1).max(1000).default(100).describe('Maximum results'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ roomId, personId, personEmail, max, format }) => {
      try {
        const result = await client.listMemberships({ roomId, personId, personEmail, max });
        return formatResponse(result, format, 'memberships');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Membership
  // ===========================================================================
  server.tool(
    'webex_get_membership',
    `Get details for a specific membership by ID.

Args:
  - membershipId: Membership ID (required)
  - format: Response format ('json' or 'markdown')

Returns:
  Membership details including room, person, moderator status, and timestamps.`,
    {
      membershipId: z.string().describe('Membership ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ membershipId, format }) => {
      try {
        const membership = await client.getMembership(membershipId);
        return formatResponse(membership, format, 'membership');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Membership (Add Member)
  // ===========================================================================
  server.tool(
    'webex_add_member',
    `Add a person to a room.

Args:
  - roomId: Room ID (required)
  - personId: Person ID to add
  - personEmail: Person email to add (use personId OR personEmail)
  - isModerator: Make the person a moderator

Returns:
  The created membership object.`,
    {
      roomId: z.string().describe('Room ID'),
      personId: z.string().optional().describe('Person ID'),
      personEmail: z.string().optional().describe('Person email'),
      isModerator: z.boolean().optional().describe('Make moderator'),
    },
    async (input) => {
      try {
        const membership = await client.createMembership(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Member added', membership }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Membership
  // ===========================================================================
  server.tool(
    'webex_update_membership',
    `Update a membership (e.g., change moderator status).

Args:
  - membershipId: Membership ID to update (required)
  - isModerator: Grant/revoke moderator status
  - isRoomHidden: Hide/show room for member

Returns:
  The updated membership object.`,
    {
      membershipId: z.string().describe('Membership ID'),
      isModerator: z.boolean().optional().describe('Moderator status'),
      isRoomHidden: z.boolean().optional().describe('Hide room'),
    },
    async ({ membershipId, isModerator, isRoomHidden }) => {
      try {
        const membership = await client.updateMembership(membershipId, { isModerator, isRoomHidden });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Membership updated', membership }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Membership (Remove Member)
  // ===========================================================================
  server.tool(
    'webex_remove_member',
    `Remove a person from a room.

Args:
  - membershipId: Membership ID to delete (required)

Returns:
  Confirmation of removal.`,
    {
      membershipId: z.string().describe('Membership ID'),
    },
    async ({ membershipId }) => {
      try {
        await client.deleteMembership(membershipId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Membership ${membershipId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
