/**
 * Webex Entity Types
 *
 * Data structures for Webex API entities.
 */

// =============================================================================
// Pagination
// =============================================================================

export interface PaginationParams {
  /** Maximum number of items to return (default: 100, max: 1000) */
  max?: number;
  /** Cursor for pagination */
  cursor?: string;
}

export interface PaginatedResponse<T> {
  /** Array of items */
  items: T[];
  /** Number of items in this response */
  count: number;
  /** Whether more items are available */
  hasMore: boolean;
  /** Cursor for next page */
  nextCursor?: string;
}

// =============================================================================
// Room / Space
// =============================================================================

export interface Room {
  id: string;
  title: string;
  type: 'direct' | 'group';
  isLocked: boolean;
  isPublic?: boolean;
  isAnnouncementOnly?: boolean;
  isReadOnly?: boolean;
  teamId?: string;
  classificationId?: string;
  description?: string;
  lastActivity?: string;
  creatorId?: string;
  created?: string;
  ownerId?: string;
}

export interface RoomCreateInput {
  title: string;
  teamId?: string;
  classificationId?: string;
  isLocked?: boolean;
  isPublic?: boolean;
  description?: string;
  isAnnouncementOnly?: boolean;
}

export interface RoomUpdateInput {
  title: string;
  classificationId?: string;
  teamId?: string;
  isLocked?: boolean;
  isPublic?: boolean;
  description?: string;
  isAnnouncementOnly?: boolean;
  isReadOnly?: boolean;
}

export interface RoomMeetingInfo {
  roomId: string;
  meetingLink?: string;
  sipAddress?: string;
  meetingNumber?: string;
  callInTollFreeNumber?: string;
  callInTollNumber?: string;
}

// =============================================================================
// Message
// =============================================================================

export interface Message {
  id: string;
  roomId: string;
  roomType: 'direct' | 'group';
  text?: string;
  html?: string;
  markdown?: string;
  files?: string[];
  personId: string;
  personEmail: string;
  mentionedPeople?: string[];
  mentionedGroups?: string[];
  attachments?: MessageAttachment[];
  created: string;
  updated?: string;
  parentId?: string;
  isVoiceClip?: boolean;
}

export interface MessageAttachment {
  contentType: string;
  content: Record<string, unknown>;
}

export interface MessageCreateInput {
  roomId?: string;
  toPersonId?: string;
  toPersonEmail?: string;
  text?: string;
  markdown?: string;
  files?: string[];
  attachments?: MessageAttachment[];
  parentId?: string;
}

export interface MessageUpdateInput {
  roomId: string;
  text?: string;
  markdown?: string;
}

// =============================================================================
// Person / User
// =============================================================================

export interface Person {
  id: string;
  emails: string[];
  phoneNumbers?: PhoneNumber[];
  extension?: string;
  locationId?: string;
  sipAddresses?: SipAddress[];
  displayName?: string;
  nickName?: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  orgId?: string;
  roles?: string[];
  licenses?: string[];
  department?: string;
  manager?: string;
  managerId?: string;
  title?: string;
  addresses?: Address[];
  created?: string;
  lastModified?: string;
  lastActivity?: string;
  status?: 'active' | 'inactive' | 'pending' | 'unknown';
  invitePending?: boolean;
  loginEnabled?: boolean;
  type?: 'person' | 'bot' | 'appuser';
}

export interface PhoneNumber {
  type: 'work' | 'mobile' | 'fax' | 'work_extension';
  value: string;
}

export interface SipAddress {
  type: 'enterprise' | 'cloud-calling' | 'personal-room';
  value: string;
  primary?: boolean;
}

export interface Address {
  type: 'work';
  country?: string;
  locality?: string;
  region?: string;
  streetAddress?: string;
  postalCode?: string;
}

export interface PersonCreateInput {
  emails: string[];
  phoneNumbers?: PhoneNumber[];
  extension?: string;
  locationId?: string;
  displayName?: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  orgId?: string;
  roles?: string[];
  licenses?: string[];
  department?: string;
  manager?: string;
  managerId?: string;
  title?: string;
  addresses?: Address[];
  siteUrls?: string[];
}

export interface PersonUpdateInput {
  emails?: string[];
  phoneNumbers?: PhoneNumber[];
  extension?: string;
  locationId?: string;
  displayName?: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  orgId?: string;
  roles?: string[];
  licenses?: string[];
  department?: string;
  manager?: string;
  managerId?: string;
  title?: string;
  addresses?: Address[];
  siteUrls?: string[];
  loginEnabled?: boolean;
}

// =============================================================================
// Team
// =============================================================================

export interface Team {
  id: string;
  name: string;
  description?: string;
  creatorId?: string;
  created?: string;
}

export interface TeamCreateInput {
  name: string;
  description?: string;
}

export interface TeamUpdateInput {
  name: string;
  description?: string;
}

// =============================================================================
// Membership (Room)
// =============================================================================

export interface Membership {
  id: string;
  roomId: string;
  personId: string;
  personEmail: string;
  personDisplayName?: string;
  personOrgId?: string;
  isModerator: boolean;
  isMonitor: boolean;
  isRoomHidden?: boolean;
  created: string;
}

export interface MembershipCreateInput {
  roomId: string;
  personId?: string;
  personEmail?: string;
  isModerator?: boolean;
}

export interface MembershipUpdateInput {
  isModerator?: boolean;
  isRoomHidden?: boolean;
}

// =============================================================================
// Team Membership
// =============================================================================

export interface TeamMembership {
  id: string;
  teamId: string;
  personId: string;
  personEmail: string;
  personDisplayName?: string;
  personOrgId?: string;
  isModerator: boolean;
  created: string;
}

export interface TeamMembershipCreateInput {
  teamId: string;
  personId?: string;
  personEmail?: string;
  isModerator?: boolean;
}

export interface TeamMembershipUpdateInput {
  isModerator: boolean;
}

// =============================================================================
// Meeting
// =============================================================================

export interface Meeting {
  id: string;
  meetingSeriesId?: string;
  meetingNumber?: string;
  title: string;
  agenda?: string;
  password?: string;
  phoneAndVideoSystemPassword?: string;
  meetingType: 'meetingSeries' | 'scheduledMeeting' | 'meeting';
  state?: 'active' | 'scheduled' | 'ready' | 'lobby' | 'inProgress' | 'ended' | 'missed' | 'expired';
  timezone?: string;
  start?: string;
  end?: string;
  recurrence?: string;
  hostUserId?: string;
  hostDisplayName?: string;
  hostEmail?: string;
  hostKey?: string;
  siteUrl?: string;
  webLink?: string;
  sipAddress?: string;
  dialInIpAddress?: string;
  roomId?: string;
  enabledAutoRecordMeeting?: boolean;
  allowAnyUserToBeCoHost?: boolean;
  allowFirstUserToBeCoHost?: boolean;
  allowAuthenticatedDevices?: boolean;
  enabledJoinBeforeHost?: boolean;
  joinBeforeHostMinutes?: number;
  enableConnectAudioBeforeHost?: boolean;
  excludePassword?: boolean;
  publicMeeting?: boolean;
  reminderTime?: number;
  unlockedMeetingJoinSecurity?: 'allowJoin' | 'allowJoinWithLobby' | 'blockFromJoin';
  sessionTypeId?: number;
  scheduledType?: 'meeting' | 'webinar' | 'personalRoomMeeting';
  enabledWebcastView?: boolean;
  panelistPassword?: string;
  phoneAndVideoSystemPanelistPassword?: string;
  enableAutomaticLock?: boolean;
  automaticLockMinutes?: number;
  telephonyAccessCode?: string;
  invitees?: MeetingInvitee[];
  registration?: MeetingRegistration;
  integrationTags?: string[];
  simultaneousInterpretation?: SimultaneousInterpretation;
  breakoutSessions?: BreakoutSession[];
  adhoc?: boolean;
}

export interface MeetingInvitee {
  email: string;
  displayName?: string;
  coHost?: boolean;
  panelist?: boolean;
}

export interface MeetingRegistration {
  autoAcceptRequest?: boolean;
  requireFirstName?: boolean;
  requireLastName?: boolean;
  requireEmail?: boolean;
  requireJobTitle?: boolean;
  requireCompanyName?: boolean;
  requireAddress1?: boolean;
  requireAddress2?: boolean;
  requireCity?: boolean;
  requireState?: boolean;
  requireZipCode?: boolean;
  requireCountryRegion?: boolean;
  requireWorkPhone?: boolean;
  requireFax?: boolean;
}

export interface SimultaneousInterpretation {
  enabled: boolean;
  interpreters?: Interpreter[];
}

export interface Interpreter {
  email: string;
  languageCode1: string;
  languageCode2: string;
}

export interface BreakoutSession {
  name: string;
  invitees?: string[];
}

export interface MeetingCreateInput {
  title: string;
  agenda?: string;
  password?: string;
  start?: string;
  end?: string;
  timezone?: string;
  recurrence?: string;
  enabledAutoRecordMeeting?: boolean;
  allowAnyUserToBeCoHost?: boolean;
  allowFirstUserToBeCoHost?: boolean;
  allowAuthenticatedDevices?: boolean;
  enabledJoinBeforeHost?: boolean;
  joinBeforeHostMinutes?: number;
  enableConnectAudioBeforeHost?: boolean;
  excludePassword?: boolean;
  publicMeeting?: boolean;
  reminderTime?: number;
  unlockedMeetingJoinSecurity?: 'allowJoin' | 'allowJoinWithLobby' | 'blockFromJoin';
  sessionTypeId?: number;
  scheduledType?: 'meeting' | 'webinar' | 'personalRoomMeeting';
  enabledWebcastView?: boolean;
  panelistPassword?: string;
  enableAutomaticLock?: boolean;
  automaticLockMinutes?: number;
  invitees?: MeetingInvitee[];
  registration?: MeetingRegistration;
  integrationTags?: string[];
  simultaneousInterpretation?: SimultaneousInterpretation;
  breakoutSessions?: BreakoutSession[];
  sendEmail?: boolean;
  hostEmail?: string;
  siteUrl?: string;
  templateId?: string;
}

export interface MeetingUpdateInput {
  title?: string;
  agenda?: string;
  password?: string;
  start?: string;
  end?: string;
  timezone?: string;
  recurrence?: string;
  enabledAutoRecordMeeting?: boolean;
  allowAnyUserToBeCoHost?: boolean;
  allowFirstUserToBeCoHost?: boolean;
  allowAuthenticatedDevices?: boolean;
  enabledJoinBeforeHost?: boolean;
  joinBeforeHostMinutes?: number;
  enableConnectAudioBeforeHost?: boolean;
  excludePassword?: boolean;
  publicMeeting?: boolean;
  reminderTime?: number;
  unlockedMeetingJoinSecurity?: 'allowJoin' | 'allowJoinWithLobby' | 'blockFromJoin';
  sessionTypeId?: number;
  enabledWebcastView?: boolean;
  panelistPassword?: string;
  enableAutomaticLock?: boolean;
  automaticLockMinutes?: number;
  invitees?: MeetingInvitee[];
  registration?: MeetingRegistration;
  integrationTags?: string[];
  simultaneousInterpretation?: SimultaneousInterpretation;
  breakoutSessions?: BreakoutSession[];
  sendEmail?: boolean;
  hostEmail?: string;
}

// =============================================================================
// Webhook
// =============================================================================

export interface Webhook {
  id: string;
  name: string;
  targetUrl: string;
  resource: WebhookResource;
  event: WebhookEvent;
  filter?: string;
  secret?: string;
  status: 'active' | 'inactive';
  created: string;
  ownedBy?: 'org' | 'creator';
  createdBy?: string;
  orgId?: string;
}

export type WebhookResource =
  | 'messages'
  | 'rooms'
  | 'memberships'
  | 'meetings'
  | 'recordings'
  | 'meetingParticipants'
  | 'meetingTranscripts'
  | 'attachmentActions'
  | 'telephonyCalls'
  | 'all';

export type WebhookEvent =
  | 'created'
  | 'updated'
  | 'deleted'
  | 'started'
  | 'ended'
  | 'joined'
  | 'left'
  | 'migrated'
  | 'all';

export interface WebhookCreateInput {
  name: string;
  targetUrl: string;
  resource: WebhookResource;
  event: WebhookEvent;
  filter?: string;
  secret?: string;
  ownedBy?: 'org';
}

export interface WebhookUpdateInput {
  name: string;
  targetUrl: string;
  secret?: string;
  status?: 'active';
}

// =============================================================================
// Recording
// =============================================================================

export interface Recording {
  id: string;
  meetingId?: string;
  scheduledMeetingId?: string;
  meetingSeriesId?: string;
  topic?: string;
  createTime?: string;
  timeRecorded?: string;
  siteUrl?: string;
  downloadUrl?: string;
  playbackUrl?: string;
  password?: string;
  temporaryDirectDownloadLinks?: TemporaryDownloadLink[];
  format?: 'MP4' | 'ARF' | 'WRF';
  serviceType?: 'MeetingCenter' | 'EventCenter' | 'SupportCenter' | 'TrainingCenter';
  durationSeconds?: number;
  sizeBytes?: number;
  shareToMe?: boolean;
  integrationTags?: string[];
  status?: 'available' | 'deleted' | 'purged';
  hostEmail?: string;
}

export interface TemporaryDownloadLink {
  recordingDownloadLink?: string;
  audioDownloadLink?: string;
  transcriptDownloadLink?: string;
  expiration?: string;
}

// =============================================================================
// Attachment Actions (Adaptive Cards)
// =============================================================================

export interface AttachmentAction {
  id: string;
  type: 'submit';
  messageId: string;
  inputs: Record<string, unknown>;
  personId: string;
  roomId: string;
  created: string;
}

export interface AttachmentActionCreateInput {
  type: 'submit';
  messageId: string;
  inputs: Record<string, unknown>;
}

// =============================================================================
// Device
// =============================================================================

export interface Device {
  id: string;
  displayName: string;
  placeId?: string;
  workspaceId?: string;
  personId?: string;
  orgId?: string;
  capabilities?: string[];
  permissions?: string[];
  connectionStatus?: 'connected' | 'disconnected' | 'connected_with_issues' | 'unknown';
  product?: string;
  type?: string;
  tags?: string[];
  ip?: string;
  activeInterface?: string;
  mac?: string;
  serial?: string;
  software?: string;
  upgradeChannel?: string;
  primarySipUrl?: string;
  sipUrls?: string[];
  errorCodes?: string[];
  created?: string;
  firstSeen?: string;
  lastSeen?: string;
}

export interface DeviceActivationCode {
  id: string;
  code: string;
  expiryTime: string;
}

export interface DeviceActivationCodeCreateInput {
  placeId?: string;
  workspaceId?: string;
}

// =============================================================================
// Response Format
// =============================================================================

export type ResponseFormat = 'json' | 'markdown';
