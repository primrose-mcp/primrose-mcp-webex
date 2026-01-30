/**
 * Message Tools
 *
 * MCP tools for Webex messaging.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { WebexClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all message-related tools
 */
export function registerMessageTools(server: McpServer, client: WebexClient): void {
  // ===========================================================================
  // List Messages
  // ===========================================================================
  server.tool(
    'webex_list_messages',
    `List messages in a room.

Args:
  - roomId: Room ID to list messages from (required)
  - parentId: Filter to thread replies only
  - mentionedPeople: Filter to messages mentioning specific people ('me' or person IDs)
  - before: List messages before this timestamp (ISO 8601)
  - beforeMessage: List messages before this message ID
  - max: Maximum results (default: 50)
  - format: Response format ('json' or 'markdown')

Returns:
  Paginated list of messages with id, text, sender info, and timestamps.`,
    {
      roomId: z.string().describe('Room ID (required)'),
      parentId: z.string().optional().describe('Filter to thread replies'),
      mentionedPeople: z.string().optional().describe('Filter by mentioned people'),
      before: z.string().optional().describe('Messages before this timestamp'),
      beforeMessage: z.string().optional().describe('Messages before this message ID'),
      max: z.number().int().min(1).max(1000).default(50).describe('Maximum results'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ roomId, parentId, mentionedPeople, before, beforeMessage, max, format }) => {
      try {
        const result = await client.listMessages({
          roomId,
          parentId,
          mentionedPeople,
          before,
          beforeMessage,
          max,
        });
        return formatResponse(result, format, 'messages');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Message
  // ===========================================================================
  server.tool(
    'webex_get_message',
    `Get details for a specific message by ID.

Args:
  - messageId: Message ID (required)
  - format: Response format ('json' or 'markdown')

Returns:
  Message details including text, markdown, files, sender info, and timestamps.`,
    {
      messageId: z.string().describe('Message ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ messageId, format }) => {
      try {
        const message = await client.getMessage(messageId);
        return formatResponse(message, format, 'message');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Send Message (Create)
  // ===========================================================================
  server.tool(
    'webex_send_message',
    `Send a message to a room or person.

Args:
  - roomId: Room ID to send message to (use this OR toPersonId/toPersonEmail)
  - toPersonId: Person ID for direct message
  - toPersonEmail: Email for direct message
  - text: Plain text message content
  - markdown: Markdown formatted message content
  - files: Array of file URLs to attach (max 1)
  - parentId: Message ID to reply to (for threading)

Returns:
  The created message object.`,
    {
      roomId: z.string().optional().describe('Room ID'),
      toPersonId: z.string().optional().describe('Person ID for direct message'),
      toPersonEmail: z.string().optional().describe('Email for direct message'),
      text: z.string().optional().describe('Plain text content'),
      markdown: z.string().optional().describe('Markdown content'),
      files: z.array(z.string()).optional().describe('File URLs to attach'),
      parentId: z.string().optional().describe('Parent message ID for threading'),
    },
    async (input) => {
      try {
        const message = await client.createMessage(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Message sent', data: message }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Edit Message (Update)
  // ===========================================================================
  server.tool(
    'webex_edit_message',
    `Edit a message you previously sent (can edit up to 10 times).

Args:
  - messageId: Message ID to edit (required)
  - roomId: Room ID containing the message (required)
  - text: New plain text content
  - markdown: New markdown content

Returns:
  The updated message object.`,
    {
      messageId: z.string().describe('Message ID to edit'),
      roomId: z.string().describe('Room ID'),
      text: z.string().optional().describe('New plain text content'),
      markdown: z.string().optional().describe('New markdown content'),
    },
    async ({ messageId, roomId, text, markdown }) => {
      try {
        const message = await client.updateMessage(messageId, { roomId, text, markdown });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Message edited', data: message }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Message
  // ===========================================================================
  server.tool(
    'webex_delete_message',
    `Delete a message by ID.

Args:
  - messageId: Message ID to delete (required)

Returns:
  Confirmation of deletion.`,
    {
      messageId: z.string().describe('Message ID to delete'),
    },
    async ({ messageId }) => {
      try {
        await client.deleteMessage(messageId);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Message ${messageId} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Direct Messages
  // ===========================================================================
  server.tool(
    'webex_list_direct_messages',
    `List direct messages with a specific person.

Args:
  - personIdOrEmail: Person ID or email address (required)
  - format: Response format ('json' or 'markdown')

Returns:
  Paginated list of direct messages with the specified person.`,
    {
      personIdOrEmail: z.string().describe('Person ID or email address'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ personIdOrEmail, format }) => {
      try {
        const result = await client.listDirectMessages(personIdOrEmail);
        return formatResponse(result, format, 'messages');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
