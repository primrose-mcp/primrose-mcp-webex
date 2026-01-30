/**
 * Team Membership Tools
 *
 * MCP tools for Webex team membership management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { WebexClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all team membership-related tools
 */
export function registerTeamMembershipTools(server: McpServer, client: WebexClient): void {
  // ===========================================================================
  // List Team Memberships
  // ===========================================================================
  server.tool(
    'webex_list_team_memberships',
    `List members of a team.

Args:
  - teamId: Team ID (required)
  - max: Maximum results (default: 100)
  - format: Response format ('json' or 'markdown')

Returns:
  Paginated list of team memberships with id, person info, moderator status, and creation date.`,
    {
      teamId: z.string().describe('Team ID (required)'),
      max: z.number().int().min(1).max(1000).default(100).describe('Maximum results'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ teamId, max, format }) => {
      try {
        const result = await client.listTeamMemberships({ teamId, max });
        return formatResponse(result, format, 'teamMemberships');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Team Membership
  // ===========================================================================
  server.tool(
    'webex_get_team_membership',
    `Get details for a specific team membership by ID.

Args:
  - membershipId: Team membership ID (required)
  - format: Response format ('json' or 'markdown')

Returns:
  Team membership details including team, person, moderator status, and timestamps.`,
    {
      membershipId: z.string().describe('Team membership ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ membershipId, format }) => {
      try {
        const membership = await client.getTeamMembership(membershipId);
        return formatResponse(membership, format, 'teamMembership');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Team Membership (Add to Team)
  // ===========================================================================
  server.tool(
    'webex_add_team_member',
    `Add a person to a team.

Args:
  - teamId: Team ID (required)
  - personId: Person ID to add
  - personEmail: Person email to add (use personId OR personEmail)
  - isModerator: Make the person a team moderator

Returns:
  The created team membership object.`,
    {
      teamId: z.string().describe('Team ID'),
      personId: z.string().optional().describe('Person ID'),
      personEmail: z.string().optional().describe('Person email'),
      isModerator: z.boolean().optional().describe('Make moderator'),
    },
    async (input) => {
      try {
        const membership = await client.createTeamMembership(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Team member added', membership }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Team Membership
  // ===========================================================================
  server.tool(
    'webex_update_team_membership',
    `Update a team membership (e.g., change moderator status).

Args:
  - membershipId: Team membership ID to update (required)
  - isModerator: Grant/revoke moderator status (required)

Returns:
  The updated team membership object.`,
    {
      membershipId: z.string().describe('Team membership ID'),
      isModerator: z.boolean().describe('Moderator status'),
    },
    async ({ membershipId, isModerator }) => {
      try {
        const membership = await client.updateTeamMembership(membershipId, { isModerator });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Team membership updated', membership }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Team Membership (Remove from Team)
  // ===========================================================================
  server.tool(
    'webex_remove_team_member',
    `Remove a person from a team.

Args:
  - membershipId: Team membership ID to delete (required)

Returns:
  Confirmation of removal.`,
    {
      membershipId: z.string().describe('Team membership ID'),
    },
    async ({ membershipId }) => {
      try {
        await client.deleteTeamMembership(membershipId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Team membership ${membershipId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
