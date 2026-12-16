import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { goBack, navigate } from '../../../../../navigation/NavigationService';
import { settingsApi } from '../../../../../services/apiservices/settingsApi';
import type {
  LeadBifurcationItem,
  LeadBifurcationsResponseData,
} from '../../../../../services/apiservices/settingsApi';
import { useAppDispatch } from '../../../../../store/hooks';
import {
  hideLoader,
  showLoader,
  showToast,
} from '../../../../../store/slices/viewSlice';
import { formatDate, textOrFallback } from '../../../../../utils/Utils';
import styles from './LeadBifurcationStyle';

type BifurcationCard = {
  id: string;
  bifurcationCode: string;
  name: string;
  description: string;
  createdOn: string;
};

const SEARCH_DEBOUNCE_MS = 400;

const formatBifurcationId = (id: number | string) =>
  `LB${String(id).padStart(3, '0')}`;

const pickItems = (
  data: LeadBifurcationsResponseData,
): LeadBifurcationItem[] =>
  data.items ?? data.lead_bifurcations ?? data.bifurcations ?? [];

const mapBifurcation = (item: LeadBifurcationItem): BifurcationCard => ({
  id: String(item.id),
  bifurcationCode: formatBifurcationId(item.id),
  name: (item.name || item.bifurcation || item.title || '').trim(),
  description: item.description?.trim() || '',
  createdOn: formatDate(item.created_at),
});

export default function LeadBifurcationView() {
  const dispatch = useAppDispatch();
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [items, setItems] = useState<BifurcationCard[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<BifurcationCard | null>(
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

  const fetchLeadBifurcations = useCallback(
    async (mode: 'initial' | 'silent' | 'refresh') => {
      const requestId = ++requestIdRef.current;

      if (mode === 'initial') {
        dispatch(showLoader({ transparent: true }));
      } else if (mode === 'refresh') {
        setRefreshing(true);
      }

      try {
        const response = await settingsApi.getLeadBifurcations();
        if (requestId !== requestIdRef.current) return;

        if (response.success && response.data) {
          setItems(pickItems(response.data).map(mapBifurcation));
          hasLoadedRef.current = true;
        } else {
          dispatch(
            showToast({
              message:
                response.message || 'Unable to fetch lead bifurcations.',
              type: 'error',
            }),
          );
        }
      } catch {
        if (requestId === requestIdRef.current) {
          dispatch(
            showToast({
              message:
                'Something went wrong while fetching lead bifurcations.',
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
      fetchLeadBifurcations(hasLoadedRef.current ? 'silent' : 'initial');
    }, [fetchLeadBifurcations]),
  );

  const filteredItems = useMemo(() => {
    if (!debouncedSearch) return items;
    const query = debouncedSearch.toLowerCase();
    return items.filter(
      item =>
        item.name.toLowerCase().includes(query) ||
        item.bifurcationCode.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query),
    );
  }, [debouncedSearch, items]);

  const closeDeleteModal = () => setDeleteTarget(null);

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    const target = deleteTarget;
    closeDeleteModal();
    dispatch(showLoader({ transparent: true }));
    try {
      const response = await settingsApi.deleteLeadBifurcation(target.id);
      if (!response.success) {
        dispatch(
          showToast({
            message: response.message || 'Unable to delete lead bifurcation.',
            type: 'error',
          }),
        );
        return;
      }

      dispatch(
        showToast({
          message: response.message || 'Lead bifurcation deleted.',
          type: 'success',
        }),
      );
      await fetchLeadBifurcations('silent');
    } catch {
      dispatch(
        showToast({
          message: 'Something went wrong while deleting lead bifurcation.',
          type: 'error',
        }),
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  const renderItem = ({ item }: { item: BifurcationCard }) => (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.infoWrap}>
          <Text style={styles.name} numberOfLines={1}>
            {textOrFallback(item.name)}
          </Text>
          <View style={styles.statusIdBadge}>
            <Text style={styles.statusIdText}>{item.bifurcationCode}</Text>
          </View>
        </View>

        <View style={styles.actionsRow}>
          <Pressable
            style={({ pressed }) => [
              styles.actionBtn,
              { opacity: pressed ? 0.7 : 1 },
            ]}
            onPress={() =>
              navigate('AddLeadBifurcation', {
                bifurcationId: item.id,
                name: item.name,
                description: item.description,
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
          <Text style={styles.metaLabel}>Description</Text>
          <Text style={styles.metaValue}>
            {textOrFallback(item.description)}
          </Text>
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
            placeholder="Search lead bifurcation"
            placeholderTextColor="#9AA9BF"
            style={styles.searchInput}
            returnKeyType="search"
          />
        </View>
      </View>

      <Text style={styles.countText}>
        {filteredItems.length
          ? `Showing 1 - ${filteredItems.length} from ${filteredItems.length} Lead Bifurcation`
          : 'Showing 0 Lead Bifurcation'}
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
        title="Lead Bifurcation"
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
          onRefresh={() => fetchLeadBifurcations('refresh')}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No lead bifurcations found.</Text>
          }
        />
      </View>

      <Pressable
        style={({ pressed }) => [styles.fab, { opacity: pressed ? 0.85 : 1 }]}
        onPress={() => navigate('AddLeadBifurcation', {})}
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
            <Text style={styles.modalTitle}>Delete Lead Bifurcation</Text>
            <Text style={styles.modalMessage}>
              {deleteTarget
                ? `Are you sure you want to delete "${deleteTarget.name}"?`
                : 'Are you sure you want to delete this lead bifurcation?'}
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
