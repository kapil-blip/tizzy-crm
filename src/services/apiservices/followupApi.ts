import { apiClient, buildQuery } from './api';

export type FollowUpFilterOption = {
  id?: number | string | null;
  value?: string | number | null;
  label?: string | null;
  name?: string | null;
  employee_name?: string | null;
};

export type FollowUpFilterInput = {
  key?: string | null;
  label?: string | null;
  type?: string | null;
  options?: FollowUpFilterOption[] | null;
  value?: string | number | null;
  format?: string | null;
  placeholder?: string | null;
  aliases?: string[] | null;
};

export type FollowUpFilters = {
  applied?: Record<string, unknown> | null;
  inputs?: FollowUpFilterInput[] | null;
  tabs?: FollowUpFilterOption[] | null;
  statuses?: FollowUpFilterOption[] | null;
  follow_up_types?: FollowUpFilterOption[] | null;
  employees?: FollowUpFilterOption[] | null;
  list?: string[] | null;
  params?: Record<string, string> | null;
};

export type GetFollowupsParams = {
  page?: number;
  page_no?: number;
  limit?: number;
  item_per_page?: number;
  items_per_page?: number;
  per_page?: number;
  search?: string;
  filter?: string;
  status?: string;
  lead_status?: string;
  from?: string;
  to?: string;
  assigned_to?: string;
  employee?: string;
};

export type FollowUpListItem = {
  id: number;
  name?: string | null;
  company_name?: string | null;
  email?: string | null;
  mobile?: string | null;
  follow_up_date?: string | null;
  follow_up_note?: string | null;
  lead_status?: string | null;
  assigned_to?: string | null;
  employee?: string | null;
  employee_name?: string | null;
  follow_up_type?: string | null;
  follow_up_type_label?: string | null;
  [key: string]: unknown;
};

export type FollowUpsResponseData = {
  followups?: FollowUpListItem[] | null;
  pagination?: {
    page_no?: number;
    item_per_page?: number;
    current_page?: number;
    last_page?: number;
    per_page?: number;
    total?: number;
    from?: number;
    to?: number;
  } | null;
  employees?: FollowUpFilterOption[] | null;
  filters?: FollowUpFilters | null;
};

export type FollowUpHistoryItem = {
  id: number;
  lead_id: number;
  follow_up_date?: string;
  note?: string;
  lead_status?: string;
  assigned_to?: string | null;
  created_at?: string;
  updated_at?: string;
  follow_up_type?: string | null;
  follow_up_type_label?: string | null;
  meeting_link?: string | null;
};

export type FollowUpTypeOption = {
  value?: string;
  label?: string;
  [key: string]: unknown;
};

export type FollowUpDetail = {
  id: number;
  name?: string;
  company_name?: string;
  email?: string;
  mobile?: string;
  lead_status?: string;
  assigned_to?: string;
  follow_up_date?: string;
  follow_up_note?: string;
  mailing_address?: string;
  city?: string | null;
  state?: string;
  country?: string;
  gstin?: string;
  industry?: string;
};

export type ShareMeetingSuggestion = {
  email: string;
  name?: string | null;
  meta?: string | null;
  label?: string | null;
};

export type ShareMeetingInfo = {
  url?: string;
  options_url?: string;
  meeting_link?: string | null;
  primary_email?: string | null;
  meeting_shared?: boolean;
  meeting_shared_at?: string | null;
  meeting_shared_emails?: string[];
  lead_name?: string | null;
  primary_locked?: boolean;
  suggestions?: ShareMeetingSuggestion[];
};

export type ShareMeetingOptions = {
  lead_id?: number;
  meeting_link?: string | null;
  primary_email?: string | null;
  primary_locked?: boolean;
  meeting_shared?: boolean;
  meeting_shared_at?: string | null;
  meeting_shared_emails?: string[];
  lead_name?: string | null;
  lead?: {
    id?: number;
    name?: string;
    email?: string;
  };
  suggestions?: ShareMeetingSuggestion[];
  params?: Record<string, string>;
};

export type ShareMeetingPayload = {
  emails?: string | string[];
  meeting_link?: string;
};

export type ShareMeetingResult = {
  sent?: string[];
  failed?: string[];
  meeting_link?: string | null;
  meeting_shared?: boolean;
  meeting_shared_at?: string | null;
  meeting_shared_emails?: string[];
  lead?: FollowUpDetail | Record<string, unknown>;
};

type FollowUpDetailResponseData = {
  lead: FollowUpDetail;
  history: FollowUpHistoryItem[];
  assignees: string[];
  statuses: string[];
  follow_up_types?: FollowUpTypeOption[];
  share_meeting?: ShareMeetingInfo;
};

export const followupApi = {
  getFollowups: (params: GetFollowupsParams = {}) => {
    return apiClient.get<FollowUpsResponseData>(
      `/followups${buildQuery({
        filter: params.filter,
        page: params.page,
        page_no: params.page_no ?? params.page,
        item_per_page:
          params.item_per_page ?? params.items_per_page ?? params.limit,
        items_per_page:
          params.items_per_page ?? params.item_per_page ?? params.limit,
        per_page: params.per_page ?? params.item_per_page ?? params.limit,
        search: params.search?.trim(),
        status: params.status,
        lead_status: params.lead_status,
        from: params.from,
        to: params.to,
        assigned_to: params.assigned_to,
        employee: params.employee,
      })}`,
    );
  },

  // Get follow-up details
  getFollowupDetail: (id: number | string) => {
    return apiClient.get<FollowUpDetailResponseData>(`/followups/${id}`);
  },

  addFollowup: (
    id: number | string,
    payload: {
      lead_status: string;
      assigned_to?: string;
      follow_up_date?: string;
      follow_up_note?: string;
      follow_up_type?: string;
      meeting_link?: string;
    },
  ) => {
    return apiClient.post(`/add-followup/${id}`, payload);
  },

  getShareMeetingOptions: (
    leadId: number | string,
    meetingLink?: string | null,
  ) => {
    return apiClient.get<ShareMeetingOptions>(
      `/followups/${leadId}/share-meeting${buildQuery({
        meeting_link: meetingLink?.trim() || undefined,
      })}`,
    );
  },

  shareMeeting: (
    leadId: number | string,
    payload: ShareMeetingPayload = {},
  ) => {
    return apiClient.post<ShareMeetingResult>(
      `/followups/${leadId}/share-meeting`,
      payload,
    );
  },
};

export default followupApi;
