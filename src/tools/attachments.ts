/**
 * Attachment Actions Tools
 *
 * MCP tools for Webex Adaptive Card attachment actions.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { WebexClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all attachment action-related tools
 */
export function registerAttachmentTools(server: McpServer, client: WebexClient): void {
  // ===========================================================================
  // Create Attachment Action
  // ===========================================================================
  server.tool(
    'webex_create_attachment_action',
    `Create an attachment action (submit response to an Adaptive Card).

Args:
  - messageId: ID of the message containing the Adaptive Card (required)
  - inputs: Object containing the form inputs from the card (required)

Returns:
  The created attachment action object with id, type, inputs, and metadata.`,
    {
      messageId: z.string().describe('Message ID with Adaptive Card'),
      inputs: z.record(z.string(), z.unknown()).describe('Form inputs from the card'),
    },
    async ({ messageId, inputs }) => {
      try {
        const action = await client.createAttachmentAction({
          type: 'submit',
          messageId,
          inputs,
        });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Attachment action created', action }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Attachment Action
  // ===========================================================================
  server.tool(
    'webex_get_attachment_action',
    `Get details for a specific attachment action by ID.

Args:
  - actionId: Attachment action ID (required)
  - format: Response format ('json' or 'markdown')

Returns:
  Attachment action details including type, message ID, inputs, person ID, and room ID.`,
    {
      actionId: z.string().describe('Attachment action ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ actionId, format }) => {
      try {
        const action = await client.getAttachmentAction(actionId);
        return formatResponse(action, format, 'attachmentAction');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
