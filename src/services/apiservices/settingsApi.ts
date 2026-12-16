import { apiClient, buildQuery } from './api';

export type LeadSourceItem = {
  id: number;
  name: string;
  logo?: string | null;
  logo_url?: string | null;
  status?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  leads_count?: number | null;
};

export type LeadSourcesSummary = {
  total_sources: number;
  total_leads: number;
  top_lead_source: string;
  conversion_rate: string;
  new_leads_this_month: number;
};

export type LeadSourcesResponseData = {
  items: LeadSourceItem[];
  summary: LeadSourcesSummary;
};

export type GetLeadSourcesParams = {
  search?: string;
};

export type LeadSourceImageUpload = {
  uri: string;
  name: string;
  type: string;
};

export type CreateLeadSourcePayload = {
  name: string;
  status: string;
};

export type CreateLeadSourceResponseData = {
  item?: LeadSourceItem;
  lead_source?: LeadSourceItem;
};

export type LeadStatusItem = {
  id: number;
  name?: string | null;
  status?: string | null;
  title?: string | null;
  description?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

export type LeadStatusesResponseData = {
  items?: LeadStatusItem[];
  lead_statuses?: LeadStatusItem[];
  statuses?: LeadStatusItem[];
};

export type LeadBifurcationItem = {
  id: number;
  name?: string | null;
  bifurcation?: string | null;
  title?: string | null;
  description?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

export type LeadBifurcationsResponseData = {
  items?: LeadBifurcationItem[];
  lead_bifurcations?: LeadBifurcationItem[];
  bifurcations?: LeadBifurcationItem[];
};

export type LeadPriorityItem = {
  id: number;
  name?: string | null;
  description?: string | null;
  status?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

export type LeadPrioritiesResponseData = {
  items?: LeadPriorityItem[];
};

export type DesignationItem = {
  id: number;
  name?: string | null;
  department?: string | null;
  employee_count?: number | null;
  description?: string | null;
  status?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

export type DesignationsSummary = {
  total: number;
  employees: number;
  most_common: string;
  management: number;
};

export type DesignationsResponseData = {
  designations: DesignationItem[];
  summary: DesignationsSummary;
};

export type GetDesignationsParams = {
  search?: string;
};

export type CompanyFileUpload = {
  uri: string;
  name: string;
  type: string;
};

export type CompanyProfileAsset = {
  exists?: boolean;
  is_custom?: boolean;
  name?: string | null;
  url?: string | null;
  updated_at?: string | null;
  source?: string | null;
  download_name?: string | null;
  size?: number | string | null;
  size_label?: string | null;
};

export type CompanyProfileData = {
  logo?: CompanyProfileAsset | null;
  pdf?: CompanyProfileAsset | null;
  exists?: boolean;
  name?: string | null;
  url?: string | null;
  download_name?: string | null;
  request?: Record<string, unknown>;
};

export const settingsApi = {
  getLeadSources: (params: GetLeadSourcesParams = {}) =>
    apiClient.get<LeadSourcesResponseData>(
      `/settings/lead-sources${buildQuery({
        search: params.search?.trim(),
      })}`,
    ),
  getLeadStatuses: () =>
    apiClient.get<LeadStatusesResponseData>('/settings/lead-status'),
  getLeadBifurcations: () =>
    apiClient.get<LeadBifurcationsResponseData>('/settings/lead-bifurcation'),
  getLeadPriorities: () =>
    apiClient.get<LeadPrioritiesResponseData>('/settings/lead-priority'),
  getDesignations: (params: GetDesignationsParams = {}) =>
    apiClient.get<DesignationsResponseData>(
      `/settings/designation${buildQuery({
        search: params.search?.trim(),
      })}`,
    ),
  createDesignation: (payload: {
    name: string;
    description: string;
    department: string;
    employee_count: number;
  }) => apiClient.post('/settings/designation/create', payload),
  updateDesignation: (
    designationId: number | string,
    payload: {
      name: string;
      description: string;
      department: string;
      employee_count: number;
    },
  ) =>
    apiClient.post(
      `/settings/designation/${encodeURIComponent(String(designationId))}/update`,
      payload,
    ),
  deleteDesignation: (designationId: number | string) =>
    apiClient.post(
      `/settings/designation/${encodeURIComponent(String(designationId))}/delete`,
    ),
  createLeadPriority: (payload: { name: string; description: string }) =>
    apiClient.post('/settings/lead-priority/create', payload),
  updateLeadPriority: (
    priorityId: number | string,
    payload: { name: string; description: string },
  ) =>
    apiClient.post(
      `/settings/lead-priority/${encodeURIComponent(String(priorityId))}/update`,
      payload,
    ),
  deleteLeadPriority: (priorityId: number | string) =>
    apiClient.post(
      `/settings/lead-priority/${encodeURIComponent(String(priorityId))}/delete`,
    ),
  createLeadBifurcation: (payload: { name: string; description: string }) =>
    apiClient.post('/settings/lead-bifurcation/create', payload),
  updateLeadBifurcation: (
    bifurcationId: number | string,
    payload: { name: string; description: string },
  ) =>
    apiClient.post(
      `/settings/lead-bifurcation/${encodeURIComponent(String(bifurcationId))}/update`,
      payload,
    ),
  deleteLeadBifurcation: (bifurcationId: number | string) =>
    apiClient.post(
      `/settings/lead-bifurcation/${encodeURIComponent(String(bifurcationId))}/delete`,
    ),
  createLeadStatus: (payload: { name: string; description: string }) =>
    apiClient.post('/settings/lead-status/create', payload),
  updateLeadStatus: (
    statusId: number | string,
    payload: { name: string; description: string },
  ) =>
    apiClient.post(
      `/settings/lead-status/${encodeURIComponent(String(statusId))}/update`,
      payload,
    ),
  deleteLeadStatus: (statusId: number | string) =>
    apiClient.post(
      `/settings/lead-status/${encodeURIComponent(String(statusId))}/delete`,
    ),
  createLeadSource: (
    payload: CreateLeadSourcePayload,
    logo?: LeadSourceImageUpload | null,
  ) => {
    const formData = new FormData();
    formData.append('name', payload.name);
    formData.append('status', payload.status);

    if (logo) {
      formData.append('logo', {
        uri: logo.uri,
        name: logo.name,
        type: logo.type,
      } as any);
    }

    return apiClient.post<CreateLeadSourceResponseData>(
      '/settings/lead-sources/create',
      formData,
    );
  },
  updateLeadSource: (
    sourceId: number | string,
    payload: CreateLeadSourcePayload,
    logo?: LeadSourceImageUpload | null,
  ) => {
    const formData = new FormData();
    formData.append('name', payload.name);
    formData.append('status', payload.status);

    if (logo) {
      formData.append('logo', {
        uri: logo.uri,
        name: logo.name,
        type: logo.type,
      } as any);
    }

    return apiClient.post<CreateLeadSourceResponseData>(
      `/settings/lead-sources/${encodeURIComponent(String(sourceId))}/update`,
      formData,
    );
  },
  deleteLeadSource: (sourceId: number | string) =>
    apiClient.post(
      `/settings/lead-sources/${encodeURIComponent(String(sourceId))}/delete`,
    ),

  getCompanyProfile: () =>
    apiClient.get<CompanyProfileData>('/settings/company-profile'),

  updateCompanyLogo: (file: CompanyFileUpload) => {
    const formData = new FormData();
    formData.append('company_logo', {
      uri: file.uri,
      name: file.name,
      type: file.type,
    } as any);
    return apiClient.post<CompanyProfileData>(
      '/settings/company-profile/logo',
      formData,
    );
  },

  deleteCompanyLogo: () =>
    apiClient.post<CompanyProfileData>('/settings/company-profile/logo/delete'),

  updateCompanyPdf: (file: CompanyFileUpload) => {
    const formData = new FormData();
    formData.append('company_profile', {
      uri: file.uri,
      name: file.name,
      type: file.type,
    } as any);
    return apiClient.post<CompanyProfileData>(
      '/settings/company-profile',
      formData,
    );
  },

  deleteCompanyPdf: () =>
    apiClient.post<CompanyProfileData>('/settings/company-profile/delete'),
};
