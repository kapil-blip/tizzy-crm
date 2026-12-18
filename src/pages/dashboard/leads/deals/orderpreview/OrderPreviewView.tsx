import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRoute } from '@react-navigation/native';

import BottomSheetSelect from '../../../../../components/BottomSheetSelect';
import DatePicker, { toApiDate } from '../../../../../components/DatePicker';
import Header from '../../../../../components/Header';
import Icon from '../../../../../components/Icon';
import PdfViewer from '../../../../../components/PdfViewer';
import { goBack } from '../../../../../navigation/NavigationService';
import { dealsApi } from '../../../../../services';
import type { DealDetailData } from '../../../../../services';
import { useAppDispatch, useAppSelector } from '../../../../../store/hooks';
import {
  hideLoader,
  showLoader,
  showToast,
} from '../../../../../store/slices/viewSlice';
import { RootState } from '../../../../../store/store';
import {
  formatDate,
  hasModuleAccess,
  hasPermission,
  textOrFallback,
} from '../../../../../utils/Utils';
import styles from './OrderPreviewStyle';
import { useSelector } from 'react-redux';

type PaymentStatusOption = { value: string; label: string };

const FALLBACK_PAYMENT_STATUSES: PaymentStatusOption[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'paid', label: 'Paid' },
  { value: 'refunded', label: 'Refunded' },
];

const normalizePaymentStatus = (value?: string | null) =>
  value?.trim().toLowerCase().replace(/\s+/g, '_') || '';

const formatPaymentStatusLabel = (value: string) => {
  if (!value) return 'Select';
  return value
    .split('_')
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
};

const normalizeRoleKey = (value?: string | null) =>
  (value || '').trim().toLowerCase().replace(/\s+/g, '_');

const getUserRoleLabel = (user?: {
  role?: string | null;
  designation?: string | { id?: number; name?: string } | null;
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

/** Matches CRM designation list: Account Manager, Admin, BDE, Sales Executive, Sales Manager */
const isAccountManager = (user?: {
  role?: string | null;
  designation?: string | { id?: number; name?: string } | null;
} | null) => {
  const key = normalizeRoleKey(getUserRoleLabel(user));
  return key === 'account_manager' || key === 'accountmanager';
};

const formatAmount = (value?: number | null) => {
  if (value == null || Number.isNaN(Number(value))) return '-';
  return `₹${Number(value).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const apiDateToDisplay = (value?: string | null) => {
  if (!value) return '';
  const match = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return value;
  return `${match[3]}/${match[2]}/${match[1]}`;
};

const formatPoMode = (value?: string | null) => {
  if (!value) return '-';
  return value.charAt(0).toUpperCase() + value.slice(1);
};

export default function OrderPreviewView() {
  const route = useRoute<any>();
  const dealId = route.params?.dealId as string | number | undefined;
  const dispatch = useAppDispatch();
  const permissions = useAppSelector(state => state.auth.permissions);
  const user = useAppSelector(state => state.auth.user);
  const canViewCrmDeals = hasModuleAccess(permissions, 'crm_deals');
  const canAddCrmDeals = hasPermission(permissions, 'crm_deals', 'add');
  const canEditCrmDeals = hasPermission(permissions, 'crm_deals', 'edit');
  const canManageDealActions = canAddCrmDeals || canEditCrmDeals;
  const canUpdatePaymentStatus = isAccountManager(user);
  const [data, setData] = useState<DealDetailData | null>(null);
  const [startDate, setStartDate] = useState('');
  const [billingCycle, setBillingCycle] = useState('Yearly');
  const [poMode, setPoMode] = useState<'generate' | 'upload'>('generate');
  const [poNumber, setPoNumber] = useState('');
  const [poDate, setPoDate] = useState('');
  const [datePicker, setDatePicker] = useState<'start' | 'po' | null>(null);
  const [cyclePickerVisible, setCyclePickerVisible] = useState(false);
  const [paymentStatusPickerVisible, setPaymentStatusPickerVisible] =
    useState(false);
  const [paymentStatus, setPaymentStatus] = useState('');
  const requestIdRef = useRef(0);
  const hasLoadedRef = useRef(false);
  const [quotationVisible, setQuotationVisible] = useState(false);
  const [quotationPdfUrl, setQuotationPdfUrl] = useState('');
  const authToken = useSelector((state: RootState) => state.auth.token);
  const [pdfTitle, setPdfTitle] = useState('View PDF');


  const applyDetail = useCallback((detail: DealDetailData) => {
    setData(detail);
    setStartDate(apiDateToDisplay(detail.default_start));
    setBillingCycle(detail.default_cycle?.trim() || 'Yearly');
    setPoNumber(detail.po?.po_number?.trim() || '');
    setPoDate(apiDateToDisplay(detail.po?.po_date));
    setPaymentStatus(normalizePaymentStatus(detail.deal?.payment_status));
    if (detail.po?.po_mode === 'upload') {
      setPoMode('upload');
    } else {
      setPoMode('generate');
    }
    hasLoadedRef.current = true;
  }, []);

  const handleViewQuotation = () => {
    // const pdfUrl = data?.links?.quotation_pdf_url;

    // if (!pdfUrl) {
    //   dispatch(
    //     showToast({
    //       message: 'Quotation PDF link unavailable.',
    //       type: 'error',
    //     }),
    //   );
    //   return;
    // }

    // setQuotationPdfUrl(pdfUrl);
    // setQuotationVisible(true);
    handleViewPdf(data?.links?.quotation_pdf_url, 'View Quotation');

  };

  const fetchDeal = useCallback(
    async (mode: 'initial' | 'silent') => {
      if (dealId == null || dealId === '') return;
      const requestId = ++requestIdRef.current;

      if (mode === 'initial') {
        dispatch(showLoader({ transparent: true }));
      }

      try {
        const response = await dealsApi.getDealDetail(dealId);
        if (requestId !== requestIdRef.current) return;

        if (response.success && response.data) {
          applyDetail(response.data);
        } else {
          dispatch(
            showToast({
              message: response.message || 'Unable to fetch order preview.',
              type: 'error',
            }),
          );
        }
      } catch {
        if (requestId === requestIdRef.current) {
          dispatch(
            showToast({
              message: 'Something went wrong while fetching order preview.',
              type: 'error',
            }),
          );
        }
      } finally {
        if (mode === 'initial') dispatch(hideLoader());
      }
    },
    [applyDetail, dealId, dispatch],
  );

  useEffect(() => {
    if (!canViewCrmDeals) {
      dispatch(
        showToast({
          message: 'You do not have permission to view deals.',
          type: 'error',
        }),
      );
      goBack();
    }
  }, [canViewCrmDeals, dispatch]);

  const handleActivate = async () => {
    if (!canManageDealActions) {
      dispatch(
        showToast({
          message: 'You do not have permission to activate deals.',
          type: 'error',
        }),
      );
      return;
    }
    if (dealId == null || dealId === '') return;

    const apiStartDate = toApiDate(startDate);
    if (!apiStartDate) {
      dispatch(
        showToast({
          message: 'Please select a start date.',
          type: 'error',
        }),
      );
      return;
    }
    if (!billingCycle.trim()) {
      dispatch(
        showToast({
          message: 'Please select a billing cycle.',
          type: 'error',
        }),
      );
      return;
    }

    dispatch(showLoader({ transparent: true }));
    try {
      const response = await dealsApi.activateDeal(dealId, {
        start_date: apiStartDate,
        billing_cycle: billingCycle.trim(),
      });

      dispatch(
        showToast({
          message:
            response.message ||
            (response.success
              ? 'Order activated successfully.'
              : 'Unable to activate order.'),
          type: response.success ? 'success' : 'error',
        }),
      );

      if (response.success && response.data) {
        applyDetail(response.data);
      }
    } catch {
      dispatch(
        showToast({
          message: 'Something went wrong while activating order.',
          type: 'error',
        }),
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchDeal(hasLoadedRef.current ? 'silent' : 'initial');
    }, [fetchDeal]),
  );

  useEffect(() => {
    hasLoadedRef.current = false;
  }, [dealId]);

  const deal = data?.deal;
  const savedPaymentStatus = normalizePaymentStatus(
    deal?.payment_status || deal?.payment_status_label,
  );
  const isPaymentRefunded = savedPaymentStatus === 'refunded';
  const canEditPaymentStatus = canUpdatePaymentStatus && !isPaymentRefunded;
  const order = data?.order;
  const totals = data?.totals;
  const items = data?.items ?? [];
  const journey = data?.po_journey ?? [];
  const cycles = data?.billing_cycle_options ?? [
    'Monthly',
    'Quarterly',
    'Half Yearly',
    'Yearly',
    '3 Yearly',
  ];

  const paymentStatusOptions = useMemo(() => {
    const fromApi = (data?.invoice_send_options?.payment_statuses ?? [])
      .map(item => {
        const value = normalizePaymentStatus(
          item.value != null ? String(item.value) : item.label,
        );
        if (!value) return null;
        return {
          value,
          label: item.label?.trim() || formatPaymentStatusLabel(value),
        };
      })
      .filter((item): item is PaymentStatusOption => !!item);

    return fromApi.length ? fromApi : FALLBACK_PAYMENT_STATUSES;
  }, [data?.invoice_send_options?.payment_statuses]);

  const billingCycleSelectOptions = useMemo(
    () => cycles.map(cycle => ({ id: cycle, label: cycle })),
    [cycles],
  );

  const paymentStatusSelectOptions = useMemo(
    () =>
      paymentStatusOptions.map(option => ({
        id: option.value,
        label: option.label,
      })),
    [paymentStatusOptions],
  );

  const selectedPaymentStatusLabel =
    paymentStatusOptions.find(item => item.value === paymentStatus)?.label ||
    deal?.payment_status_label?.trim() ||
    formatPaymentStatusLabel(paymentStatus) ||
    'Select';

  const orderNo = order?.order_no?.trim() || 'Preview';
  const isActivated =
    !!(data?.activated ?? deal?.activated) ||
    (order?.status || deal?.status || '').toLowerCase() === 'active';
  const canActivate =
    canManageDealActions &&
    !isActivated &&
    (data?.can_activate ?? deal?.can_activate ?? false);
  const actionLabel = data?.action_label || deal?.action_label || 'Activate';
  const statusLabel = order?.status_label || deal?.status_label || '';
  const poUrl = data?.links?.view_po || data?.po?.po_url;
  const isPoGenerated = data?.po?.po_mode === 'generated';

  const handleUpdatePaymentStatus = async () => {
    if (!canUpdatePaymentStatus) {
      dispatch(
        showToast({
          message: 'Only Account Manager can update payment status.',
          type: 'error',
        }),
      );
      return;
    }
    if (isPaymentRefunded) {
      dispatch(
        showToast({
          message: 'Refunded payment status cannot be updated.',
          type: 'error',
        }),
      );
      return;
    }
    if (dealId == null || dealId === '') return;

    if (!paymentStatus) {
      dispatch(
        showToast({
          message: 'Please select a payment status.',
          type: 'error',
        }),
      );
      return;
    }

    dispatch(showLoader({ transparent: true }));
    try {
      const response = await dealsApi.updatePaymentStatus({
        deal_id: dealId,
        payment_status: paymentStatus,
      });

      if (response.success) {
        dispatch(
          showToast({
            message: response.message || 'Payment status updated successfully.',
            type: 'success',
          }),
        );
        if (response.data?.deal) {
          applyDetail(response.data);
        } else {
          await fetchDeal('silent');
        }
      } else {
        dispatch(
          showToast({
            message: response.message || 'Unable to update payment status.',
            type: 'error',
          }),
        );
      }
    } catch {
      dispatch(
        showToast({
          message: 'Something went wrong while updating payment status.',
          type: 'error',
        }),
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  const summaryItems = [
    { label: 'Order Type', value: textOrFallback(deal?.deal_type_label) },
    { label: 'Plan', value: textOrFallback(deal?.plan_name || order?.plan_name) },
    { label: 'Domain', value: textOrFallback(deal?.domain_name || order?.domain_name) },
    { label: 'Order', value: `#${orderNo}` },
    { label: 'Type', value: textOrFallback(deal?.deal_type) },
    {
      label: 'Billing Cycle',
      value: textOrFallback(order?.period || billingCycle),
    },
    {
      label: 'Start Date',
      value: textOrFallback(
        startDate || apiDateToDisplay(data?.default_start) || null,
      ),
    },
    {
      label: 'Next Renewal',
      value: formatDate(deal?.renewal_date || order?.renewal_date),
    },
    {
      label: 'Amount',
      value: formatAmount(order?.total_amount ?? totals?.grand_total),
    },
    {
      label: 'Employee',
      value: textOrFallback(order?.employee || deal?.assigned_to),
    },
  ];

  const handleViewPdf = (
    pdfUrl?: string | null,
    title: string = 'PDF Preview',
  ) => {
    if (!pdfUrl) {
      dispatch(
        showToast({
          message: `${title} link unavailable.`,
          type: 'error',
        }),
      );
      return;
    }
    setQuotationPdfUrl(pdfUrl);
    setPdfTitle(title);
    setQuotationVisible(true);
  };

  const handleGeneratePO = async () => {
    if (!canManageDealActions) {
      dispatch(
        showToast({
          message: 'You do not have permission to generate PO.',
          type: 'error',
        }),
      );
      return;
    }
    if (dealId == null || dealId === '') return;

    const apiPoDate = toApiDate(poDate);

    if (!apiPoDate) {
      dispatch(
        showToast({
          message: 'Please select a PO date.',
          type: 'error',
        }),
      );
      return;
    }

    const formData = new FormData();

    formData.append('po_mode', 'generated');
    if (poNumber.trim()) {
      formData.append('po_number', poNumber.trim());
    }
    formData.append('po_date', apiPoDate);

    dispatch(showLoader({ transparent: true }));

    try {
      const response = await dealsApi.generatePO(dealId, formData);

      dispatch(
        showToast({
          message: response.message || (
            response.success
              ? 'PO generated successfully.'
              : 'Unable to generate PO.'
          ),
          type: response.success ? 'success' : 'error',
        }),
      );

      if (response.success && response.data) {
        applyDetail(response.data as DealDetailData);
      }
    } catch (error) {
      dispatch(
        showToast({
          message: 'Something went wrong while generating PO.',
          type: 'error',
        }),
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <StatusBar
        backgroundColor="#FFFFFF"
        barStyle="dark-content"
        translucent={false}
      />

      <Header
        title="Order preview"
        leftIconType="back"
        onLeftPress={() => goBack()}
      />
      <View style={styles.bottomShadow} />

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {!data ? (
          <Text style={styles.emptyText}>Loading order preview...</Text>
        ) : (
          <>
            <View style={styles.card}>
              <View style={styles.orderTitleRow}>
                <Text style={styles.orderTitle}>Order #{orderNo}</Text>
                {isActivated || statusLabel.toLowerCase() === 'active' ? (
                  <View style={styles.activeBadge}>
                    <Text style={styles.activeBadgeText}>
                      {statusLabel || 'Active'}
                    </Text>
                  </View>
                ) : null}
                <View style={styles.crmBadge}>
                  <Text style={styles.crmBadgeText}>CRM</Text>
                </View>
              </View>
              <Text style={styles.orderMeta}>
                Created {textOrFallback(deal?.created_at)} · Quote{' '}
                {textOrFallback(deal?.quotation_no)}
              </Text>

              {!isActivated ? (
                <View
                  style={[
                    styles.fieldRow,
                    !canManageDealActions && { opacity: 0.55 },
                  ]}
                >
                  <View style={styles.fieldWrap}>
                    <Text style={styles.fieldLabel}>Start Date</Text>
                    <Pressable
                      style={styles.fieldBox}
                      disabled={!canManageDealActions}
                      onPress={() => {
                        if (!canManageDealActions) return;
                        setDatePicker('start');
                      }}
                    >
                      <Text
                        style={[
                          styles.fieldValue,
                          !startDate && styles.fieldPlaceholder,
                        ]}
                        numberOfLines={1}
                      >
                        {startDate || 'dd/mm/yyyy'}
                      </Text>
                      <Icon
                        family="Feather"
                        name="calendar"
                        size={16}
                        color="#737B86"
                      />
                    </Pressable>
                  </View>

                  <View style={styles.fieldWrap}>
                    <Text style={styles.fieldLabel}>Billing Cycle</Text>
                    <Pressable
                      style={styles.fieldBox}
                      disabled={!canManageDealActions}
                      onPress={() => {
                        if (!canManageDealActions) return;
                        setCyclePickerVisible(true);
                      }}
                    >
                      <Text style={styles.fieldValue} numberOfLines={1}>
                        {billingCycle}
                      </Text>
                      <Icon
                        family="Feather"
                        name="chevron-down"
                        size={16}
                        color="#737B86"
                      />
                    </Pressable>
                  </View>
                </View>
              ) : null}

              <View style={styles.actionsRow}>
                {/* Full-width quotation button */}
                <Pressable
                  style={({ pressed }) => [
                    styles.actionBtn,
                    styles.quotationBtn,
                    styles.fullWidthBtn,
                    { opacity: pressed ? 0.85 : 1 },
                  ]}
                  onPress={handleViewQuotation}
                >
                  <Icon family="Feather" name="file-text" size={14} color="#0355AC" />
                  <Text style={[styles.actionBtnText, styles.quotationBtnText]}>
                    View Quotation
                  </Text>
                </Pressable>

                {/* Half-width invoice buttons */}
                <View style={styles.invoiceRow}>
                  <Pressable
                    style={({ pressed }) => [
                      styles.actionBtn,
                      styles.invoiceBtn,
                      styles.halfWidthBtn,
                      { opacity: pressed ? 0.85 : 1 },
                    ]}
                    onPress={() =>
                      handleViewPdf(data.links?.proforma_invoice_url, 'Proforma Invoice')
                    }
                  >
                    <Icon family="Feather" name="file-text" size={14} color="#FFF" />
                    <Text style={styles.actionBtnText}>Proforma Invoice</Text>
                  </Pressable>

                  <Pressable
                    style={({ pressed }) => [
                      styles.actionBtn,
                      styles.activateBtn,
                      styles.halfWidthBtn,
                      { opacity: pressed ? 0.85 : 1 },
                    ]}
                    onPress={() =>
                      handleViewPdf(data.links?.tax_invoice_url, 'Tax Invoice')
                    }
                  >
                    <Icon family="Feather" name="file-text" size={14} color="#FFF" />
                    <Text style={styles.actionBtnText}>Tax Invoice</Text>
                  </Pressable>
                </View>

                {canActivate ? (
                  <Pressable
                    style={({ pressed }) => [
                      styles.actionBtn,
                      styles.activateBtn,
                      styles.fullWidthBtn,
                      { opacity: pressed ? 0.85 : 1 },
                    ]}
                    onPress={handleActivate}
                  >
                    <Icon family="Feather" name="check" size={14} color="#FFF" />
                    <Text style={styles.actionBtnText}>{actionLabel}</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>

            {canEditPaymentStatus ? (
              <View style={styles.paymentStatusCard}>
                <View style={styles.paymentStatusRow}>
                  <Text style={styles.paymentStatusLabel}>Payment Status</Text>
                  <Pressable
                    style={styles.paymentStatusField}
                    onPress={() => setPaymentStatusPickerVisible(true)}
                    accessibilityRole="button"
                    accessibilityLabel="Select payment status"
                  >
                    <Text
                      style={[
                        styles.paymentStatusValue,
                        !paymentStatus && styles.fieldPlaceholder,
                      ]}
                      numberOfLines={1}
                    >
                      {selectedPaymentStatusLabel}
                    </Text>
                    <Icon
                      family="Feather"
                      name="chevron-down"
                      size={16}
                      color="#737B86"
                    />
                  </Pressable>
                </View>

                <Pressable
                  style={({ pressed }) => [
                    styles.updatePaymentBtn,
                    { opacity: pressed ? 0.85 : 1 },
                  ]}
                  onPress={handleUpdatePaymentStatus}
                >
                  <Text style={styles.updatePaymentBtnText}>
                    Update Payment Status
                  </Text>
                </Pressable>
              </View>
            ) : null}

            <View style={styles.card}>
              <View style={styles.summaryGrid}>
                {summaryItems.map(item => (
                  <View key={item.label} style={styles.summaryItem}>
                    <Text style={styles.summaryLabel}>{item.label}</Text>
                    <Text style={styles.summaryValue} numberOfLines={2}>
                      {item.value}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Customer</Text>
              <Text style={styles.customerName}>
                {textOrFallback(order?.customer_name || deal?.name)}
              </Text>
              <Text style={styles.customerCompany}>
                {textOrFallback(order?.company_name || deal?.company_name)}
              </Text>

              <View style={styles.summaryGrid}>
                {[
                  {
                    label: 'Email',
                    value: textOrFallback(order?.email || deal?.email),
                  },
                  { label: 'Mobile', value: '-' },
                  {
                    label: 'Company',
                    value: textOrFallback(
                      order?.company_name || deal?.company_name,
                    ),
                  },
                  { label: 'GSTIN', value: '-' },
                  { label: 'Billing address', value: '-' },
                ].map(item => (
                  <View key={item.label} style={styles.summaryItem}>
                    <Text style={styles.summaryLabel}>{item.label}</Text>
                    <Text style={styles.summaryValue} numberOfLines={2}>
                      {item.value}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Order Items</Text>
              {items.map((item, index) => (
                <View key={`${item.name}-${index}`} style={styles.itemCard}>
                  <Text style={styles.itemName} numberOfLines={2}>
                    {textOrFallback(item.name)}
                  </Text>
                  <Text style={styles.itemDesc}>
                    {textOrFallback(item.description)}
                  </Text>
                  <View style={styles.itemMetaRow}>
                    <View style={styles.itemMeta}>
                      <Text style={styles.summaryLabel}>Qty</Text>
                      <Text style={styles.summaryValue}>
                        {textOrFallback(item.quantity)}
                      </Text>
                    </View>
                    <View style={styles.itemMeta}>
                      <Text style={styles.summaryLabel}>Unit Price</Text>
                      <Text style={styles.summaryValue}>
                        {formatAmount(item.unit_price)}
                      </Text>
                    </View>
                    <View style={styles.itemMeta}>
                      <Text style={styles.summaryLabel}>Total</Text>
                      <Text style={styles.summaryValue}>
                        {formatAmount(item.total)}
                      </Text>
                    </View>
                  </View>
                </View>
              ))}

              <View style={styles.totalsBlock}>
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Subtotal</Text>
                  <Text style={styles.totalValue}>
                    {formatAmount(totals?.sub_total)}
                  </Text>
                </View>
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>
                    Discount {totals?.discount_percent ?? 0}%
                  </Text>
                  <Text style={styles.totalValue}>
                    - {formatAmount(totals?.discount_amount)}
                  </Text>
                </View>
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Taxable</Text>
                  <Text style={styles.totalValue}>
                    {formatAmount(totals?.taxable_amount)}
                  </Text>
                </View>
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>CGST 9%</Text>
                  <Text style={styles.totalValue}>
                    {formatAmount(totals?.cgst_total)}
                  </Text>
                </View>
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>SGST 9%</Text>
                  <Text style={styles.totalValue}>
                    {formatAmount(totals?.sgst_total)}
                  </Text>
                </View>
                <View style={styles.totalRow}>
                  <Text style={styles.grandLabel}>Grand total</Text>
                  <Text style={styles.grandValue}>
                    {formatAmount(totals?.grand_total)}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.card}>
              <View style={styles.sectionTitleRow}>
                <Text style={[styles.sectionTitle, { marginBottom: 0 }]}>
                  PO Journey
                </Text>
                {isPoGenerated && poUrl ? (
                  <Pressable
                    style={({ pressed }) => [
                      styles.viewPoBtn,
                      { opacity: pressed ? 0.85 : 1 },
                    ]}
                    onPress={() => handleViewPdf(poUrl, 'View PO Document')}
                  >
                    <Icon
                      family="Feather"
                      name="file-text"
                      size={14}
                      color="#0355AC"
                    />
                    <Text style={styles.viewPoBtnText}>View PO Document</Text>
                  </Pressable>
                ) : null}
              </View>

              <View style={styles.journeyRow}>
                {journey.map((step, index) => {
                  const done = !!step.done;
                  const prevDone =
                    index === 0 ? done : !!journey[index - 1]?.done;
                  return (
                    <React.Fragment key={`${step.label}-${index}`}>
                      {index > 0 ? (
                        <View
                          style={[
                            styles.journeyLine,
                            (prevDone || done) && styles.journeyLineDone,
                          ]}
                        />
                      ) : null}
                      <View style={styles.journeyStep}>
                        <View
                          style={[
                            styles.journeyDot,
                            done && styles.journeyDotDone,
                          ]}
                        >
                          {done ? (
                            <Icon
                              family="Feather"
                              name="check"
                              size={10}
                              color="#FFFFFF"
                            />
                          ) : null}
                        </View>
                        <Text style={styles.journeyLabel}>
                          {textOrFallback(step.label)}
                        </Text>
                      </View>
                    </React.Fragment>
                  );
                })}
              </View>

              {isPoGenerated ? (
                <View style={styles.summaryGrid}>
                  <View style={styles.summaryItem}>
                    <Text style={styles.summaryLabel}>PO Mode</Text>
                    <View style={styles.poModeBadge}>
                      <Text style={styles.poModeBadgeText}>
                        {formatPoMode(data.po?.po_mode)}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.summaryItem}>
                    <Text style={styles.summaryLabel}>PO Number</Text>
                    <Text style={styles.summaryValue}>
                      {textOrFallback(data.po?.po_number)}
                    </Text>
                  </View>

                  <View style={styles.summaryItem}>
                    <Text style={styles.summaryLabel}>PO Date</Text>
                    <Text style={styles.summaryValue}>
                      {formatDate(data.po?.po_date)}
                    </Text>
                  </View>

                  <View style={styles.summaryItem}>
                    <Text style={styles.summaryLabel}>PO Amount</Text>
                    <Text style={styles.summaryValue}>
                      {formatAmount(data.po?.po_amount)}
                    </Text>
                  </View>
                </View>
              ) : canManageDealActions ? (
                <>
                  <View style={styles.radioRow}>
                    <Pressable
                      style={styles.radioItem}
                      onPress={() => setPoMode('generate')}
                    >
                      <View style={styles.radioOuter}>
                        {poMode === 'generate' ? (
                          <View style={styles.radioInner} />
                        ) : null}
                      </View>
                      <Text style={styles.radioText}>Generate PO</Text>
                    </Pressable>
                    <Pressable
                      style={styles.radioItem}
                      onPress={() => setPoMode('upload')}
                    >
                      <View style={styles.radioOuter}>
                        {poMode === 'upload' ? (
                          <View style={styles.radioInner} />
                        ) : null}
                      </View>
                      <Text style={styles.radioText}>
                        Upload PO (CRM / SAP)
                      </Text>
                    </Pressable>
                  </View>
                  <Text style={styles.helperText}>
                    Companies using their own CRM/SAP PO can upload a PDF
                    instead of our format.
                  </Text>

                  <View style={styles.fieldWrap}>
                    <Text style={styles.fieldLabel}>PO Number (optional)</Text>
                    <View style={styles.fieldBox}>
                      <TextInput
                        value={poNumber}
                        onChangeText={setPoNumber}
                        placeholder="Leave blank if not available"
                        placeholderTextColor="#9AA9BF"
                        style={styles.fieldValue}
                      />
                    </View>
                  </View>

                  <View style={[styles.fieldWrap, { marginTop: 12 }]}>
                    <Text style={styles.fieldLabel}>PO Date</Text>
                    <Pressable
                      style={styles.fieldBox}
                      onPress={() => setDatePicker('po')}
                    >
                      <Text
                        style={[
                          styles.fieldValue,
                          !poDate && styles.fieldPlaceholder,
                        ]}
                        numberOfLines={1}
                      >
                        {poDate || 'dd/mm/yyyy'}
                      </Text>
                      <Icon
                        family="Feather"
                        name="calendar"
                        size={16}
                        color="#737B86"
                      />
                    </Pressable>
                  </View>

                  <Pressable
                    style={({ pressed }) => [
                      styles.generateBtn,
                      { opacity: pressed ? 0.85 : 1 },
                    ]}
                    onPress={() => {
                      if (poMode === 'generate') {
                        handleGeneratePO();
                      } else {
                        dispatch(
                          showToast({
                            message: 'Upload PO coming soon',
                            type: 'info',
                          }),
                        );
                      }
                    }}
                  >
                    <Icon
                      family="Feather"
                      name={poMode === 'upload' ? 'upload' : 'file-plus'}
                      size={16}
                      color="#FFFFFF"
                    />
                    <Text style={styles.generateBtnText}>
                      {poMode === 'upload' ? 'Upload PO' : 'Generate PO'}
                    </Text>
                  </Pressable>
                </>
              ) : (
                <Text style={styles.helperText}>
                  You do not have permission to generate or upload PO.
                </Text>
              )}
            </View>
          </>
        )}
      </ScrollView>

      <DatePicker
        visible={datePicker != null}
        title={datePicker === 'po' ? 'PO Date' : 'Start Date'}
        value={datePicker === 'po' ? poDate : startDate}
        onClose={() => setDatePicker(null)}
        onSelect={selected => {
          if (datePicker === 'po') {
            setPoDate(selected);
          } else {
            setStartDate(selected);
          }
        }}
      />

      {cyclePickerVisible ? (
        <BottomSheetSelect
          visible={cyclePickerVisible}
          snapPoints={['50%', '50%']}
          title="Billing Cycle"
          options={billingCycleSelectOptions}
          selectedId={billingCycle}
          sheetName="order-preview-billing-cycle"
          onClose={() => setCyclePickerVisible(false)}
          onSelect={option => setBillingCycle(option.id)}
        />
      ) : null}

      {canEditPaymentStatus && paymentStatusPickerVisible ? (
        <BottomSheetSelect
          visible={paymentStatusPickerVisible}
          snapPoints={['30%', '50%']}
          title="Payment Status"
          options={paymentStatusSelectOptions}
          selectedId={paymentStatus || null}
          sheetName="order-preview-payment-status"
          onClose={() => setPaymentStatusPickerVisible(false)}
          onSelect={option => setPaymentStatus(option.id)}
        />
      ) : null}
      <PdfViewer
        mode="fullscreen"
        visible={quotationVisible}
        onClose={() => setQuotationVisible(false)}
        title={pdfTitle}
        source={{
          uri: quotationPdfUrl,
          cache: true,
          headers: {
            Authorization: `Bearer ${authToken}`,
            Accept: 'application/pdf',
          },
        }}
        onError={() => {
          dispatch(
            showToast({
              message: `Unable to load ${pdfTitle.toLowerCase()}.`,
              type: 'error',
            }),
          );
        }}
      />
    </SafeAreaView>
  );
}
