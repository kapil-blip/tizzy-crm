import { COLORS } from '../assets/themes/colors';
import RNFS from 'react-native-fs';
import { ModulePermission } from '../store/slices/authSlice';

export const getColorFromName = (name?: string) => {
  if (!name || !name.trim()) {
    return COLORS.PROFILE_COLORS[0];
  }

  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }

  return COLORS.PROFILE_COLORS[Math.abs(hash) % COLORS.PROFILE_COLORS.length];
};

export const getInitialFromName = (name?: string) => {
  if (!name || !name.trim()) return '?';
  return name.trim().charAt(0).toUpperCase();
};

const FALLBACK_TEXT = '-';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const textOrFallback = (value?: string | number | null) =>
  String(value ?? '').trim() || FALLBACK_TEXT;

export const formatDate = (value?: string | null) => {
  if (!value) return FALLBACK_TEXT;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return FALLBACK_TEXT;
  const day = String(date.getDate()).padStart(2, '0');
  return `${day} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
};

export const formatMobile = (code?: string | null, mobile?: string | null) => {
  let number = mobile?.trim() ?? '';
  if (!number) return FALLBACK_TEXT;
  // Some records come back in scientific notation, e.g. "8.972109876E9".
  if (/e/i.test(number) && Number.isFinite(Number(number))) {
    number = Number(number).toFixed(0);
  }
  return code?.trim() ? `+${code.trim()} ${number}` : number;
};

export const getUniqueFilePath = async (
  directory: string,
  fileName: string,
): Promise<string> => {
  const dotIndex = fileName.lastIndexOf('.');
  const name = dotIndex > 0 ? fileName.substring(0, dotIndex) : fileName;
  const extension = dotIndex > 0 ? fileName.substring(dotIndex) : '';

  let filePath = `${directory}/${fileName}`;
  let index = 1;

  while (await RNFS.exists(filePath)) {
    filePath = `${directory}/${name} (${index})${extension}`;
    index++;
  }

  return filePath;
};

export const hasModuleAccess = (
  permissions: ModulePermission[],
  moduleKey: string,
) => {
  const permission = permissions.find(
    item => item.module_key === moduleKey,
  );

  return (
    permission?.can_view === true &&
    permission?.is_visible_view === true
  );
};

export const hasPermission = (
  permissions: ModulePermission[],
  moduleKey: string,
  action: 'view' | 'add' | 'edit' | 'delete',
) => {
  const permission = permissions.find(
    item => item.module_key === moduleKey,
  );

  return (
    permission?.[`can_${action}`] === true &&
    permission?.[`is_visible_${action}`] === true
  );
};

export const USER_ROLE_OPTIONS = [
  { id: 'Account Manager', name: 'Account Manager' },
  {
    id: 'Business Development Executive',
    name: 'Business Development Executive',
  },
  { id: 'Sales Executive', name: 'Sales Executive' },
  { id: 'Sales Manager', name: 'Sales Manager' },
] as const;

const normalizeUserRole = (value?: string | null) =>
  (value || '').trim().toLowerCase().replace(/[\s-]+/g, '_');

const getUserRoleLabel = (user?: {
  role?: string | null;
  designation?: string | { id?: number | string; name?: string } | null;
} | null) => {
  if (!user) return '';
  if (typeof user.designation === 'string' && user.designation.trim()) {
    return user.designation.trim();
  }
  if (
    user.designation &&
    typeof user.designation === 'object' &&
    user.designation.name?.trim()
  ) {
    return user.designation.name.trim();
  }
  return user.role?.trim() || '';
};

const isUserRole = (
  user:
    | {
        role?: string | null;
        designation?: string | { id?: number | string; name?: string } | null;
      }
    | null
    | undefined,
  roleName: string,
) => {
  const expected = normalizeUserRole(roleName);
  const keys = [
    normalizeUserRole(getUserRoleLabel(user)),
    normalizeUserRole(user?.role),
  ];
  return keys.some(
    key =>
      key === expected || key.replace(/_/g, '') === expected.replace(/_/g, ''),
  );
};

/** Monthly Target is only for Sales Executive and Sales Manager. */
export const canViewMonthlyTarget = (
  user?: {
    role?: string | null;
    designation?: string | { id?: number | string; name?: string } | null;
  } | null,
) =>
  isUserRole(user, 'Sales Executive') || isUserRole(user, 'Sales Manager');

/** Lead status badge colors (shared across Leads, Follow-up, etc.). */
export const getLeadStatusColor = (status?: string | null) => {
  switch ((status || '').trim().toLowerCase()) {
    case 'new':
      return '#075DB3';
    case 'contacted':
      return '#45BDD5';
    case 'qualified':
      return '#14B8A6';
    case 'negotiation':
      return '#F06292';
    case 'quote send':
    case 'quote sent':
    case 'quotation sent':
    case 'quotation send':
      return '#7E57C2';
    case 'won':
    case 'deal done':
      return '#00C896';
    case 'lost':
    case 'not interested':
      return '#9CA3AF';
    case 'nurturing':
      return '#FFB74D';
    default:
      return '#64748B';
  }
};