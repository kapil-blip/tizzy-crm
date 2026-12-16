import { apiClient, buildQuery } from './api';

export type ReportMonth = {
  label: string;
  h: number;
};

export type ReportEmployee = {
  name: string;
  role: string;
  leads: number;
  calls: number;
  followups: number;
  opps: number;
  won: number;
  revenue: string;
  conv: string;
  color: string;
};

export type ReportCategoryLink = {
  text: string;
  href: string;
};

export type ReportCategory = {
  icon: string;
  title: string;
  desc: string;
  tone: string;
  href: string;
  links: ReportCategoryLink[];
};

export type ReportInsight = {
  label: string;
  value: string;
  meta: string;
  tone: string;
};

export type ReportForecast = {
  label: string;
  value: string;
  pct: number;
  tone: string;
};

export type ReportsData = {
  totalSales: string;
  wonDeals: number;
  lostDeals: number;
  winRate: string;
  pipelineValue: string;
  expectedRevenue: string;
  targetAchievement: string;
  yearRevenue: string;
  months: ReportMonth[];
  employees: ReportEmployee[];
  categories: ReportCategory[];
  insights: ReportInsight[];
  forecast: ReportForecast[];
};

export type GetReportsParams = {
  from?: string;
  to?: string;
};

export type ReportDetailCell = {
  text?: string | null;
  href?: string | null;
};

export type ReportDetailKpi = {
  label: string;
  value: string;
  tone?: string | null;
};

export type ReportDetailDateType = {
  key: string;
  label: string;
};

export type ReportDetailFilterOptions = {
  employees?: string[];
  quote_statuses?: string[];
  lead_statuses?: string[];
  sources?: string[];
  date_types?: ReportDetailDateType[];
};

export type ReportDetailPagination = {
  page_no?: number;
  item_per_page?: number;
  last_page?: number;
  total?: number;
  from?: number;
  to?: number;
};

export type DetailReportData = {
  report?: string;
  title?: string;
  subtitle?: string;
  columns?: string[];
  kpis?: ReportDetailKpi[];
  filters?: Record<string, string | null | undefined>;
  filter_options?: ReportDetailFilterOptions;
  count?: number;
  rows?: ReportDetailCell[][];
  export_rows?: Array<Array<string | number>>;
  pagination?: ReportDetailPagination;
};

export type SalesReportData = DetailReportData;
export type LeadsReportData = DetailReportData;
export type DealsReportData = DetailReportData;
export type QuotationsReportData = DetailReportData;
export type ActivitiesReportData = DetailReportData;

export type GetDetailReportParams = {
  from?: string;
  to?: string;
  date_type?: string;
  employee?: string;
  status?: string;
  source?: string;
  search?: string;
  page_no?: number;
};

export type GetSalesReportParams = GetDetailReportParams;
export type GetLeadsReportParams = GetDetailReportParams;
export type GetDealsReportParams = GetDetailReportParams;
export type GetQuotationsReportParams = GetDetailReportParams;
export type GetActivitiesReportParams = GetDetailReportParams;

export const reportsApi = {
  getReports: (params: GetReportsParams = {}) =>
    apiClient.get<ReportsData>(
      `/reports${buildQuery({
        from: params.from,
        to: params.to,
      })}`,
    ),
  getSalesReport: (params: GetSalesReportParams = {}) =>
    apiClient.get<SalesReportData>(
      `/reports/sales${buildQuery({
        from: params.from,
        to: params.to,
        date_type: params.date_type,
        employee: params.employee,
        status: params.status,
        source: params.source,
        search: params.search,
        page_no: params.page_no,
      })}`,
    ),
  getLeadsReport: (params: GetLeadsReportParams = {}) =>
    apiClient.get<LeadsReportData>(
      `/reports/leads${buildQuery({
        from: params.from,
        to: params.to,
        date_type: params.date_type,
        employee: params.employee,
        status: params.status,
        source: params.source,
        search: params.search,
        page_no: params.page_no,
      })}`,
    ),
  getDealsReport: (params: GetDealsReportParams = {}) =>
    apiClient.get<DealsReportData>(
      `/reports/deals${buildQuery({
        from: params.from,
        to: params.to,
        date_type: params.date_type,
        employee: params.employee,
        status: params.status,
        source: params.source,
        search: params.search,
        page_no: params.page_no,
      })}`,
    ),
  getQuotationsReport: (params: GetQuotationsReportParams = {}) =>
    apiClient.get<QuotationsReportData>(
      `/reports/quotations${buildQuery({
        from: params.from,
        to: params.to,
        date_type: params.date_type,
        employee: params.employee,
        status: params.status,
        source: params.source,
        search: params.search,
        page_no: params.page_no,
      })}`,
    ),
  getActivitiesReport: (params: GetActivitiesReportParams = {}) =>
    apiClient.get<ActivitiesReportData>(
      `/reports/activities${buildQuery({
        from: params.from,
        to: params.to,
        date_type: params.date_type,
        employee: params.employee,
        status: params.status,
        source: params.source,
        search: params.search,
        page_no: params.page_no,
      })}`,
    ),
};
