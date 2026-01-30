/**
 * Response Formatting Utilities
 *
 * Helpers for formatting tool responses in JSON or Markdown.
 */

import type {
  Device,
  Meeting,
  Membership,
  Message,
  PaginatedResponse,
  Person,
  Recording,
  ResponseFormat,
  Room,
  Team,
  TeamMembership,
  Webhook,
} from '../types/entities.js';
import { WebexApiError, formatErrorForLogging } from './errors.js';

/**
 * MCP tool response type
 * Note: Index signature required for MCP SDK 1.25+ compatibility
 */
export interface ToolResponse {
  [key: string]: unknown;
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
}

/**
 * Format a successful response
 */
export function formatResponse(
  data: unknown,
  format: ResponseFormat,
  entityType: string
): ToolResponse {
  if (format === 'markdown') {
    return {
      content: [{ type: 'text', text: formatAsMarkdown(data, entityType) }],
    };
  }
  return {
    content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
  };
}

/**
 * Format an error response
 */
export function formatError(error: unknown): ToolResponse {
  const errorInfo = formatErrorForLogging(error);

  let message: string;
  if (error instanceof WebexApiError) {
    message = `Error: ${error.message}`;
    if (error.retryable) {
      message += ' (retryable)';
    }
    if (error.trackingId) {
      message += ` [Tracking ID: ${error.trackingId}]`;
    }
  } else if (error instanceof Error) {
    message = `Error: ${error.message}`;
  } else {
    message = `Error: ${String(error)}`;
  }

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify({ error: message, details: errorInfo }, null, 2),
      },
    ],
    isError: true,
  };
}

/**
 * Format data as Markdown
 */
function formatAsMarkdown(data: unknown, entityType: string): string {
  if (isPaginatedResponse(data)) {
    return formatPaginatedAsMarkdown(data, entityType);
  }

  if (Array.isArray(data)) {
    return formatArrayAsMarkdown(data, entityType);
  }

  if (typeof data === 'object' && data !== null) {
    return formatObjectAsMarkdown(data as Record<string, unknown>, entityType);
  }

  return String(data);
}

/**
 * Type guard for paginated response
 */
function isPaginatedResponse(data: unknown): data is PaginatedResponse<unknown> {
  return (
    typeof data === 'object' &&
    data !== null &&
    'items' in data &&
    Array.isArray((data as PaginatedResponse<unknown>).items)
  );
}

/**
 * Format paginated response as Markdown
 */
function formatPaginatedAsMarkdown(data: PaginatedResponse<unknown>, entityType: string): string {
  const lines: string[] = [];

  lines.push(`## ${capitalize(entityType)}`);
  lines.push('');
  lines.push(`**Showing:** ${data.count}`);

  if (data.hasMore) {
    lines.push(`**More available:** Yes (cursor: \`${data.nextCursor}\`)`);
  }
  lines.push('');

  if (data.items.length === 0) {
    lines.push('_No items found._');
    return lines.join('\n');
  }

  // Format items based on entity type
  switch (entityType) {
    case 'rooms':
      lines.push(formatRoomsTable(data.items as Room[]));
      break;
    case 'messages':
      lines.push(formatMessagesTable(data.items as Message[]));
      break;
    case 'people':
      lines.push(formatPeopleTable(data.items as Person[]));
      break;
    case 'teams':
      lines.push(formatTeamsTable(data.items as Team[]));
      break;
    case 'memberships':
      lines.push(formatMembershipsTable(data.items as Membership[]));
      break;
    case 'teamMemberships':
      lines.push(formatTeamMembershipsTable(data.items as TeamMembership[]));
      break;
    case 'meetings':
      lines.push(formatMeetingsTable(data.items as Meeting[]));
      break;
    case 'webhooks':
      lines.push(formatWebhooksTable(data.items as Webhook[]));
      break;
    case 'recordings':
      lines.push(formatRecordingsTable(data.items as Recording[]));
      break;
    case 'devices':
      lines.push(formatDevicesTable(data.items as Device[]));
      break;
    default:
      lines.push(formatGenericTable(data.items));
  }

  return lines.join('\n');
}

/**
 * Format rooms as Markdown table
 */
function formatRoomsTable(rooms: Room[]): string {
  const lines: string[] = [];
  lines.push('| ID | Title | Type | Locked | Team ID |');
  lines.push('|---|---|---|---|---|');

  for (const room of rooms) {
    lines.push(
      `| ${room.id} | ${room.title} | ${room.type} | ${room.isLocked ? 'Yes' : 'No'} | ${room.teamId || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format messages as Markdown table
 */
function formatMessagesTable(messages: Message[]): string {
  const lines: string[] = [];
  lines.push('| ID | Person Email | Text (truncated) | Created |');
  lines.push('|---|---|---|---|');

  for (const msg of messages) {
    const text = msg.text ? msg.text.slice(0, 50) + (msg.text.length > 50 ? '...' : '') : '-';
    lines.push(`| ${msg.id} | ${msg.personEmail} | ${text} | ${msg.created} |`);
  }

  return lines.join('\n');
}

/**
 * Format people as Markdown table
 */
function formatPeopleTable(people: Person[]): string {
  const lines: string[] = [];
  lines.push('| ID | Display Name | Email | Status |');
  lines.push('|---|---|---|---|');

  for (const person of people) {
    const email = person.emails?.[0] || '-';
    lines.push(
      `| ${person.id} | ${person.displayName || '-'} | ${email} | ${person.status || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format teams as Markdown table
 */
function formatTeamsTable(teams: Team[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Description | Created |');
  lines.push('|---|---|---|---|');

  for (const team of teams) {
    lines.push(
      `| ${team.id} | ${team.name} | ${team.description || '-'} | ${team.created || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format memberships as Markdown table
 */
function formatMembershipsTable(memberships: Membership[]): string {
  const lines: string[] = [];
  lines.push('| ID | Person Email | Room ID | Moderator | Created |');
  lines.push('|---|---|---|---|---|');

  for (const m of memberships) {
    lines.push(
      `| ${m.id} | ${m.personEmail} | ${m.roomId} | ${m.isModerator ? 'Yes' : 'No'} | ${m.created} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format team memberships as Markdown table
 */
function formatTeamMembershipsTable(memberships: TeamMembership[]): string {
  const lines: string[] = [];
  lines.push('| ID | Person Email | Team ID | Moderator | Created |');
  lines.push('|---|---|---|---|---|');

  for (const m of memberships) {
    lines.push(
      `| ${m.id} | ${m.personEmail} | ${m.teamId} | ${m.isModerator ? 'Yes' : 'No'} | ${m.created} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format meetings as Markdown table
 */
function formatMeetingsTable(meetings: Meeting[]): string {
  const lines: string[] = [];
  lines.push('| ID | Title | Start | End | State |');
  lines.push('|---|---|---|---|---|');

  for (const m of meetings) {
    lines.push(
      `| ${m.id} | ${m.title} | ${m.start || '-'} | ${m.end || '-'} | ${m.state || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format webhooks as Markdown table
 */
function formatWebhooksTable(webhooks: Webhook[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Resource | Event | Status |');
  lines.push('|---|---|---|---|---|');

  for (const w of webhooks) {
    lines.push(`| ${w.id} | ${w.name} | ${w.resource} | ${w.event} | ${w.status} |`);
  }

  return lines.join('\n');
}

/**
 * Format recordings as Markdown table
 */
function formatRecordingsTable(recordings: Recording[]): string {
  const lines: string[] = [];
  lines.push('| ID | Topic | Duration (s) | Status | Created |');
  lines.push('|---|---|---|---|---|');

  for (const r of recordings) {
    lines.push(
      `| ${r.id} | ${r.topic || '-'} | ${r.durationSeconds || '-'} | ${r.status || '-'} | ${r.createTime || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format devices as Markdown table
 */
function formatDevicesTable(devices: Device[]): string {
  const lines: string[] = [];
  lines.push('| ID | Display Name | Product | Status | Last Seen |');
  lines.push('|---|---|---|---|---|');

  for (const d of devices) {
    lines.push(
      `| ${d.id} | ${d.displayName} | ${d.product || '-'} | ${d.connectionStatus || '-'} | ${d.lastSeen || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format a generic array as Markdown table
 */
function formatGenericTable(items: unknown[]): string {
  if (items.length === 0) return '_No items_';

  const first = items[0] as Record<string, unknown>;
  const keys = Object.keys(first).slice(0, 5); // Limit columns

  const lines: string[] = [];
  lines.push(`| ${keys.join(' | ')} |`);
  lines.push(`|${keys.map(() => '---').join('|')}|`);

  for (const item of items) {
    const record = item as Record<string, unknown>;
    const values = keys.map((k) => String(record[k] ?? '-'));
    lines.push(`| ${values.join(' | ')} |`);
  }

  return lines.join('\n');
}

/**
 * Format an array as Markdown
 */
function formatArrayAsMarkdown(data: unknown[], entityType: string): string {
  return formatGenericTable(data);
}

/**
 * Format a single object as Markdown
 */
function formatObjectAsMarkdown(data: Record<string, unknown>, entityType: string): string {
  const lines: string[] = [];
  lines.push(`## ${capitalize(entityType.replace(/s$/, ''))}`);
  lines.push('');

  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) continue;

    if (typeof value === 'object') {
      lines.push(`**${formatKey(key)}:**`);
      lines.push('```json');
      lines.push(JSON.stringify(value, null, 2));
      lines.push('```');
    } else {
      lines.push(`**${formatKey(key)}:** ${value}`);
    }
  }

  return lines.join('\n');
}

/**
 * Capitalize first letter
 */
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Format a key for display (camelCase to Title Case)
 */
function formatKey(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
}
