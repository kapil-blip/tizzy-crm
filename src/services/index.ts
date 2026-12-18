export { apiClient, API_BASE_URL } from './apiservices/api';
export { authApi } from './apiservices/authApi';
export type { CrmUser } from './apiservices/authApi';
export { dashboardApi } from './apiservices/dashboardApi';
export type {
  MonthlyTargetData,
  MonthlyTargetEmployee,
} from './apiservices/dashboardApi';
export { leadsApi } from './apiservices/leadsApi';
export type {
  CrmLead,
  LeadsPagination,
  LeadsStats,
  LeadsResponseData,
  GetLeadsParams,
  CrmLeadDetail,
  LeadDetailResponseData,
  CreateLeadPayload,
  CreateLeadOptions,
  CreateLeadDataResponse,
  GstinDetails,
  CreateLeadResponse,
  LeadDocumentUpload,
  ProviderPlan,
  CheckDomainResponse,
} from './apiservices/leadsApi';
export { quotationsApi } from './apiservices/quotationsApi';
export type {
  CrmQuotation,
  QuotationPlan,
  QuotationsPagination,
  QuotationsResponseData,
  GetQuotationsParams,
} from './apiservices/quotationsApi';
export { employeesApi } from './apiservices/employeesApi';
export type {
  CrmEmployee,
  EmployeesPagination,
  EmployeesSummary,
  EmployeesResponseData,
  GetEmployeesParams,
  CreateEmployeePayload,
  EmployeeImageUpload,
  CreateEmployeeResponseData,
  EmployeeDetailData,
  EmployeeQuickLink,
  EmployeeActivity,
} from './apiservices/employeesApi';
export { chatApi } from './apiservices/chatApi';
export type {
  ChatListItem,
  ChatMessage,
  ChatDetail,
  ChatSearchUser,
  ChatRealtimeConfig,
  ChatRealtimeMe,
  ChatDeleteScope,
  CreateChatPayload,
} from './apiservices/chatApi';
export { dealsApi } from './apiservices/dealsApi';
export type {
  CrmDeal,
  DealsPagination,
  DealsResponseData,
  DealsFilters,
  DealsFilterOption,
  GetDealsParams,
  DealDetailData,
  DealOrderItem,
  DealOrderTotals,
  DealPoJourneyStep,
} from './apiservices/dealsApi';
export { settingsApi } from './apiservices/settingsApi';
export type {
  LeadSourceItem,
  LeadSourcesSummary,
  LeadSourcesResponseData,
  GetLeadSourcesParams,
  LeadSourceImageUpload,
  CreateLeadSourcePayload,
  CreateLeadSourceResponseData,
  LeadStatusItem,
  LeadStatusesResponseData,
  LeadBifurcationItem,
  LeadBifurcationsResponseData,
  LeadPriorityItem,
  LeadPrioritiesResponseData,
  DesignationItem,
  DesignationsSummary,
  DesignationsResponseData,
  GetDesignationsParams,
} from './apiservices/settingsApi';
export { performLogout } from './authSession';
