import { apiClient, buildQuery } from './api';

export type QuotationPlan = {
  from_service_id?: string | null;
  provider_id: string;
  plan_id: string;
  quote_period?: string | null;
  billing_start_date?: string | null;
  billing_end_date?: string | null;
  sku?: string | null;
  quantity: string;
  rate: string;
  name: string;
  provider_name: string;
};

export type CrmQuotation = {
  id: number;
  quotation_no: string;
  lead_id: number | null;
  company_name?: string | null;
  gstin?: string | null;
  name?: string | null;
  email?: string | null;
  designation?: string | null;
  mailing_address?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  country?: string | null;
  provider_id?: number | null;
  service_name?: string | null;
  valid_date?: string | null;
  discount?: string | null;
  quotation_period?: string | null;
  domain_name?: string | null;
  sac?: string | null;
  domain_start?: string | null;
  domain_end?: string | null;
  domain_rate?: string | null;
  plans?: QuotationPlan[];
  plan_name?: string | null;
  quantity?: number | null;
  total_amount?: string | null;
  discount_status?: string | null;
  invoice_status?: string | null;
  assigned_to?: string | null;
  follow_up_date?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  sent_at?: string | null;
  sent_emails?: string[] | null;
  responded_email?: string | null;
  responded_at?: string | null;
  salutation?: string | null;
  mobile_code?: string | null;
  customer_status?: string | null;
  quotation_status?: string | null;
  invoice_responded_email?: string | null;
  order_id?: number | null;
  crm_order_no?: string | null;
  po_mode?: string | null;
  po_number?: string | null;
  po_date?: string | null;
  po_amount?: string | null;
  po_document_url?: string | null;
  po_journey_status?: string | null;
  deal_type?: string | null;
  sent_cc_emails?: string | null;
  invoice_sent_at?: string | null;
  invoice_sent_emails?: string[] | null;
  invoice_sent_cc_emails?: string[] | null;
  invoice_responded_at?: string | null;
  billing_start_date?: string | null;
  version_no?: number | null;
  version_total?: number | null;
  is_latest_version?: boolean;
  is_locked?: boolean;
  discount_sent?: boolean;
  requested_discount?: string | number | null;
  approved_discount?: string | number | null;
};

export type QuotationsPagination = {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
};

export type DiscountStatusCounts = {
  pending: number;
  approved: number;
  rejected: number;
  all: number;
};

export type QuotationsResponseData = {
  quotations: CrmQuotation[];
  pagination: QuotationsPagination;
  status_counts: DiscountStatusCounts;
};

export type GetQuotationsParams = {
  tab?: string;
  status?: string;
  search?: string;
  date_type?: string;
  from?: string;
  to?: string;
  page?: number;
  id?: number | string;
};

export type QuotationSheet = {
  letter?: string;
  plan?: QuotationPlan;
  qty?: number | string | null;
  sub?: number | string | null;
  discountAmt?: number | string | null;
  gstAmt?: number | string | null;
  grand?: number | string | null;
  period?: string | null;
};

export type QuotationPreviewItem = CrmQuotation & {
  html?: string | null;
  message?: string | null;
  content?: string | null;
  body?: string | null;
  sheets?: QuotationSheet[];
};

export type QuotationPreviewData = {
  quotation?: QuotationPreviewItem | QuotationPreviewItem[];
};

export type QuotationFormPlan = {
  from_service_id: number | null;
  provider_id: number | null;
  plan_id: number | null;
  quote_period: string;
  billing_start_date: string;
  sku: string;
  quantity: number;
  rate: number | null;
};

export type QuotationFormSample = {
  order_type: string;
  lead_id: number | null;
  salutation: string;
  name: string;
  company_name: string;
  gstin: string;
  email: string;
  mobile_code: string;
  mobile: string;
  discount: number;
  domain_type: string;
  domain_name: string;
  domain_rate: number | null;
  sac: string;
  domain_start: string;
  domain_end: string;
  plans: QuotationFormPlan[];
};

export type QuotationFormContact = {
  id: number;
  lead_id: number;
  name: string;
  email: string | null;
  mobile: string | null;
};

export type QuotationFormLead = {
  id: number;
  company_name: string | null;
  name: string;
  salutation: string | null;
  email: string | null;
  gstin: string | null;
  designation: string | null;
  mobile: string | null;
  mobile_code: string | null;
  domain: string | null;
  domain_type: string | null;
  domain_rate: string | number | null;
  sac: string | null;
  domain_start: string | null;
  domain_end: string | null;
  lead_priority: string | null;
  contacts: QuotationFormContact[];
  services: QuotationFormService[];
  current_service_info: QuotationFormService;
  our_service_plan_detail: QuotationFormService;
};

export type QuotationFormService = {
  id: number;
  [key: string]: unknown;
};

export type QuotationFormProvider = {
  id: number;
  name: string;
};

export type QuotationFormPlanOption = {
  id: number;
  name: string;
  sku: string;
  slug: string;
  actual_price: number;
  rate: number;
};

export type QuotationFormOptions = {
  deal_type: Record<string, string>;
  salutation: string[];
  domain_type: string[];
  quote_period: string[];
};

export type QuotationCreateFormData = {
  sample: QuotationFormSample;
  lead: QuotationFormLead | null;
  services: QuotationFormService[];
  current_services: QuotationFormService[];
  leads: QuotationFormLead[];
  providers: QuotationFormProvider[];
  plans: Record<string, QuotationFormPlanOption[]>;
  options: QuotationFormOptions;
};

export type GetQuotationCreateFormParams = {
  lead_id?: number;
  email?: string;
  mobile?: string;  
};

export type QuotationDetailLead = {
  id: number;
  name?: string | null;
  company_name?: string | null;
  email?: string | null;
  mobile?: string | null;
  mobile_code?: string | null;
  salutation?: string | null;
  gstin?: string | null;
  domain?: string | null;
  domain_type?: string | null;
};

export type QuotationDetailData = {
  quotation:
    | (CrmQuotation & { lead?: QuotationDetailLead | null })
    | (CrmQuotation & { lead?: QuotationDetailLead | null })[];
  is_latest?: boolean;
  is_locked?: boolean;
};

export type SendQuotationMailPayload = {
  quotation_id: number;
  emails: string;
  cc?: string;
};

export type QuotationActivityData = {
  quotation?: CrmQuotation | CrmQuotation[];
  quotation_no?: string | null;
  quotation_status?: string | null;
  invoice_status?: string | null;
  customer_status?: string | null;
  summary?: unknown;
  timeline?: unknown;
  activities?: unknown;
  history?: unknown;
  events?: unknown;
} & Partial<CrmQuotation>;

export type SendInvoiceMailPayload = {
  quotation_id: number;
  emails: string;
  cc?: string;
};

export type QuotationEmailSuggestion = {
  value: string;
  email: string;
  label: string;
  meta: string;
  lead_id: number | null;
  company_name: string | null;
  name: string;
  salutation: string | null;
  gstin: string | null;
  mobile: string | null;
  mobile_code: string | null;
};

export type QuotationEmailSuggestionsResponse = {
  success: boolean;
  message: string;
  data: QuotationEmailSuggestion[];
  emails: QuotationEmailSuggestion[];
  level: string;
};

export type DiscountRequestStatus = 'pending' | 'approved' | 'rejected' | 'all';

export type DiscountRequestUser = {
  id: number;
  name: string;
  email?: string | null;
};

export type DiscountRequestItem = {
  id: number;
  quotation_no?: string | null;
  company_name?: string | null;
  name?: string | null;
  email?: string | null;
  assigned_to?: string | null;
  discount?: number | string | null;
  requested_discount?: number | string | null;
  approved_discount?: number | string | null;
  remark?: string | null;
  rejection_reason?: string | null;
  employee?: string | null;
  employee_id?: number | null;
  discount_status?: string | null;
  discount_status_label?: string | null;
  can_approve?: boolean;
  requested_by?: DiscountRequestUser | null;
  discount_decided_by?: DiscountRequestUser | string | null;
  discount_decided_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

export type DiscountRequestsPagination = {
  page_no?: number;
  item_per_page?: number;
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
};

export type DiscountRequestsStatusCounts = {
  pending: number;
  approved: number;
  rejected: number;
  all: number;
};

export type DiscountRequestsResponseData = {
  items: DiscountRequestItem[];
  count?: number;
  pagination: DiscountRequestsPagination;
  status_counts: DiscountRequestsStatusCounts;
};

export type GetDiscountRequestsParams = {
  status?: DiscountRequestStatus;
  search?: string;
  page_no?: number;
  item_per_page?: number;
};

export type DiscountRequestRespondPayload = {
  action: 'approve' | 'reject';
  rejection_reason?: string;
};

export type DiscountRequestRespondData = {
  action: 'approve' | 'reject';
  reason?: string | null;
  rejection_reason?: string | null;
  quotation?: {
    id: number;
    quotation_no?: string | null;
    discount?: number | string | null;
    requested_discount?: number | string | null;
    approved_discount?: number | string | null;
    discount_status?: string | null;
    discount_remark?: string | null;
    discount_rejection_reason?: string | null;
    discount_approver_id?: number | null;
    discount_approver_name?: string | null;
    discount_decided_by?: string | null;
    discount_decided_at?: string | null;
  };
};

export type DiscountRequestEmployeeOption = {
  id: number;
  name: string;
  email?: string | null;
  role?: string | null;
  role_label?: string | null;
  value?: string | number;
  label?: string | null;
};

export type DiscountRequestFormField = {
  key: string;
  label: string;
  type: string;
  required?: boolean;
  aliases?: string[];
  options?: DiscountRequestEmployeeOption[];
  value?: string | number | null;
  min?: number;
  max?: number;
  step?: number;
};

export type DiscountRequestFormData = {
  max_discount?: number | null;
  allowed_discount?: number | null;
  discount?: number | string | null;
  requested_discount?: number | string | null;
  approved_discount?: number | string | null;
  discount_status?: string | null;
  remark?: string | null;
  rejection_reason?: string | null;
  employee?: string | null;
  employee_id?: number | null;
  can_approve?: boolean;
  form?: {
    title?: string;
    fields?: DiscountRequestFormField[];
  };
  employees?: DiscountRequestEmployeeOption[];
};

export type SubmitDiscountRequestPayload = {
  employee: string;
  requested_discount: number;
  remark?: string;
};

export const quotationsApi = {
  // To fetch quotations
  getQuotations: (params: GetQuotationsParams = {}) =>
    apiClient.get<QuotationsResponseData>(
      `/quotations${buildQuery({ ...params, search: params.search?.trim() })}`,
    ),
  getQuotationById: (quotationId: number | string) =>
    apiClient.get<QuotationDetailData>(
      `/quotations/${encodeURIComponent(String(quotationId))}`,
    ),
  getQuotationDetails: (quotationId: number | string) =>
    apiClient.get<QuotationPreviewData>(
      `/quotations/${quotationId}`,
    ),
  getCreateFormData: (params: GetQuotationCreateFormParams = {}) =>
    apiClient.get<QuotationCreateFormData>(`/quotations/create${buildQuery(params)}`),
  createQuotation: (payload: QuotationFormSample) =>
    apiClient.post('/quotation-create', payload),
  updateQuotation: (quotationId: number | string, payload: QuotationFormSample) =>
    apiClient.post(
      `/quotations/${encodeURIComponent(String(quotationId))}/update`,
      payload,
    ),
  // Send quotation via email
  sendQuotationMail: (payload: SendQuotationMailPayload) =>
    apiClient.post('/quotations/send-mail', payload),
  getQuotationActivity: (quotationId: number | string) =>
    apiClient.get<QuotationActivityData>(
      `/quotations/${encodeURIComponent(String(quotationId))}/activity`,
    ),
  // Send invoice via email
  sendInvoiceMail: (payload: SendInvoiceMailPayload) =>
    apiClient.post('/quotations/send-invoice-mail', payload),
  // Download invoice PDF
 downloadInvoice: (quotationId: number | string) =>
   apiClient.get(
     `/quotations/${encodeURIComponent(String(quotationId))}/invoice/download`,
   ), 
  // Download quotation PDF
downloadQuotation: (quotationId: number | string) =>
  apiClient.get(
    `/quotations/${encodeURIComponent(String(quotationId))}/download`
  ),
updateQuotationStatus: (
  quotationId: string | number,
  payload: {
    quotation_status: string;
    invoice_status: string;
  },
) =>
  apiClient.post(
    `/quotations/${encodeURIComponent(String(quotationId))}/status`,
    payload,
  ),
getEmailSuggestions: (q: string) =>
  apiClient.get<QuotationEmailSuggestionsResponse['data']>(
    `/quotations/email-suggestions${buildQuery({ q })}`,
  ),
getDiscountRequests: (params: GetDiscountRequestsParams = {}) =>
  apiClient.get<DiscountRequestsResponseData>(
    `/quotations/discount-requests${buildQuery({
      status: params.status,
      search: params.search?.trim(),
      page_no: params.page_no,
      item_per_page: params.item_per_page,
    })}`,
  ),
respondDiscountRequest: (
  quotationId: number | string,
  payload: DiscountRequestRespondPayload,
) =>
  apiClient.post<DiscountRequestRespondData>(
    `/quotations/${encodeURIComponent(String(quotationId))}/discount-request/respond`,
    payload,
  ),
getDiscountRequestForm: (quotationId: number | string) =>
  apiClient.get<DiscountRequestFormData>(
    `/quotations/${encodeURIComponent(String(quotationId))}/discount-request`,
  ),
submitDiscountRequest: (
  quotationId: number | string,
  payload: SubmitDiscountRequestPayload,
) =>
  apiClient.post(
    `/quotations/${encodeURIComponent(String(quotationId))}/discount-request`,
    payload,
  ),
};
