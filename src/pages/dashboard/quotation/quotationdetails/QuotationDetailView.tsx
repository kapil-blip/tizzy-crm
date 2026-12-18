import React, { useCallback, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRoute } from '@react-navigation/native';

import Header from '../../../../components/Header';
import Icon from '../../../../components/Icon';
import { goBack, navigate } from '../../../../navigation/NavigationService';
import { quotationsApi } from '../../../../services';
import type { QuotationPreviewItem } from '../../../../services/apiservices/quotationsApi';
import { useAppDispatch } from '../../../../store/hooks';
import {
  hideLoader,
  showLoader,
  showToast,
} from '../../../../store/slices/viewSlice';
import { textOrFallback } from '../../../../utils/Utils';
import styles from './QuotationDetailStyle';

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

const formatLongDate = (value?: string | null) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return `${String(date.getDate()).padStart(2, '0')} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
};

const formatAmount = (value?: string | number | null) => {
  const amount = Number(value);
  if (value == null || value === '' || Number.isNaN(amount)) return '';
  return `₹ ${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const extractDetails = (data: any): QuotationPreviewItem[] => {
  if (!data) return [];
  if (Array.isArray(data.quotation)) return data.quotation;
  if (data.quotation) return [data.quotation];
  if (Array.isArray(data)) return data;
  if (data.id || data.quotation_no) return [data];
  return [];
};

/** Latest version first (is_latest / version_no / id / created_at). */
const sortLatestFirst = (items: QuotationPreviewItem[]) =>
  [...items].sort((a, b) => {
    const aLatest = a.is_latest_version === true ? 1 : 0;
    const bLatest = b.is_latest_version === true ? 1 : 0;
    if (aLatest !== bLatest) return bLatest - aLatest;

    const aVersion = Number(a.version_no ?? 0);
    const bVersion = Number(b.version_no ?? 0);
    if (aVersion !== bVersion) return bVersion - aVersion;

    const aId = Number(a.id ?? 0);
    const bId = Number(b.id ?? 0);
    if (aId !== bId) return bId - aId;

    const aTime = Date.parse(a.created_at || '') || 0;
    const bTime = Date.parse(b.created_at || '') || 0;
    return bTime - aTime;
  });

const getLineItems = (item: QuotationPreviewItem) => {
  if (!item.plans?.length) return [];
  return item.plans.map(plan => {
    const name = plan.name || item.plan_name || 'Plan';
    const period = plan.quote_period || item.quotation_period;
    const qty = Number(plan.quantity || 1);
    const rate = Number(plan.rate || 0);
    return {
      sku: plan.sku || '',
      description: period ? `${name} (${period})` : name,
      domain: item.domain_name || '',
      rate,
      qty,
      sub: rate * qty,
      discountAmt: 0,
      gstAmt: 0,
      grand: 0,
    };
  });
};

const getTotals = (item: QuotationPreviewItem) => {
  const lines = getLineItems(item);
  const subTotal = lines.reduce(
    (sum, line) => sum + (line.sub || line.rate * line.qty),
    0,
  );
  const discountPct = Number(item.discount || 0);
  const discountAmt = lines.some(line => line.discountAmt)
    ? lines.reduce((sum, line) => sum + line.discountAmt, 0)
    : (subTotal * discountPct) / 100;
  const taxable = Math.max(subTotal - discountAmt, 0);
  const gstAmt = lines.some(line => line.gstAmt)
    ? lines.reduce((sum, line) => sum + line.gstAmt, 0)
    : taxable * 0.18;
  const total = Number(item.total_amount || 0) || (
    lines.some(line => line.grand)
      ? lines.reduce((sum, line) => sum + line.grand, 0)
      : taxable + gstAmt
  );
  return { lines, subTotal, discountPct, discountAmt, gstAmt, total };
};

const getAddress = (item: QuotationPreviewItem) => {
  if (item.mailing_address?.trim()) return item.mailing_address.trim();
  return [item.city, item.state, item.pincode, item.country]
    .filter(Boolean)
    .join(', ');
};

const getCustomerStatus = (item: QuotationPreviewItem) => {
  const status = item.customer_status?.trim();
  if (!item.sent_at && (!status || status.toLowerCase() === 'pending')) {
    return 'Not shared';
  }
  if (!status) return 'Not shared';
  return status.charAt(0).toUpperCase() + status.slice(1);
};

const getInvoiceStatus = (item: QuotationPreviewItem) => {
  const status = item.invoice_status?.trim();
  if (!status || status.toLowerCase() === 'pending') return '—';
  return status.charAt(0).toUpperCase() + status.slice(1);
};

const QuotationDetailView = () => {
  const route = useRoute<any>();
  const quotationId = route.params?.quotationId as string | number | undefined;
  const dispatch = useAppDispatch();
  const [details, setDetails] = useState<QuotationPreviewItem[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (quotationId == null || quotationId === '') return;

      const fetchDetails = async () => {
        dispatch(showLoader({ transparent: true }));
        try {
          const response = await quotationsApi.getQuotationDetails(quotationId);
          if (response.success === false) {
            dispatch(
              showToast({
                message: response.message || 'Unable to fetch quotation details.',
                type: 'error',
              }),
            );
            return;
          }
          const items = sortLatestFirst(extractDetails(response.data));
          setDetails(items);
          setOpenId(
            items[0] ? String(items[0].id ?? items[0].quotation_no ?? 0) : null,
          );
        } catch {
          dispatch(
            showToast({
              message: 'Something went wrong while fetching quotation details.',
              type: 'error',
            }),
          );
        } finally {
          dispatch(hideLoader());
        }
      };

      fetchDetails();
    }, [quotationId, dispatch]),
  );

  const renderLetter = (item: QuotationPreviewItem) => {
    const serviceName = textOrFallback(item.service_name || item.plan_name);
    const customerName = item.name?.trim() || 'Sir/Madam';
    const { lines, subTotal, discountPct, discountAmt, gstAmt, total } =
      getTotals(item);
    const licenseTotal = lines.reduce((sum, line) => sum + (line.qty || 0), 0);
    const dealLabel = String(item.deal_type || 'new').trim() || 'new';
    const validDate = formatLongDate(item.valid_date || item.created_at);

    return (
      <View style={styles.letterBody}>
        <View style={styles.toBlock}>
          <Text style={styles.toText}>To,</Text>
          <Text style={styles.toText}>{customerName},</Text>
          {item.company_name ? (
            <Text style={styles.toText}>{item.company_name}</Text>
          ) : null}
          {getAddress(item) ? (
            <Text style={styles.toText}>{getAddress(item)}</Text>
          ) : null}
        </View>

        <Text style={styles.subject}>
          Subject: Quotation for {serviceName}
        </Text>

        <Text style={styles.body}>Dear {customerName},</Text>
        <Text style={styles.body}>
          Tizzy Cloud is a team of enthusiastic techies specialized in Cloud Computing Services. Since inception we are focused on educating rather than just selling services. Gaining trust of our elite clients, we have a customer retain ratio of almost 94%.
        </Text>
        <Text style={styles.body}>
          We are a Cloud Business Hosting Company. We provide Cloud Email Service named as 'Tizzy Mail'. We have 130000+ Email users on our robust infra hosted on Amazon AWS India DC. We are serving 500+ mid-sized and corporate companies along with dozens of IT companies empowering them to provide our premium Tizzy Mail services to their clients. Automated backup is done on S3 Bucket of AWS for 30 days. Customized paid backup service to store data up to 1 year is also provided with an additional cost. Zero IP blacklisting issue for Tizzy Mail Users. Plans starting as low as 10GB to Corporate plan of 1TB Cloud Storage.
        </Text>
        <Text style={styles.body}>
          We are official partners of Amazon AWS, Microsoft & Google. We provide Microsoft 365 & Google Workspace Licenses with its technical assistance.
        </Text>

        <Text style={styles.sectionTitle}>
          Commercial Proposal for {dealLabel} : {serviceName}
        </Text>

        <ScrollView
          horizontal
          nestedScrollEnabled
          showsHorizontalScrollIndicator
          contentContainerStyle={styles.tableScroll}
        >
          <View style={styles.table}>
            <View style={styles.tableHead}>
              <Text style={[styles.colSku, styles.headText]}>SKU</Text>
              <Text style={[styles.colDesc, styles.headText]}>Description</Text>
              <Text style={[styles.colDomain, styles.headText]}>Domain</Text>
              <Text style={[styles.colPrice, styles.headText]}>Price Per Unit</Text>
              <Text style={[styles.colQty, styles.headText]}>Licenses</Text>
              <Text style={[styles.colTotal, styles.headText]}>Total Price</Text>
            </View>

            {lines.map((line, index) => (
              <View style={styles.tableRow} key={`${item.id}-line-${index}`}>
                <Text style={styles.colSku}>{line.sku}</Text>
                <Text style={styles.colDesc}>{line.description}</Text>
                <Text style={styles.colDomain}>{line.domain}</Text>
                <Text style={styles.colPrice}>{formatAmount(line.rate)}</Text>
                <Text style={styles.colQty}>{line.qty}</Text>
                <Text style={styles.colTotal}>{formatAmount(line.sub)}</Text>
              </View>
            ))}

            <View style={styles.tableSummary}>
              <Text style={styles.colSku} />
              <Text style={[styles.colDesc, styles.summaryBold]}>Sub Total</Text>
              <Text style={styles.colDomain} />
              <Text style={styles.colPrice} />
              <Text style={[styles.colQty, styles.summaryBold]}>{licenseTotal || ''}</Text>
              <Text style={[styles.colTotal, styles.summaryBold]}>
                {formatAmount(subTotal)}
              </Text>
            </View>
            <View style={styles.tableSummary}>
              <Text style={styles.colSku} />
              <Text style={styles.colDesc}>
                Discount{discountPct ? ` ${discountPct}%` : ''}
              </Text>
              <Text style={styles.colDomain} />
              <Text style={styles.colPrice} />
              <Text style={styles.colQty} />
              <Text style={styles.colTotal}>{formatAmount(discountAmt)}</Text>
            </View>
            <View style={styles.tableSummary}>
              <Text style={styles.colSku} />
              <Text style={styles.colDesc}>GST (18%)</Text>
              <Text style={styles.colDomain} />
              <Text style={styles.colPrice} />
              <Text style={styles.colQty} />
              <Text style={styles.colTotal}>{formatAmount(gstAmt)}</Text>
            </View>
            <View style={styles.tableSummary}>
              <Text style={styles.colSku} />
              <Text style={[styles.colDesc, styles.summaryBold]}>Total</Text>
              <Text style={styles.colDomain} />
              <Text style={styles.colPrice} />
              <Text style={styles.colQty} />
              <Text style={[styles.colTotal, styles.summaryBold]}>
                {formatAmount(total)}
              </Text>
            </View>
          </View>
        </ScrollView>

        <Text style={styles.terms}>
          This quotation is valid till {validDate}. All Orders and payments will be in Favour of 'Tizzy Cloud Computing Private Limited'. Price quoted is exclusive of 18% GST. Payment term is 100% Advance. Activation/Transfer/Renewal within 3-5 working days. License term is an annual commitment & annual payment.
        </Text>
        <Text style={styles.terms}>It would be our pleasure serving you.</Text>
        <Text style={styles.terms}>Regards,</Text>
        <Text style={styles.signName}>Shradha Kadam</Text>
        <Text style={styles.toText}>Hr Admin - Cloud Services</Text>
        <Text style={styles.toText}>+91 9081922933</Text>

        <View style={styles.officeWrap}>
          <Text style={styles.officeTitle}>Corporate Office Address :</Text>
          <Text style={styles.officeName}>
            Tizzy Cloud Computing Private Limited
          </Text>
          <Text style={styles.officeText}>
            Office No. 511, Kalpataru Avenue, Akurli Road, Kandivali (East),
          </Text>
          <Text style={styles.officeText}>
            Mumbai - 400101, Maharashtra, INDIA
          </Text>
          <View style={styles.contactRow}>
            <View style={styles.contactItem}>
              <Icon family="Feather" name="phone" size={13} color="#222222" />
              <Text style={styles.contactText}>+91 9925295999</Text>
            </View>
            <View style={styles.contactItem}>
              <Icon family="Feather" name="globe" size={13} color="#222222" />
              <Text style={styles.contactText}>www.tizzycloud.com</Text>
            </View>
          </View>
          <View style={styles.contactItem}>
            <Icon family="Feather" name="mail" size={13} color="#222222" />
            <Text style={styles.contactText}>sales@tizzycloud.com</Text>
          </View>
        </View>
      </View>
    );
  };

  const openItem = details.find(
    (item, index) =>
      String(item.id ?? item.quotation_no ?? index) === openId,
  );

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <Header
        title="Quotations Detail"
        leftIconType="back"
        onLeftPress={() => goBack()}
      />
      <View style={styles.headerShadow}></View>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
      >
        {details.length ? (
          details.map((item, index) => {
            const key = String(item.id ?? item.quotation_no ?? index);
            const opened = openId === key;
            const quoteDate = formatLongDate(item.created_at || item.valid_date);
            return (
              <View style={styles.card} key={key}>
                <View style={styles.statusRow}>
                  <View style={styles.statusCol}>
                    <Text style={styles.statusLabel}>Customer Status</Text>
                    <Text style={styles.statusValue}>
                      {getCustomerStatus(item)}
                    </Text>
                  </View>
                  <View style={styles.statusCol}>
                    <Text style={styles.statusLabel}>Invoice</Text>
                    <Text style={styles.statusValue}>
                      {getInvoiceStatus(item)}
                    </Text>
                  </View>
                  <Pressable
                    style={styles.historyButton}
                    onPress={() =>
                      navigate('QuotationHistory', {
                        quotationId: item.id ?? quotationId,
                        quotationNo: item.quotation_no,
                      })
                    }
                  >
                    <Text style={styles.historyButtonText}>
                      Send & approval history
                    </Text>
                  </Pressable>
                </View>

                <View style={styles.cardDivider} />

                <Pressable
                  style={styles.quoteBar}
                  onPress={() => setOpenId(opened ? null : key)}
                >
                  <View style={styles.quoteBarLeft}>
                    <Text style={styles.metaLabel}>Quotation No:</Text>
                    <Text style={styles.metaValue} numberOfLines={1}>
                      {textOrFallback(item.quotation_no)}
                    </Text>
                    <Text style={styles.metaDate}>{quoteDate}</Text>
                  </View>
                  <View style={styles.quoteBarCenter}>
                    <Text style={styles.brandTitle} numberOfLines={2}>
                      Tizzy Cloud Computing Private Limited
                    </Text>
                  </View>
                  <View style={styles.quoteBarRight}>
                    <Image
                      source={require('../../../../../assets/bootsplash/logo.png')}
                      style={styles.logo}
                      resizeMode="contain"
                    />
                    <View style={styles.chevronCircle}>
                      <Icon
                        family="Feather"
                        name={opened ? 'chevron-up' : 'chevron-down'}
                        size={16}
                        color="#6E747D"
                      />
                    </View>
                  </View>
                </Pressable>

                {opened ? renderLetter(item) : null}
              </View>
            );
          })
        ) : (
          <Text style={styles.emptyText}>No quotation details found.</Text>
        )}
      </ScrollView>

      {openItem ? (
        <View style={styles.footerBar}>
          <Pressable style={styles.discountButton}>
            <Icon family="Feather" name="share-2" size={16} color="#111111" />
            <Text style={styles.discountText}>Send For More Discount</Text>
          </Pressable>
          <Pressable style={styles.footerIcon}>
            <Icon family="Feather" name="download" size={18} color="#111111" />
          </Pressable>
          <Pressable style={styles.footerIcon}>
            <Icon family="Feather" name="paperclip" size={18} color="#111111" />
          </Pressable>
          <Pressable style={styles.footerIcon}>
            <Icon family="Feather" name="mail" size={18} color="#111111" />
          </Pressable>
        </View>
      ) : null}
    </SafeAreaView>
  );
};

export default QuotationDetailView;
