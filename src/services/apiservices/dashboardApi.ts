import { apiClient } from './api';


export type DashboardSummaryItem = {
  key: string;
  label: string;
  value: number;
  tone: string;
  icon: string;
};

export type DashboardTeamMember = {
  id: number;
  name: string;
  role: string;
  avatar_url: string | null;
  initial: string;
  leads: number;
  calling: number;
  deals: number;
  conv: number;
  conversion: number;
};

export type DashboardData = {
  welcome: {
    label: string;
    user_name: string;
  };
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
    status: string;
    avatar_url: string | null;
    max_quot_discount: string;
    max_discount: number;
  };
  account_summary: DashboardSummaryItem[];
  account_summary_range: {
    from: string | null;
    to: string | null;
  };
  summary: {
    from: string | null;
    to: string | null;
    total_leads: number;
    pending_follow_ups: number;
    new_lead_assignments: number;
    pending_quotations: number;
    meetings_scheduled: number;
    overdue_tasks: number;
    discount_approvals: number;
    quotation_approvals: number;
    lead_assignment_requests: number;
  };
  quick_actions: {
    label: string;
    icon: string;
    url: string;
    api: string;
  }[];
  team_performance: {
    title: string;
    period_options: {
      id: string;
      name: string;
    }[];
    active_period: string;
    from: string | null;
    to: string | null;
    columns: string[];
    members: DashboardTeamMember[];
  };
  team: DashboardTeamMember[];
  pending_approvals: {
    title: string;
    view_all: {
      label: string;
      url: string;
      api: string;
    };
    items: (DashboardSummaryItem & {
      url: string;
      api: string;
    })[];
  };
  recent_activities: {
    title: string;
    view_all: {
      label: string;
      url: string;
      api: string;
    };
    items: {
      at: string;
      id: number;
      message: string;
      time: string;
    }[];
  };
  activities: {
    at: string;
    id: number;
    message: string;
    time: string;
  }[];
};

export type MonthlyTargetEmployee = {
  id?: number | null;
  name?: string | null;
  role?: string | null;
  revenue_target?: string | number | null;
};

export type MonthlyTargetData = {
  title?: string | null;
  period?: string | null;
  period_label?: string | null;
  month?: string | null;
  from?: string | null;
  to?: string | null;
  currency?: string | null;
  currency_symbol?: string | null;
  amount?: number | null;
  amount_label?: string | null;
  achieved?: number | null;
  achieved_label?: string | null;
  target?: number | null;
  target_label?: string | null;
  remaining?: number | null;
  remaining_label?: string | null;
  percent?: number | null;
  progress?: number | null;
  status_text?: string | null;
  employee?: MonthlyTargetEmployee | null;
};

export const dashboardApi = {

  getDashboard: (period: string = '7d') =>
    apiClient.get<DashboardData>(`/dashboard?period=${period}`),
  getMonthlyTarget: () =>
    apiClient.get<MonthlyTargetData>('/monthly-target'),
};
