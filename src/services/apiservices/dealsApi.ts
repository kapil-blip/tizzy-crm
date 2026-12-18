import { apiClient, buildQuery } from './api';

export type CrmDeal = {
  id: number;
  quotation_no?: string | null;
  company_name?: string | null;
  name?: string | null;
  email?: string | null;
  deal_type?: string | null;
  deal_type_label?: string | null;
  provider_id?: number | null;
  plan_name?: string | null;
  domain_name?: string | null;
  quantity?: number | null;
  quotation_period?: string | null;
  renewal_date?: string | null;
  total_amount?: number | null;
  discount?: number | null;
  assigned_to?: string | null;
  quotation_status?: string | null;
  quotation_status_label?: string | null;
  invoice_status?: string | null;
  invoice_status_label?: string | null;
  discount_sent?: boolean | null;
  status?: string | null;
  status_label?: string | null;
  activated?: boolean | null;
  converted?: boolean | null;
  can_activate?: boolean | null;
  can_send_invoice?: boolean | null;
  action_label?: string | null;
  order_id?: number | null;
  crm_order_no?: string | null;
  order_status?: string | null;
  order_status_label?: string | null;
  payment_status?: string | null;
  payment_status_label?: string | null;
  po_number?: string | null;
  po_journey_status?: string | null;
  created_at?: string | null;
};

export type DealPaymentStatusOption = {
  value?: string | null;
  label?: string | null;
};

export type DealInvoiceSendOptions = {
  types?: DealPaymentStatusOption[] | null;
  payment_statuses?: DealPaymentStatusOption[] | null;
  defaults?: Record<string, unknown> | null;
};

export type DealsPagination = {
  page_no?: number;
  item_per_page?: number;
  current_page?: number;
  last_page?: number;
  per_page?: number;
  total?: number;
  from?: number | null;
  to?: number | null;
};

export type DealsFilterOption = {
  value?: string | number | null;
  label?: string | null;
  id?: number | string | null;
  name?: string | null;
};

export type DealsFilterInput = {
  key?: string | null;
  label?: string | null;
  type?: string | null;
  format?: string | null;
  placeholder?: string | null;
  value?: string | number | null;
  options?: DealsFilterOption[] | null;
  aliases?: string[] | null;
};

export type DealsFilters = {
  applied?: Record<string, string | number | null> | null;
  date_types?: DealsFilterOption[] | null;
  deal_types?: DealsFilterOption[] | null;
  employees?: DealsFilterOption[] | null;
  inputs?: DealsFilterInput[] | null;
  months?: DealsFilterOption[] | null;
  payment_statuses?: DealsFilterOption[] | null;
  po_statuses?: DealsFilterOption[] | null;
  sort_options?: DealsFilterOption[] | null;
  statuses?: DealsFilterOption[] | null;
  params?: Record<string, string> | null;
};

export type DealsResponseData = {
  deals: CrmDeal[];
  pagination: DealsPagination;
  employees?: Array<{ id?: number | null; name?: string | null }>;
  filters?: DealsFilters | null;
  progress?: Record<string, unknown> | null;
  invoice_send?: Record<string, unknown> | null;
};

export type GetDealsParams = {
  page_no?: number;
  item_per_page?: number;
  search?: string;
  sort?: string;
  sort_dir?: string;
  status?: string;
  deal_type?: string;
  assigned_to?: string;
  payment_status?: string;
  po_status?: string;
  month?: string;
  from?: string;
  to?: string;
  date_type?: string;
};

export type DealOrderPreview = {
  id?: number | null;
  order_no?: string | null;
  status?: string | null;
  status_label?: string | null;
  plan_name?: string | null;
  domain_name?: string | null;
  renewal_date?: string | null;
  total_amount?: number | null;
  employee?: string | null;
  customer_name?: string | null;
  company_name?: string | null;
  email?: string | null;
  quantity?: number | null;
  period?: string | null;
};

export type DealOrderItem = {
  name?: string | null;
  description?: string | null;
  domain?: string | null;
  renewal_date?: string | null;
  quantity?: number | null;
  unit_price?: number | null;
  total?: number | null;
};

export type DealOrderTotals = {
  sub_total?: number | null;
  discount_percent?: number | null;
  discount_amount?: number | null;
  taxable_amount?: number | null;
  tax_type?: string | null;
  cgst_total?: number | null;
  sgst_total?: number | null;
  igst_total?: number | null;
  gst_total?: number | null;
  grand_total?: number | null;
};

export type DealPoInfo = {
  po_mode?: string | null;
  po_number?: string | null;
  po_date?: string | null;
  po_amount?: number | null;
  po_journey_status?: string | null;
  po_url?: string | null;
};

export type DealPoJourneyStep = {
  label?: string | null;
  done?: boolean | null;
};

export type DealDetailLinks = {
  view_quotation?: string | null;
  view_invoice?: string | null;
  view_po?: string | null;
  quotation_pdf_url?: string | null;
  proforma_invoice_url?: string | null;
  tax_invoice_url?: string | null;
};

export type DealDetailData = {
  deal: CrmDeal;
  activated?: boolean | null;
  converted?: boolean | null;
  can_activate?: boolean | null;
  can_send_invoice?: boolean | null;
  action_label?: string | null;
  default_start?: string | null;
  default_cycle?: string | null;
  order?: DealOrderPreview | null;
  items?: DealOrderItem[];
  totals?: DealOrderTotals | null;
  po?: DealPoInfo | null;
  links?: DealDetailLinks | null;
  po_journey?: DealPoJourneyStep[];
  billing_cycle_options?: string[];
  invoice_send_options?: DealInvoiceSendOptions | null;
};

export const dealsApi = {
  getDeals: (params: GetDealsParams = {}) =>
    apiClient.get<DealsResponseData>(
      `/deals${buildQuery({
        page_no: params.page_no,
        item_per_page: params.item_per_page,
        search: params.search?.trim(),
        sort: params.sort ?? 'created_at',
        sort_dir: params.sort_dir ?? 'desc',
        status: params.status,
        deal_type: params.deal_type,
        assigned_to: params.assigned_to,
        payment_status: params.payment_status,
        po_status: params.po_status,
        month: params.month,
        from: params.from,
        to: params.to,
        date_type: params.date_type,
      })}`,
    ),
  getDealDetail: (dealId: number | string) =>
    apiClient.get<DealDetailData>(
      `/deals/${encodeURIComponent(String(dealId))}`,
    ),
  activateDeal: (
    dealId: number | string,
    payload: { start_date: string; billing_cycle: string },
  ) =>
    apiClient.post<DealDetailData>(
      `/deals/${encodeURIComponent(String(dealId))}/activate`,
      payload,
    ),
  generatePO: (dealId: string | number, payload: FormData) =>
    apiClient.post(`/deals/${dealId}/po`, payload),
  updatePaymentStatus: (payload: {
    deal_id: number | string;
    payment_status: string;
  }) =>
    apiClient.post<DealDetailData>('/deals/payment-status', {
      deal_id: payload.deal_id,
      payment_status: payload.payment_status,
    }),
};
