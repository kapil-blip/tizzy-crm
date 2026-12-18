import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Modal,
    Pressable,
    ScrollView,
    StatusBar,
    Text,
    TextInput,
    View,
} from 'react-native';
import {
    errorCodes,
    isErrorWithCode,
    pick,
    types,
} from '@react-native-documents/picker';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';

import Header from '../../../components/Header';
import Icon from '../../../components/Icon';
import { toApiDate } from '../../../components/DatePicker';
import FilterOptionsModal, {
    type FilterOption,
    type FilterValues,
} from '../../../components/FilterOptionsModal';
import styles from './LeadStyle';
import { COLORS } from '../../../assets/themes/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import FilterIcon from '../../../assets/images/option-filter.svg';
import ShapesBgIcon from '../../../assets/images/shapes-bg.svg';
import { navigate } from '../../../navigation/NavigationService';
import type { DashboardTabParamList } from '../DashboardView';
import { leadsApi } from '../../../services';
import type {
    CrmLead,
    LeadsPagination,
    LeadsStats,
} from '../../../services';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import {
    hideLoader,
    showLoader,
    showToast,
} from '../../../store/slices/viewSlice';
import {
    formatDate,
    formatMobile,
    getLeadStatusColor,
    hasModuleAccess,
    hasPermission,
    textOrFallback,
} from '../../../utils/Utils';
const DATE_TYPE_OPTIONS: FilterOption[] = [
    { value: 'created', label: 'Created Date' },
    { value: 'updated', label: 'Updated Date' },
];

const DEFAULT_LEAD_FILTERS: FilterValues = {
    dateType: 'created',
    fromDate: '',
    toDate: '',
    status: '',
    assignedTo: '',
    priority: '',
    bifurcation: '',
};

const toFilterOptionText = (value: unknown): string => {
    if (value == null) return '';
    if (typeof value === 'string' || typeof value === 'number') {
        return String(value).trim();
    }
    if (typeof value === 'object') {
        const record = value as Record<string, unknown>;
        const label =
            record.name ?? record.label ?? record.value ?? record.id ?? '';
        return String(label).trim();
    }
    return '';
};

const toFilterOptions = (
    values?: Array<unknown> | null,
    includeAll = true,
): FilterOption[] => {
    const mapped = (values ?? [])
        .map(value => {
            if (value != null && typeof value === 'object') {
                const record = value as Record<string, unknown>;
                const optionValue = toFilterOptionText(
                    record.value ?? record.id ?? record.name ?? record.label,
                );
                const optionLabel = toFilterOptionText(
                    record.label ?? record.name ?? record.value ?? record.id,
                );
                if (!optionValue && !optionLabel) return null;
                return {
                    value: optionValue || optionLabel,
                    label: optionLabel || optionValue,
                };
            }

            const text = toFilterOptionText(value);
            return text ? { value: text, label: text } : null;
        })
        .filter((item): item is FilterOption => !!item);

    if (!includeAll) return mapped;
    if (mapped.some(item => item.value === '')) return mapped;
    return [{ value: '', label: 'All' }, ...mapped];
};

type LeadStatus = string;

type Lead = {
    id: string;
    name: string;
    designation: string;
    company: string;
    mobile: string;
    email: string;
    assignedTo: string;
    date: string;
    status: LeadStatus;
};

type LeadsMeta = {
    pagination: LeadsPagination | null;
    stats: LeadsStats | null;
    employees: string[];
};

type FetchMode = 'initial' | 'silent' | 'refresh' | 'more';

const FILTERS = ['All', 'JD', 'Exhibition'];
const SEARCH_DEBOUNCE_MS = 400;
const MAX_LEAD_FILE_SIZE = 10 * 1024 * 1024;
const LEAD_FILE_REGEX = /\.(csv|xlsx|xls)$/i;

const mapLead = (lead: CrmLead): Lead => ({
    id: String(lead.id),
    name: textOrFallback(lead.name),
    designation: textOrFallback(lead.designation),
    company: textOrFallback(lead.company_name),
    mobile: formatMobile(lead.mobile_code, lead.mobile),
    email: textOrFallback(lead.email),
    assignedTo: textOrFallback(lead.assigned_to),
    date: formatDate(lead.created_at),
    status: lead.lead_status?.trim() || 'New',
});

type LeadUploadField = {
    key: string;
    label: string;
    required: boolean;
};

type LeadUploadPreview = {
    import_token: string;
    file_name: string;
    headers: string[];
    fields: LeadUploadField[];
    suggested_mapping: Record<string, number>;
    preview_rows: string[][];
    total_rows: number;
    expires_in_hours: number;
};

type LeadUploadMapping = Record<string, number | null>;

export default function LeadsView() {
    const dispatch = useAppDispatch();
    const navigation = useNavigation();
    const route = useRoute<RouteProp<DashboardTabParamList, 'Leads'>>();
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [selectedFilter, setSelectedFilter] = useState('All');
    const [filterVisible, setFilterVisible] = useState(false);
    const [appliedFilters, setAppliedFilters] =
        useState<FilterValues>(DEFAULT_LEAD_FILTERS);
    const [statusOptions, setStatusOptions] = useState<FilterOption[]>([
        { value: '', label: 'All' },
    ]);
    const [priorityOptions, setPriorityOptions] = useState<FilterOption[]>([
        { value: '', label: 'All' },
    ]);
    const [bifurcationOptions, setBifurcationOptions] = useState<FilterOption[]>([
        { value: '', label: 'All' },
    ]);
    const [leads, setLeads] = useState<Lead[]>([]);
    const [leadsMeta, setLeadsMeta] = useState<LeadsMeta>({
        pagination: null,
        stats: null,
        employees: [],
    });
    const [hasLoaded, setHasLoaded] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const requestIdRef = useRef(0);
    const hasLoadedRef = useRef(false);
    const loadingMoreRef = useRef(false);
    const [uploadVisible, setUploadVisible] = useState(false);
    const [uploadFile, setUploadFile] = useState<{
        uri: string;
        name: string;
        type: string;
    } | null>(null);
    const pageRef = useRef(1);

    const [uploadPreview, setUploadPreview] =
        useState<LeadUploadPreview | null>(null);

    const [columnMapping, setColumnMapping] =
        useState<LeadUploadMapping>({});

    const [mappingDropdown, setMappingDropdown] = useState<{
        field: LeadUploadField;
    } | null>(null);

    const { permissions } = useAppSelector(state => state.auth);
    const canAddLeads = hasPermission(permissions, 'leads', 'add');
    const canViewJdLeads = hasModuleAccess(permissions, 'jd_leads');
    const canViewExhibitionLeads = hasModuleAccess(
        permissions,
        'exhibition_leads',
    );
    const leadFilters = useMemo(
        () =>
            FILTERS.filter(filter => {
                if (filter === 'JD') return canViewJdLeads;
                if (filter === 'Exhibition') return canViewExhibitionLeads;
                return true;
            }),
        [canViewJdLeads, canViewExhibitionLeads],
    );

    useEffect(() => {
        if (!leadFilters.includes(selectedFilter)) {
            setSelectedFilter('All');
        }
    }, [leadFilters, selectedFilter]);

    useEffect(() => {
        const timer = setTimeout(
            () => setDebouncedSearch(search.trim()),
            SEARCH_DEBOUNCE_MS,
        );
        return () => clearTimeout(timer);
    }, [search]);

    const fetchLeads = useCallback(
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
                const response = await leadsApi.getLeads({
                    page_no: page,
                    item_per_page: 10,
                    search: debouncedSearch || undefined,
                    source:
                        selectedFilter === 'JD' || selectedFilter === 'Exhibition'
                            ? selectedFilter
                            : 'all',
                    lead_status: appliedFilters.status || undefined,
                    lead_category: appliedFilters.priority || undefined,
                    lead_bifurcation: appliedFilters.bifurcation || undefined,
                    assigned_to: appliedFilters.assignedTo || undefined,
                    date_type:
                        appliedFilters.fromDate || appliedFilters.toDate
                            ? appliedFilters.dateType || 'created'
                            : undefined,
                    from: toApiDate(appliedFilters.fromDate) || undefined,
                    to: toApiDate(appliedFilters.toDate) || undefined,
                });
                if (requestId !== requestIdRef.current) return;

                if (response.success && response.data) {
                    const { leads: apiLeads, pagination, stats, employees } =
                        response.data;
                    const mapped = (apiLeads ?? []).map(mapLead);

                    setLeads(prev => {
                        if (page <= 1) {
                            return mapped;
                        }
                        const existingIds = new Set(prev.map(item => item.id));
                        const newLeads = mapped.filter(item => !existingIds.has(item.id));
                        return [...prev, ...newLeads];
                    });
                    setLeadsMeta({
                        pagination: pagination ?? null,
                        stats: stats ?? null,
                        employees: employees ?? [],
                    });
                    pageRef.current = page;
                    hasLoadedRef.current = true;
                    setHasLoaded(true);
                } else {
                    dispatch(
                        showToast({
                            message: response.message || 'Unable to fetch leads.',
                            type: 'error',
                        }),
                    );
                }
            } catch {
                if (requestId === requestIdRef.current) {
                    dispatch(
                        showToast({
                            message: 'Something went wrong while fetching leads.',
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
                }
            }
        },
        [appliedFilters, debouncedSearch, dispatch, selectedFilter],
    );

    const loadFilterOptions = useCallback(async () => {
        try {
            const response = await leadsApi.getCreateLeadData();
            if (!response.success || !response.data?.options) return;

            const options = response.data.options;
            setStatusOptions(toFilterOptions(options.lead_status));
            setPriorityOptions(toFilterOptions(options.lead_priority));
            setBifurcationOptions(toFilterOptions(options.lead_bifurcation));
        } catch (error) {
            console.log('Lead filter options error:', error);
        }
    }, []);

    useEffect(() => {
        void loadFilterOptions();
    }, [loadFilterOptions]);

    const employeeOptions = useMemo(
        () => toFilterOptions(leadsMeta.employees),
        [leadsMeta.employees],
    );

    useFocusEffect(
        useCallback(() => {
            fetchLeads(1, hasLoadedRef.current ? 'silent' : 'initial');
        }, [fetchLeads]),
    );

    useFocusEffect(
        useCallback(() => {
            if (route.params?.openUpload) {
                setUploadVisible(true);
                navigation.setParams({ openUpload: undefined } as never);
            }
        }, [navigation, route.params?.openUpload]),
    );

    useFocusEffect(
        useCallback(() => {
            return () => {
                // Clear upload flow when leaving Leads screen
                setUploadPreview(null);
                setColumnMapping({});
                setMappingDropdown(null);
                setUploadVisible(false);
                setUploadFile(null);
            };
        }, []),
    );
    const handleRefresh = () => {
        fetchLeads(1, 'refresh');
    };

    const closeUploadModal = () => {
        setUploadVisible(false);
        setUploadFile(null);
    };

    const pickLeadFile = async () => {
        try {
            const [file] = await pick({
                type: [types.csv, types.xls, types.xlsx],
            });
            const fileName = file.name ?? 'leads.csv';
            if (
                !LEAD_FILE_REGEX.test(fileName) ||
                (file.size ?? 0) > MAX_LEAD_FILE_SIZE
            ) {
                dispatch(
                    showToast({
                        message:
                            'Use a .csv, .xls or .xlsx file up to 10 MB.',
                        type: 'error',
                    }),
                );
                return;
            }
            setUploadFile({
                uri: file.uri,
                name: fileName,
                type: file.type || 'application/octet-stream',
            });
        } catch (error) {
            if (isErrorWithCode(error) && error.code === errorCodes.OPERATION_CANCELED) {
                return;
            }
            dispatch(showToast({ message: 'Unable to pick file.', type: 'error' }));
        }
    };

    const downloadSample = async () => {
        dispatch(showLoader({ transparent: true }));
        try {
            await leadsApi.downloadLeadSample();
            dispatch(
                showToast({
                    message: 'Sample CSV downloaded.',
                    type: 'success',
                }),
            );
        } catch {
            dispatch(
                showToast({
                    message: 'Unable to download sample file.',
                    type: 'error',
                }),
            );
        } finally {
            dispatch(hideLoader());
        }
    };

    const submitLeadUpload = async () => {
        if (!uploadFile) {
            dispatch(
                showToast({
                    message: 'Please select a file to upload.',
                    type: 'info',
                }),
            );
            return;
        }

        dispatch(showLoader({ transparent: true }));

        try {
            const response = await leadsApi.uploadLeadsFile(uploadFile);

            if (!response.success || !response.data) {
                dispatch(
                    showToast({
                        message: response.message || 'Unable to preview leads.',
                        type: 'error',
                    }),
                );
                return;
            }

            const preview = response.data as LeadUploadPreview;

            setUploadPreview(preview);

            setColumnMapping(
                Object.fromEntries(
                    preview.fields.map(field => [
                        field.key,
                        preview.suggested_mapping[field.key] ?? null,
                    ]),
                ),
            );

            setMappingDropdown(null);
            setUploadVisible(false);
        } catch (error) {
            console.log('Lead upload preview error:', error);

            dispatch(
                showToast({
                    message: 'Something went wrong while previewing leads.',
                    type: 'error',
                }),
            );
        } finally {
            dispatch(hideLoader());
        }
    };

    const handleLoadMore = () => {
        const { pagination } = leadsMeta;
        if (!pagination || loadingMoreRef.current || refreshing) return;
        if (pageRef.current >= pagination.last_page) return;
        fetchLeads(pageRef.current + 1, 'more');
    };


    const handleImportLeads = async () => {
        if (!uploadPreview) return;
    
        const mapping: Record<string, string> = {};
    
        Object.entries(columnMapping).forEach(([fieldKey, columnIndex]) => {
            if (columnIndex !== null && columnIndex !== undefined) {
                const header = uploadPreview.headers[columnIndex];
    
                if (header) {
                    mapping[fieldKey] = header;
                }
            }
        });
    
        // Validate required fields
        const missingFields = uploadPreview.fields.filter(
            field => field.required && !mapping[field.key],
        );
    
        if (missingFields.length > 0) {
            dispatch(
                showToast({
                    message: `Please map required fields: ${missingFields
                        .map(field => field.label)
                        .join(', ')}`,
                    type: 'error',
                }),
            );
            return;
        }
    
        dispatch(showLoader({ transparent: true }));
    
        try {
            const response = await leadsApi.confirmLeadUpload({
                import_token: uploadPreview.import_token,
                mapping,
            });
    
            if (response.success) {
                dispatch(
                    showToast({
                        message: response.message || 'Leads imported successfully.',
                        type: 'success',
                    }),
                );
    
                setUploadPreview(null);
                setColumnMapping({});
                setMappingDropdown(null);
    
                fetchLeads(1, 'silent');
            } else {
                dispatch(
                    showToast({
                        message: response.message || 'Unable to import leads.',
                        type: 'error',
                    }),
                );
            }
        } catch (error) {
            console.log('Confirm lead import error:', error);
    
            dispatch(
                showToast({
                    message: 'Something went wrong while importing leads.',
                    type: 'error',
                }),
            );
        } finally {
            dispatch(hideLoader());
        }
    };

    const renderLead = ({ item }: { item: Lead }) => (
        <Pressable
            style={({ pressed }) => [
                styles.leadCard,
                { opacity: pressed ? 0.85 : 1 },
            ]}
            onPress={() => {
                navigate('LeadDetail', { leadId: item.id });
            }}
        >
            {/* Top section */}
            <View style={styles.leadTopRow}>
                <View style={styles.leadTitleContainer}>
                    <Text
                        style={styles.leadName}
                        numberOfLines={1}
                    >
                        {item.name}
                    </Text>

                    <Text
                        style={styles.leadCompany}
                        numberOfLines={1}
                    >
                        {item.designation} • {item.company}
                    </Text>
                </View>

                <View
                    style={[
                        styles.statusBadge,
                        { backgroundColor: getLeadStatusColor(item.status) },
                    ]}
                >
                    <Text style={styles.statusText}>{item.status}</Text>
                </View>
            </View>

            <View style={styles.cardDivider} />

            {/* Contact information */}
            <View style={styles.contactRow}>
                <View style={styles.contactColumn}>
                    <Text style={styles.fieldLabel}>MOBILE NO.</Text>
                    <Text
                        style={styles.fieldValue}
                        numberOfLines={1}
                    >
                        {item.mobile}
                    </Text>
                </View>

                <View style={styles.contactColumn}>
                    <Text style={styles.fieldLabel}>EMAIL</Text>
                    <Text
                        style={styles.fieldValue}
                        numberOfLines={2}
                    >
                        {item.email}
                    </Text>
                </View>
            </View>

            {/* Bottom section */}
            <View style={styles.leadBottomRow}>
                <View style={styles.assignedRow}>
                    <Icon
                        family="Feather"
                        name="user"
                        size={15}
                        color="#8B929D"
                    />
                    <Text style={styles.assignedLabel}>
                        Assigned:
                    </Text>
                    <Text style={styles.assignedValue}>
                        {item.assignedTo}
                    </Text>
                </View>
                <View style={styles.dateRow}>
                    <Icon
                        family="Feather"
                        name="calendar"
                        size={14}
                        color="#8B929D"
                    />
                    <Text style={styles.dateText}>
                        {item.date}
                    </Text>
                </View>
            </View>
        </Pressable>
    );


    const renderUploadPreview = () => {
        if (!uploadPreview) return null;

        const getMappedHeader = (fieldKey: string) => {
            const index = columnMapping[fieldKey];

            return index !== null && index !== undefined
                ? uploadPreview.headers[index]
                : 'Select column';
        };

        const renderMappingField = (field: LeadUploadField) => (
            <View key={field.key} style={styles.matchField}>
                <Text style={styles.matchFieldLabel}>
                    {field.label}
                    {field.required && (
                        <Text style={{ color: COLORS.ERROR }}> *</Text>
                    )}
                </Text>

                <Pressable
                    onPress={() => setMappingDropdown({ field })}
                    style={styles.matchInput}
                >
                    <Text
                        numberOfLines={1}
                        style={styles.matchInputText}
                    >
                        {getMappedHeader(field.key)}
                    </Text>

                    <Icon
                        family="Feather"
                        name="chevron-down"
                        size={18}
                        color="#737B86"
                    />
                </Pressable>
            </View>
        );

        return (
            <SafeAreaView style={styles.screen} edges={['top']}>
                <StatusBar
                    backgroundColor="#FFFFFF"
                    barStyle="dark-content"
                />

                <Header title="Match Columns" />

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.matchScrollContent}
                >
                    {/* Steps */}
                    {/* Steps */}
                    <View style={styles.matchSteps}>
                        <View style={styles.matchProgressTrack}>
                            {/* Upload - Completed */}
                            <View style={[styles.matchStepCircle, styles.matchStepCompleted]}>
                                <Icon
                                    family="Feather"
                                    name="check"
                                    size={16}
                                    color="#FFFFFF"
                                />
                            </View>

                            <View style={[styles.matchProgressLine, styles.matchProgressLineActive]} />

                            {/* Match - Active */}
                            <View style={[styles.matchStepCircle, styles.matchStepCurrent]}>
                                <Text style={styles.matchStepNumberActive}>2</Text>
                            </View>

                            <View style={styles.matchProgressLine} />

                            {/* Import - Upcoming */}
                            <View style={[styles.matchStepCircle, styles.matchStepUpcoming]}>
                                <Text style={styles.matchStepNumber}>3</Text>
                            </View>
                        </View>

                        <View style={styles.matchStepLabels}>
                            <Text style={styles.matchStepLabelCompleted}>Upload</Text>
                            <Text style={styles.matchStepLabelActive}>Match</Text>
                            <Text style={styles.matchStepLabelInactive}>Import</Text>
                        </View>
                    </View>

                    <View style={styles.matchCard}>
                        <Text style={styles.matchFileName}>
                            {uploadPreview.file_name} - {uploadPreview.total_rows} rows
                        </Text>

                        <Text style={styles.matchDescription}>
                            Match your file columns to CRM Fields. Example: Phone → Mobile.
                        </Text>

                        {/* Required fields */}
                        <View style={styles.matchFieldsRow}>
                            {uploadPreview.fields
                                .filter(field => field.required)
                                .map(renderMappingField)}
                        </View>

                        {/* Optional fields */}
                        <Text style={styles.matchSectionTitle}>
                            More Fields (optional)
                        </Text>

                        <View style={styles.matchOptionalFields}>
                            {uploadPreview.fields
                                .filter(field => !field.required)
                                .map(field => (
                                    <View
                                        key={field.key}
                                        style={styles.matchOptionalField}
                                    >
                                        {renderMappingField(field)}
                                    </View>
                                ))}
                        </View>

                        {/* Preview rows */}
                        <Text style={styles.matchPreviewTitle}>
                            Preview rows
                        </Text>

                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator
                        >
                            <View>
                                <View style={styles.matchTableHeader}>
                                    {uploadPreview.headers.map((header, index) => (
                                        <Text
                                            key={`${header}-${index}`}
                                            style={styles.matchTableHeaderText}
                                        >
                                            {header}
                                        </Text>
                                    ))}
                                </View>

                                {uploadPreview.preview_rows.map((row, rowIndex) => (
                                    <View
                                        key={rowIndex}
                                        style={styles.matchTableRow}
                                    >
                                        {row.map((value, columnIndex) => (
                                            <Text
                                                key={`${rowIndex}-${columnIndex}`}
                                                numberOfLines={1}
                                                style={styles.matchTableCell}
                                            >
                                                {value}
                                            </Text>
                                        ))}
                                    </View>
                                ))}
                            </View>
                        </ScrollView>

                        {/* Actions */}
                        <View style={styles.matchActions}>
                            <Pressable
                                onPress={() => {
                                    setUploadPreview(null);
                                    setColumnMapping({});
                                    setUploadVisible(true);
                                }}
                                style={styles.matchDifferentFileButton}
                            >
                                <Text style={styles.matchActionText}>
                                    Different File
                                </Text>
                            </Pressable>

                            <Pressable
                                style={[
                                    styles.matchImportButton,
                                ]}
                                onPress={handleImportLeads}
                            >
                                <Text style={[
                                    styles.matchActionText,
                                    styles.matchImportText,
                                ]}>
                                    Import
                                </Text>
                            </Pressable>
                        </View>
                    </View>
                </ScrollView>

                {/* Column selection modal */}
                <Modal
                    visible={!!mappingDropdown}
                    transparent
                    animationType="fade"
                    onRequestClose={() => setMappingDropdown(null)}
                >
                    <Pressable
                        onPress={() => setMappingDropdown(null)}
                        style={styles.matchModalOverlay}
                    >
                        <Pressable
                            onPress={() => { }}
                            style={styles.matchModalContainer}
                        >
                            <Text style={styles.matchModalTitle}>
                                Select File Column
                            </Text>

                            <FlatList
                                data={['Not mapped', ...uploadPreview.headers]}
                                keyExtractor={(item, index) => `${item}-${index}`}
                                renderItem={({ item, index }) => (
                                    <Pressable
                                        onPress={() => {
                                            if (mappingDropdown) {
                                                setColumnMapping(prev => ({
                                                    ...prev,
                                                    [mappingDropdown.field.key]:
                                                        index === 0 ? null : index - 1,
                                                }));
                                            }

                                            setMappingDropdown(null);
                                        }}
                                        style={styles.matchModalOption}
                                    >
                                        <Text style={styles.matchModalOptionText}>
                                            {item}
                                        </Text>
                                    </Pressable>
                                )}
                            />
                        </Pressable>
                    </Pressable>
                </Modal>
            </SafeAreaView>
        );
    };


    return uploadPreview ? (
        renderUploadPreview()
    ) : (
        <SafeAreaView style={styles.screen} edges={['top']}>
            <StatusBar backgroundColor="#ffffff" barStyle="dark-content" translucent={false} />
            <Header title="Leads" showNotificationAndChat />
            <View style={styles.bottomShadow} />
            <View style={styles.content}>
                    <FlatList
                        data={leads}
                        keyExtractor={item => item.id}
                        renderItem={renderLead}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.listContent}
                        keyboardShouldPersistTaps="handled"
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
                            <>
                                <View style={styles.searchRow}>
                                    <View style={styles.searchContainer}>
                                        <Icon
                                            family="Feather"
                                            name="search"
                                            size={20}
                                            color="#737B86"
                                        />
                                        <TextInput
                                            value={search}
                                            onChangeText={setSearch}
                                            placeholder="Quick Search..."
                                            placeholderTextColor="#9AA9BF"
                                            style={styles.searchInput}
                                            returnKeyType="search"
                                        />
                                    </View>

                                    <Pressable
                                        style={({ pressed }) => [
                                            styles.filterButton,
                                            { opacity: pressed ? 0.7 : 1 },
                                        ]}
                                        onPress={() => setFilterVisible(true)}
                                        accessibilityRole="button"
                                        accessibilityLabel="Open lead filters"
                                    >
                                        <FilterIcon width={20} height={20} />
                                    </Pressable>
                                </View>

                                {/* Add new lead banner */}
                                <View style={styles.addLeadCard}>
                                    {/* Background decorative pattern */}
                                    <ShapesBgIcon style={styles.addLeadPatternBg} />

                                    <View style={styles.addLeadCardContent}>
                                        {/* Icon + Text */}
                                        <View style={styles.addLeadTopRow}>
                                            <View style={styles.addLeadIconTile}>
                                                <Icon
                                                    family="Feather"
                                                    name="user-plus"
                                                    size={24}
                                                    color="#0561B9"
                                                />
                                            </View>

                                            <View style={styles.addLeadTextWrap}>
                                                <Text style={styles.addLeadTitle}>
                                                    Add New Lead
                                                </Text>

                                                <Text style={styles.addLeadSubtitle}>
                                                    Create and assign a new lead to start the
                                                    {'\n'}
                                                    sales process.
                                                </Text>
                                            </View>
                                        </View>

                                        <View style={styles.addLeadCtaRow}>
                                            {canAddLeads ? (
                                                <Pressable
                                                    style={({ pressed }) => [
                                                        styles.addLeadCtaButton,
                                                        { opacity: pressed ? 0.7 : 1 },
                                                    ]}
                                                    onPress={() => {
                                                        navigate('AddLeads', {});
                                                    }}
                                                    accessibilityRole="button"
                                                    accessibilityLabel="Add New Lead"
                                                >
                                                    <Text style={styles.addLeadCtaButtonText}>
                                                        Add Lead
                                                    </Text>
                                                </Pressable>
                                            ) : null}

                                            {canAddLeads ? <Pressable
                                                style={({ pressed }) => [
                                                    styles.addLeadCtaButton,
                                                    { opacity: pressed ? 0.7 : 1 },
                                                ]}
                                                onPress={() => setUploadVisible(true)}
                                                accessibilityRole="button"
                                                accessibilityLabel="Upload Leads"
                                            >
                                                <Text style={styles.addLeadCtaButtonText}>
                                                    Upload Leads
                                                </Text>
                                            </Pressable> : null}
                                        </View>
                                    </View>
                                </View>

                                {/* Filters */}
                                <View style={styles.filterTabs}>
                                    {leadFilters.map(filter => {
                                        const selected = selectedFilter === filter;

                                        return (
                                            <Pressable
                                                key={filter}
                                                style={[
                                                    styles.filterTab,
                                                    selected && styles.filterTabActive,
                                                ]}
                                                onPress={() => setSelectedFilter(filter)}
                                            >
                                                <Text
                                                    style={[
                                                        styles.filterTabText,
                                                        selected && styles.filterTabTextActive,
                                                    ]}
                                                >
                                                    {filter}
                                                </Text>
                                            </Pressable>
                                        );
                                    })}
                                </View>
                            </>
                        }
                        ListEmptyComponent={
                            hasLoaded ? (
                                <View style={styles.emptyContainer}>
                                    <Icon
                                        family="Feather"
                                        name="users"
                                        size={42}
                                        color="#A5B1C2"
                                    />

                                    <Text style={styles.emptyTitle}>
                                        No Leads Found
                                    </Text>

                                    <Text style={styles.emptyText}>
                                        Try changing your search.
                                    </Text>
                                </View>
                            ) : null
                        }
                    />

                {filterVisible && <FilterOptionsModal
                    visible={filterVisible}
                    onClose={() => setFilterVisible(false)}
                    value={appliedFilters}
                    dateTypeOptions={DATE_TYPE_OPTIONS}
                    statusOptions={statusOptions}
                    statusLabel="Lead Status"
                    employeeOptions={employeeOptions}
                    employeeLabel="Employee"
                    priorityOptions={priorityOptions}
                    priorityLabel="Lead Priority"
                    bifurcationOptions={bifurcationOptions}
                    bifurcationLabel="Lead Bifurcation"
                    sheetName="leads-filter-options"
                    onApply={setAppliedFilters}
                />}
            </View>

            <Modal
                visible={uploadVisible}
                transparent
                animationType="fade"
                onRequestClose={closeUploadModal}
            >
                <Pressable style={styles.uploadOverlay} onPress={closeUploadModal}>
                    <Pressable style={styles.uploadCard} onPress={() => { }}>
                        <Text style={styles.uploadTitle}>UPLOAD CUSTOMER LEADS</Text>

                        <Pressable style={styles.uploadBox} onPress={pickLeadFile}>
                            <Icon
                                family="Feather"
                                name="upload-cloud"
                                size={32}
                                color="#0561B9"
                            />
                            <Text style={styles.uploadBoxTitle}>
                                Tap to upload file
                            </Text>
                            <Text style={styles.uploadBoxHint}>
                                (.csv, .xls or .xlsx)
                            </Text>
                            <Text style={styles.uploadBoxNote}>
                                Use the sample CSV so columns match Name, Email, Mobile,
                                Company Name, and Lead Status.
                            </Text>
                            {!!uploadFile && (
                                <Text style={styles.uploadFileName} numberOfLines={1}>
                                    {uploadFile.name}
                                </Text>
                            )}
                        </Pressable>

                        <Pressable style={styles.sampleLink} onPress={downloadSample}>
                            <Text style={styles.sampleLinkText}>Download sample CSV</Text>
                        </Pressable>

                        <Pressable
                            style={({ pressed }) => [
                                styles.uploadSubmitButton,
                                { opacity: pressed ? 0.75 : 1 },
                            ]}
                            onPress={submitLeadUpload}
                        >
                            <Text style={styles.uploadSubmitText}>Submit</Text>
                        </Pressable>
                    </Pressable>
                </Pressable>
            </Modal>

            {canAddLeads ? (
                <Pressable
                    style={({ pressed }) => [
                        styles.floatingButton,
                        { opacity: pressed ? 0.75 : 1 },
                    ]}
                    onPress={() => {
                        navigate('AddLeads', {});
                    }}
                >
                    <Icon
                        family="Feather"
                        name="plus"
                        size={30}
                        color="#FFFFFF"
                    />
                </Pressable>
            ) : null}
        </SafeAreaView>
    );
}