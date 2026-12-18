import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  Modal,
  PermissionsAndroid,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import Header from '../../../components/Header';
import Icon from '../../../components/Icon';
import FilterOptionsModal, {
  type FilterOption,
  type FilterValues,
} from '../../../components/FilterOptionsModal';
import { COLORS } from '../../../assets/themes/colors';
import styles from './QuotationStyle';
import { navigate } from '../../../navigation/NavigationService';
import ShapesBgIcon from '../../../assets/images/shapes-bg.svg';
import FilterIcon from '../../../assets/images/option-filter.svg';
import ProfileIcon from '../../../assets/images/profile.svg';
import { quotationsApi } from '../../../services';
import { toApiDate } from '../../../components/DatePicker';
import type { CrmQuotation, QuotationsPagination } from '../../../services';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import {
  hideLoader,
  showLoader,
  showToast,
} from '../../../store/slices/viewSlice';
import {
  getUniqueFilePath,
  hasModuleAccess,
  hasPermission,
  textOrFallback,
} from '../../../utils/Utils';
import {
  DiscountRequestEmployeeOption,
  DiscountRequestFormData,
  DiscountStatusCounts,
  QuotationEmailSuggestion,
  SendInvoiceMailPayload,
  SendQuotationMailPayload,
} from '../../../services/apiservices/quotationsApi';
import RNFS from 'react-native-fs';
import BagePercentIcon from '../../../assets/images/badge-percent.svg';
import HandshakeIcon from '../../../assets/images/handshake.svg';

type FilterType =
  | 'All'
  | 'Discount Status'
  | 'Customer Status';

type QuotationItem = {
  id: string;
  name: string;
  company: string;
  quotationNo: string;
  serviceName: string;
  licenses: string;
  period: string;
  createdBy: string;
  amount: string;
  discount: string;
  status: string;
  invoiceStatus: string;
  quotationStatus: string;
  email: string;
  cc: string;
  discountSent: boolean;
};

type FetchMode = 'initial' | 'silent' | 'refresh' | 'more';

const FILTERS: FilterType[] = [
  'All',
  'Discount Status',
  'Customer Status',
];

const FILTER_TABS: Record<FilterType, string> = {
  All: 'all',
  'Discount Status': 'discount',
  'Customer Status': 'customer',
};

const SEARCH_DEBOUNCE_MS = 400;

const DATE_TYPE_OPTIONS: FilterOption[] = [
  { value: '', label: 'All' },
  { value: 'created_at', label: 'Created Date' },
  { value: 'follow_up', label: 'Follow-up Date' },
  { value: 'sent', label: 'Shared Date' },
];

const STATUS_OPTIONS: FilterOption[] = [
  { value: '', label: 'All' },
  { value: 'shared', label: 'Shared' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

const DEFAULT_FILTERS: FilterValues = {
  dateType: '',
  fromDate: '',
  toDate: '',
  status: '',
};

const formatAmount = (value?: string | null) => {
  const amount = Number(value);
  if (value == null || value === '' || Number.isNaN(amount)) return '-';
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const formatDiscount = (value?: string | null) => {
  if (value == null || value === '') return '';
  return String(value).includes('%') ? String(value) : `${value}%`;
};

const mapQuotation = (
  quotation: CrmQuotation,
  tab: FilterType,
): QuotationItem => ({
  id: String(quotation.id),
  name: textOrFallback(quotation.name),
  company: textOrFallback(quotation.company_name),
  quotationNo: textOrFallback(quotation.quotation_no),
  serviceName: textOrFallback(
    quotation.service_name || quotation.plan_name || quotation.plans?.[0]?.name,
  ),
  licenses: textOrFallback(quotation.quantity),
  period: textOrFallback(quotation.quotation_period),
  createdBy: textOrFallback(quotation.assigned_to),
  amount: formatAmount(quotation.total_amount),
  discount: formatDiscount(quotation.discount),
  status:
    tab === 'Discount Status'
      ? quotation.quotation_status?.trim() ||
      quotation.quotation_status?.trim() ||
      ''
      : quotation.quotation_status?.trim() ||
      quotation.customer_status?.trim() ||
      '',
  invoiceStatus: quotation.invoice_status?.trim() || '',
  quotationStatus: quotation.quotation_status?.trim() || '',
  email: quotation.email?.trim() || '',
  cc: quotation.sent_cc_emails as string || '',
  discountSent: quotation.discount_sent === true,
});

const canEditQuotationStatus = (item: QuotationItem) =>
  item.quotationStatus.toLowerCase() !== 'approved';

const canRequestMoreDiscount = (item: QuotationItem) =>
  item.discountSent === false &&
  item.quotationStatus.toLowerCase() !== 'approved';

const getStatusStyle = (status: string) => {
  switch (status.toLowerCase()) {
    case 'approved':
      return styles.statusApproved;
    case 'rejected':
      return styles.statusRejected;
    default:
      return styles.statusPending;
  }
};

type DiscountTab = 'pending' | 'approved' | 'all';

const DISCOUNT_TABS: {
  key: DiscountTab;
  label: string;
}[] = [
    { key: 'pending', label: 'Pending' },
    { key: 'approved', label: 'Approved' },
    { key: 'all', label: 'All' },
  ];


export default function QuotationView() {
  const dispatch = useAppDispatch();
  const permissions = useAppSelector(state => state.auth.permissions);
  const canAddQuotations = hasPermission(permissions, 'quotations', 'add');
  const canEditQuotations = hasPermission(permissions, 'quotations', 'edit');
  const canViewDiscountApproval = hasModuleAccess(
    permissions,
    'discount_approval',
  );
  const canViewCrmDeals = hasModuleAccess(permissions, 'crm_deals');
  const canViewDiscountStatus = hasModuleAccess(
    permissions,
    'discount_status',
  );
  const canViewSendInvoice = hasPermission(permissions, 'send_invoice', 'view');
  const canAddSendInvoice = hasPermission(permissions, 'send_invoice', 'add');
  const showSendInvoice = canViewSendInvoice || canAddSendInvoice;
  const isSendInvoiceDisabled = showSendInvoice && !canAddSendInvoice;

  const visibleFilters = FILTERS.filter(
    filter => filter !== 'Discount Status' || canViewDiscountStatus,
  );

  const [activeFilter, setActiveFilter] =
    useState<FilterType>('All');
  const [searchText, setSearchText] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [menu, setMenu] = useState<{
    id: string;
    top: number;
    right: number;
  } | null>(null);
  const [filterVisible, setFilterVisible] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState<FilterValues>(DEFAULT_FILTERS);
  const [quotations, setQuotations] = useState<QuotationItem[]>([]);
  const [pagination, setPagination] = useState<QuotationsPagination | null>(null);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const requestIdRef = useRef(0);
  const hasLoadedRef = useRef(false);
  const loadingMoreRef = useRef(false);
  // emails and cc
  const [sendModalVisible, setSendModalVisible] = useState(false);
  const [sendModalType, setSendModalType] = useState<
    'quotation' | 'invoice'
  >('quotation');
  const [selectedQuotation, setSelectedQuotation] =
    useState<QuotationItem | null>(null);

  const [toEmails, setToEmails] = useState<string[]>([]);
  const [ccEmails, setCcEmails] = useState<string[]>([]);
  const [emailInput, setEmailInput] = useState('');
  const [emailField, setEmailField] = useState<'to' | 'cc'>('to');

  const [emailSuggestions, setEmailSuggestions] = useState<
    QuotationEmailSuggestion[]
  >([]);

  const emailSuggestionRequestRef = useRef(0);

  //discount status tabs
  const [activeDiscountTab, setActiveDiscountTab] =
    useState<DiscountTab>('pending');

  const [discountStatusCounts, setDiscountStatusCounts] =
    useState<DiscountStatusCounts>({
      pending: 0,
      approved: 0,
      rejected: 0,
      all: 0,
    });
  const [tabLoading, setTabLoading] = useState(false);

  const [discountRequestVisible, setDiscountRequestVisible] = useState(false);
  const [discountRequestForm, setDiscountRequestForm] =
    useState<DiscountRequestFormData | null>(null);
  const [discountEmployees, setDiscountEmployees] = useState<
    DiscountRequestEmployeeOption[]
  >([]);
  const [selectedApproverId, setSelectedApproverId] = useState('');
  const [requestedDiscount, setRequestedDiscount] = useState('');
  const [discountRemark, setDiscountRemark] = useState('');
  const [discountFormErrors, setDiscountFormErrors] = useState<{
    employee?: string;
    requested_discount?: string;
  }>({});
  const [approverDropdownOpen, setApproverDropdownOpen] = useState(false);

  useEffect(() => {
    if (!canViewDiscountStatus && activeFilter === 'Discount Status') {
      setActiveFilter('All');
    }
  }, [canViewDiscountStatus, activeFilter]);

  useEffect(() => {
    if (!sendModalVisible || !emailInput.trim()) {
      setEmailSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      const requestId = ++emailSuggestionRequestRef.current;

      try {
        const response = await quotationsApi.getEmailSuggestions(
          emailInput.trim(),
        );

        if (requestId !== emailSuggestionRequestRef.current) return;

        if (response.success && response.data) {
          setEmailSuggestions(response.data);
        } else {
          setEmailSuggestions([]);
        }
      } catch (error) {
        console.log('Email suggestions error:', error);
        setEmailSuggestions([]);
      }
    }, 400);

    return () => {
      clearTimeout(timer);
    };
  }, [emailInput, sendModalVisible]);

  const filteredEmailSuggestions = emailSuggestions.filter(
    suggestion =>
      !toEmails.includes(suggestion.email) &&
      !ccEmails.includes(suggestion.email),
  );

  const handleSelectEmailSuggestion = (email: string) => {
    if (emailField === 'to') {
      setToEmails(prev =>
        prev.includes(email) ? prev : [...prev, email],
      );
    } else {
      setCcEmails(prev =>
        prev.includes(email) ? prev : [...prev, email],
      );
    }

    setEmailInput('');
    setEmailSuggestions([]);
  };

  useEffect(() => {
    const timer = setTimeout(
      () => setDebouncedSearch(searchText.trim()),
      SEARCH_DEBOUNCE_MS,
    );
    return () => clearTimeout(timer);
  }, [searchText]);

  const fetchQuotations = useCallback(
    async (page: number, mode: FetchMode) => {
      const requestId = ++requestIdRef.current;

      if (mode === 'initial') {
        dispatch(showLoader({ transparent: true }));
      } else if (mode === 'refresh') {
        setRefreshing(true);
      } else if (mode === 'more') {
        loadingMoreRef.current = true;
        setLoadingMore(true);
      }

      try {
        const response = await quotationsApi.getQuotations({
          page,
          tab: FILTER_TABS[activeFilter],
          status:
            activeFilter === 'Discount Status'
              ? activeDiscountTab === 'all'
                ? undefined
                : activeDiscountTab
              : appliedFilters.status || undefined,
          search: debouncedSearch,
          date_type: appliedFilters.dateType || undefined,
          from: toApiDate(appliedFilters.fromDate) || undefined,
          to: toApiDate(appliedFilters.toDate) || undefined,
        });
        if (requestId !== requestIdRef.current) return;

        if (response.success && response.data) {

          const mapped = (response.data.quotations ?? []).map(item =>
            mapQuotation(item, activeFilter),
          );
          setQuotations(prev => (page > 1 ? [...prev, ...mapped] : mapped));
          setPagination(response.data.pagination ?? null);
          hasLoadedRef.current = true;
          setHasLoaded(true);
          setDiscountStatusCounts(
            response.data.status_counts ?? {
              pending: 0,
              approved: 0,
              rejected: 0,
              all: 0,
            },
          );
        } else {
          dispatch(
            showToast({
              message: response.message || 'Unable to fetch quotations.',
              type: 'error',
            }),
          );
        }
      } catch {
        if (requestId === requestIdRef.current) {
          dispatch(
            showToast({
              message: 'Something went wrong while fetching quotations.',
              type: 'error',
            }),
          );
        }
      } finally {
        if (mode === 'initial') {
          dispatch(hideLoader());
        }
        if (requestId === requestIdRef.current) {
          setRefreshing(false);
          loadingMoreRef.current = false;
          setLoadingMore(false);
          setTabLoading(false);
        }
      }
    },
    [activeFilter, activeDiscountTab, appliedFilters, debouncedSearch, dispatch],
  );

  useFocusEffect(
    useCallback(() => {
      fetchQuotations(1, hasLoadedRef.current ? 'silent' : 'initial');
    }, [fetchQuotations]),
  );

  useFocusEffect(
    useCallback(() => {
      return () => {
        setAppliedFilters(DEFAULT_FILTERS);
      };
    }, []),
  );

  const handleRefresh = () => {
    fetchQuotations(1, 'refresh');
  };

  const handleLoadMore = () => {
    if (!pagination || loadingMoreRef.current || refreshing) return;
    if (pagination.current_page >= pagination.last_page) return;
    fetchQuotations(pagination.current_page + 1, 'more');
  };

  const handleCreateQuotation = () => {
    // TODO:
    // navigation.navigate('CreateQuotation');
  };

  const canShowEdit = (item: QuotationItem) =>
    canEditQuotations && canEditQuotationStatus(item);

  const handleEdit = (item: QuotationItem) => {
    setMenu(null);
    if (!canEditQuotations) {
      dispatch(
        showToast({
          message: 'You do not have permission to edit quotations.',
          type: 'error',
        }),
      );
      return;
    }
    if (!canEditQuotationStatus(item)) {
      dispatch(
        showToast({
          message: 'Approved quotations cannot be edited.',
          type: 'error',
        }),
      );
      return;
    }
    navigate('AddQuotation', { quotationId: item.id });
  };

  const parseEmails = (value?: unknown): string[] => {
    if (Array.isArray(value)) {
      return value
        .map(email => String(email).trim())
        .filter(Boolean);
    }

    if (typeof value === 'string') {
      return value
        .split(',')
        .map(email => email.trim())
        .filter(Boolean);
    }

    return [];
  };

  const openSendQuotationModal = (item: QuotationItem) => {
    setMenu(null);
    setSelectedQuotation(item);
    setToEmails(parseEmails(item.email));
    setCcEmails(parseEmails(item.cc));
    setEmailInput('');
    setEmailField('to');
    setSendModalType('quotation');
    setSendModalVisible(true);
  };

  const openSendInvoiceModal = (item: QuotationItem) => {
    setMenu(null);
    setSelectedQuotation(item);
    setToEmails(parseEmails(item.email));
    setCcEmails(parseEmails(item.cc));
    setEmailInput('');
    setEmailField('to');
    setSendModalType('invoice');
    setSendModalVisible(true);
  };

  const closeSendQuotationModal = () => {
    setSendModalVisible(false);
    setSelectedQuotation(null);
    setToEmails([]);
    setCcEmails([]);
    setEmailInput('');
    setEmailField('to');
    setEmailSuggestions([]);
    setSendModalType('quotation');
  };

  const addEmail = (email?: string) => {
    const value = (email ?? emailInput).trim().replace(/,$/, '').trim();

    if (!value) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(value)) {
      dispatch(
        showToast({
          message: 'Please enter a valid email address.',
          type: 'error',
        }),
      );
      return;
    }

    const currentEmails = emailField === 'to' ? toEmails : ccEmails;

    if (
      toEmails.includes(value) ||
      ccEmails.includes(value)
    ) {
      setEmailInput('');
      return;
    }

    if (emailField === 'to') {
      setToEmails([...currentEmails, value]);
    } else {
      setCcEmails([...currentEmails, value]);
    }

    setEmailInput('');
  };

  const removeEmail = (email: string, field: 'to' | 'cc') => {
    if (field === 'to') {
      setToEmails(prev => prev.filter(item => item !== email));
    } else {
      setCcEmails(prev => prev.filter(item => item !== email));
    }
  };

  const handleSendQuotation = async () => {
    if (!selectedQuotation) return;

    if (!toEmails.length) {
      dispatch(
        showToast({
          message: 'Please add at least one recipient email.',
          type: 'error',
        }),
      );
      return;
    }

    const payload: SendQuotationMailPayload = {
      quotation_id: Number(selectedQuotation.id),
      emails: toEmails.join(', '),
      cc: ccEmails.join(', '),
    };

    dispatch(showLoader({ transparent: true }));

    try {
      const response = await quotationsApi.sendQuotationMail(payload);

      dispatch(
        showToast({
          message:
            response.message ||
            (response.success
              ? 'Quotation sent successfully.'
              : 'Failed to send quotation.'),
          type: response.success ? 'success' : 'error',
        }),
      );

      if (response.success) {
        closeSendQuotationModal();
        fetchQuotations(1, 'silent');
      }
    } catch {
      dispatch(
        showToast({
          message: 'Failed to send quotation.',
          type: 'error',
        }),
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  const handleSendInvoice = async () => {
    if (!selectedQuotation) return;

    if (!toEmails.length) {
      dispatch(
        showToast({
          message: 'Please add at least one recipient email.',
          type: 'error',
        }),
      );
      return;
    }

    const payload: SendInvoiceMailPayload = {
      quotation_id: Number(selectedQuotation.id),
      emails: toEmails.join(', '),
      cc: ccEmails.join(', '),
    };

    dispatch(showLoader({ transparent: true }));

    try {
      const response = await quotationsApi.sendInvoiceMail(payload);

      dispatch(
        showToast({
          message:
            response.message ||
            (response.success
              ? 'Invoice sent successfully.'
              : 'Failed to send invoice.'),
          type: response.success ? 'success' : 'error',
        }),
      );

      if (response.success) {
        closeSendQuotationModal();
        fetchQuotations(1, 'silent');
      }
    } catch {
      dispatch(
        showToast({
          message: 'Failed to send invoice.',
          type: 'error',
        }),
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  const handleDownloadQuotation = async (item: QuotationItem) => {
    closeMenu();
    dispatch(showLoader({ transparent: true }));

    let downloadPath = '';

    try {
      const response = await quotationsApi.downloadQuotation(item.id);

      // Get the quotation URL from the API response
      const quotationUrl = response.data?.quotation_url;

      if (!response.success || !quotationUrl) {
        dispatch(
          showToast({
            message: response.message || 'Failed to generate quotation.',
            type: 'error',
          }),
        );
        return;
      }

      const fileName = `quotation-${item.id}.pdf`;

      if (Platform.OS === 'android') {
        if (Number(Platform.Version) <= 28) {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          );

          if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
            dispatch(
              showToast({
                message: 'Storage permission is required to save the quotation.',
                type: 'error',
              }),
            );
            return;
          }
        }

        downloadPath = await getUniqueFilePath(
          RNFS.DownloadDirectoryPath,
          fileName,
        );
      } else {
        downloadPath = await getUniqueFilePath(
          RNFS.DocumentDirectoryPath,
          fileName,
        );
      }

      const result = await RNFS.downloadFile({
        fromUrl: quotationUrl,
        toFile: downloadPath,
        headers: {
          Accept: 'application/pdf',
        },
      }).promise;

      if (result.statusCode >= 200 && result.statusCode < 300) {
        dispatch(
          showToast({
            message: `Quotation downloaded: ${fileName}`,
            type: 'success',
          }),
        );
      } else {
        await RNFS.unlink(downloadPath).catch(() => { });

        dispatch(
          showToast({
            message: `Quotation download failed (${result.statusCode}).`,
            type: 'error',
          }),
        );
      }
    } catch (error) {
      console.log('Quotation download error:', error);

      dispatch(
        showToast({
          message: 'Failed to download quotation.',
          type: 'error',
        }),
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  const handleDownloadInvoice = async (item: QuotationItem) => {
    closeMenu();
    dispatch(showLoader({ transparent: true }));
    let downloadPath = '';
    try {
      const response = await quotationsApi.downloadInvoice(item.id);
      const invoiceUrl = response.data?.invoice_url;
      if (!response.success || !invoiceUrl) {
        dispatch(
          showToast({
            message: response.message || 'Failed to generate invoice.',
            type: 'error',
          }),
        );
        return;
      }
      const downloadUrl = `${invoiceUrl.replace(/\/+$/, '')}/download`;
      const fileName = `invoice-${item.id}.pdf`;
      if (Platform.OS === 'android') {
        if (Number(Platform.Version) <= 28) {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          );

          if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
            dispatch(
              showToast({
                message: 'Storage permission is required to save the invoice.',
                type: 'error',
              }),
            );
            return;
          }
        }
        downloadPath = `${RNFS.DownloadDirectoryPath}/${fileName}`;
      } else {
        downloadPath = `${RNFS.DocumentDirectoryPath}/${fileName}`;
      }
      downloadPath = await getUniqueFilePath(RNFS.DownloadDirectoryPath, fileName);
      const result = await RNFS.downloadFile({
        fromUrl: downloadUrl,
        toFile: downloadPath,
        headers: {
          Accept: 'application/pdf',
        },
      }).promise;

      if (result.statusCode >= 200 && result.statusCode < 300) {
        dispatch(
          showToast({
            message: `Invoice downloaded: ${fileName}`,
            type: 'success',
          }),
        );
      } else {
        await RNFS.unlink(downloadPath).catch(() => { });

        dispatch(
          showToast({
            message: `Invoice download failed (${result.statusCode}).`,
            type: 'error',
          }),
        );
      }
    } catch (error) {
      console.log('Invoice download error:', error);

      dispatch(
        showToast({
          message: 'Failed to download invoice.',
          type: 'error',
        }),
      );
    } finally {
      dispatch(hideLoader());
    }
  };


  const closeMenu = () => setMenu(null);
  const menuItem = menu
    ? quotations.find(row => row.id === menu.id)
    : undefined;

  const closeDiscountRequestModal = () => {
    setDiscountRequestVisible(false);
    setDiscountRequestForm(null);
    setDiscountEmployees([]);
    setSelectedApproverId('');
    setRequestedDiscount('');
    setDiscountRemark('');
    setDiscountFormErrors({});
    setApproverDropdownOpen(false);
  };

  const openDiscountRequestModal = async (item: QuotationItem) => {
    closeMenu();
    dispatch(showLoader({ transparent: true }));

    try {
      const response = await quotationsApi.getDiscountRequestForm(item.id);
      if (!response.success || !response.data) {
        dispatch(
          showToast({
            message:
              response.message || 'Unable to load discount request form.',
            type: 'error',
          }),
        );
        return;
      }

      const formData = response.data;
      const employeeField = formData.form?.fields?.find(
        field => field.key === 'employee',
      );
      const discountField = formData.form?.fields?.find(
        field => field.key === 'requested_discount',
      );
      const remarkField = formData.form?.fields?.find(
        field => field.key === 'remark',
      );
      const employees =
        employeeField?.options?.length
          ? employeeField.options
          : formData.employees ?? [];

      setSelectedQuotation(item);
      setDiscountRequestForm(formData);
      setDiscountEmployees(employees);
      setSelectedApproverId(
        String(
          employeeField?.value ??
            formData.employee_id ??
            employees[0]?.value ??
            employees[0]?.id ??
            '',
        ),
      );
      setRequestedDiscount(
        discountField?.value != null && discountField.value !== ''
          ? String(discountField.value)
          : formData.requested_discount != null
            ? String(formData.requested_discount)
            : '',
      );
      setDiscountRemark(
        remarkField?.value != null ? String(remarkField.value) : '',
      );
      setDiscountFormErrors({});
      setApproverDropdownOpen(false);
      setDiscountRequestVisible(true);
    } catch {
      dispatch(
        showToast({
          message: 'Unable to load discount request form.',
          type: 'error',
        }),
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  const handleSubmitDiscountRequest = async () => {
    if (!selectedQuotation) return;

    const discountField = discountRequestForm?.form?.fields?.find(
      field => field.key === 'requested_discount',
    );
    const selectedEmployee = discountEmployees.find(
      item => String(item.value ?? item.id) === selectedApproverId,
    );
    const employeeName = selectedEmployee?.name?.trim() || '';
    const discountValue = Number(requestedDiscount);
    const minDiscount = Number(discountField?.min ?? 0);
    const maxDiscount = Number(discountField?.max ?? 100);
    const nextErrors: {
      employee?: string;
      requested_discount?: string;
    } = {};

    if (!employeeName) {
      nextErrors.employee = 'Please select an approver.';
    }
    if (
      requestedDiscount.trim() === '' ||
      Number.isNaN(discountValue)
    ) {
      nextErrors.requested_discount = 'Requested discount is required.';
    } else if (discountValue < minDiscount || discountValue > maxDiscount) {
      nextErrors.requested_discount = `Discount must be between ${minDiscount}% and ${maxDiscount}%.`;
    }

    if (Object.keys(nextErrors).length) {
      setDiscountFormErrors(nextErrors);
      return;
    }

    dispatch(showLoader({ transparent: true }));
    try {
      const response = await quotationsApi.submitDiscountRequest(
        selectedQuotation.id,
        {
          employee: employeeName,
          requested_discount: discountValue,
          remark: discountRemark.trim() || undefined,
        },
      );

      if (!response.success) {
        dispatch(
          showToast({
            message:
              response.message || 'Failed to send discount for approval.',
            type: 'error',
          }),
        );
        return;
      }

      dispatch(
        showToast({
          message:
            response.message || 'Discount sent for approval.',
          type: 'success',
        }),
      );
      closeDiscountRequestModal();
      fetchQuotations(1, 'silent');
    } catch {
      dispatch(
        showToast({
          message: 'Failed to send discount for approval.',
          type: 'error',
        }),
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  const handleMenu = (item: QuotationItem, event: any) => {
    if (menu?.id === item.id) {
      closeMenu();
      return;
    }
    const target = event?.currentTarget;
    if (typeof target?.measureInWindow === 'function') {
      target.measureInWindow(
        (x: number, y: number, width: number, height: number) => {
          setMenu({
            id: item.id,
            top: y + height,
            right: Math.max(Dimensions.get('window').width - x - width, 12),
          });
        },
      );
      return;
    }
    setMenu({
      id: item.id,
      top: event?.nativeEvent?.pageY ?? 80,
      right: 20,
    });
  };

  const renderStatusBadge = (
    status: string,
    index: number,
    isCustomer?: boolean,
  ) => {
    if (!status) return null;
    return (
      <View
        key={`${status}-${index}`}
        style={[
          styles.statusBadge,
          getStatusStyle(status),
          isCustomer && styles.customerStatusBadge,
        ]}
      >
        <Text style={styles.statusBadgeText}>{status.toUpperCase()}</Text>
      </View>
    );
  };

  const renderCustomerStatus = (label: string, status: string) => (
    <View style={styles.customerStatusCol}>
      <Text style={styles.customerStatusLabel}>{label}</Text>
      {renderStatusBadge(status || 'pending', 0, true)}
    </View>
  );

  const renderQuotationItem = ({
    item,
  }: {
    item: QuotationItem;
  }) => {
    const isCustomerTab = activeFilter === 'Customer Status';
    const serviceMeta = [
      item.licenses !== '-' ? `${item.licenses} Licenses` : '',
      item.period !== '-' ? item.period : '',
      item.amount !== '-' ? item.amount : '',
      item.discount,
    ]
      .filter(Boolean)
      .join('  |  ');

    return (
      <Pressable
        style={styles.quotationCard}
        onPress={() => navigate('QuotationDetail', { quotationId: item.id })}
      >
        <View style={styles.cardHeader}>
          <View style={styles.customerInfo}>
            <Text style={styles.customerName}>{item.name}</Text>
            <Text style={styles.companyName}>{item.company}</Text>
          </View>

          <Pressable
            hitSlop={10}
            onPress={event => handleMenu(item, event)}
            style={styles.menuButton}
          >
            <Icon
              family="Feather"
              name="more-vertical"
              size={20}
              color="#6E747D"
            />
          </Pressable>
        </View>

        <View style={styles.metaRow}>
          <View style={styles.quotationNumberContainer}>
            <Text style={styles.quotationNumber}>{item.quotationNo}</Text>
          </View>

          {!isCustomerTab && (
            <View style={styles.statusRow}>
              {renderStatusBadge(item.status, 0)}
            </View>
          )}
        </View>

        <View style={styles.divider} />

        <View style={styles.serviceRow}>
          <View style={styles.serviceIcon}>
            <View style={styles.serviceIconGrid}>
              <View style={[styles.serviceIconCell, styles.serviceIconBlue]} />
              <View style={[styles.serviceIconCell, styles.serviceIconRed]} />
              <View style={[styles.serviceIconCell, styles.serviceIconGreen]} />
              <View style={[styles.serviceIconCell, styles.serviceIconYellow]} />
            </View>
          </View>

          <View style={styles.serviceInfo}>
            <Text style={styles.serviceName} numberOfLines={1}>
              {item.serviceName}
            </Text>
            {!!serviceMeta && (
              <Text style={styles.serviceMeta} numberOfLines={2}>
                {serviceMeta}
              </Text>
            )}
          </View>
        </View>

        <View
          style={[
            styles.createdByRow,
            isCustomerTab && styles.createdByRowCustomer,
          ]}
        >
          <View style={styles.createdByContainer}>
            <ProfileIcon width={15} height={15} />
            <Text style={styles.createdByText} numberOfLines={1}>
              Created by: {item.createdBy}
            </Text>
          </View>

          {isCustomerTab && (
            <View style={styles.customerStatusGroup}>
              {renderCustomerStatus('Quotation', item.status)}
              {renderCustomerStatus('Invoice', item.invoiceStatus)}
            </View>
          )}
        </View>

        {!isCustomerTab && (
          <View style={styles.actionRow}>
            {canShowEdit(item) ? (
              <Pressable
                style={({ pressed }) => [
                  styles.editButton,
                  { opacity: pressed ? 0.8 : 1 },
                ]}
                onPress={() => handleEdit(item)}
              >
                <Text style={styles.editButtonText}>Edit</Text>
              </Pressable>
            ) : null}

            {item.quotationStatus.toLowerCase() === 'approved' ? (
              showSendInvoice ? (
                <Pressable
                  style={({ pressed }) => [
                    styles.sendButton,
                    {
                      opacity: isSendInvoiceDisabled
                        ? 0.45
                        : pressed
                          ? 0.8
                          : 1,
                    },
                  ]}
                  disabled={isSendInvoiceDisabled}
                  onPress={() => {
                    if (isSendInvoiceDisabled) return;
                    openSendInvoiceModal(item);
                  }}
                >
                  <Text style={styles.sendButtonText}>Send Invoice</Text>
                </Pressable>
              ) : null
            ) : (
              <Pressable
                style={({ pressed }) => [
                  styles.sendButton,
                  { opacity: pressed ? 0.8 : 1 },
                ]}
                onPress={() => openSendQuotationModal(item)}
              >
                <Text style={styles.sendButtonText}>Send Quotation</Text>
              </Pressable>
            )}
          </View>
        )}
      </Pressable>
    );
  };

  return (
    <SafeAreaView
      style={styles.screen}
      edges={['top']}
    >
      {/* Header - Fixed */}
      <Header
        title="Quotations"
        rightActions={
          <View style={styles.headerActions}>
            {canViewDiscountApproval ? (
              <Pressable
                style={({ pressed }) => [
                  styles.headerIconButton,
                  { opacity: pressed ? 0.5 : 1 },
                ]}
                onPress={() => navigate('DiscountApproval', {})}
                accessibilityRole="button"
                accessibilityLabel="Discount Approval"
              >
                {/* <Icon
                  family="MaterialCommunityIcons"
                  name="file-percent-outline"
                  size={26}
                  color="#30343B"
                /> */}
                <BagePercentIcon width={26} height={26} />
              </Pressable>
            ) : null}
            {canViewCrmDeals ? (
              <Pressable
                style={({ pressed }) => [
                  styles.headerIconButton,
                  { opacity: pressed ? 0.5 : 1 },
                ]}
                onPress={() => navigate('CrmDeals', {})}
                accessibilityRole="button"
                accessibilityLabel="CRM Deals"
              >
                <HandshakeIcon width={24} height={24} />
              </Pressable>
            ) : null}
          </View>
        }
      />

      <View style={styles.headerShadow} />

      <View style={styles.content}>
        <FlatList
          data={tabLoading ? [] : quotations}
          keyExtractor={item => item.id}
          renderItem={renderQuotationItem}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.listContent}
          style={styles.quotationList}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          ListFooterComponent={
            loadingMore ? (
              <ActivityIndicator
                size="small"
                color={COLORS.PRIMARY}
                style={styles.footerLoader}
              />
            ) : null
          }
          ListHeaderComponent={
            <View>
              {/* Search */}
              <View style={styles.searchRow}>
                <View style={styles.searchContainer}>
                  <Icon
                    family="Feather"
                    name="search"
                    size={21}
                    color="#777E87"
                  />

                  <TextInput
                    value={searchText}
                    onChangeText={setSearchText}
                    placeholder="Quick Search..."
                    placeholderTextColor="#9AA9BF"
                    style={styles.searchInput}
                  />
                </View>

                <Pressable
                  style={({ pressed }) => [
                    styles.filterButton,
                    { opacity: pressed ? 0.7 : 1 },
                  ]}
                  onPress={() => setFilterVisible(true)}
                  accessibilityRole="button"
                  accessibilityLabel="Open filters"
                >
                  <FilterIcon width={20} height={20} />
                </Pressable>
              </View>

              {/* Create Quotation Banner */}
              <View style={styles.quotationCardBanner}>
                {/* Background decorative pattern */}
                <ShapesBgIcon
                  style={styles.quotationPatternBg}
                />

                <View style={styles.quotationCardContent}>
                  {/* Icon + Text */}
                  <View style={styles.quotationTopRow}>
                    <View style={styles.quotationIconTile}>
                      <Icon
                        family="Feather"
                        name="file-text"
                        size={24}
                        color="#0561B9"
                      />
                    </View>

                    <View style={styles.quotationTextWrap}>
                      <Text style={styles.quotationTitle}>
                        Create New Quotation
                      </Text>

                      <Text style={styles.quotationSubtitle}>
                        Add quotation details and share pricing
                        {'\n'}
                        with the customer.
                      </Text>
                    </View>
                  </View>

                  {/* Add Quotation Button */}
                  {canAddQuotations ? (
                    <Pressable
                      style={({ pressed }) => [
                        styles.quotationCtaButton,
                        {
                          opacity: pressed ? 0.7 : 1,
                        },
                      ]}
                      onPress={() => {
                        navigate('AddQuotation', {});
                      }}
                      accessibilityRole="button"
                      accessibilityLabel="Add Quotation"
                    >
                      <Text
                        style={styles.quotationCtaButtonText}>
                        Add Quotation
                      </Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>

              {/* Filters */}
              <View style={styles.filterTabs}>
                {visibleFilters.map(filter => {
                  const active = activeFilter === filter;

                  return (
                    <Pressable
                      key={filter}
                      onPress={() => {
                        setTabLoading(true);
                        setActiveFilter(filter);
                      }}
                      style={[
                        styles.filterTab,
                        active &&
                        styles.activeFilterTab,
                      ]}
                    >
                      <Text
                        style={[
                          styles.filterTabText,
                          active &&
                          styles.activeFilterTabText,
                        ]}
                        numberOfLines={1}
                      >
                        {filter}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              {/* Discount Status Tabs */}
              {canViewDiscountStatus && activeFilter === 'Discount Status' && (
                <View style={styles.discountTabsContainer}>
                  {DISCOUNT_TABS.map(tab => {
                    const active = activeDiscountTab === tab.key;
                    const count = discountStatusCounts[tab.key];

                    return (
                      <Pressable
                        key={tab.key}
                        onPress={() => {
                          setTabLoading(true);
                          setActiveDiscountTab(tab.key);
                        }}
                        style={[
                          styles.discountTab,
                          active && styles.activeDiscountTab,
                        ]}
                      >
                        <Text
                          style={[
                            styles.discountTabText,
                            active && styles.activeDiscountTabText,
                          ]}
                          numberOfLines={1}
                        >
                          {tab.label} ({count})
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>
          }
          ListEmptyComponent={
            tabLoading ? (
              <ActivityIndicator
                size="large"
                color={COLORS.PRIMARY}
                style={{ marginTop: 30 }}
              />
            ) : hasLoaded ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>
                  No quotations found
                </Text>
              </View>
            ) : null
          }
        />

        {filterVisible ? (
          <FilterOptionsModal
            visible={filterVisible}
            onClose={() => setFilterVisible(false)}
            value={appliedFilters}
            dateTypeOptions={DATE_TYPE_OPTIONS}
            statusOptions={STATUS_OPTIONS}
            statusLabel="Status"
            sheetName="quotations-filter-options"
            snapPoints={['70%']}
            onApply={setAppliedFilters}
          />
        ) : null}
      </View>

      {/* <Modal
        visible={!!menu}
        transparent
        animationType="fade"
        onRequestClose={closeMenu}
      >
        <Pressable style={styles.menuOverlay} onPress={closeMenu}>
          <Pressable
            style={[
              styles.dropdownMenu,
              menu ? { top: menu.top, right: menu.right } : null,
            ]}
            onPress={() => {}}
          >
            {menuItem && canShowEdit(menuItem) ? (
              <Pressable
                style={styles.dropdownItem}
                onPress={() => handleEdit(menuItem)}
              >
                <Icon family="Feather" name="edit-2" size={15} color="#555D68" />
                <Text style={styles.dropdownText}>Edit</Text>
              </Pressable>
            ) : null}
            <Pressable
              style={styles.dropdownItem}
              onPress={() => {
                if (menuItem) handleSendQuotation(menuItem);
              }}
            >
              <Icon family="Feather" name="send" size={15} color="#555D68" />
              <Text style={styles.dropdownText}>Send Quotation</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal> */}
      <Modal
        visible={!!menu}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={closeMenu}
      >
        <Pressable style={styles.menuOverlay} onPress={closeMenu}>
          <Pressable
            style={[
              styles.dropdownMenu,
              menu ? { top: menu.top, right: menu.right } : null,
            ]}
            onPress={() => { }}
          >
            {/* Quotation section */}
            <Text style={styles.menuSectionTitle}>Quotation</Text>

            <View style={styles.menuGrid}>
              <Pressable
                style={styles.menuOption}
                onPress={() => {
                  if (!menuItem) return;
                  closeMenu();
                  navigate('QuotationDetail', {
                    quotationId: menuItem.id,
                  });
                }}
              >
                <Icon
                  family="Feather"
                  name="eye"
                  size={19}
                  color="#687386"
                />
                <Text style={styles.menuOptionText}>View</Text>
              </Pressable>

              <Pressable
                style={styles.menuOption}
                onPress={() => {
                  if (!menuItem) return;
                  closeMenu();
                  navigate('QuotationHistory', {
                    quotationId: menuItem.id,
                  });
                }}
              >
                <Icon
                  family="Feather"
                  name="clock"
                  size={19}
                  color="#687386"
                />
                <Text style={styles.menuOptionText}>History</Text>
              </Pressable>

              <Pressable
                style={styles.menuOption}
                onPress={() => {
                  if (!menuItem) return;
                  closeMenu();
                  handleDownloadQuotation(menuItem);
                }}
              >
                <Icon
                  family="Feather"
                  name="download"
                  size={19}
                  color="#687386"
                />
                <Text style={styles.menuOptionText}>Download</Text>
              </Pressable>

              <Pressable
                style={styles.menuOption}
                onPress={() => {
                  if (menuItem) {
                    openSendQuotationModal(menuItem);
                  }
                }}
              >
                <Icon
                  family="Feather"
                  name="mail"
                  size={19}
                  color="#687386"
                />
                <Text style={styles.menuOptionText}>Send</Text>
              </Pressable>
            </View>

            {menuItem && canRequestMoreDiscount(menuItem) ? (
              <Pressable
                style={({ pressed }) => [
                  styles.discountRequestMenuButton,
                  { opacity: pressed ? 0.85 : 1 },
                ]}
                onPress={() => openDiscountRequestModal(menuItem)}
              >
                <Icon
                  family="Feather"
                  name="corner-up-right"
                  size={16}
                  color={COLORS.WHITE}
                />
                <Text style={styles.discountRequestMenuButtonText}>
                  Send for more discount
                </Text>
              </Pressable>
            ) : null}

            {/* Invoice section */}
            {/* Invoice section - visible only for approved quotations */}
            {menuItem?.quotationStatus?.toLowerCase() === 'approved' && (
              <>
                <Text style={styles.menuSectionTitle}>Invoice</Text>

                <View style={styles.menuGrid}>
                  <Pressable
                    style={styles.menuOption}
                    onPress={() => {
                      if (!menuItem) return;
                      closeMenu();

                      handleDownloadInvoice(menuItem);
                    }}
                  >
                    <Icon
                      family="Feather"
                      name="download"
                      size={19}
                      color="#687386"
                    />
                    <Text style={styles.menuOptionText}>Download</Text>
                  </Pressable>

                  {showSendInvoice ? (
                    <Pressable
                      style={[
                        styles.menuOption,
                        isSendInvoiceDisabled && { opacity: 0.45 },
                      ]}
                      disabled={isSendInvoiceDisabled}
                      onPress={() => {
                        if (!menuItem || isSendInvoiceDisabled) return;
                        closeMenu();
                        openSendInvoiceModal(menuItem);
                      }}
                    >
                      <Icon
                        family="Feather"
                        name="mail"
                        size={19}
                        color="#687386"
                      />
                      <Text style={styles.menuOptionText}>Email</Text>
                    </Pressable>
                  ) : null}
                </View>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={discountRequestVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={closeDiscountRequestModal}
      >
        <Pressable
          style={styles.discountRequestOverlay}
          onPress={closeDiscountRequestModal}
        >
          <Pressable
            style={styles.discountRequestCard}
            onPress={() => undefined}
          >
            <View style={styles.discountRequestHeader}>
              <Text style={styles.discountRequestTitle}>
                {discountRequestForm?.form?.title || 'SEND FOR MORE DISCOUNT'}
              </Text>
              <Pressable
                style={styles.discountRequestCloseButton}
                onPress={closeDiscountRequestModal}
                hitSlop={10}
              >
                <Icon family="Feather" name="x" size={18} color="#64748B" />
              </Pressable>
            </View>

            <View style={styles.discountRequestRow}>
              <View style={styles.discountRequestField}>
                <Text style={styles.discountRequestLabel}>
                  {discountRequestForm?.form?.fields?.find(
                    field => field.key === 'employee',
                  )?.label || 'Employee'}
                </Text>
                <Pressable
                  style={styles.discountRequestSelect}
                  onPress={() => setApproverDropdownOpen(prev => !prev)}
                >
                  <Text
                    style={[
                      styles.discountRequestSelectText,
                      !selectedApproverId &&
                        styles.discountRequestPlaceholder,
                    ]}
                    numberOfLines={1}
                  >
                    {discountEmployees.find(
                      item =>
                        String(item.value ?? item.id) === selectedApproverId,
                    )?.name || 'Select'}
                  </Text>
                  <Icon
                    family="Feather"
                    name="chevron-down"
                    size={16}
                    color="#9AA9BF"
                  />
                </Pressable>
                {approverDropdownOpen ? (
                  <View style={styles.discountRequestOptions}>
                    {discountEmployees.map(item => (
                      <Pressable
                        key={String(item.value ?? item.id)}
                        style={styles.discountRequestOption}
                        onPress={() => {
                          setSelectedApproverId(
                            String(item.value ?? item.id),
                          );
                          setApproverDropdownOpen(false);
                          setDiscountFormErrors(prev => ({
                            ...prev,
                            employee: undefined,
                          }));
                        }}
                      >
                        <Text style={styles.discountRequestOptionText}>
                          {item.label || item.name}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                ) : null}
                {discountFormErrors.employee ? (
                  <Text style={styles.discountRequestError}>
                    {discountFormErrors.employee}
                  </Text>
                ) : null}
              </View>

              <View style={styles.discountRequestField}>
                <Text style={styles.discountRequestLabel}>
                  {discountRequestForm?.form?.fields?.find(
                    field => field.key === 'requested_discount',
                  )?.label || 'Requested Discount (%)'}
                </Text>
                <TextInput
                  value={requestedDiscount}
                  onChangeText={value => {
                    const cleaned = value.replace(/[^0-9.]/g, '');
                    setRequestedDiscount(cleaned);
                    setDiscountFormErrors(prev => ({
                      ...prev,
                      requested_discount: undefined,
                    }));
                  }}
                  keyboardType="decimal-pad"
                  placeholder="0"
                  placeholderTextColor="#94A3B8"
                  style={styles.discountRequestInput}
                />
                <Text style={styles.discountRequestHint}>
                  {`Allowed discount: ${
                    discountRequestForm?.allowed_discount ??
                    discountRequestForm?.max_discount ??
                    0
                  }%—${
                    discountRequestForm?.form?.fields?.find(
                      field => field.key === 'requested_discount',
                    )?.max ?? 100
                  }%`}
                </Text>
                {discountFormErrors.requested_discount ? (
                  <Text style={styles.discountRequestError}>
                    {discountFormErrors.requested_discount}
                  </Text>
                ) : null}
              </View>
            </View>

            <Text style={styles.discountRequestLabel}>
              {discountRequestForm?.form?.fields?.find(
                field => field.key === 'remark',
              )?.label || 'Remark'}
            </Text>
            <TextInput
              value={discountRemark}
              onChangeText={setDiscountRemark}
              placeholder="Enter remark"
              placeholderTextColor="#94A3B8"
              multiline
              style={styles.discountRequestTextArea}
            />

            <Pressable
              style={({ pressed }) => [
                styles.discountRequestSubmitButton,
                { opacity: pressed ? 0.85 : 1 },
              ]}
              onPress={handleSubmitDiscountRequest}
            >
              <Text style={styles.discountRequestSubmitText}>Submit</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={sendModalVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={closeSendQuotationModal}>
        <Pressable
          style={styles.sendModalOverlay}
          onPress={closeSendQuotationModal}>
          <Pressable
            style={styles.sendModalContainer}
            onPress={() => { }}>
            <View style={styles.sendModalHeader}>
              <Text style={styles.sendModalTitle}>
                {sendModalType === 'invoice' ? 'Send Invoice' : 'Send Quotation'}
              </Text>              
              <Pressable onPress={closeSendQuotationModal} style={styles.sendModalCloseButton}>
                <Icon
                  family="Feather"
                  name="x"
                  size={23}
                  color="#30343B"
                />
              </Pressable>
            </View>

            {/* To */}
            <View style={styles.emailRow}>
              <Text style={styles.emailLabel}>To</Text>
              <View style={styles.emailContent}>
                <View style={styles.emailChips}>
                  {toEmails.map(email => (
                    <View key={email} style={styles.emailChip}>
                      <Text style={styles.emailChipText}>{email}</Text>
                      <Pressable onPress={() => removeEmail(email, 'to')}>
                        <Text style={styles.emailRemove}>×</Text>
                      </Pressable>
                    </View>
                  ))}
                </View>
                <TextInput
                  value={emailField === 'to' ? emailInput : ''}
                  onFocus={() => {
                    setEmailField('to');
                    setEmailInput('');
                  }}
                  onChangeText={setEmailInput}
                  onSubmitEditing={() => addEmail()}
                  placeholder="Add another email"
                  placeholderTextColor="#9299A3"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  returnKeyType="done"
                  style={styles.emailInput}
                />
              </View>
            </View>

            {/* CC */}
            <View style={styles.emailRow}>
              <Text style={styles.emailLabel}>Cc</Text>
              <View style={styles.emailContent}>
                <View style={styles.emailChips}>
                  {ccEmails.map(email => (
                    <View key={email} style={styles.emailChip}>
                      <Text style={styles.emailChipText}>{email}</Text>
                      <Pressable onPress={() => removeEmail(email, 'cc')}>
                        <Text style={styles.emailRemove}>×</Text>
                      </Pressable>
                    </View>
                  ))}
                </View>
                <TextInput
                  value={emailField === 'cc' ? emailInput : ''}
                  onFocus={() => {
                    setEmailField('cc');
                    setEmailInput('');
                  }}
                  onChangeText={setEmailInput}
                  onSubmitEditing={() => addEmail()}
                  placeholder="Add CC email"
                  placeholderTextColor="#9299A3"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  returnKeyType="done"
                  style={styles.emailInput}
                />
              </View>
            </View>

            {/* Internal Team */}
            {/* Internal Team Suggestions */}
            {filteredEmailSuggestions.length > 0 && (
              <View>
                <Text style={styles.internalTeamTitle}>INTERNAL TEAM</Text>

                <View style={styles.emailSuggestions}>
                  {filteredEmailSuggestions.map(suggestion => (
                    <Pressable
                      key={suggestion.email}
                      style={styles.emailSuggestion}
                      onPress={() =>
                        handleSelectEmailSuggestion(suggestion.email)
                      }
                    >
                      <Text style={styles.emailSuggestionText}>
                        {suggestion.label || suggestion.email}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}

            <Text style={styles.emailHint}>
              Type an email and press Enter. Use CC for team manager and internal staff.
            </Text>

            <Pressable
              style={styles.sendModalButton}
              onPress={() => {
                if (emailInput.trim()) {
                  addEmail();
                  return;
                }

                if (sendModalType === 'invoice') {
                  handleSendInvoice();
                } else {
                  handleSendQuotation();
                }
              }}>
              <Text style={styles.sendModalButtonText}>
                {sendModalType === 'invoice' ? 'Send Invoice' : 'Send Quotation'}
              </Text>            
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

    </SafeAreaView>
  );
}