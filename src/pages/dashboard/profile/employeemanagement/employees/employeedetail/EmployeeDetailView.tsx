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

import Header from '../../../../../../components/Header';
import Icon from '../../../../../../components/Icon';
import { goBack, navigate } from '../../../../../../navigation/NavigationService';
import { employeesApi } from '../../../../../../services/apiservices/employeesApi';
import type {
  EmployeeActivity,
  EmployeeDetailData,
  EmployeeQuickLink,
} from '../../../../../../services/apiservices/employeesApi';
import { useAppDispatch } from '../../../../../../store/hooks';
import {
  hideLoader,
  showLoader,
  showToast,
} from '../../../../../../store/slices/viewSlice';
import {
  formatDate,
  getColorFromName,
  getInitialFromName,
  textOrFallback,
} from '../../../../../../utils/Utils';
import styles from './EmployeeDetailStyle';

type DetailViewModel = {
  id: string;
  name: string;
  email: string;
  mobile: string;
  role: string;
  status: string;
  empId: string;
  manager: string;
  maxQuotDiscount: string;
  jdLeadAssign: string;
  createdOn: string;
  lastActivity: string;
  avatarUrl: string;
  totalLeads: string;
  totalCalls: string;
  totalDeals: string;
  conversionRate: string;
  quickLinks: EmployeeQuickLink[];
  activities: EmployeeActivity[];
};

const formatRole = (role?: string | null) => {
  if (!role?.trim()) return '-';
  const label = role
    .trim()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, char => char.toUpperCase());
  return `${label} (${label})`;
};

const formatStatus = (status?: string | null) => {
  if (!status?.trim()) return '-';
  return status
    .trim()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, char => char.toUpperCase());
};

const formatJdLead = (value?: string | null) => {
  if (!value?.trim()) return '-';
  const normalized = value.trim().toLowerCase();
  if (normalized === 'yes') return 'Yes';
  if (normalized === 'no') return 'No';
  return value.trim();
};

const mapDetail = (data: EmployeeDetailData): DetailViewModel => {
  const employee = data.employee;
  return {
    id: String(employee.id),
    name: textOrFallback(employee.name),
    email: textOrFallback(employee.email),
    mobile: textOrFallback(employee.mobile),
    role: formatRole(employee.role),
    status: formatStatus(employee.status),
    empId: `EMP${String(employee.id).padStart(4, '0')}`,
    manager: textOrFallback(employee.manager),
    maxQuotDiscount: textOrFallback(employee.max_quot_discount),
    jdLeadAssign: formatJdLead(employee.jd_lead_assign),
    createdOn: formatDate(employee.created_at),
    lastActivity: data.activities?.[0]?.time || 'Recently Active',
    avatarUrl:
      employee.avatar_url?.trim() || employee.profile_image_url?.trim() || '',
    totalLeads: String(data.total_leads ?? 0),
    totalCalls: String(data.total_calls ?? 0),
    totalDeals: String(data.total_deals ?? 0),
    conversionRate: data.conversion_rate?.trim() || '0%',
    quickLinks: data.quick_links ?? [],
    activities: data.activities ?? [],
  };
};

const getStatusStyle = (status: string) => {
  switch (status.toLowerCase()) {
    case 'active':
      return { badge: styles.statusActive, text: styles.statusActiveText };
    case 'inactive':
      return { badge: styles.statusInactive, text: styles.statusInactiveText };
    default:
      return { badge: styles.statusDefault, text: styles.statusDefaultText };
  }
};

const getActionIcon = (label: string) => {
  const value = label.toLowerCase();
  if (value.includes('lead')) return 'users';
  if (value.includes('follow')) return 'phone';
  if (value.includes('quotation')) return 'file-text';
  return 'link';
};

const getActionRoute = (label: string) => {
  const value = label.toLowerCase();
  if (value.includes('lead')) return 'Leads';
  if (value.includes('follow')) return 'Followup';
  if (value.includes('quotation')) return 'Quotation';
  return null;
};

export default function EmployeeDetailView() {
  const route = useRoute<any>();
  const employeeId = route.params?.employeeId as string | number | undefined;
  const dispatch = useAppDispatch();
  const [detail, setDetail] = useState<DetailViewModel | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (employeeId == null || employeeId === '') return;

      const fetchDetail = async () => {
        dispatch(showLoader({ transparent: true }));
        try {
          const response = await employeesApi.getEmployeeById(employeeId);
          if (response.success === false || !response.data?.employee) {
            dispatch(
              showToast({
                message: response.message || 'Unable to fetch employee details.',
                type: 'error',
              }),
            );
            return;
          }
          setDetail(mapDetail(response.data));
        } catch {
          dispatch(
            showToast({
              message: 'Something went wrong while fetching employee details.',
              type: 'error',
            }),
          );
        } finally {
          dispatch(hideLoader());
        }
      };

      fetchDetail();
    }, [employeeId, dispatch]),
  );

  const infoRows = detail
    ? [
        { label: 'Name', value: detail.name },
        { label: 'Designation', value: detail.role },
        { label: 'Contact No.', value: detail.mobile },
        { label: 'Email', value: detail.email },
        { label: 'Password', value: '••••••••••••' },
        { label: 'Account Owner (Manager)', value: detail.manager },
        { label: 'Created on', value: detail.createdOn },
        { label: 'Status', value: detail.status },
        { label: 'Last Activity', value: detail.lastActivity },
        { label: 'Employee ID', value: detail.empId },
        { label: 'Max Quot. Discount', value: detail.maxQuotDiscount },
        { label: 'JD Leads Assign', value: detail.jdLeadAssign },
      ]
    : [];

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      {/* <StatusBar
        backgroundColor="#FFFFFF"
        barStyle="dark-content"
        translucent={false}
      /> */}

      <Header
        title="Employee Detail"
        leftIconType="back"
        onLeftPress={() => goBack()}
        rightIconName="create-outline"
        onRightPress={() => {
          if (employeeId == null || employeeId === '') return;
          navigate('AddEmployee', { employeeId });
        }}
      />
      <View style={styles.bottomShadow} />
      <View style={styles.contentContainer}>
     
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {detail ? (
          <>
            <View style={styles.profileCard}>
              <View style={styles.profileTop}>
                <View
                  style={[
                    styles.avatar,
                    { backgroundColor: getColorFromName(detail.name) },
                  ]}
                >
                  {detail.avatarUrl ? (
                    <Image
                      source={{ uri: detail.avatarUrl }}
                      style={styles.avatarImage}
                    />
                  ) : (
                    <Text style={styles.avatarText}>
                      {getInitialFromName(detail.name)}
                    </Text>
                  )}
                </View>

                <View style={styles.profileInfo}>
                  <Text style={styles.name}>{detail.name}</Text>
                  <View style={styles.badgeRow}>
                    <View style={styles.roleBadge}>
                      <Text style={styles.roleBadgeText}>{detail.role}</Text>
                    </View>
                    <View style={styles.empBadge}>
                      <Text style={styles.empBadgeText}>{detail.empId}</Text>
                    </View>
                  </View>
                </View>

                <View
                  style={[
                    styles.statusBadge,
                    getStatusStyle(detail.status).badge,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      getStatusStyle(detail.status).text,
                    ]}
                  >
                    {detail.status}
                  </Text>
                </View>
              </View>

              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{detail.totalLeads}</Text>
                  <Text style={styles.statLabel}>LEADS</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{detail.totalCalls}</Text>
                  <Text style={styles.statLabel}>CALLS</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{detail.totalDeals}</Text>
                  <Text style={styles.statLabel}>DEALS</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{detail.conversionRate}</Text>
                  <Text style={styles.statLabel}>CONV.</Text>
                </View>
              </View>
            </View>

            <Text style={styles.sectionTitle}>Employee Information</Text>
            <View style={styles.infoCard}>
              {infoRows.map((row, index) => (
                <View
                  key={row.label}
                  style={[
                    styles.infoRow,
                    index === infoRows.length - 1 && styles.infoRowLast,
                  ]}
                >
                  <Text style={styles.infoLabel}>{row.label}</Text>
                  <Text style={styles.infoValue}>{row.value}</Text>
                </View>
              ))}
            </View>

            {detail.quickLinks.length ? (
              <>
                <Text style={styles.sectionTitle}>Quick Action</Text>
                <View style={styles.actionCard}>
                  {detail.quickLinks.map((item, index) => {
                    const isLast = index === detail.quickLinks.length - 1;
                    return (
                      <Pressable
                        key={`${item.label}-${index}`}
                        style={[
                          styles.actionItem,
                          isLast && styles.actionItemLast,
                        ]}
                        onPress={() => {
                          const screenName = getActionRoute(item.label);
                          if (screenName) {
                            navigate(screenName, {});
                            return;
                          }
                          dispatch(
                            showToast({
                              message: `${item.label} coming soon`,
                              type: 'info',
                            }),
                          );
                        }}
                      >
                        <View style={styles.actionIcon}>
                          <Icon
                            family="Feather"
                            name={getActionIcon(item.label)}
                            size={16}
                            color="#075DB3"
                          />
                        </View>
                        <Text style={styles.actionLabel}>{item.label}</Text>
                        <Icon
                          family="Feather"
                          name="chevron-right"
                          size={18}
                          color="#8B929D"
                        />
                      </Pressable>
                    );
                  })}
                </View>
              </>
            ) : null}

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Activities</Text>
            </View>
            <View style={styles.activityCard}>
              {detail.activities.length ? (
                detail.activities.map((item, index) => {
                  const isLast = index === detail.activities.length - 1;
                  return (
                    <View
                      style={styles.activityRow}
                      key={`${item.title}-${index}`}
                    >
                      <View style={styles.activityTrack}>
                        <View style={styles.activityDot} />
                        {!isLast ? <View style={styles.activityLine} /> : null}
                      </View>
                      <View style={styles.activityContent}>
                        <Text style={styles.activityTitle}>{item.title}</Text>
                        <Text style={styles.activityTime}>{item.time}</Text>
                      </View>
                    </View>
                  );
                })
              ) : (
                <Text style={styles.emptyInline}>No recent activities.</Text>
              )}
            </View>
          </>
        ) : (
          <Text style={styles.emptyText}>No employee details found.</Text>
        )}
      </ScrollView>
      </View>
    </SafeAreaView>
  );
}
