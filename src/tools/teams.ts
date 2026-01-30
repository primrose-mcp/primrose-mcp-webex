/**
 * Team Tools
 *
 * MCP tools for Webex team management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { WebexClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all team-related tools
 */
export function registerTeamTools(server: McpServer, client: WebexClient): void {
  // ===========================================================================
  // List Teams
  // ===========================================================================
  server.tool(
    'webex_list_teams',
    `List teams the authenticated user belongs to.

Args:
  - max: Maximum results (default: 100)
  - format: Response format ('json' or 'markdown')

Returns:
  Paginated list of teams with id, name, description, and creation date.`,
    {
      max: z.number().int().min(1).max(1000).default(100).describe('Maximum results'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ max, format }) => {
      try {
        const result = await client.listTeams({ max });
        return formatResponse(result, format, 'teams');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Team
  // ===========================================================================
  server.tool(
    'webex_get_team',
    `Get details for a specific team by ID.

Args:
  - teamId: Team ID (required)
  - format: Response format ('json' or 'markdown')

Returns:
  Team details including name, description, creator, and creation date.`,
    {
      teamId: z.string().describe('Team ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ teamId, format }) => {
      try {
        const team = await client.getTeam(teamId);
        return formatResponse(team, format, 'team');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Team
  // ===========================================================================
  server.tool(
    'webex_create_team',
    `Create a new team.

Args:
  - name: Team name (required)
  - description: Team description

Returns:
  The created team object.`,
    {
      name: z.string().describe('Team name'),
      description: z.string().optional().describe('Team description'),
    },
    async (input) => {
      try {
        const team = await client.createTeam(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Team created', team }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Team
  // ===========================================================================
  server.tool(
    'webex_update_team',
    `Update a team's properties.

Args:
  - teamId: Team ID to update (required)
  - name: New team name (required)
  - description: Updated description

Returns:
  The updated team object.`,
    {
      teamId: z.string().describe('Team ID to update'),
      name: z.string().describe('New team name'),
      description: z.string().optional().describe('Updated description'),
    },
    async ({ teamId, name, description }) => {
      try {
        const team = await client.updateTeam(teamId, { name, description });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Team updated', team }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Team
  // ===========================================================================
  server.tool(
    'webex_delete_team',
    `Delete a team by ID.

Args:
  - teamId: Team ID to delete (required)

Returns:
  Confirmation of deletion.`,
    {
      teamId: z.string().describe('Team ID to delete'),
    },
    async ({ teamId }) => {
      try {
        await client.deleteTeam(teamId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Team ${teamId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
