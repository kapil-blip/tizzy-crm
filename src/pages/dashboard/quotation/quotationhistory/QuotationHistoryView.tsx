import React, { useCallback, useState } from 'react';
import { Modal, Pressable, ScrollView, StatusBar, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRoute } from '@react-navigation/native';

import Header from '../../../../components/Header';
import Icon from '../../../../components/Icon';
import { goBack } from '../../../../navigation/NavigationService';
import { quotationsApi } from '../../../../services';
import type {
  CrmQuotation,
  QuotationActivityData,
} from '../../../../services/apiservices/quotationsApi';
import { useAppDispatch, useAppSelector } from '../../../../store/hooks';
import {
  hideLoader,
  showLoader,
  showToast,
} from '../../../../store/slices/viewSlice';
import { hasPermission, textOrFallback } from '../../../../utils/Utils';
import styles from './QuotationHistoryStyle';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const EVENT_COLORS: Record<string, string> = {
  created: '#2563EB',
  quotation_created: '#2563EB',
  sent: '#14B8A6',
  quotation_sent: '#14B8A6',
  approved: '#22C55E',
  quotation_approved: '#22C55E',
  invoice_sent: '#A855F7',
  invoice_approved: '#22C55E',
  rejected: '#DA4B4B',
};

type SummaryCard = {
  title: string;
  value: string;
  lines: string[];
};

type TimelineEvent = {
  id: string;
  title: string;
  description: string;
  time: string;
  color: string;
  quotationNo: string;
};

type StatusOption = {
  value: string;
  label: string;
};

type HistoryState = {
  quotationNo: string;
  quotationStatus: string;
  invoiceStatus: string;
  quotationStatusValue: string;
  invoiceStatusValue: string;
  cards: SummaryCard[];
  quotationStatusOptions: StatusOption[];
  invoiceStatusOptions: StatusOption[];
  timeline: TimelineEvent[];
};

const TONE_COLORS: Record<string, string> = {
  blue: '#2563EB',
  teal: '#14B8A6',
  green: '#22C55E',
  purple: '#A855F7',
  red: '#DA4B4B',
};

const toList = (value?: unknown): string[] => {
  if (Array.isArray(value)) {
    return value.map(item => String(item ?? '').trim()).filter(Boolean);
  }
  if (typeof value === 'string' && value.trim()) {
    return value
      .split(/[,;]/)
      .map(item => item.trim())
      .filter(Boolean);
  }
  return [];
};

const formatStatus = (value?: string | null) => {
  const status = value?.trim();
  if (!status) return '';
  return status.charAt(0).toUpperCase() + status.slice(1);
};

const formatDateTime = (value?: string | null) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const day = String(date.getDate()).padStart(2, '0');
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const suffix = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${day} ${MONTHS[date.getMonth()]} ${date.getFullYear()}, ${String(hours).padStart(2, '0')}:${minutes} ${suffix}`;
};

const humanize = (value?: string | null) => {
  if (!value) return '';
  return value
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, char => char.toUpperCase());
};

const pickFirst = (...values: unknown[]) => {
  for (const value of values) {
    if (value == null) continue;
    if (typeof value === 'string' && !value.trim()) continue;
    return value;
  }
  return undefined;
};

const getQuotation = (data?: QuotationActivityData | null): CrmQuotation & QuotationActivityData => {
  if (!data) return {} as CrmQuotation & QuotationActivityData;
  if (Array.isArray(data.quotation)) {
    return { ...data, ...(data.quotation[0] || {}) };
  }
  if (data.quotation && typeof data.quotation === 'object') {
    return { ...data, ...data.quotation };
  }
  return data as CrmQuotation & QuotationActivityData;
};

const getEventColor = (type?: string | null) => {
  const key = type?.toLowerCase().replace(/\s+/g, '_') || '';
  return EVENT_COLORS[key] || '#2563EB';
};

const mapApiTimeline = (activityTimeline: any[]): TimelineEvent[] => {
  return activityTimeline.map((event, index) => ({
    id: `${event.type}-${index}`,
    title: event.title,
    description: event.text,
    time: event.when,
    color: TONE_COLORS[event.tone] || '#2563EB',
    quotationNo: event.quotation_number || '',
  }));
};

const cardFromObject = (
  title: string,
  raw?: unknown,
): SummaryCard | null => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const card = raw as Record<string, unknown>;
  const emails = toList(pickFirst(card.emails, card.email, card.to));
  const cc = toList(pickFirst(card.cc, card.cc_emails, card.sent_cc_emails));
  return {
    title: String(pickFirst(card.title, card.label, title) || title),
    value: String(
      pickFirst(card.value, card.count, card.status, emails.length) || '0',
    ),
    lines: [
      ...emails,
      cc.length ? `CC: ${cc.join(', ')}` : '',
      String(card.responded_email || card.email || ''),
      formatDateTime(
        String(pickFirst(card.at, card.date, card.responded_at) || '') || null,
      ),
    ].filter((line, index, list) => !!line && list.indexOf(line) === index),
  };
};

const buildSummaryCards = (
  quotation: any,
  invoice: any,
): SummaryCard[] => {
  return [
    {
      title: 'Quotation sent to',
      value: String(quotation.send_count ?? 0),
      lines: [quotation.responded_by?.email || ''],
    },
    {
      title: 'Quotation first approval',
      value: quotation.status_label || 'Pending',
      lines: [
        quotation.responded_by?.name ||
          quotation.responded_by?.email ||
          '',
      ].filter(Boolean),
    },
    {
      title: 'Invoice sent to',
      value: String(invoice.send_count ?? 0),
      lines: [invoice.responded_by?.email || ''],
    },
    {
      title: 'Invoice approved by',
      value: invoice.status_label || 'Pending',
      lines: [
        invoice.responded_by?.name ||
          invoice.responded_by?.email ||
          '',
      ].filter(Boolean),
    },
  ];
};

// const buildTimeline = (
//   quotation: CrmQuotation & QuotationActivityData,
// ): TimelineEvent[] => {
//   const events: TimelineEvent[] = [
//     {
//       id: 'created',
//       title: 'Quotation created',
//       description: quotation.email
//         ? `Created for ${quotation.email}`
//         : 'Quotation created',
//       time: formatDateTime(quotation.created_at),
//       color: EVENT_COLORS.created,
//     },
//   ];

//   if (quotation.sent_at) {
//     const emails = toList(quotation.sent_emails);
//     const cc = toList(quotation.sent_cc_emails);
//     const count = emails.length || 1;
//     const addressLabel = count === 1 ? 'address' : 'addresses';
//     let description = `Sent to ${count} ${addressLabel}`;
//     if (emails.length) description += `; ${emails.join(', ')}`;
//     if (cc.length) description += `. CC (!): ${cc.join(', ')}`;
//     events.push({
//       id: 'sent',
//       title: 'Quotation sent',
//       description,
//       time: formatDateTime(quotation.sent_at),
//       color: EVENT_COLORS.sent,
//     });
//   }

//   if (quotation.responded_at || quotation.responded_email) {
//     const status = formatStatus(quotation.customer_status) || 'Approved';
//     events.push({
//       id: 'quote-approved',
//       title: `Quotation ${status.toLowerCase()} (first response)`,
//       description: quotation.responded_email
//         ? `${status} by ${quotation.responded_email}`
//         : status,
//       time: formatDateTime(quotation.responded_at),
//       color:
//         status.toLowerCase() === 'rejected'
//           ? EVENT_COLORS.rejected
//           : EVENT_COLORS.approved,
//     });
//   }

//   if (quotation.invoice_sent_at) {
//     const emails = toList(quotation.invoice_sent_emails);
//     const count = emails.length || 1;
//     const addressLabel = count === 1 ? 'address' : 'addresses';
//     let description = `Sent to ${count} ${addressLabel}`;
//     if (emails.length) description += `; ${emails.join(', ')}`;
//     events.push({
//       id: 'invoice-sent',
//       title: 'Invoice sent',
//       description,
//       time: formatDateTime(quotation.invoice_sent_at),
//       color: EVENT_COLORS.invoice_sent,
//     });
//   }

//   if (quotation.invoice_responded_at || quotation.invoice_responded_email) {
//     const status = formatStatus(quotation.invoice_status) || 'Approved';
//     events.push({
//       id: 'invoice-approved',
//       title: `Invoice ${status.toLowerCase()}`,
//       description: quotation.invoice_responded_email
//         ? `${status} by ${quotation.invoice_responded_email}`
//         : status,
//       time: formatDateTime(quotation.invoice_responded_at),
//       color:
//         status.toLowerCase() === 'rejected'
//           ? EVENT_COLORS.rejected
//           : EVENT_COLORS.invoice_approved,
//     });
//   }

//   return events;
// };

const normalizeHistory = (data: any): HistoryState => {
  return {
    quotationNo: data.quotation.number,
    quotationStatus: data.quotation.status_label,
    invoiceStatus: data.invoice.status_label,
    quotationStatusValue: data.quotation.status,
    invoiceStatusValue: data.invoice.status,
    quotationStatusOptions: data.status_options?.quotation || [],
    invoiceStatusOptions: data.status_options?.invoice || [],
    cards: buildSummaryCards(
      data.quotation,
      data.invoice
    ),
    timeline: mapApiTimeline(data.activity_timeline),
  };
};

const getStatusStyle = (status: string) => {
  const value = status.toLowerCase();
  if (value === 'approved') return styles.statusApproved;
  if (value === 'rejected') return styles.statusRejected;
  return styles.statusPending;
};

const getStatusTextStyle = (status: string) => {
  const value = status.toLowerCase();
  if (value === 'approved') return styles.statusApprovedText;
  if (value === 'rejected') return styles.statusRejectedText;
  return styles.statusPendingText;
};

const QuotationHistoryView = () => {
  const route = useRoute<any>();
  const quotationId = route.params?.quotationId as string | number | undefined;
  const quotationNoParam = route.params?.quotationNo as string | undefined;
  const dispatch = useAppDispatch();
  const permissions = useAppSelector(state => state.auth.permissions);
  const canViewUpdateStatus = hasPermission(
    permissions,
    'update_status_of_invoice_and_quotation',
    'view',
  );
  const canEditUpdateStatus = hasPermission(
    permissions,
    'update_status_of_invoice_and_quotation',
    'edit',
  );
  const showUpdateStatus = canViewUpdateStatus || canEditUpdateStatus;
  const isUpdateStatusDisabled = showUpdateStatus && !canEditUpdateStatus;

  const [history, setHistory] = useState<HistoryState | null>(null);
  const [openDropdown, setOpenDropdown] = useState<
  'quotation' | 'invoice' | null
>(null);

  useFocusEffect(
    useCallback(() => {
      if (quotationId == null || quotationId === '') return;

      const fetchHistory = async () => {
        dispatch(showLoader({ transparent: true }));
        try {
          const response = await quotationsApi.getQuotationActivity(quotationId);
          if (response.success === false) {
            dispatch(
              showToast({
                message: response.message || 'Unable to fetch quotation history.',
                type: 'error',
              }),
            );
            return;
          }
          setHistory(normalizeHistory(response.data));
        } catch {
          dispatch(
            showToast({
              message: 'Something went wrong while fetching quotation history.',
              type: 'error',
            }),
          );
        } finally {
          dispatch(hideLoader());
        }
      };

      fetchHistory();
    }, [quotationId, quotationNoParam, dispatch]),
  );

  const handleStatusSelect = async (
    type: 'quotation' | 'invoice',
    option: StatusOption,
  ) => {
    if (!history || quotationId == null || isUpdateStatusDisabled) return;
  
    const payload = {
      quotation_status:
        type === 'quotation'
          ? option.value
          : history.quotationStatusValue,
  
      invoice_status:
        type === 'invoice'
          ? option.value
          : history.invoiceStatusValue,
    };
  
    dispatch(showLoader({ transparent: true }));
  
    try {
      const response = await quotationsApi.updateQuotationStatus(
        quotationId,
        payload,
      );
  
      if (response.success === false) {
        dispatch(
          showToast({
            message: response.message || 'Unable to update quotation status.',
            type: 'error',
          }),
        );
        return;
      }
  
      setHistory(prev => {
        if (!prev) return prev;
  
        return {
          ...prev,
  
          quotationStatus:
            type === 'quotation' ? option.label : prev.quotationStatus,
  
          invoiceStatus:
            type === 'invoice' ? option.label : prev.invoiceStatus,
  
          quotationStatusValue: payload.quotation_status,
          invoiceStatusValue: payload.invoice_status,
        };
      });
  
      setOpenDropdown(null);
  
      dispatch(
        showToast({
          message: response.message || 'Quotation status updated successfully.',
          type: 'success',
        }),
      );
    } catch (error) {
      dispatch(
        showToast({
          message: 'Something went wrong while updating quotation status.',
          type: 'error',
        }),
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <Header
        title="Send & approval history"
        leftIconType="back"
        onLeftPress={() => goBack()}
      />
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {history ? (
          <>
            {history.quotationNo ? (
              <Text style={styles.quoteNo}>
                {textOrFallback(history.quotationNo)}
              </Text>
            ) : null}

            <View style={styles.summaryGrid}>
              {history.cards.map(card => (
                <View style={styles.summaryCard} key={card.title}>
                  <Text style={styles.summaryTitle}>{card.title}</Text>
                  <Text style={styles.summaryValue}>{card.value}</Text>
                  {card.lines.map(line => (
                    <Text style={styles.summaryLine} key={line}>
                      {line}
                    </Text>
                  ))}
                </View>
              ))}
            </View>

            <View style={styles.sectionCard}>
              <Text style={styles.sectionTitle}>Timeline</Text>
              <Text style={styles.sectionSubtitle}>
                Who received the mail and who responded, in order
              </Text>
              {history.timeline.length ? (
                history.timeline.map((event, index) => {
                  const isLast = index === history.timeline.length - 1;
                  return (
                    <View style={styles.timelineRow} key={event.id}>
                      <View style={styles.timelineTrack}>
                        <View
                          style={[
                            styles.timelineDot,
                            { backgroundColor: event.color },
                          ]}
                        />
                        {!isLast ? <View style={styles.timelineLine} /> : null}
                      </View>
                      <View style={styles.timelineContent}>
                        <Text style={styles.timelineTitle}>{event.title}</Text>
                        {event.description ? (
                          <Text style={styles.timelineDescription}>
                            {event.description}
                          </Text>
                        ) : null}
                        <Text style={styles.timelineDescription}>
                          {event.quotationNo}
                        </Text>
                        {event.time ? (
                          <Text style={styles.timelineTime}>{event.time}</Text>
                        ) : null}
                      </View>
                    </View>
                  );
                })
              ) : (
                <Text style={styles.emptyText}>No timeline available.</Text>
              )}
            </View>

            {showUpdateStatus ? (
              <View
                style={[
                  styles.sectionCard,
                  isUpdateStatusDisabled && { opacity: 0.55 },
                ]}
              >
                <Text style={styles.sectionTitle}>Update status</Text>
                <Text style={styles.sectionSubtitle}>
                  Manually override if needed
                </Text>
                <View style={styles.statusRow}>
                  <View style={styles.statusCol}>
                    <Text style={styles.statusLabel}>Quotation</Text>

                    <Pressable
                      style={[
                        styles.statusPill,
                        getStatusStyle(history.quotationStatus),
                      ]}
                      disabled={isUpdateStatusDisabled}
                      onPress={() => {
                        if (isUpdateStatusDisabled) return;
                        setOpenDropdown(prev =>
                          prev === 'quotation' ? null : 'quotation',
                        );
                      }}
                    >
                      <Text
                        style={[
                          styles.statusPillText,
                          getStatusTextStyle(history.quotationStatus),
                        ]}
                      >
                        {history.quotationStatus || '—'}
                      </Text>

                      <Icon
                        family="Feather"
                        name={
                          openDropdown === 'quotation'
                            ? 'chevron-up'
                            : 'chevron-down'
                        }
                        size={16}
                        color={
                          history.quotationStatus.toLowerCase() === 'pending' ||
                          !history.quotationStatus
                            ? '#2C3139'
                            : '#FFFFFF'
                        }
                      />
                    </Pressable>

                  </View>

                  <View style={[styles.statusCol, styles.statusColLast]}>
                    <Text style={styles.statusLabel}>Invoice</Text>

                    {history.quotationStatusValue === 'approved' ? (
                      <Pressable
                        style={[
                          styles.statusPill,
                          getStatusStyle(history.invoiceStatus),
                        ]}
                        disabled={isUpdateStatusDisabled}
                        onPress={() => {
                          if (isUpdateStatusDisabled) return;
                          setOpenDropdown(prev =>
                            prev === 'invoice' ? null : 'invoice',
                          );
                        }}
                      >
                        <Text
                          style={[
                            styles.statusPillText,
                            getStatusTextStyle(history.invoiceStatus),
                          ]}
                        >
                          {history.invoiceStatus || '—'}
                        </Text>

                        <Icon
                          family="Feather"
                          name={
                            openDropdown === 'invoice'
                              ? 'chevron-up'
                              : 'chevron-down'
                          }
                          size={16}
                          color={
                            history.invoiceStatus.toLowerCase() ===
                              'pending' || !history.invoiceStatus
                              ? '#2C3139'
                              : '#FFFFFF'
                          }
                        />
                      </Pressable>
                    ) : (
                      <View style={styles.statusPill}>
                        <Text style={styles.statusPillText}>-</Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            ) : null}
          </>
        ) : (
          <Text style={styles.emptyText}>No quotation history found.</Text>
        )}
      </ScrollView>

      <Modal
        visible={!!openDropdown && !isUpdateStatusDisabled}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setOpenDropdown(null)}
      >
        <Pressable
          style={styles.statusDropdownOverlay}
          onPress={() => setOpenDropdown(null)}
        >
          <Pressable
            style={styles.statusDropdownSheet}
            onPress={() => undefined}
          >
            <Text style={styles.statusDropdownTitle}>
              {openDropdown === 'invoice'
                ? 'Update invoice status'
                : 'Update quotation status'}
            </Text>
            {(openDropdown === 'invoice'
              ? history?.invoiceStatusOptions
              : history?.quotationStatusOptions
            )?.map(option => {
              const selectedLabel =
                openDropdown === 'invoice'
                  ? history?.invoiceStatus
                  : history?.quotationStatus;
              const isSelected = selectedLabel === option.label;

              return (
                <Pressable
                  key={option.value}
                  style={styles.statusDropdownOption}
                  onPress={() => {
                    if (!openDropdown) return;
                    handleStatusSelect(openDropdown, option);
                  }}
                >
                  <Text
                    style={[
                      styles.statusDropdownOptionText,
                      isSelected && styles.statusDropdownSelectedText,
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
};

export default QuotationHistoryView;
