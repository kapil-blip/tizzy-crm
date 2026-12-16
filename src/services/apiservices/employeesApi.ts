import { Platform } from 'react-native';
import RNFS from 'react-native-fs';

import { API_BASE_URL, apiClient, buildQuery } from './api';
import { getUniqueFilePath } from '../../utils/Utils';

export type CrmEmployee = {
  id: number;
  name: string;
  email?: string | null;
  mobile?: string | null;
  role?: string | null;
  status?: string | null;
  avatar?: string | null;
  avatar_url?: string | null;
  profile_image?: string | null;
  profile_image_url?: string | null;
  manager?: string | null;
  leads_count?: number | null;
  max_quot_discount?: string | null;
  revenue_target?: string | null;
  jd_lead_assign?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
};

export type EmployeesPagination = {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
};

export type EmployeesSummary = {
  total: number;
  active: number;
  leads_assigned: number;
  pending_tasks: number;
};

export type EmployeesResponseData = {
  employees: CrmEmployee[];
  pagination: EmployeesPagination;
  cards: EmployeesSummary;
};

export type GetEmployeesParams = {
  search?: string;
  status?: string;
  role?: string;
  page?: number;
};

export type CreateEmployeePayload = {
  name: string;
  email: string;
  mobile?: string;
  password?: string;
  role: string;
  manager?: string;
  max_quot_discount?: string;
  revenue_target?: string;
  status?: string;
  jd_lead_assign?: string;
};

export type EmployeeImageUpload = {
  uri: string;
  name: string;
  type: string;
};

export type CreateEmployeeResponseData = {
  employee: CrmEmployee;
};

export type EmployeeQuickLink = {
  label: string;
  api?: string;
  assigned_to?: string;
};

export type EmployeeActivity = {
  title: string;
  time: string;
};

export type EmployeeDetailData = {
  options?: {
    roles?: {
      name: string;
      label: string;
    }[];
  };
  employee: CrmEmployee & {
    last_login_at?: string | null;
  };
  leads?: unknown[];
  pagination?: EmployeesPagination;
  total_leads?: number;
  total_calls?: number;
  total_deals?: number;
  conversion_rate?: string;
  quick_links?: EmployeeQuickLink[];
  activities?: EmployeeActivity[];
};

export type PermissionFlags = {
  view: boolean;
  add: boolean;
  edit: boolean;
  delete: boolean;
};

export type PermissionModuleDef = {
  label: string;
  items: Record<string, string>;
};

export type EmployeePermissionsData = {
  type?: string;
  role?: string | null;
  employee_id?: number | null;
  roles?: string[];
  employees?: CrmEmployee[];
  selected_role?: string | null;
  selected_employee?: CrmEmployee | null;
  has_employee_override?: boolean;
  modules: Record<string, PermissionModuleDef>;
  permissions: Record<string, Record<string, PermissionFlags>>;
};

export type GetEmployeePermissionsParams = {
  type?: string;
  role?: string;
  employee_id?: number | string;
};

export type SaveEmployeePermissionsPayload = {
  type: 'role' | 'employee';
  role: string;
  employee_id: number | null;
  permissions: Record<string, Record<string, PermissionFlags>>;
};

export type AttendanceRecord = {
  id?: number | string | null;
  employee_id?: number | string | null;
  session_id?: number | string | null;
  name?: string | null;
  employee_name?: string | null;
  role?: string | null;
  role_label?: string | null;
  status?: string | null;
  account_status?: string | null;
  account_status_label?: string | null;
  login_date?: string | null;
  login_time?: string | null;
  login_at?: string | null;
  logout_at?: string | null;
  last_login_at?: string | null;
  login_relative?: string | null;
  login_time_ago?: string | null;
  time_ago?: string | null;
  relative_time?: string | null;
  check_in?: string | null;
  check_out?: string | null;
  working_hrs?: string | number | null;
  working_hours?: string | number | null;
  working_hours_label?: string | null;
  duration?: string | null;
  duration_label?: string | null;
  duration_minutes?: number | string | null;
  status_label?: string | null;
  device?: string | null;
  device_label?: string | null;
  device_icon?: string | null;
  location?: string | null;
  location_label?: string | null;
  source?: string | null;
  session_open?: boolean | null;
  ip_address?: string | null;
  ip?: string | null;
  avatar?: string | null;
  avatar_url?: string | null;
  profile_image?: string | null;
  profile_image_url?: string | null;
  employee?: CrmEmployee | null;
};

export type AttendanceShowing = {
  from?: number | null;
  to?: number | null;
  total?: number | null;
};

export type AttendanceFilterOption = {
  value?: string | null;
  label?: string | null;
  id?: number | string | null;
  name?: string | null;
};

export type AttendanceFilterOptions = {
  roles?: Array<string | AttendanceFilterOption> | null;
  employees?: Array<AttendanceFilterOption | CrmEmployee> | null;
  statuses?: Array<string | AttendanceFilterOption> | null;
};

export type AttendanceCards = {
  date?: string | null;
  month_label?: string | null;
  period_label?: string | null;
  duty_time?: string | null;
  total_employees?: number | null;
  present?: number | null;
  late?: number | null;
  absent?: number | null;
  half_day?: number | null;
  working_hrs?: string | number | null;
  working_hours?: string | number | null;
  working_hours_label?: string | null;
};

export type AttendanceResponseData = {
  title?: string | null;
  date?: string | null;
  cards?: AttendanceCards | null;
  attendance?: AttendanceRecord[];
  logins?: AttendanceRecord[];
  employees?: AttendanceRecord[];
  records?: AttendanceRecord[];
  pagination?: EmployeesPagination;
  showing?: AttendanceShowing | null;
  filter_options?: AttendanceFilterOptions | null;
  filters?: Record<string, string | number | null> | null;
  summary?: Record<string, number | null> | null;
  roles?: string[];
  employees_list?: CrmEmployee[];
  filter_employees?: CrmEmployee[];
};

export type GetEmployeeAttendanceParams = {
  search?: string;
  role?: string;
  employee_id?: number | string;
  status?: string;
  from?: string;
  to?: string;
  page?: number;
};

export type AttendanceDetailSummary = {
  total_sessions?: number | null;
  today?: number | null;
  open?: number | null;
  active?: number | null;
};

export type AttendanceDetailEmployee = {
  id?: number | string | null;
  employee_id?: number | string | null;
  name?: string | null;
  email?: string | null;
  role?: string | null;
  role_label?: string | null;
  avatar?: string | null;
  avatar_url?: string | null;
  profile_image?: string | null;
  profile_image_url?: string | null;
  mobile?: string | null;
};

export type AttendanceDetailResponseData = {
  title?: string | null;
  employee?: AttendanceDetailEmployee | null;
  summary?: AttendanceDetailSummary | null;
  sessions?: AttendanceRecord[];
  attendance?: AttendanceRecord[];
  logins?: AttendanceRecord[];
  records?: AttendanceRecord[];
  employees?: AttendanceRecord[];
  pagination?: EmployeesPagination;
  showing?: AttendanceShowing | null;
  filter_options?: AttendanceFilterOptions | null;
  filters?: Record<string, string | number | null> | null;
};

export type GetEmployeeAttendanceDetailParams = {
  page?: number;
  status?: string;
  from?: string;
  to?: string;
};

export const employeesApi = {
  getEmployees: (params: GetEmployeesParams = {}) =>
    apiClient.get<EmployeesResponseData>(
      `/employees${buildQuery({
        search: params.search?.trim(),
        status: params.status,
        role: params.role,
        page: params.page,
      })}`,
    ),
  getEmployeeById: (employeeId: number | string) =>
    apiClient.get<EmployeeDetailData>(
      `/employees/${encodeURIComponent(String(employeeId))}`,
    ),
  getEmployeePermissions: (params: GetEmployeePermissionsParams = {}) =>
    apiClient.get<EmployeePermissionsData>(
      `/employees/permissions${buildQuery({
        type: params.type,
        role: params.role,
        employee_id: params.employee_id,
      })}`,
    ),
  saveEmployeePermissions: (payload: SaveEmployeePermissionsPayload) =>
    apiClient.post<EmployeePermissionsData>(
      '/employees/permissions',
      payload,
    ),
  getEmployeeAttendance: (params: GetEmployeeAttendanceParams = {}) =>
    apiClient.get<AttendanceResponseData>(
      `/employees/attendance${buildQuery({
        search: params.search?.trim(),
        role: params.role,
        employee_id: params.employee_id,
        status: params.status,
        from: params.from,
        to: params.to,
        page: params.page,
      })}`,
    ),
  exportEmployeeAttendanceCsv: async (
    params: GetEmployeeAttendanceParams = {},
  ) => {
    const token = await apiClient.getToken();
    const query = buildQuery({
      export: 'csv',
      search: params.search?.trim(),
      role: params.role,
      employee_id: params.employee_id,
      status: params.status,
      from: params.from,
      to: params.to,
    });

    const stamp = new Date().toISOString().slice(0, 10);
    const fileName = `attendance-report-${stamp}.csv`;
    const downloadDir =
      Platform.OS === 'android'
        ? RNFS.DownloadDirectoryPath
        : RNFS.DocumentDirectoryPath;
    const downloadPath = await getUniqueFilePath(downloadDir, fileName);

    const headers: Record<string, string> = {
      Accept: 'text/csv,text/plain,*/*',
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const result = await RNFS.downloadFile({
      fromUrl: `${API_BASE_URL}/employees/attendance${query}`,
      toFile: downloadPath,
      headers,
    }).promise;

    if (result.statusCode < 200 || result.statusCode >= 300) {
      await RNFS.unlink(downloadPath).catch(() => undefined);
      throw new Error(`Attendance CSV export failed (${result.statusCode})`);
    }

    return {
      path: downloadPath,
      fileName: downloadPath.split('/').pop() || fileName,
    };
  },
  getEmployeeAttendanceDetail: (
    employeeId: number | string,
    params: GetEmployeeAttendanceDetailParams = {},
  ) =>
    apiClient.get<AttendanceDetailResponseData>(
      `/employees/attendance/${encodeURIComponent(String(employeeId))}${buildQuery({
        page: params.page,
        status: params.status,
        from: params.from,
        to: params.to,
      })}`,
    ),
  createEmployee: (
    payload: CreateEmployeePayload,
    image?: EmployeeImageUpload | null,
  ) => {
    if (image) {
      const formData = new FormData();
      Object.entries(payload).forEach(([key, value]) => {
        if (value != null && value !== '') {
          formData.append(key, String(value));
        }
      });
      formData.append('avatar', {
        uri: image.uri,
        name: image.name,
        type: image.type,
      } as any);
      return apiClient.post<CreateEmployeeResponseData>(
        '/employees/create',
        formData,
      );
    }

    return apiClient.post<CreateEmployeeResponseData>(
      '/employees/create',
      payload,
    );
  },
  updateEmployee: (
    employeeId: number | string,
    payload: CreateEmployeePayload,
    image?: EmployeeImageUpload | null,
  ) => {
    const endpoint = `/employees/${encodeURIComponent(String(employeeId))}/update`;

    if (image) {
      const formData = new FormData();
      Object.entries(payload).forEach(([key, value]) => {
        if (value != null && value !== '') {
          formData.append(key, String(value));
        }
      });
      formData.append('avatar', {
        uri: image.uri,
        name: image.name,
        type: image.type,
      } as any);
      return apiClient.post<CreateEmployeeResponseData>(endpoint, formData);
    }

    return apiClient.post<CreateEmployeeResponseData>(endpoint, payload);
  },
  getAttendanceStatus: () =>
    apiClient.get<unknown>('/attendance/status'),

  markAttendance: (action: 'check_in' | 'check_out') =>
    apiClient.post<unknown>('/attendance', {
      action,
      ...(action === 'check_in' ? { source: 'app' } : {}),
    }),
};
