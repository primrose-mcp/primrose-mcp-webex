/**
 * Webex API Client
 *
 * Handles all HTTP communication with the Webex API.
 *
 * MULTI-TENANT: This client receives credentials per-request via TenantCredentials,
 * allowing a single server to serve multiple tenants with different access tokens.
 */

import type {
  AttachmentAction,
  AttachmentActionCreateInput,
  Device,
  DeviceActivationCode,
  DeviceActivationCodeCreateInput,
  Meeting,
  MeetingCreateInput,
  MeetingUpdateInput,
  Membership,
  MembershipCreateInput,
  MembershipUpdateInput,
  Message,
  MessageCreateInput,
  MessageUpdateInput,
  PaginatedResponse,
  PaginationParams,
  Person,
  PersonCreateInput,
  PersonUpdateInput,
  Recording,
  Room,
  RoomCreateInput,
  RoomMeetingInfo,
  RoomUpdateInput,
  Team,
  TeamCreateInput,
  TeamMembership,
  TeamMembershipCreateInput,
  TeamMembershipUpdateInput,
  TeamUpdateInput,
  Webhook,
  WebhookCreateInput,
  WebhookUpdateInput,
} from './types/entities.js';
import type { TenantCredentials } from './types/env.js';
import { AuthenticationError, RateLimitError, WebexApiError } from './utils/errors.js';

// =============================================================================
// Configuration
// =============================================================================

const API_BASE_URL = 'https://webexapis.com/v1';

// =============================================================================
// Webex Client Interface
// =============================================================================

export interface WebexClient {
  // Connection
  testConnection(): Promise<{ connected: boolean; message: string }>;

  // Rooms
  listRooms(params?: RoomListParams): Promise<PaginatedResponse<Room>>;
  getRoom(roomId: string): Promise<Room>;
  createRoom(input: RoomCreateInput): Promise<Room>;
  updateRoom(roomId: string, input: RoomUpdateInput): Promise<Room>;
  deleteRoom(roomId: string): Promise<void>;
  getRoomMeetingInfo(roomId: string): Promise<RoomMeetingInfo>;

  // Messages
  listMessages(params: MessageListParams): Promise<PaginatedResponse<Message>>;
  getMessage(messageId: string): Promise<Message>;
  createMessage(input: MessageCreateInput): Promise<Message>;
  updateMessage(messageId: string, input: MessageUpdateInput): Promise<Message>;
  deleteMessage(messageId: string): Promise<void>;
  listDirectMessages(personIdOrEmail: string): Promise<PaginatedResponse<Message>>;

  // People
  listPeople(params?: PeopleListParams): Promise<PaginatedResponse<Person>>;
  getPerson(personId: string): Promise<Person>;
  getMe(): Promise<Person>;
  createPerson(input: PersonCreateInput): Promise<Person>;
  updatePerson(personId: string, input: PersonUpdateInput): Promise<Person>;
  deletePerson(personId: string): Promise<void>;

  // Teams
  listTeams(params?: PaginationParams): Promise<PaginatedResponse<Team>>;
  getTeam(teamId: string): Promise<Team>;
  createTeam(input: TeamCreateInput): Promise<Team>;
  updateTeam(teamId: string, input: TeamUpdateInput): Promise<Team>;
  deleteTeam(teamId: string): Promise<void>;

  // Memberships
  listMemberships(params?: MembershipListParams): Promise<PaginatedResponse<Membership>>;
  getMembership(membershipId: string): Promise<Membership>;
  createMembership(input: MembershipCreateInput): Promise<Membership>;
  updateMembership(membershipId: string, input: MembershipUpdateInput): Promise<Membership>;
  deleteMembership(membershipId: string): Promise<void>;

  // Team Memberships
  listTeamMemberships(params: TeamMembershipListParams): Promise<PaginatedResponse<TeamMembership>>;
  getTeamMembership(membershipId: string): Promise<TeamMembership>;
  createTeamMembership(input: TeamMembershipCreateInput): Promise<TeamMembership>;
  updateTeamMembership(membershipId: string, input: TeamMembershipUpdateInput): Promise<TeamMembership>;
  deleteTeamMembership(membershipId: string): Promise<void>;

  // Meetings
  listMeetings(params?: MeetingListParams): Promise<PaginatedResponse<Meeting>>;
  getMeeting(meetingId: string): Promise<Meeting>;
  createMeeting(input: MeetingCreateInput): Promise<Meeting>;
  updateMeeting(meetingId: string, input: MeetingUpdateInput): Promise<Meeting>;
  deleteMeeting(meetingId: string): Promise<void>;

  // Webhooks
  listWebhooks(params?: PaginationParams): Promise<PaginatedResponse<Webhook>>;
  getWebhook(webhookId: string): Promise<Webhook>;
  createWebhook(input: WebhookCreateInput): Promise<Webhook>;
  updateWebhook(webhookId: string, input: WebhookUpdateInput): Promise<Webhook>;
  deleteWebhook(webhookId: string): Promise<void>;

  // Recordings
  listRecordings(params?: RecordingListParams): Promise<PaginatedResponse<Recording>>;
  getRecording(recordingId: string): Promise<Recording>;
  deleteRecording(recordingId: string): Promise<void>;

  // Attachment Actions
  createAttachmentAction(input: AttachmentActionCreateInput): Promise<AttachmentAction>;
  getAttachmentAction(actionId: string): Promise<AttachmentAction>;

  // Devices
  listDevices(params?: DeviceListParams): Promise<PaginatedResponse<Device>>;
  getDevice(deviceId: string): Promise<Device>;
  deleteDevice(deviceId: string): Promise<void>;
  createDeviceActivationCode(input: DeviceActivationCodeCreateInput): Promise<DeviceActivationCode>;
}

// =============================================================================
// List Parameter Types
// =============================================================================

export interface RoomListParams extends PaginationParams {
  teamId?: string;
  type?: 'direct' | 'group';
  sortBy?: 'id' | 'lastactivity' | 'created';
}

export interface MessageListParams extends PaginationParams {
  roomId: string;
  parentId?: string;
  mentionedPeople?: string;
  before?: string;
  beforeMessage?: string;
}

export interface PeopleListParams extends PaginationParams {
  email?: string;
  displayName?: string;
  id?: string[];
  orgId?: string;
}

export interface MembershipListParams extends PaginationParams {
  roomId?: string;
  personId?: string;
  personEmail?: string;
}

export interface TeamMembershipListParams extends PaginationParams {
  teamId: string;
}

export interface MeetingListParams extends PaginationParams {
  meetingNumber?: string;
  webLink?: string;
  roomId?: string;
  meetingType?: 'meetingSeries' | 'scheduledMeeting' | 'meeting';
  state?: 'active' | 'scheduled' | 'ready' | 'lobby' | 'inProgress' | 'ended' | 'missed' | 'expired';
  scheduledType?: 'meeting' | 'webinar' | 'personalRoomMeeting';
  from?: string;
  to?: string;
  hostEmail?: string;
  siteUrl?: string;
  integrationTag?: string;
}

export interface RecordingListParams extends PaginationParams {
  from?: string;
  to?: string;
  meetingId?: string;
  hostEmail?: string;
  siteUrl?: string;
  status?: 'available' | 'deleted' | 'purged';
}

export interface DeviceListParams extends PaginationParams {
  personId?: string;
  workspaceId?: string;
  placeId?: string;
  orgId?: string;
  displayName?: string;
  product?: string;
  type?: string;
  tag?: string;
  connectionStatus?: 'connected' | 'disconnected' | 'connected_with_issues' | 'unknown';
  serial?: string;
  software?: string;
  upgradeChannel?: string;
  errorCode?: string;
  capability?: string;
  permission?: string;
}

// =============================================================================
// Webex Client Implementation
// =============================================================================

class WebexClientImpl implements WebexClient {
  private credentials: TenantCredentials;
  private baseUrl: string;

  constructor(credentials: TenantCredentials) {
    this.credentials = credentials;
    this.baseUrl = credentials.baseUrl || API_BASE_URL;
  }

  // ===========================================================================
  // HTTP Request Helper
  // ===========================================================================

  private getAuthHeaders(): Record<string, string> {
    if (this.credentials.accessToken) {
      return {
        Authorization: `Bearer ${this.credentials.accessToken}`,
        'Content-Type': 'application/json',
      };
    }

    throw new AuthenticationError(
      'No credentials provided. Include X-Webex-Access-Token header.'
    );
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...(options.headers || {}),
      },
    });

    // Capture tracking ID for debugging
    const trackingId = response.headers.get('TrackingID') || undefined;

    // Handle rate limiting
    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After');
      throw new RateLimitError('Rate limit exceeded', retryAfter ? parseInt(retryAfter, 10) : 60);
    }

    // Handle authentication errors
    if (response.status === 401 || response.status === 403) {
      throw new AuthenticationError('Authentication failed. Check your Webex access token.');
    }

    // Handle not found
    if (response.status === 404) {
      throw new WebexApiError('Resource not found', 404, 'NOT_FOUND', false, trackingId);
    }

    // Handle other errors
    if (!response.ok) {
      const errorBody = await response.text();
      let message = `API error: ${response.status}`;
      try {
        const errorJson = JSON.parse(errorBody);
        message = errorJson.message || errorJson.error || errorJson.errors?.[0]?.description || message;
      } catch {
        // Use default message
      }
      throw new WebexApiError(message, response.status, 'API_ERROR', false, trackingId);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  }

  private buildQueryString<T extends object>(params: T): string {
    const entries: string[] = [];
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          entries.push(`${key}=${value.join(',')}`);
        } else {
          entries.push(`${key}=${encodeURIComponent(String(value))}`);
        }
      }
    }
    return entries.length > 0 ? `?${entries.join('&')}` : '';
  }

  private mapPaginatedResponse<T>(
    response: { items?: T[] } & Record<string, unknown>,
    linkHeader?: string | null
  ): PaginatedResponse<T> {
    const items = response.items || [];
    let nextCursor: string | undefined;

    // Parse Link header for pagination cursor
    if (linkHeader) {
      const nextMatch = linkHeader.match(/<[^>]*[?&]cursor=([^&>]+)[^>]*>;\s*rel="next"/);
      if (nextMatch) {
        nextCursor = decodeURIComponent(nextMatch[1]);
      }
    }

    return {
      items,
      count: items.length,
      hasMore: !!nextCursor,
      nextCursor,
    };
  }

  // ===========================================================================
  // Connection
  // ===========================================================================

  async testConnection(): Promise<{ connected: boolean; message: string }> {
    try {
      await this.getMe();
      return { connected: true, message: 'Successfully connected to Webex' };
    } catch (error) {
      return {
        connected: false,
        message: error instanceof Error ? error.message : 'Connection failed',
      };
    }
  }

  // ===========================================================================
  // Rooms
  // ===========================================================================

  async listRooms(params?: RoomListParams): Promise<PaginatedResponse<Room>> {
    const queryString = this.buildQueryString(params || {});
    const url = `/rooms${queryString}`;

    const response = await fetch(`${this.baseUrl}${url}`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new WebexApiError(`Failed to list rooms: ${error}`, response.status);
    }

    const data = await response.json() as { items: Room[] };
    const linkHeader = response.headers.get('Link');
    return this.mapPaginatedResponse(data, linkHeader);
  }

  async getRoom(roomId: string): Promise<Room> {
    return this.request<Room>(`/rooms/${roomId}`);
  }

  async createRoom(input: RoomCreateInput): Promise<Room> {
    return this.request<Room>('/rooms', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateRoom(roomId: string, input: RoomUpdateInput): Promise<Room> {
    return this.request<Room>(`/rooms/${roomId}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async deleteRoom(roomId: string): Promise<void> {
    await this.request<void>(`/rooms/${roomId}`, {
      method: 'DELETE',
    });
  }

  async getRoomMeetingInfo(roomId: string): Promise<RoomMeetingInfo> {
    return this.request<RoomMeetingInfo>(`/rooms/${roomId}/meetingInfo`);
  }

  // ===========================================================================
  // Messages
  // ===========================================================================

  async listMessages(params: MessageListParams): Promise<PaginatedResponse<Message>> {
    const queryString = this.buildQueryString(params);
    const url = `/messages${queryString}`;

    const response = await fetch(`${this.baseUrl}${url}`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new WebexApiError(`Failed to list messages: ${error}`, response.status);
    }

    const data = await response.json() as { items: Message[] };
    const linkHeader = response.headers.get('Link');
    return this.mapPaginatedResponse(data, linkHeader);
  }

  async getMessage(messageId: string): Promise<Message> {
    return this.request<Message>(`/messages/${messageId}`);
  }

  async createMessage(input: MessageCreateInput): Promise<Message> {
    return this.request<Message>('/messages', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateMessage(messageId: string, input: MessageUpdateInput): Promise<Message> {
    return this.request<Message>(`/messages/${messageId}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async deleteMessage(messageId: string): Promise<void> {
    await this.request<void>(`/messages/${messageId}`, {
      method: 'DELETE',
    });
  }

  async listDirectMessages(personIdOrEmail: string): Promise<PaginatedResponse<Message>> {
    const isEmail = personIdOrEmail.includes('@');
    const queryParam = isEmail ? `toPersonEmail=${encodeURIComponent(personIdOrEmail)}` : `toPersonId=${personIdOrEmail}`;
    const url = `/messages/direct?${queryParam}`;

    const response = await fetch(`${this.baseUrl}${url}`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new WebexApiError(`Failed to list direct messages: ${error}`, response.status);
    }

    const data = await response.json() as { items: Message[] };
    const linkHeader = response.headers.get('Link');
    return this.mapPaginatedResponse(data, linkHeader);
  }

  // ===========================================================================
  // People
  // ===========================================================================

  async listPeople(params?: PeopleListParams): Promise<PaginatedResponse<Person>> {
    const queryString = this.buildQueryString(params || {});
    const url = `/people${queryString}`;

    const response = await fetch(`${this.baseUrl}${url}`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new WebexApiError(`Failed to list people: ${error}`, response.status);
    }

    const data = await response.json() as { items: Person[] };
    const linkHeader = response.headers.get('Link');
    return this.mapPaginatedResponse(data, linkHeader);
  }

  async getPerson(personId: string): Promise<Person> {
    return this.request<Person>(`/people/${personId}`);
  }

  async getMe(): Promise<Person> {
    return this.request<Person>('/people/me');
  }

  async createPerson(input: PersonCreateInput): Promise<Person> {
    return this.request<Person>('/people', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updatePerson(personId: string, input: PersonUpdateInput): Promise<Person> {
    return this.request<Person>(`/people/${personId}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async deletePerson(personId: string): Promise<void> {
    await this.request<void>(`/people/${personId}`, {
      method: 'DELETE',
    });
  }

  // ===========================================================================
  // Teams
  // ===========================================================================

  async listTeams(params?: PaginationParams): Promise<PaginatedResponse<Team>> {
    const queryString = this.buildQueryString(params || {});
    const url = `/teams${queryString}`;

    const response = await fetch(`${this.baseUrl}${url}`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new WebexApiError(`Failed to list teams: ${error}`, response.status);
    }

    const data = await response.json() as { items: Team[] };
    const linkHeader = response.headers.get('Link');
    return this.mapPaginatedResponse(data, linkHeader);
  }

  async getTeam(teamId: string): Promise<Team> {
    return this.request<Team>(`/teams/${teamId}`);
  }

  async createTeam(input: TeamCreateInput): Promise<Team> {
    return this.request<Team>('/teams', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateTeam(teamId: string, input: TeamUpdateInput): Promise<Team> {
    return this.request<Team>(`/teams/${teamId}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async deleteTeam(teamId: string): Promise<void> {
    await this.request<void>(`/teams/${teamId}`, {
      method: 'DELETE',
    });
  }

  // ===========================================================================
  // Memberships
  // ===========================================================================

  async listMemberships(params?: MembershipListParams): Promise<PaginatedResponse<Membership>> {
    const queryString = this.buildQueryString(params || {});
    const url = `/memberships${queryString}`;

    const response = await fetch(`${this.baseUrl}${url}`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new WebexApiError(`Failed to list memberships: ${error}`, response.status);
    }

    const data = await response.json() as { items: Membership[] };
    const linkHeader = response.headers.get('Link');
    return this.mapPaginatedResponse(data, linkHeader);
  }

  async getMembership(membershipId: string): Promise<Membership> {
    return this.request<Membership>(`/memberships/${membershipId}`);
  }

  async createMembership(input: MembershipCreateInput): Promise<Membership> {
    return this.request<Membership>('/memberships', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateMembership(membershipId: string, input: MembershipUpdateInput): Promise<Membership> {
    return this.request<Membership>(`/memberships/${membershipId}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async deleteMembership(membershipId: string): Promise<void> {
    await this.request<void>(`/memberships/${membershipId}`, {
      method: 'DELETE',
    });
  }

  // ===========================================================================
  // Team Memberships
  // ===========================================================================

  async listTeamMemberships(params: TeamMembershipListParams): Promise<PaginatedResponse<TeamMembership>> {
    const queryString = this.buildQueryString(params);
    const url = `/team/memberships${queryString}`;

    const response = await fetch(`${this.baseUrl}${url}`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new WebexApiError(`Failed to list team memberships: ${error}`, response.status);
    }

    const data = await response.json() as { items: TeamMembership[] };
    const linkHeader = response.headers.get('Link');
    return this.mapPaginatedResponse(data, linkHeader);
  }

  async getTeamMembership(membershipId: string): Promise<TeamMembership> {
    return this.request<TeamMembership>(`/team/memberships/${membershipId}`);
  }

  async createTeamMembership(input: TeamMembershipCreateInput): Promise<TeamMembership> {
    return this.request<TeamMembership>('/team/memberships', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateTeamMembership(membershipId: string, input: TeamMembershipUpdateInput): Promise<TeamMembership> {
    return this.request<TeamMembership>(`/team/memberships/${membershipId}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async deleteTeamMembership(membershipId: string): Promise<void> {
    await this.request<void>(`/team/memberships/${membershipId}`, {
      method: 'DELETE',
    });
  }

  // ===========================================================================
  // Meetings
  // ===========================================================================

  async listMeetings(params?: MeetingListParams): Promise<PaginatedResponse<Meeting>> {
    const queryString = this.buildQueryString(params || {});
    const url = `/meetings${queryString}`;

    const response = await fetch(`${this.baseUrl}${url}`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new WebexApiError(`Failed to list meetings: ${error}`, response.status);
    }

    const data = await response.json() as { items: Meeting[] };
    const linkHeader = response.headers.get('Link');
    return this.mapPaginatedResponse(data, linkHeader);
  }

  async getMeeting(meetingId: string): Promise<Meeting> {
    return this.request<Meeting>(`/meetings/${meetingId}`);
  }

  async createMeeting(input: MeetingCreateInput): Promise<Meeting> {
    return this.request<Meeting>('/meetings', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateMeeting(meetingId: string, input: MeetingUpdateInput): Promise<Meeting> {
    return this.request<Meeting>(`/meetings/${meetingId}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async deleteMeeting(meetingId: string): Promise<void> {
    await this.request<void>(`/meetings/${meetingId}`, {
      method: 'DELETE',
    });
  }

  // ===========================================================================
  // Webhooks
  // ===========================================================================

  async listWebhooks(params?: PaginationParams): Promise<PaginatedResponse<Webhook>> {
    const queryString = this.buildQueryString(params || {});
    const url = `/webhooks${queryString}`;

    const response = await fetch(`${this.baseUrl}${url}`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new WebexApiError(`Failed to list webhooks: ${error}`, response.status);
    }

    const data = await response.json() as { items: Webhook[] };
    const linkHeader = response.headers.get('Link');
    return this.mapPaginatedResponse(data, linkHeader);
  }

  async getWebhook(webhookId: string): Promise<Webhook> {
    return this.request<Webhook>(`/webhooks/${webhookId}`);
  }

  async createWebhook(input: WebhookCreateInput): Promise<Webhook> {
    return this.request<Webhook>('/webhooks', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateWebhook(webhookId: string, input: WebhookUpdateInput): Promise<Webhook> {
    return this.request<Webhook>(`/webhooks/${webhookId}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async deleteWebhook(webhookId: string): Promise<void> {
    await this.request<void>(`/webhooks/${webhookId}`, {
      method: 'DELETE',
    });
  }

  // ===========================================================================
  // Recordings
  // ===========================================================================

  async listRecordings(params?: RecordingListParams): Promise<PaginatedResponse<Recording>> {
    const queryString = this.buildQueryString(params || {});
    const url = `/recordings${queryString}`;

    const response = await fetch(`${this.baseUrl}${url}`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new WebexApiError(`Failed to list recordings: ${error}`, response.status);
    }

    const data = await response.json() as { items: Recording[] };
    const linkHeader = response.headers.get('Link');
    return this.mapPaginatedResponse(data, linkHeader);
  }

  async getRecording(recordingId: string): Promise<Recording> {
    return this.request<Recording>(`/recordings/${recordingId}`);
  }

  async deleteRecording(recordingId: string): Promise<void> {
    await this.request<void>(`/recordings/${recordingId}`, {
      method: 'DELETE',
    });
  }

  // ===========================================================================
  // Attachment Actions
  // ===========================================================================

  async createAttachmentAction(input: AttachmentActionCreateInput): Promise<AttachmentAction> {
    return this.request<AttachmentAction>('/attachment/actions', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async getAttachmentAction(actionId: string): Promise<AttachmentAction> {
    return this.request<AttachmentAction>(`/attachment/actions/${actionId}`);
  }

  // ===========================================================================
  // Devices
  // ===========================================================================

  async listDevices(params?: DeviceListParams): Promise<PaginatedResponse<Device>> {
    const queryString = this.buildQueryString(params || {});
    const url = `/devices${queryString}`;

    const response = await fetch(`${this.baseUrl}${url}`, {
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new WebexApiError(`Failed to list devices: ${error}`, response.status);
    }

    const data = await response.json() as { items: Device[] };
    const linkHeader = response.headers.get('Link');
    return this.mapPaginatedResponse(data, linkHeader);
  }

  async getDevice(deviceId: string): Promise<Device> {
    return this.request<Device>(`/devices/${deviceId}`);
  }

  async deleteDevice(deviceId: string): Promise<void> {
    await this.request<void>(`/devices/${deviceId}`, {
      method: 'DELETE',
    });
  }

  async createDeviceActivationCode(input: DeviceActivationCodeCreateInput): Promise<DeviceActivationCode> {
    return this.request<DeviceActivationCode>('/devices/activationCode', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }
}

// =============================================================================
// Factory Function
// =============================================================================

/**
 * Create a Webex client instance with tenant-specific credentials.
 *
 * MULTI-TENANT: Each request provides its own credentials via headers,
 * allowing a single server deployment to serve multiple tenants.
 *
 * @param credentials - Tenant credentials parsed from request headers
 */
export function createWebexClient(credentials: TenantCredentials): WebexClient {
  return new WebexClientImpl(credentials);
}
