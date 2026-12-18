import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  type BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import React, {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ElementRef,
} from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import DatePicker, { parseDisplayDate } from './DatePicker';
import Icon from './Icon';
import styles from '../assets/style/FilterOptionsModalStyle';

export type FilterOption = { value: string; label: string };

export type FilterValues = {
  dateType: string;
  fromDate: string;
  toDate: string;
  status: string;
  role?: string;
  month?: string;
  paymentStatus?: string;
  dealType?: string;
  assignedTo?: string;
  poStatus?: string;
  sort?: string;
  sortDir?: string;
  priority?: string;
  bifurcation?: string;
};

type DropdownKey =
  | 'dateType'
  | 'status'
  | 'role'
  | 'month'
  | 'paymentStatus'
  | 'dealType'
  | 'assignedTo'
  | 'poStatus'
  | 'sort'
  | 'sortDir'
  | 'priority'
  | 'bifurcation';

type Props = {
  visible: boolean;
  onClose: () => void;
  value: FilterValues;
  dateTypeOptions?: FilterOption[];
  statusOptions: FilterOption[];
  roleOptions?: FilterOption[];
  monthOptions?: FilterOption[];
  paymentStatusOptions?: FilterOption[];
  dealTypeOptions?: FilterOption[];
  employeeOptions?: FilterOption[];
  poStatusOptions?: FilterOption[];
  sortOptions?: FilterOption[];
  sortDirOptions?: FilterOption[];
  priorityOptions?: FilterOption[];
  bifurcationOptions?: FilterOption[];
  showDateFilters?: boolean;
  showDateType?: boolean;
  showStatus?: boolean;
  dateRangeLabel?: string;
  statusLabel?: string;
  roleLabel?: string;
  employeeLabel?: string;
  priorityLabel?: string;
  bifurcationLabel?: string;
  sheetName?: string;
  snapPoints?: string[];
  onApply: (next: FilterValues) => void;
};

// const SNAP_POINTS = ['92%'] as const;

export default function FilterOptionsModal({
  snapPoints = ['92%'],
  visible,
  onClose,
  value,
  dateTypeOptions = [],
  statusOptions,
  roleOptions,
  monthOptions,
  paymentStatusOptions,
  dealTypeOptions,
  employeeOptions,
  poStatusOptions,
  sortOptions,
  sortDirOptions,
  priorityOptions,
  bifurcationOptions,
  showDateFilters = true,
  showDateType = true,
  showStatus = true,
  dateRangeLabel = 'Date Range',
  statusLabel = 'Status',
  roleLabel = 'Role',
  employeeLabel = 'Employee',
  priorityLabel = 'Lead Priority',
  bifurcationLabel = 'Lead Bifurcation',
  sheetName,
  onApply,
}: Props) {
  const insets = useSafeAreaInsets();
  const generatedId = useId();
  const modalName = sheetName ?? `filter-options-${generatedId}`;
  const sheetRef = useRef<ElementRef<typeof BottomSheetModal>>(null);
  const visibleRef = useRef(visible);
  const isMountedRef = useRef(true);
  const [draft, setDraft] = useState<FilterValues>(value);
  const [openDropdown, setOpenDropdown] = useState<DropdownKey | null>(null);
  const [datePicker, setDatePicker] = useState<'from' | 'to' | null>(null);
  const scrollContentStyle = useMemo(
    () => [
      styles.scrollContent,
      { paddingBottom: Math.max(insets.bottom, 16) + 24 },
    ],
    [insets.bottom],
  );

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    visibleRef.current = visible;
  }, [visible]);

  useEffect(() => {
    if (visible) {
      setDraft(value);
      setOpenDropdown(null);
      setDatePicker(null);
    }
  }, [visible, value]);

  // Keep the sheet mounted and sync present/dismiss to `visible`.
  // Defer present so portal registration + prior dismiss can finish —
  // otherwise reopen after Apply often no-ops.
  useEffect(() => {
    let cancelled = false;
    let frameOne = 0;
    let frameTwo = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    if (visible) {
      frameOne = requestAnimationFrame(() => {
        frameTwo = requestAnimationFrame(() => {
          timer = setTimeout(() => {
            if (cancelled || !isMountedRef.current || !visibleRef.current) {
              return;
            }
            sheetRef.current?.present();
          }, 16);
        });
      });
    } else {
      sheetRef.current?.dismiss();
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(frameOne);
      cancelAnimationFrame(frameTwo);
      if (timer) clearTimeout(timer);
    };
  }, [visible]);

  const handleDismiss = useCallback(() => {
    if (visibleRef.current) {
      onClose();
    }
  }, [onClose]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.45}
        pressBehavior="close"
      />
    ),
    [],
  );

  const labelFor = (
    options: FilterOption[] | undefined,
    selected: string | undefined,
    fallback = 'Select',
  ) =>
    options?.find(item => item.value === (selected ?? ''))?.label || fallback;

  const toggleDropdown = (key: DropdownKey) => {
    setOpenDropdown(prev => (prev === key ? null : key));
  };

  const renderSelect = (
    label: string,
    key: DropdownKey,
    selected: string | undefined,
    options: FilterOption[] | undefined,
    onSelect: (nextValue: string) => void,
  ) => {
    if (!options?.length) return null;

    return (
      <>
        <Text style={styles.fieldLabel}>{label}</Text>
        <Pressable style={styles.selectInput} onPress={() => toggleDropdown(key)}>
          <Text
            style={[
              styles.selectText,
              !selected && styles.selectPlaceholder,
            ]}
          >
            {labelFor(options, selected)}
          </Text>
          <Icon family="Feather" name="chevron-down" size={18} color="#9AA9BF" />
        </Pressable>
        {openDropdown === key ? (
          <View style={styles.optionList}>
            {options.map(item => (
              <Pressable
                key={`${key}-${item.value || 'all'}`}
                style={styles.option}
                onPress={() => {
                  onSelect(item.value);
                  setOpenDropdown(null);
                }}
              >
                <Text style={styles.optionText}>{item.label}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </>
    );
  };

  const handleReset = () => {
    setDraft({
      dateType: dateTypeOptions[0]?.value ?? '',
      fromDate: '',
      toDate: '',
      status: '',
      role: '',
      month: '',
      paymentStatus: '',
      dealType: '',
      assignedTo: '',
      poStatus: '',
      sort: sortOptions?.[0]?.value ?? '',
      sortDir: sortDirOptions?.[0]?.value ?? '',
      priority: '',
      bifurcation: '',
    });
    setOpenDropdown(null);
  };

  const handleApply = () => {
    onApply(draft);
    onClose();
  };

  const handleClosePress = () => {
    onClose();
  };

  return (
    <>
      <BottomSheetModal
        ref={sheetRef}
        name={modalName}
        snapPoints={[...snapPoints]}
        enableDynamicSizing={false}
        enablePanDownToClose
        enableHandlePanningGesture
        enableContentPanningGesture={false}
        topInset={insets.top}
        backdropComponent={renderBackdrop}
        onDismiss={handleDismiss}
        handleIndicatorStyle={styles.handleIndicator}
        backgroundStyle={styles.sheetBackground}
        android_keyboardInputMode="adjustResize"
      >
        {/* Do not wrap ScrollView in BottomSheetView — it clips long filter lists. */}
        <BottomSheetScrollView
          contentContainerStyle={scrollContentStyle}
          showsVerticalScrollIndicator
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled
          bounces
        >
          <View style={styles.headerRow}>
            <Text style={styles.headerTitle}>Filters Options</Text>
            <Pressable
              style={styles.closeBtn}
              onPress={handleClosePress}
              hitSlop={12}
              accessibilityLabel="Close filters"
            >
              <Icon family="Ionicons" name="close" size={24} color="#9BA6B7" />
            </Pressable>
          </View>

          <View style={styles.scrollBody}>
            {showDateFilters ? (
              <>
                {showDateType
                  ? renderSelect(
                      'Date Type',
                      'dateType',
                      draft.dateType,
                      dateTypeOptions,
                      nextValue =>
                        setDraft(prev => ({ ...prev, dateType: nextValue })),
                    )
                  : null}

                {renderSelect(
                  'Month',
                  'month',
                  draft.month,
                  monthOptions,
                  nextValue =>
                    setDraft(prev => ({ ...prev, month: nextValue })),
                )}

                <Text style={styles.fieldLabel}>{dateRangeLabel}</Text>
                <View style={styles.dateRow}>
                  <View style={styles.dateField}>
                    <Pressable
                      style={styles.dateInput}
                      onPress={() => setDatePicker('from')}
                    >
                      <Text
                        style={[
                          styles.selectText,
                          !draft.fromDate && styles.selectPlaceholder,
                        ]}
                      >
                        {draft.fromDate || 'dd-mm-yyyy'}
                      </Text>
                      <Icon
                        family="Feather"
                        name="calendar"
                        size={16}
                        color="#0561B9"
                      />
                    </Pressable>
                  </View>
                  <View style={styles.dateField}>
                    <Pressable
                      style={styles.dateInput}
                      onPress={() => setDatePicker('to')}
                    >
                      <Text
                        style={[
                          styles.selectText,
                          !draft.toDate && styles.selectPlaceholder,
                        ]}
                      >
                        {draft.toDate || 'dd-mm-yyyy'}
                      </Text>
                      <Icon
                        family="Feather"
                        name="calendar"
                        size={16}
                        color="#0561B9"
                      />
                    </Pressable>
                  </View>
                </View>
              </>
            ) : null}

            {showStatus
              ? renderSelect(
                  statusLabel,
                  'status',
                  draft.status,
                  statusOptions,
                  nextValue =>
                    setDraft(prev => ({ ...prev, status: nextValue })),
                )
              : null}

            {renderSelect(
              'Payment Status',
              'paymentStatus',
              draft.paymentStatus,
              paymentStatusOptions,
              nextValue =>
                setDraft(prev => ({ ...prev, paymentStatus: nextValue })),
            )}

            {renderSelect(
              'Deal Type',
              'dealType',
              draft.dealType,
              dealTypeOptions,
              nextValue =>
                setDraft(prev => ({ ...prev, dealType: nextValue })),
            )}

            {renderSelect(
              employeeLabel,
              'assignedTo',
              draft.assignedTo,
              employeeOptions,
              nextValue =>
                setDraft(prev => ({ ...prev, assignedTo: nextValue })),
            )}

            {renderSelect(
              priorityLabel,
              'priority',
              draft.priority,
              priorityOptions,
              nextValue =>
                setDraft(prev => ({ ...prev, priority: nextValue })),
            )}

            {renderSelect(
              bifurcationLabel,
              'bifurcation',
              draft.bifurcation,
              bifurcationOptions,
              nextValue =>
                setDraft(prev => ({ ...prev, bifurcation: nextValue })),
            )}

            {renderSelect(
              'PO Status',
              'poStatus',
              draft.poStatus,
              poStatusOptions,
              nextValue =>
                setDraft(prev => ({ ...prev, poStatus: nextValue })),
            )}

            {roleOptions?.length
              ? renderSelect(
                  roleLabel,
                  'role',
                  draft.role,
                  roleOptions,
                  nextValue =>
                    setDraft(prev => ({ ...prev, role: nextValue })),
                )
              : null}

            {renderSelect(
              'Sort By',
              'sort',
              draft.sort,
              sortOptions,
              nextValue => setDraft(prev => ({ ...prev, sort: nextValue })),
            )}

            {renderSelect(
              'Sort Direction',
              'sortDir',
              draft.sortDir,
              sortDirOptions,
              nextValue =>
                setDraft(prev => ({ ...prev, sortDir: nextValue })),
            )}
          </View>

          <View style={styles.footer}>
            <Pressable style={styles.resetBtn} onPress={handleReset}>
              <Text style={styles.resetBtnText}>Reset</Text>
            </Pressable>
            <Pressable style={styles.applyBtn} onPress={handleApply}>
              <Text style={styles.applyBtnText}>Apply Filters</Text>
            </Pressable>
          </View>
        </BottomSheetScrollView>
      </BottomSheetModal>

      <DatePicker
        visible={!!datePicker}
        title={datePicker === 'to' ? 'To Date' : 'From Date'}
        value={datePicker === 'to' ? draft.toDate : draft.fromDate}
        minDate={
          datePicker === 'to'
            ? parseDisplayDate(draft.fromDate) ?? undefined
            : undefined
        }
        maxDate={
          datePicker === 'from'
            ? parseDisplayDate(draft.toDate) ?? undefined
            : undefined
        }
        onClose={() => setDatePicker(null)}
        onSelect={selected => {
          if (datePicker === 'from') {
            setDraft(prev => ({ ...prev, fromDate: selected }));
          } else {
            setDraft(prev => ({ ...prev, toDate: selected }));
          }
          setDatePicker(null);
        }}
      />
    </>
  );
}
