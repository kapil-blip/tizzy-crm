import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import Header from '../../../../../components/Header';
import Icon from '../../../../../components/Icon';
import {
  goBack,
  navigate,
} from '../../../../../navigation/NavigationService';
import { settingsApi } from '../../../../../services/apiservices/settingsApi';
import type {
  DesignationItem,
  DesignationsSummary,
} from '../../../../../services/apiservices/settingsApi';
import { useAppDispatch } from '../../../../../store/hooks';
import {
  hideLoader,
  showLoader,
  showToast,
} from '../../../../../store/slices/viewSlice';
import { formatDate, textOrFallback } from '../../../../../utils/Utils';
import styles from './DesignationStyle';

type DesignationCard = {
  id: string;
  designationCode: string;
  name: string;
  department: string;
  description: string;
  employeeCount: number;
  createdOn: string;
};

const SEARCH_DEBOUNCE_MS = 400;

const formatDesignationId = (id: number | string) =>
  `DS${String(id).padStart(3, '0')}`;

const mapDesignation = (item: DesignationItem): DesignationCard => ({
  id: String(item.id),
  designationCode: formatDesignationId(item.id),
  name: item.name?.trim() || '',
  department: item.department?.trim() || '',
  description: item.description?.trim() || '',
  employeeCount:
    typeof item.employee_count === 'number' && !Number.isNaN(item.employee_count)
      ? item.employee_count
      : 0,
  createdOn: formatDate(item.created_at),
});

export default function DesignationView() {
  const dispatch = useAppDispatch();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [items, setItems] = useState<DesignationCard[]>([]);
  const [summary, setSummary] = useState<DesignationsSummary | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DesignationCard | null>(
    null,
  );
  const requestIdRef = useRef(0);
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    const timer = setTimeout(
      () => setDebouncedSearch(search.trim()),
      SEARCH_DEBOUNCE_MS,
    );
    return () => clearTimeout(timer);
  }, [search]);

  const fetchDesignations = useCallback(
    async (mode: 'initial' | 'silent' | 'refresh') => {
      const requestId = ++requestIdRef.current;

      if (mode === 'initial') {
        dispatch(showLoader({ transparent: true }));
      } else if (mode === 'refresh') {
        setRefreshing(true);
      }

      try {
        const response = await settingsApi.getDesignations({
          search: debouncedSearch || undefined,
        });
        if (requestId !== requestIdRef.current) return;

        if (response.success && response.data) {
          setItems((response.data.designations ?? []).map(mapDesignation));
          setSummary(response.data.summary ?? null);
          hasLoadedRef.current = true;
        } else {
          dispatch(
            showToast({
              message: response.message || 'Unable to fetch designations.',
              type: 'error',
            }),
          );
        }
      } catch {
        if (requestId === requestIdRef.current) {
          dispatch(
            showToast({
              message: 'Something went wrong while fetching designations.',
              type: 'error',
            }),
          );
        }
      } finally {
        if (mode === 'initial') dispatch(hideLoader());
        if (requestId === requestIdRef.current) {
          setRefreshing(false);
        }
      }
    },
    [debouncedSearch, dispatch],
  );

  useFocusEffect(
    useCallback(() => {
      fetchDesignations(hasLoadedRef.current ? 'silent' : 'initial');
    }, [fetchDesignations]),
  );

  const summaryCards = [
    {
      label: 'Total Designations',
      value: String(summary?.total ?? 0),
      icon: 'briefcase',
      iconColor: '#3B82F6',
      iconBg: '#E8F1FF',
    },
    {
      label: 'Total Employees',
      value: String(summary?.employees ?? 0),
      icon: 'users',
      iconColor: '#8B5CF6',
      iconBg: '#F3E8FF',
    },
    {
      label: 'Most Common Designation',
      value: textOrFallback(summary?.most_common),
      icon: 'trending-up',
      iconColor: '#22C55E',
      iconBg: '#DCFCE7',
    },
    {
      label: 'Management Designations',
      value: String(summary?.management ?? 0),
      icon: 'user-check',
      iconColor: '#F59E0B',
      iconBg: '#FEF3C7',
    },
  ];

  const closeDeleteModal = () => setDeleteTarget(null);

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    const target = deleteTarget;
    closeDeleteModal();
    dispatch(showLoader({ transparent: true }));
    try {
      const response = await settingsApi.deleteDesignation(target.id);
      if (!response.success) {
        dispatch(
          showToast({
            message: response.message || 'Unable to delete designation.',
            type: 'error',
          }),
        );
        return;
      }

      dispatch(
        showToast({
          message: response.message || 'Designation deleted.',
          type: 'success',
        }),
      );
      await fetchDesignations('silent');
    } catch {
      dispatch(
        showToast({
          message: 'Something went wrong while deleting designation.',
          type: 'error',
        }),
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  const renderItem = ({ item }: { item: DesignationCard }) => (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.infoWrap}>
          <Text style={styles.name} numberOfLines={1}>
            {textOrFallback(item.name)}
          </Text>
          <View style={styles.statusIdBadge}>
            <Text style={styles.statusIdText}>{item.designationCode}</Text>
          </View>
        </View>

        <View style={styles.actionsRow}>
          <Pressable
            style={({ pressed }) => [
              styles.actionBtn,
              { opacity: pressed ? 0.7 : 1 },
            ]}
            onPress={() =>
              navigate('AddDesignation', {
                designationId: item.id,
                name: item.name,
                department: item.department,
                description: item.description,
                employeeCount: item.employeeCount,
              })
            }
            hitSlop={6}
          >
            <Icon family="Feather" name="edit-2" size={15} color="#737B86" />
          </Pressable>
          <Pressable
            style={({ pressed }) => [
              styles.actionBtn,
              { opacity: pressed ? 0.7 : 1 },
            ]}
            onPress={() => setDeleteTarget(item)}
            hitSlop={6}
          >
            <Icon family="Feather" name="trash-2" size={15} color="#737B86" />
          </Pressable>
        </View>
      </View>

      <View style={styles.metaBlock}>
        {item.department ? (
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Department</Text>
            <Text style={styles.metaValue}>{item.department}</Text>
          </View>
        ) : null}
        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Created on</Text>
          <Text style={styles.metaValue}>{item.createdOn}</Text>
        </View>
      </View>
    </View>
  );

  const listHeader = (
    <>
      <View style={styles.searchRow}>
        <View style={styles.searchContainer}>
          <Icon family="Feather" name="search" size={18} color="#737B86" />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search designation"
            placeholderTextColor="#9AA9BF"
            style={styles.searchInput}
            returnKeyType="search"
          />
        </View>
      </View>

      <View style={styles.statsGrid}>
        {summaryCards.map(card => (
          <View key={card.label} style={styles.statCard}>
            <View style={[styles.statIconWrap, { backgroundColor: card.iconBg }]}>
              <Icon
                family="Feather"
                name={card.icon}
                size={16}
                color={card.iconColor}
              />
            </View>
            <Text style={styles.statLabel} numberOfLines={2}>
              {card.label}
            </Text>
            <Text style={styles.statValue} numberOfLines={2}>
              {card.value}
            </Text>
          </View>
        ))}
      </View>

      <Text style={styles.countText}>
        {items.length
          ? `Showing 1 - ${items.length} from ${summary?.total ?? items.length} Designation`
          : 'Showing 0 Designation'}
      </Text>
    </>
  );

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <StatusBar
        backgroundColor="#FFFFFF"
        barStyle="dark-content"
        translucent={false}
      />

      <Header
        title="Designation"
        leftIconType="back"
        onLeftPress={() => goBack()}
      />
      <View style={styles.bottomShadow} />

      <View style={styles.content}>
        <FlatList
          data={items}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          ListHeaderComponent={listHeader}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshing={refreshing}
          onRefresh={() => fetchDesignations('refresh')}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No designations found.</Text>
          }
        />
      </View>

      <Pressable
        style={({ pressed }) => [styles.fab, { opacity: pressed ? 0.85 : 1 }]}
        onPress={() => navigate('AddDesignation', {})}
      >
        <Icon family="Feather" name="plus" size={24} color="#FFFFFF" />
      </Pressable>

      <Modal
        visible={!!deleteTarget}
        transparent
        animationType="fade"
        onRequestClose={closeDeleteModal}
      >
        <Pressable style={styles.modalOverlay} onPress={closeDeleteModal}>
          <Pressable style={styles.modalContainer} onPress={() => undefined}>
            <Text style={styles.modalTitle}>Delete Designation</Text>
            <Text style={styles.modalMessage}>
              {deleteTarget
                ? `Are you sure you want to delete "${deleteTarget.name}"?`
                : 'Are you sure you want to delete this designation?'}
            </Text>
            <View style={styles.modalActions}>
              <Pressable
                style={({ pressed }) => [
                  styles.modalCancelBtn,
                  { opacity: pressed ? 0.75 : 1 },
                ]}
                onPress={closeDeleteModal}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [
                  styles.modalDeleteBtn,
                  { opacity: pressed ? 0.85 : 1 },
                ]}
                onPress={confirmDelete}
              >
                <Text style={styles.modalDeleteText}>Delete</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
