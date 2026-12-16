import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import Header from '../../../../../components/Header';
import Icon from '../../../../../components/Icon';
import { goBack, navigate } from '../../../../../navigation/NavigationService';
import { settingsApi } from '../../../../../services/apiservices/settingsApi';
import type {
  LeadSourceItem,
  LeadSourcesSummary,
} from '../../../../../services/apiservices/settingsApi';
import { useAppDispatch } from '../../../../../store/hooks';
import {
  hideLoader,
  showLoader,
  showToast,
} from '../../../../../store/slices/viewSlice';
import {
  formatDate,
  getColorFromName,
  getInitialFromName,
  textOrFallback,
} from '../../../../../utils/Utils';
import styles from './LeadSourcesStyle';

type SourceCard = {
  id: string;
  sourceId: string;
  name: string;
  leads: string;
  createdOn: string;
  logoUrl: string;
  status: string;
};

const SEARCH_DEBOUNCE_MS = 400;

const formatSourceId = (id: number | string) =>
  `LS${String(id).padStart(3, '0')}`;

const mapSource = (item: LeadSourceItem): SourceCard => ({
  id: String(item.id),
  sourceId: formatSourceId(item.id),
  name: textOrFallback(item.name),
  leads:
    item.leads_count == null || item.leads_count === 0
      ? '-'
      : String(item.leads_count),
  createdOn: formatDate(item.created_at),
  logoUrl: item.logo_url?.trim() || '',
  status: item.status?.trim() || '',
});

export default function LeadSourcesView() {
  const dispatch = useAppDispatch();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [items, setItems] = useState<SourceCard[]>([]);
  const [summary, setSummary] = useState<LeadSourcesSummary | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<SourceCard | null>(null);
  const requestIdRef = useRef(0);
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    const timer = setTimeout(
      () => setDebouncedSearch(search.trim()),
      SEARCH_DEBOUNCE_MS,
    );
    return () => clearTimeout(timer);
  }, [search]);

  const fetchLeadSources = useCallback(
    async (mode: 'initial' | 'silent' | 'refresh') => {
      const requestId = ++requestIdRef.current;

      if (mode === 'initial') {
        dispatch(showLoader({ transparent: true }));
      } else if (mode === 'refresh') {
        setRefreshing(true);
      }

      try {
        const response = await settingsApi.getLeadSources();
        if (requestId !== requestIdRef.current) return;

        if (response.success && response.data) {
          setItems((response.data.items ?? []).map(mapSource));
          setSummary(response.data.summary ?? null);
          hasLoadedRef.current = true;
        } else {
          dispatch(
            showToast({
              message: response.message || 'Unable to fetch lead sources.',
              type: 'error',
            }),
          );
        }
      } catch {
        if (requestId === requestIdRef.current) {
          dispatch(
            showToast({
              message: 'Something went wrong while fetching lead sources.',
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
    [dispatch],
  );

  useFocusEffect(
    useCallback(() => {
      fetchLeadSources(hasLoadedRef.current ? 'silent' : 'initial');
    }, [fetchLeadSources]),
  );

  const filteredItems = useMemo(() => {
    if (!debouncedSearch) return items;
    const query = debouncedSearch.toLowerCase();
    return items.filter(
      item =>
        item.name.toLowerCase().includes(query) ||
        item.sourceId.toLowerCase().includes(query),
    );
  }, [debouncedSearch, items]);

  const summaryCards = [
    {
      label: 'Total Sources',
      value: String(summary?.total_sources ?? 0),
    },
    {
      label: 'Total Leads',
      value: String(summary?.total_leads ?? 0),
    },
    {
      label: 'Top Lead Source',
      value: textOrFallback(summary?.top_lead_source),
    },
    {
      label: 'Conversion Rate',
      value: textOrFallback(summary?.conversion_rate),
    },
    {
      label: 'New Leads This Month',
      value: String(summary?.new_leads_this_month ?? 0),
    },
  ];

  const closeDeleteModal = () => setDeleteTarget(null);

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    const target = deleteTarget;
    closeDeleteModal();
    dispatch(showLoader({ transparent: true }));
    try {
      const response = await settingsApi.deleteLeadSource(target.id);
      if (!response.success) {
        dispatch(
          showToast({
            message: response.message || 'Unable to delete lead source.',
            type: 'error',
          }),
        );
        return;
      }

      dispatch(
        showToast({
          message: response.message || 'Lead source deleted.',
          type: 'success',
        }),
      );
      await fetchLeadSources('silent');
    } catch {
      dispatch(
        showToast({
          message: 'Something went wrong while deleting lead source.',
          type: 'error',
        }),
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  const renderItem = ({ item }: { item: SourceCard }) => (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View
          style={[
            styles.logo,
            { backgroundColor: getColorFromName(item.name) },
          ]}
        >
          {item.logoUrl ? (
            <Image source={{ uri: item.logoUrl }} style={styles.logoImage} />
          ) : (
            <Text style={styles.logoText}>{getInitialFromName(item.name)}</Text>
          )}
        </View>

        <View style={styles.infoWrap}>
          <Text style={styles.name} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.sourceId} numberOfLines={1}>
            {item.sourceId}
          </Text>
        </View>

        <View style={styles.actionsRow}>
          <Pressable
            style={({ pressed }) => [
              styles.actionBtn,
              { opacity: pressed ? 0.7 : 1 },
            ]}
            onPress={() =>
              navigate('AddLeadSource', {
                sourceId: item.id,
                name: item.name,
                status: item.status,
                logoUrl: item.logoUrl,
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
        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Leads</Text>
          <Text style={styles.metaValue}>{item.leads}</Text>
        </View>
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
            placeholder="Search lead sources"
            placeholderTextColor="#9AA9BF"
            style={styles.searchInput}
            returnKeyType="search"
          />
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.statsScroll}
        contentContainerStyle={styles.statsContent}
      >
        {summaryCards.map(card => (
          <View key={card.label} style={styles.statCard}>
            <Text style={styles.statLabel} numberOfLines={2}>
              {card.label}
            </Text>
            <Text style={styles.statValue} numberOfLines={1}>
              {card.value}
            </Text>
          </View>
        ))}
      </ScrollView>

      <Text style={styles.countText}>
        {filteredItems.length
          ? `Showing 1 - ${filteredItems.length} from ${filteredItems.length} Lead Sources`
          : 'Showing 0 Lead Sources'}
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
        title="Lead Sources"
        leftIconType="back"
        onLeftPress={() => goBack()}
      />
      <View style={styles.bottomShadow} />

      <View style={styles.content}>
        <FlatList
          data={filteredItems}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          ListHeaderComponent={listHeader}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshing={refreshing}
          onRefresh={() => fetchLeadSources('refresh')}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No lead sources found.</Text>
          }
        />
      </View>

      <Pressable
        style={({ pressed }) => [styles.fab, { opacity: pressed ? 0.85 : 1 }]}
        onPress={() => navigate('AddLeadSource', {})}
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
            <Text style={styles.modalTitle}>Delete Lead Source</Text>
            <Text style={styles.modalMessage}>
              {deleteTarget
                ? `Are you sure you want to delete "${deleteTarget.name}"?`
                : 'Are you sure you want to delete this lead source?'}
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
