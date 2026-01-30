/**
 * People Tools
 *
 * MCP tools for Webex user/people management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { WebexClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all people-related tools
 */
export function registerPeopleTools(server: McpServer, client: WebexClient): void {
  // ===========================================================================
  // List People
  // ===========================================================================
  server.tool(
    'webex_list_people',
    `List people in the organization.

Args:
  - email: Filter by email address
  - displayName: Filter by display name
  - orgId: Filter by organization ID
  - max: Maximum results (default: 100)
  - format: Response format ('json' or 'markdown')

Returns:
  Paginated list of people with id, display name, emails, and status.`,
    {
      email: z.string().optional().describe('Filter by email'),
      displayName: z.string().optional().describe('Filter by display name'),
      orgId: z.string().optional().describe('Filter by organization'),
      max: z.number().int().min(1).max(1000).default(100).describe('Maximum results'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ email, displayName, orgId, max, format }) => {
      try {
        const result = await client.listPeople({ email, displayName, orgId, max });
        return formatResponse(result, format, 'people');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Person
  // ===========================================================================
  server.tool(
    'webex_get_person',
    `Get details for a specific person by ID.

Args:
  - personId: Person ID (required)
  - format: Response format ('json' or 'markdown')

Returns:
  Person details including display name, emails, phone numbers, status, and more.`,
    {
      personId: z.string().describe('Person ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ personId, format }) => {
      try {
        const person = await client.getPerson(personId);
        return formatResponse(person, format, 'person');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Me (Current User)
  // ===========================================================================
  server.tool(
    'webex_get_me',
    `Get profile details for the authenticated user.

Args:
  - format: Response format ('json' or 'markdown')

Returns:
  Current user's profile including display name, emails, status, and organization.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const person = await client.getMe();
        return formatResponse(person, format, 'person');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Person (Admin only)
  // ===========================================================================
  server.tool(
    'webex_create_person',
    `Create a new user account (admin only).

Args:
  - emails: Array of email addresses (required)
  - displayName: Display name
  - firstName: First name
  - lastName: Last name
  - orgId: Organization ID
  - roles: Array of role IDs
  - licenses: Array of license IDs
  - department: Department name
  - title: Job title

Returns:
  The created person object.`,
    {
      emails: z.array(z.string().email()).describe('Email addresses (required)'),
      displayName: z.string().optional().describe('Display name'),
      firstName: z.string().optional().describe('First name'),
      lastName: z.string().optional().describe('Last name'),
      orgId: z.string().optional().describe('Organization ID'),
      roles: z.array(z.string()).optional().describe('Role IDs'),
      licenses: z.array(z.string()).optional().describe('License IDs'),
      department: z.string().optional().describe('Department'),
      title: z.string().optional().describe('Job title'),
    },
    async (input) => {
      try {
        const person = await client.createPerson(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Person created', person }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Person (Admin only)
  // ===========================================================================
  server.tool(
    'webex_update_person',
    `Update a person's account (admin only).

Args:
  - personId: Person ID to update (required)
  - emails: New email addresses
  - displayName: New display name
  - firstName: New first name
  - lastName: New last name
  - roles: Updated role IDs
  - licenses: Updated license IDs
  - department: Updated department
  - title: Updated job title
  - loginEnabled: Enable/disable login

Returns:
  The updated person object.`,
    {
      personId: z.string().describe('Person ID to update'),
      emails: z.array(z.string().email()).optional(),
      displayName: z.string().optional(),
      firstName: z.string().optional(),
      lastName: z.string().optional(),
      roles: z.array(z.string()).optional(),
      licenses: z.array(z.string()).optional(),
      department: z.string().optional(),
      title: z.string().optional(),
      loginEnabled: z.boolean().optional(),
    },
    async ({ personId, ...input }) => {
      try {
        const person = await client.updatePerson(personId, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Person updated', person }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Person (Admin only)
  // ===========================================================================
  server.tool(
    'webex_delete_person',
    `Delete a person from the system (admin only).

Args:
  - personId: Person ID to delete (required)

Returns:
  Confirmation of deletion.`,
    {
      personId: z.string().describe('Person ID to delete'),
    },
    async ({ personId }) => {
      try {
        await client.deletePerson(personId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Person ${personId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
