import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Clipboard,
    FlatList,
    KeyboardAvoidingView,
    Linking,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute } from '@react-navigation/native';

import followupApi, {
    FollowUpDetail,
    FollowUpHistoryItem,
    ShareMeetingInfo,
    ShareMeetingSuggestion,
} from '../../../../services/apiservices/followupApi';

import Header from '../../../../components/Header';
import { COLORS } from '../../../../assets/themes/colors';
import Icon from '../../../../components/Icon';
import styles from './FollowupDetailsStyle';
import DatePicker from '../../../../components/DatePicker';
import { showToast } from '../../../../store/slices/viewSlice';
import { useAppDispatch, useAppSelector } from '../../../../store/hooks';
import { goBack, navigate } from '../../../../navigation/NavigationService';
import {
    getLeadStatusColor,
    hasModuleAccess,
    hasPermission,
} from '../../../../utils/Utils';

/** API often returns ready display strings like "14 Dec 2026 12:22 PM". */
const displayDateTime = (value?: string | null) => {
    if (!value) return '-';
    const trimmed = value.trim().replace(/\s+/g, ' ');
    if (!trimmed) return '-';

    // "14 Dec 2026 12:30 PM" → "14 Dec 2026, 12:30 PM"
    const readableMatch = trimmed.match(
        /^(\d{1,2}\s+[A-Za-z]{3}\s+\d{4})\s+(\d{1,2}:\d{2}\s*(?:AM|PM|am|pm))$/,
    );
    if (readableMatch) {
        return `${readableMatch[1]}, ${readableMatch[2].toUpperCase()}`;
    }

    if (/[a-zA-Z]/.test(trimmed) || /AM|PM/i.test(trimmed)) {
        return trimmed;
    }

    const datePart = trimmed.substring(0, 10).split('-');
    if (datePart.length === 3) {
        const month = new Date(
            Number(datePart[0]),
            Number(datePart[1]) - 1,
            Number(datePart[2]),
        ).toLocaleString('en-IN', { month: 'short' });
        const dateLabel = `${datePart[2]} ${month} ${datePart[0]}`;
        if (trimmed.length < 16) return dateLabel;

        const [hours, minutes] = trimmed.substring(11, 16).split(':').map(Number);
        if (Number.isFinite(hours) && Number.isFinite(minutes)) {
            const period = hours >= 12 ? 'PM' : 'AM';
            const formattedHours = hours % 12 || 12;
            return `${dateLabel}, ${formattedHours}:${String(minutes).padStart(2, '0')} ${period}`;
        }
        return dateLabel;
    }

    return trimmed;
};

type Dropdown = {
    title: string;
    items: string[];
    onSelect: (value: string) => void;
};

const FollowupDetailsView = () => {
    const route = useRoute<any>();
    const dispatch = useAppDispatch();
    const followupId = route.params?.followupId ?? route.params?.id;

    const [detail, setDetail] = useState<FollowUpDetail | null>(null);
    const [history, setHistory] = useState<FollowUpHistoryItem[]>([]);
    const [loading, setLoading] = useState(true);

    // Add Follow-Up form
    const [leadStatus, setLeadStatus] = useState('New');
    const [assignedTo, setAssignedTo] = useState('');
    const [followUpDate, setFollowUpDate] = useState('');
    const [note, setNote] = useState('');
    const [saving, setSaving] = useState(false);

    const [datePickerVisible, setDatePickerVisible] = useState(false);
    const [statuses, setStatuses] = useState<string[]>([]);
    const [assignees, setAssignees] = useState<string[]>([]);
    const [dropdown, setDropdown] = useState<Dropdown | null>(null);

    const [followUpType, setFollowUpType] = useState('Call');
    const [meetingLink, setMeetingLink] = useState('');

    const [shareMeeting, setShareMeeting] = useState<ShareMeetingInfo | null>(
        null,
    );
    const [shareModalVisible, setShareModalVisible] = useState(false);
    const [shareModalLink, setShareModalLink] = useState('');
    const [shareLeadEmail, setShareLeadEmail] = useState('');
    const [shareLeadName, setShareLeadName] = useState('');
    const [extraEmails, setExtraEmails] = useState<string[]>([]);
    const [emailInput, setEmailInput] = useState('');
    const [emailSuggestions, setEmailSuggestions] = useState<
        ShareMeetingSuggestion[]
    >([]);
    const [shareLoading, setShareLoading] = useState(false);
    const [shareSending, setShareSending] = useState(false);

    const FOLLOW_UP_TYPE_OPTIONS = ['Call', 'Meeting'];

    const permissions = useAppSelector(state => state.auth.permissions);
    const canViewLeads = hasModuleAccess(permissions, 'leads');
    const canViewFollowUps = hasModuleAccess(permissions, 'follow_ups');
    const canAddFollowUps = hasPermission(permissions, 'follow_ups', 'add');
    const canEditFollowUps = hasPermission(permissions, 'follow_ups', 'edit');
    const canManageFollowUpForm = canAddFollowUps || canEditFollowUps;

    const displayMeetingLink = useMemo(() => {
        const fromShare = shareMeeting?.meeting_link?.trim();
        if (fromShare) return fromShare;

        const fromHistory = history.find(
            item => item.meeting_link?.trim(),
        )?.meeting_link?.trim();
        return fromHistory || '';
    }, [shareMeeting?.meeting_link, history]);

    const primaryShareEmail = useMemo(
        () =>
            shareMeeting?.primary_email?.trim() ||
            detail?.email?.trim() ||
            '',
        [shareMeeting?.primary_email, detail?.email],
    );

    const meetingShared = shareMeeting?.meeting_shared === true;

    const sharedRecipients = useMemo(() => {
        const emails = (shareMeeting?.meeting_shared_emails || [])
            .map(email => String(email || '').trim())
            .filter(Boolean);

        return emails.map(email => {
            const lower = email.toLowerCase();
            const isPrimary =
                lower === primaryShareEmail.toLowerCase() ||
                lower === (detail?.email || '').trim().toLowerCase();
            const suggestion = (shareMeeting?.suggestions || []).find(
                item =>
                    String(item.email || '')
                        .trim()
                        .toLowerCase() === lower,
            );
            const name = isPrimary
                ? detail?.name?.trim() ||
                  shareMeeting?.lead_name?.trim() ||
                  suggestion?.name?.trim() ||
                  ''
                : suggestion?.name?.trim() || '';

            return { email, name };
        });
    }, [
        shareMeeting?.meeting_shared_emails,
        shareMeeting?.suggestions,
        shareMeeting?.lead_name,
        primaryShareEmail,
        detail?.email,
        detail?.name,
    ]);

    const filteredEmailSuggestions = useMemo(() => {
        if (!shareModalVisible) return [];

        const query = emailInput.trim().toLowerCase();
        if (!query) return [];

        const lockedEmail = shareLeadEmail.trim().toLowerCase();
        const selected = new Set(extraEmails.map(email => email.toLowerCase()));

        const available = emailSuggestions.filter(item => {
            const email = String(item.email || '')
                .trim()
                .toLowerCase();
            return !!email && email !== lockedEmail && !selected.has(email);
        });

        const scoreSuggestion = (item: ShareMeetingSuggestion) => {
            const email = String(item.email || '')
                .trim()
                .toLowerCase();
            const localPart = email.split('@')[0] || '';
            const name = String(item.name || '')
                .trim()
                .toLowerCase();
            const meta = String(item.meta || '')
                .trim()
                .toLowerCase();

            // Prefer email relevance first.
            if (email === query) return 100;
            if (email.startsWith(query)) return 90;
            if (localPart.startsWith(query)) return 80;
            if (email.includes(query)) return 70;
            if (localPart.includes(query)) return 60;
            if (name.startsWith(query)) return 40;
            if (name.includes(query)) return 30;
            if (meta.includes(query)) return 10;
            return 0;
        };

        const ranked = available
            .map(item => ({ item, score: scoreSuggestion(item) }))
            .filter(entry => entry.score > 0)
            .sort((a, b) => {
                if (b.score !== a.score) return b.score - a.score;
                return String(a.item.email).localeCompare(String(b.item.email));
            })
            .map(entry => entry.item);

        // Prefer email matches; keep enough results so at least 3 can show.
        const emailMatched = ranked.filter(item => {
            const email = String(item.email || '')
                .trim()
                .toLowerCase();
            const localPart = email.split('@')[0] || '';
            return email.includes(query) || localPart.includes(query);
        });

        if (emailMatched.length >= 3) {
            return emailMatched.slice(0, 12);
        }

        // Top up with other relevant matches (name/meta) to reach at least 3.
        const emailSet = new Set(
            emailMatched.map(item =>
                String(item.email).trim().toLowerCase(),
            ),
        );
        const extras = ranked.filter(
            item => !emailSet.has(String(item.email).trim().toLowerCase()),
        );

        return [...emailMatched, ...extras].slice(
            0,
            Math.max(3, emailMatched.length || ranked.length),
        );
    }, [
        emailInput,
        emailSuggestions,
        extraEmails,
        shareLeadEmail,
        shareModalVisible,
    ]);

    const fetchDetails = useCallback(async () => {
        if (!followupId) {
            Alert.alert('Error', 'Follow-up ID is missing.');
            setLoading(false);
            return;
        }

        try {
            setLoading(true);

            const response = await followupApi.getFollowupDetail(followupId);
            const responseData = response?.data;

            if (responseData) {
                setDetail(responseData.lead);
                setHistory(responseData.history || []);
                setLeadStatus(responseData.lead.lead_status || 'New');
                setAssignedTo(responseData.lead.assigned_to || '');
                setStatuses(responseData.statuses || []);
                setAssignees(responseData.assignees || []);
                setShareMeeting(responseData.share_meeting || null);
            }
        } catch (error: any) {
            console.log(
                'Follow-up detail error:',
                error?.response?.data || error,
            );

            Alert.alert(
                'Error',
                error?.response?.data?.message ||
                'Unable to fetch follow-up details.',
            );
        } finally {
            setLoading(false);
        }
    }, [followupId]);

    useEffect(() => {
        fetchDetails();
    }, [fetchDetails]);

    useEffect(() => {
        if (!canViewFollowUps) {
            dispatch(
                showToast({
                    message: 'You do not have permission to view follow-ups.',
                    type: 'error',
                }),
            );
            goBack();
        }
    }, [canViewFollowUps, dispatch]);

    const convertDateToApiFormat = (value: string) => {
        if (!value) return '';

        const [day, month, year] = value.split('/');
        return `${year}-${month}-${day}`;
    };

    const handleSaveFollowUp = async () => {
        if (!followupId) {
            Alert.alert('Error', 'Follow-up ID is missing.');
            return;
        }

        if (!canManageFollowUpForm) {
            Alert.alert(
                'Permission',
                'You do not have permission to add or edit follow-ups.',
            );
            return;
        }

        if (!leadStatus.trim()) {
            Alert.alert('Validation', 'Please select lead status.');
            return;
        }

        if (!followUpDate.trim()) {
            Alert.alert('Validation', 'Please select follow-up date.');
            return;
        }

        if (!note.trim()) {
            Alert.alert('Validation', 'Please enter a follow-up note.');
            return;
        }

        if (!followUpType.trim()) {
            Alert.alert('Validation', 'Please select Follow Up Type.');
            return;
        }

        if (
            followUpType.toLowerCase() === 'meeting' &&
            !meetingLink.trim()
        ) {
            Alert.alert('Validation', 'Please enter meeting link.');
            return;
        }
        const payload = {
            lead_status: leadStatus.trim(),
            ...(assignedTo.trim() && {
                assigned_to: assignedTo.trim(),
            }),
            follow_up_date: `${convertDateToApiFormat(followUpDate)} 00:00:00`,
            follow_up_note: note.trim(),
            follow_up_type: followUpType.trim().toLowerCase(),
            meeting_link:
                followUpType.toLowerCase() === 'meeting'
                    ? meetingLink.trim()
                    : '',
        };

        try {
            setSaving(true);

            const response = await followupApi.addFollowup(
                followupId,
                payload,
            );

            dispatch(
                showToast({
                    message: response?.message || 'Follow-up added successfully.',
                    type: 'success',
                }),
            );

            setFollowUpDate('');
            setNote('');
            fetchDetails();
        } catch (error: any) {
            console.log(
                'Add follow-up error:',
                error?.response?.data || error,
            );

            Alert.alert(
                'Error',
                error?.response?.data?.message ||
                'Unable to add follow-up. Please try again.',
            );
        } finally {
            setSaving(false);
        }
    };

    const openDropdown = (
        title: string,
        items: string[],
        onSelect: (value: string) => void,
    ) => {
        if (!items?.length) {
            Alert.alert(
                'Info',
                `No ${title.toLowerCase()} options available.`,
            );
            return;
        }

        setDropdown({
            title,
            items,
            onSelect,
        });
    };

    const handleDropdownSelect = (value: string) => {
        dropdown?.onSelect(value);
        setDropdown(null);
    };

    const openMeetingLink = (url?: string | null) => {
        if (!url) return;
        void Linking.openURL(url).catch(() => {
            dispatch(
                showToast({
                    message: 'Unable to open meeting link.',
                    type: 'error',
                }),
            );
        });
    };

    const isValidEmail = (value: string) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

    const closeShareModal = () => {
        setShareModalVisible(false);
        setShareLoading(false);
        setShareSending(false);
        setEmailInput('');
        setExtraEmails([]);
        setEmailSuggestions([]);
    };

    const openShareMeetingModal = async (linkOverride?: string | null) => {
        if (!followupId) {
            Alert.alert('Error', 'Follow-up ID is missing.');
            return;
        }

        const fallbackLink =
            linkOverride?.trim() ||
            displayMeetingLink ||
            shareMeeting?.meeting_link?.trim() ||
            '';

        setShareModalLink(fallbackLink);
        setShareLeadEmail(primaryShareEmail);
        setShareLeadName(
            shareMeeting?.lead_name?.trim() || detail?.name?.trim() || '',
        );
        setExtraEmails([]);
        setEmailInput('');
        setEmailSuggestions([]);
        setShareModalVisible(true);
        setShareLoading(true);

        try {
            const response = await followupApi.getShareMeetingOptions(
                followupId,
                fallbackLink || undefined,
            );

            if (!response.success) {
                dispatch(
                    showToast({
                        message:
                            response.message ||
                            'Unable to load share meeting options.',
                        type: 'error',
                    }),
                );
                return;
            }

            const data = response.data as
                | (typeof response.data & {
                      data?: { suggestions?: ShareMeetingSuggestion[] };
                  })
                | undefined;

            if (data) {
                const nextLink =
                    data.meeting_link?.trim() || fallbackLink || '';
                const nextEmail =
                    data.primary_email?.trim() ||
                    data.lead?.email?.trim() ||
                    primaryShareEmail;
                const nextName =
                    data.lead_name?.trim() ||
                    data.lead?.name?.trim() ||
                    detail?.name?.trim() ||
                    '';
                const rawSuggestions =
                    data.suggestions ||
                    data.data?.suggestions ||
                    shareMeeting?.suggestions ||
                    [];
                const suggestions = rawSuggestions.filter(
                    (item): item is ShareMeetingSuggestion =>
                        !!item?.email && String(item.email).trim().length > 0,
                );

                setShareModalLink(nextLink);
                setShareLeadEmail(nextEmail);
                setShareLeadName(nextName);
                setEmailSuggestions(suggestions);
                setShareMeeting(prev => ({
                    ...(prev || {}),
                    meeting_link: nextLink || prev?.meeting_link || null,
                    primary_email: nextEmail || prev?.primary_email || null,
                    meeting_shared:
                        data.meeting_shared ?? prev?.meeting_shared ?? false,
                    meeting_shared_at:
                        data.meeting_shared_at ??
                        prev?.meeting_shared_at ??
                        null,
                    meeting_shared_emails:
                        data.meeting_shared_emails ||
                        prev?.meeting_shared_emails ||
                        [],
                    primary_locked: data.primary_locked ?? true,
                    lead_name: nextName || prev?.lead_name || null,
                    suggestions,
                }));
            }
        } catch (error: any) {
            console.log(
                'Share meeting options error:',
                error?.response?.data || error,
            );
            dispatch(
                showToast({
                    message:
                        error?.response?.data?.message ||
                        'Unable to load share meeting options.',
                    type: 'error',
                }),
            );
        } finally {
            setShareLoading(false);
        }
    };

    const handleCopyMeetingLink = () => {
        const link = shareModalLink.trim();
        if (!link) {
            dispatch(
                showToast({
                    message: 'No meeting link to copy.',
                    type: 'error',
                }),
            );
            return;
        }

        Clipboard.setString(link);
        dispatch(
            showToast({
                message: 'Meeting link copied.',
                type: 'success',
            }),
        );
    };

    const addExtraEmail = (raw?: string) => {
        const value = (raw ?? emailInput).trim().toLowerCase();
        if (!value) return;

        if (!isValidEmail(value)) {
            dispatch(
                showToast({
                    message: 'Please enter a valid email address.',
                    type: 'error',
                }),
            );
            return;
        }

        if (
            value === shareLeadEmail.trim().toLowerCase() ||
            extraEmails.includes(value)
        ) {
            setEmailInput('');
            return;
        }

        setExtraEmails(prev => [...prev, value]);
        setEmailInput('');
    };

    const handleSelectEmailSuggestion = (suggestion: ShareMeetingSuggestion) => {
        const email = suggestion.email?.trim().toLowerCase();
        if (!email) return;
        addExtraEmail(email);
    };

    const removeExtraEmail = (email: string) => {
        setExtraEmails(prev => prev.filter(item => item !== email));
    };

    const handleSendMeetingInvite = async () => {
        if (!followupId) {
            Alert.alert('Error', 'Follow-up ID is missing.');
            return;
        }

        if (emailInput.trim()) {
            addExtraEmail();
            return;
        }

        if (!shareModalLink.trim() && !displayMeetingLink) {
            dispatch(
                showToast({
                    message: 'Meeting link is required to share invite.',
                    type: 'error',
                }),
            );
            return;
        }

        try {
            setShareSending(true);

            const payload = {
                emails: extraEmails,
                meeting_link: shareModalLink.trim() || undefined,
            };

            const response = await followupApi.shareMeeting(
                followupId,
                payload,
            );

            if (!response.success) {
                dispatch(
                    showToast({
                        message:
                            response.message ||
                            'Unable to share meeting invite.',
                        type: 'error',
                    }),
                );
                return;
            }

            dispatch(
                showToast({
                    message:
                        response.message ||
                        'Meeting invite shared successfully.',
                    type: 'success',
                }),
            );

            const sentEmails =
                response.data?.sent ||
                [
                    shareLeadEmail,
                    ...extraEmails,
                ].filter(Boolean);

            setShareMeeting(prev => ({
                ...(prev || {}),
                meeting_link:
                    response.data?.meeting_link ||
                    shareModalLink ||
                    prev?.meeting_link ||
                    null,
                meeting_shared: true,
                meeting_shared_at:
                    response.data?.meeting_shared_at ||
                    prev?.meeting_shared_at ||
                    new Date().toISOString(),
                meeting_shared_emails:
                    response.data?.meeting_shared_emails ||
                    sentEmails ||
                    prev?.meeting_shared_emails ||
                    [],
                primary_email:
                    shareLeadEmail || prev?.primary_email || null,
            }));

            closeShareModal();
            fetchDetails();
        } catch (error: any) {
            console.log(
                'Share meeting send error:',
                error?.response?.data || error,
            );
            dispatch(
                showToast({
                    message:
                        error?.response?.data?.message ||
                        'Unable to share meeting invite.',
                    type: 'error',
                }),
            );
        } finally {
            setShareSending(false);
        }
    };

    const renderHistoryItem = (item: FollowUpHistoryItem) => {
        const status = item.lead_status || 'New';
        const typeValue = (item.follow_up_type || '').toLowerCase();
        const typeLabel =
            item.follow_up_type_label ||
            (typeValue === 'meeting'
                ? 'Meeting'
                : typeValue === 'call'
                    ? 'Call'
                    : item.follow_up_type || null);
        const isMeeting = typeValue === 'meeting';
        const meetingLinkUrl = item.meeting_link?.trim() || null;

        return (
            <View key={String(item.id)} style={styles.historyCard}>
                <View style={styles.historyTopRow}>
                    <Text style={styles.historyDate} numberOfLines={2}>
                        {displayDateTime(item.follow_up_date)}
                    </Text>
                    <View
                        style={[
                            styles.historyStatusBadge,
                            { backgroundColor: getLeadStatusColor(status) },
                        ]}
                    >
                        <Text style={styles.historyStatusBadgeText}>{status}</Text>
                    </View>
                </View>

                <View style={styles.historyMetaRow}>
                    <Text style={styles.historyAssigned} numberOfLines={1}>
                        {item.assigned_to || 'Unassigned'}
                    </Text>
                    {typeLabel ? (
                        <View style={styles.typeBadge}>
                            <Icon
                                family="Feather"
                                name={isMeeting ? 'calendar' : 'phone'}
                                size={12}
                                color={COLORS.PRIMARY}
                            />
                            <Text style={styles.typeBadgeText}>{typeLabel}</Text>
                        </View>
                    ) : null}
                </View>

                {item.note ? (
                    <Text style={styles.historyNote}>{item.note}</Text>
                ) : null}

                {isMeeting ? (
                    <View style={styles.historyActionsRow}>
                        {meetingLinkUrl ? (
                            <Pressable
                                style={styles.meetingLinkBtn}
                                onPress={() => openMeetingLink(meetingLinkUrl)}
                                hitSlop={8}
                            >
                                <Icon
                                    family="Feather"
                                    name="link"
                                    size={14}
                                    color={COLORS.PRIMARY}
                                />
                                <Text style={styles.meetingLinkText}>
                                    Join Meeting
                                </Text>
                            </Pressable>
                        ) : null}

                        {(meetingLinkUrl || displayMeetingLink) ? (
                            <Pressable
                                style={styles.shareInviteBtn}
                                onPress={() =>
                                    openShareMeetingModal(
                                        meetingLinkUrl || displayMeetingLink,
                                    )
                                }
                                hitSlop={8}
                            >
                                <Icon
                                    family="Feather"
                                    name="send"
                                    size={12}
                                    color={COLORS.PRIMARY}
                                />
                                <Text style={styles.shareInviteBtnText}>
                                    Share invite
                                </Text>
                            </Pressable>
                        ) : null}

                        {!meetingShared && (meetingLinkUrl || displayMeetingLink) ? (
                            <View style={styles.notSharedBadge}>
                                <Text style={styles.notSharedBadgeText}>
                                    Not shared yet
                                </Text>
                            </View>
                        ) : null}
                    </View>
                ) : null}

                <View style={styles.historyFooter}>
                    <Text style={styles.historyAdded}>
                        Added {displayDateTime(item.created_at)}
                    </Text>
                </View>
            </View>
        );
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.screen} edges={['top']}>
                <Header title="Follow-Up Detail" />
                <View style={styles.loader}>
                    <ActivityIndicator size="large" color={COLORS.PRIMARY} />
                </View>
            </SafeAreaView>
        );
    }

    if (!detail) {
        return (
            <SafeAreaView style={styles.screen} edges={['top']}>
                <Header title="Follow-Up Detail" />
                <View style={styles.loader}>
                    <Text style={styles.emptyText}>Follow-up details not found.</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.screen} edges={['top']}>
            <Header title="Follow-Up Detail" leftIconType="back" onLeftPress={() => goBack()} />
            <View style={styles.bottomShadow} />
            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled">

                {/* Lead Information */}
                <View style={styles.card}>
                    <View style={styles.cardHeading}>
                        <View style={styles.headingIcon}>
                            <Icon
                                family="Feather"
                                name="briefcase"
                                size={17}
                                color={COLORS.PRIMARY}
                            />
                        </View>

                        <Text style={styles.sectionTitle}>Lead Information</Text>
                    </View>

                    <View style={styles.companyHeader}>
                        <View style={styles.companyInfo}>
                            <Text style={styles.companyName}>
                                {detail.company_name || '-'}
                            </Text>
                            <Text style={styles.leadName}>{detail.name || '-'}</Text>
                        </View>

                        {canViewLeads && <Pressable
                            style={styles.viewLeadButton}
                            onPress={() => {
                                navigate('LeadDetail', { leadId: detail.id });
                            }}>
                            <Text style={styles.viewLeadText}>View Lead</Text>
                            <Icon
                                family="Feather"
                                name="arrow-up-right"
                                size={13}
                                color={COLORS.PRIMARY}
                            />
                        </Pressable>}
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.contactRow}>
                        <View style={styles.detailIcon}>
                            <Icon
                                family="Feather"
                                name="mail"
                                size={15}
                                color="#697586"
                            />
                        </View>
                        <View style={styles.detailTextContainer}>
                            <Text style={styles.detailLabel}>Email Address</Text>
                            <Text style={styles.contactText}>{detail.email || '-'}</Text>
                        </View>
                    </View>

                    <View style={styles.contactRow}>
                        <View style={styles.detailIcon}>
                            <Icon
                                family="Feather"
                                name="phone"
                                size={15}
                                color="#697586"
                            />
                        </View>
                        <View style={styles.detailTextContainer}>
                            <Text style={styles.detailLabel}>Mobile Number</Text>
                            <Text style={styles.contactText}>{detail.mobile || '-'}</Text>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.infoGrid}>
                        <View style={styles.infoItem}>
                            <Text style={styles.detailLabel}>Lead Status</Text>
                            <View
                                style={[
                                    styles.statusBadge,
                                    { backgroundColor: getLeadStatusColor(detail.lead_status) },
                                ]}>
                                <Text style={styles.statusBadgeText}>
                                    {detail.lead_status || '-'}
                                </Text>
                            </View>
                        </View>

                        <View style={styles.infoItem}>
                            <Text style={styles.detailLabel}>Assigned To</Text>
                            <Text style={styles.infoValue}>
                                {detail.assigned_to || 'Unassigned'}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.nextFollowupBox}>
                        <View style={styles.nextFollowupIcon}>
                            <Icon
                                family="Feather"
                                name="clock"
                                size={16}
                                color={COLORS.PRIMARY}
                            />
                        </View>

                        <View style={styles.nextFollowupContent}>
                            <Text style={styles.detailLabel}>Next Follow-Up</Text>
                            <Text style={styles.nextFollowupValue}>
                                {displayDateTime(detail.follow_up_date)}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Share Meeting */}
                {displayMeetingLink ? (
                    <View
                        style={[
                            styles.shareMeetingCard,
                            meetingShared
                                ? styles.shareMeetingCardShared
                                : null,
                        ]}
                    >
                        <View style={styles.shareMeetingHeader}>
                            <View style={styles.shareMeetingHeaderLeft}>
                                <Text
                                    style={[
                                        styles.shareMeetingLabel,
                                        meetingShared
                                            ? styles.shareMeetingLabelShared
                                            : null,
                                    ]}
                                >
                                    MEETING LINK
                                </Text>
                                {meetingShared ? (
                                    <View style={styles.sharedBadge}>
                                        <Text style={styles.sharedBadgeText}>
                                            Shared
                                        </Text>
                                    </View>
                                ) : (
                                    <View style={styles.notSharedBadge}>
                                        <Text style={styles.notSharedBadgeText}>
                                            Not shared
                                        </Text>
                                    </View>
                                )}
                            </View>

                            {meetingShared ? (
                                <Pressable
                                    style={styles.shareAgainButton}
                                    onPress={() =>
                                        openShareMeetingModal(
                                            displayMeetingLink,
                                        )
                                    }
                                >
                                    <Icon
                                        family="Feather"
                                        name="refresh-cw"
                                        size={13}
                                        color="#334155"
                                    />
                                    <Text style={styles.shareAgainButtonText}>
                                        Share again
                                    </Text>
                                </Pressable>
                            ) : null}
                        </View>

                        {meetingShared ? (
                            <>
                                <Pressable
                                    onPress={() =>
                                        openMeetingLink(displayMeetingLink)
                                    }
                                >
                                    <Text
                                        style={styles.shareMeetingInputShared}
                                        numberOfLines={1}
                                    >
                                        {displayMeetingLink}
                                    </Text>
                                </Pressable>

                                <Text style={styles.shareMeetingSharedMeta}>
                                    {shareMeeting?.meeting_shared_at
                                        ? `Shared on ${displayDateTime(
                                              shareMeeting.meeting_shared_at,
                                          )}`
                                        : 'Shared'}
                                    {sharedRecipients.length > 0
                                        ? ` · ${sharedRecipients.length} recipient${
                                              sharedRecipients.length === 1
                                                  ? ''
                                                  : 's'
                                          }`
                                        : ''}
                                </Text>

                                {sharedRecipients.length > 0 ? (
                                    <View style={styles.sharedRecipientsRow}>
                                        {sharedRecipients.map(recipient => (
                                            <View
                                                key={recipient.email}
                                                style={styles.sharedRecipientChip}
                                            >
                                                {recipient.name ? (
                                                    <>
                                                        <Text
                                                            style={
                                                                styles.sharedRecipientName
                                                            }
                                                            numberOfLines={1}
                                                        >
                                                            {recipient.name}
                                                        </Text>
                                                        <Text
                                                            style={
                                                                styles.sharedRecipientEmail
                                                            }
                                                            numberOfLines={1}
                                                        >
                                                            {recipient.email}
                                                        </Text>
                                                    </>
                                                ) : (
                                                    <Text
                                                        style={
                                                            styles.sharedRecipientName
                                                        }
                                                        numberOfLines={1}
                                                    >
                                                        {recipient.email}
                                                    </Text>
                                                )}
                                            </View>
                                        ))}
                                    </View>
                                ) : null}
                            </>
                        ) : (
                            <>
                                <View style={styles.shareMeetingRow}>
                                    <Text
                                        style={styles.shareMeetingInput}
                                        numberOfLines={1}
                                        selectable
                                    >
                                        {displayMeetingLink}
                                    </Text>
                                    <Pressable
                                        style={styles.shareMeetingButton}
                                        onPress={() =>
                                            openShareMeetingModal(
                                                displayMeetingLink,
                                            )
                                        }
                                    >
                                        <Icon
                                            family="Feather"
                                            name="send"
                                            size={14}
                                            color={COLORS.WHITE}
                                        />
                                        <Text
                                            style={styles.shareMeetingButtonText}
                                        >
                                            Share meeting
                                        </Text>
                                    </Pressable>
                                </View>

                                <Text style={styles.shareMeetingHint}>
                                    Meeting is created but the invite has not
                                    been emailed yet. Share it with
                                    {primaryShareEmail ? (
                                        <Text
                                            style={styles.shareMeetingHintEmail}
                                        >
                                            {' '}
                                            {primaryShareEmail}
                                        </Text>
                                    ) : null}
                                    .
                                </Text>
                            </>
                        )}
                    </View>
                ) : null}

                {/* Follow-Up History */}
                <View style={styles.historySection}>
                    <View style={styles.sectionHeaderRow}>
                        <View style={styles.cardHeading}>
                            <View style={styles.headingIcon}>
                                <Icon
                                    family="Feather"
                                    name="clock"
                                    size={17}
                                    color={COLORS.PRIMARY}
                                />
                            </View>
                            <Text style={styles.sectionTitle}>Follow-Up History</Text>
                        </View>

                        <View style={styles.countBadge}>
                            <Text style={styles.countBadgeText}>{history.length}</Text>
                        </View>
                    </View>

                    <View style={styles.historyList}>
                        {history.length > 0 ? (
                            history.map(renderHistoryItem)
                        ) : (
                            <Text style={styles.emptyText}>
                                No follow-up history found.
                            </Text>
                        )}
                    </View>
                </View>

                {/* Add / Edit Follow-Up Form */}
                {canAddFollowUps ? (
                <View style={styles.card}>
                    <View style={styles.cardHeading}>
                        <View style={styles.headingIcon}>
                            <Icon
                                family="Feather"
                                name={canAddFollowUps ? 'plus-circle' : 'edit-2'}
                                size={17}
                                color={COLORS.PRIMARY}
                            />
                        </View>
                        <Text style={styles.sectionTitle}>
                            {canAddFollowUps ? 'Add Follow-Up' : 'Edit Follow-Up'}
                        </Text>
                    </View>

                    <View style={styles.divider} />

                    <Text style={styles.label}>
                        Lead Status <Text style={styles.required}>*</Text>
                    </Text>

                    <Pressable
                        style={[
                            styles.input,
                            {
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                            },
                        ]}
                        onPress={() =>
                            openDropdown('Lead Status', statuses, setLeadStatus)
                        }>
                        <Text
                            style={{
                                color: leadStatus ? '#263445' : '#9AA5B4',
                                fontFamily: 'BalooBhai2-Regular',
                                fontSize: 14,
                            }}>
                            {leadStatus || 'Select lead status'}
                        </Text>

                        <Icon
                            family="Feather"
                            name="chevron-down"
                            size={18}
                            color={COLORS.PRIMARY}
                        />
                    </Pressable>

                    <Text style={styles.label}>Assigned To</Text>

                    <Pressable
                        style={[
                            styles.input,
                            {
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                            },
                        ]}
                        onPress={() =>
                            openDropdown('Assigned To', assignees, setAssignedTo)
                        }>
                        <Text
                            style={{
                                color: assignedTo ? '#263445' : '#9AA5B4',
                                fontFamily: 'BalooBhai2-Regular',
                                fontSize: 14,
                            }}>
                            {assignedTo || 'Select assignee'}
                        </Text>

                        <Icon
                            family="Feather"
                            name="chevron-down"
                            size={18}
                            color={COLORS.PRIMARY}
                        />
                    </Pressable>

                    <Text style={styles.label}>
                        Follow Up Type <Text style={styles.required}>*</Text>
                    </Text>

                    <Pressable
                        style={[
                            styles.input,
                            {
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                            },
                        ]}
                        onPress={() =>
                            openDropdown(
                                'Follow Up Type',
                                FOLLOW_UP_TYPE_OPTIONS,
                                selected => {
                                    setFollowUpType(selected);
                                    if (selected.toLowerCase() !== 'meeting') {
                                        setMeetingLink('');
                                    }
                                },
                            )
                        }>
                        <Text
                            style={{
                                color: followUpType ? '#263445' : '#9AA5B4',
                                fontFamily: 'BalooBhai2-Regular',
                                fontSize: 14,
                            }}>
                            {followUpType || 'Select type'}
                        </Text>

                        <Icon
                            family="Feather"
                            name="chevron-down"
                            size={18}
                            color={COLORS.PRIMARY}
                        />
                    </Pressable>

                    {followUpType.toLowerCase() === 'meeting' && (
                        <>
                            <Text style={styles.label}>
                                Meeting Link <Text style={styles.required}>*</Text>
                            </Text>

                            <TextInput
                                value={meetingLink}
                                onChangeText={setMeetingLink}
                                placeholder="Paste meeting link"
                                placeholderTextColor="#9AA5B4"
                                autoCapitalize="none"
                                autoCorrect={false}
                                keyboardType="url"
                                style={styles.input}
                            />
                        </>
                    )}

                    <Text style={styles.label}>Follow Up Date</Text>

                    <Pressable
                        style={[styles.input, { display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }]}
                        onPress={() => setDatePickerVisible(true)}
                        accessibilityRole="button"
                        accessibilityLabel="Select follow-up date">
                        <Text
                            style={{
                                color: followUpDate ? '#263445' : '#9AA5B4',
                                fontFamily: 'BalooBhai2-Regular',
                                fontSize: 14,
                            }}>
                            {followUpDate || 'dd/mm/yyyy'}
                        </Text>

                        <Icon
                            family="Feather"
                            name="calendar"
                            size={16}
                            color={COLORS.PRIMARY}
                        />
                    </Pressable>

                    <Text style={styles.label}>Note</Text>

                    <TextInput
                        value={note}
                        onChangeText={setNote}
                        placeholder="What was discussed / next step"
                        placeholderTextColor="#9AA5B4"
                        multiline
                        textAlignVertical="top"
                        style={styles.noteInput}
                    />

                    <Pressable
                        style={styles.saveButton}
                        onPress={handleSaveFollowUp}>
                        <Text style={styles.saveButtonText}>
                            {'Save Follow-Up'}
                        </Text>
                    </Pressable>
                </View>
                ) : null}
            </ScrollView>
            <DatePicker
                visible={datePickerVisible}
                title="Follow Up Date"
                value={followUpDate}
                onClose={() => setDatePickerVisible(false)}
                onSelect={value => {
                    setFollowUpDate(value);
                    setDatePickerVisible(false);
                }}
            />
            <Modal
                visible={!!dropdown}
                transparent
                animationType="fade"
                onRequestClose={() => setDropdown(null)}>
                <Pressable
                    style={styles.modalOverlay}
                    onPress={() => setDropdown(null)}>
                    <Pressable
                        style={styles.modalContainer}
                        onPress={() => { }}>
                        <Text style={styles.modalTitle}>
                            {dropdown?.title}
                        </Text>

                        <ScrollView>
                            {(dropdown?.items || []).map(item => (
                                <Pressable
                                    key={item}
                                    style={styles.option}
                                    onPress={() => handleDropdownSelect(item)}>
                                    <View
                                        style={{
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                        }}>
                                        <Text style={styles.optionText}>
                                            {item}
                                        </Text>

                                        {(dropdown?.title === 'Lead Status'
                                            ? leadStatus === item
                                            : assignedTo === item) && (
                                                <Icon
                                                    family="Feather"
                                                    name="check"
                                                    size={16}
                                                    color={COLORS.PRIMARY}
                                                />
                                            )}
                                    </View>
                                </Pressable>
                            ))}
                        </ScrollView>
                    </Pressable>
                </Pressable>
            </Modal>

            <Modal
                visible={shareModalVisible}
                transparent
                animationType="fade"
                statusBarTranslucent
                onRequestClose={closeShareModal}
            >
                <KeyboardAvoidingView
                    style={styles.shareModalOverlay}
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                >
                    <Pressable
                        style={styles.shareModalBackdrop}
                        onPress={closeShareModal}
                    />
                    <View
                        style={styles.shareModalContainer}
                        onStartShouldSetResponder={() => true}
                    >
                        <View style={styles.shareModalHeader}>
                            <Text style={styles.shareModalTitle}>
                                Share Meeting Link
                            </Text>
                            <Pressable
                                onPress={closeShareModal}
                                style={styles.shareModalCloseButton}
                            >
                                <Icon
                                    family="Feather"
                                    name="x"
                                    size={22}
                                    color="#30343B"
                                />
                            </Pressable>
                        </View>

                        {shareLoading ? (
                            <View style={{ paddingVertical: 28 }}>
                                <ActivityIndicator
                                    size="small"
                                    color={COLORS.PRIMARY}
                                />
                            </View>
                        ) : (
                            <View>
                                <Text style={styles.shareModalFieldLabel}>
                                    Meeting link
                                </Text>
                                <View style={styles.shareModalLinkRow}>
                                    <Text
                                        style={styles.shareModalLinkInput}
                                        numberOfLines={1}
                                        selectable
                                    >
                                        {shareModalLink || '-'}
                                    </Text>
                                    <Pressable
                                        style={styles.copyLinkButton}
                                        onPress={handleCopyMeetingLink}
                                    >
                                        <Text style={styles.copyLinkButtonText}>
                                            Copy link
                                        </Text>
                                    </Pressable>
                                </View>

                                <View style={styles.shareEmailRow}>
                                    <Text style={styles.shareEmailLabel}>
                                        To
                                    </Text>
                                    <View style={styles.shareEmailContent}>
                                        <View style={styles.shareEmailChips}>
                                            {shareLeadEmail || shareLeadName ? (
                                                <View
                                                    style={[
                                                        styles.shareEmailChip,
                                                        styles.shareEmailChipLocked,
                                                    ]}
                                                >
                                                    <View
                                                        style={
                                                            styles.shareEmailAvatar
                                                        }
                                                    >
                                                        <Text
                                                            style={
                                                                styles.shareEmailAvatarText
                                                            }
                                                        >
                                                            {(
                                                                shareLeadName ||
                                                                shareLeadEmail
                                                            )
                                                                .charAt(0)
                                                                .toLowerCase()}
                                                        </Text>
                                                    </View>
                                                    <Text
                                                        style={
                                                            styles.shareEmailChipText
                                                        }
                                                        numberOfLines={1}
                                                    >
                                                        {shareLeadName ||
                                                            shareLeadEmail}
                                                    </Text>
                                                </View>
                                            ) : null}

                                            {extraEmails.map(email => (
                                                <View
                                                    key={email}
                                                    style={styles.shareEmailChip}
                                                >
                                                    <Text
                                                        style={
                                                            styles.shareEmailChipText
                                                        }
                                                        numberOfLines={1}
                                                    >
                                                        {email}
                                                    </Text>
                                                    <Pressable
                                                        onPress={() =>
                                                            removeExtraEmail(
                                                                email,
                                                            )
                                                        }
                                                    >
                                                        <Text
                                                            style={
                                                                styles.shareEmailRemove
                                                            }
                                                        >
                                                            ×
                                                        </Text>
                                                    </Pressable>
                                                </View>
                                            ))}
                                        </View>

                                        <TextInput
                                            value={emailInput}
                                            onChangeText={setEmailInput}
                                            onSubmitEditing={() =>
                                                addExtraEmail()
                                            }
                                            placeholder="Add another email"
                                            placeholderTextColor="#9299A3"
                                            keyboardType="email-address"
                                            autoCapitalize="none"
                                            autoCorrect={false}
                                            returnKeyType="done"
                                            style={styles.shareEmailInput}
                                        />
                                    </View>
                                </View>

                                {filteredEmailSuggestions.length > 0 ? (
                                    <View style={styles.shareSuggestionsSlot}>
                                        <Text
                                            style={styles.shareSuggestionsTitle}
                                        >
                                            SUGGESTIONS
                                        </Text>
                                        <FlatList
                                            data={filteredEmailSuggestions}
                                            keyExtractor={item => item.email}
                                            style={styles.shareSuggestionsList}
                                            contentContainerStyle={
                                                styles.shareSuggestionsScrollContent
                                            }
                                            keyboardShouldPersistTaps="handled"
                                            nestedScrollEnabled
                                            showsVerticalScrollIndicator
                                            renderItem={({
                                                item: suggestion,
                                            }) => {
                                                const name =
                                                    suggestion.name?.trim() ||
                                                    '';
                                                return (
                                                    <TouchableOpacity
                                                        activeOpacity={0.7}
                                                        style={
                                                            styles.shareSuggestionChip
                                                        }
                                                        onPress={() =>
                                                            handleSelectEmailSuggestion(
                                                                suggestion,
                                                            )
                                                        }
                                                    >
                                                        {name ? (
                                                            <Text
                                                                style={
                                                                    styles.shareSuggestionChipText
                                                                }
                                                                numberOfLines={
                                                                    1
                                                                }
                                                            >
                                                                {name}
                                                            </Text>
                                                        ) : null}
                                                        <Text
                                                            style={
                                                                name
                                                                    ? styles.shareSuggestionChipEmail
                                                                    : styles.shareSuggestionChipText
                                                            }
                                                            numberOfLines={1}
                                                        >
                                                            {suggestion.email}
                                                        </Text>
                                                    </TouchableOpacity>
                                                );
                                            }}
                                        />
                                    </View>
                                ) : null}

                                <Text style={styles.shareEmailHint}>
                                    Lead email is locked. Type to search
                                    suggestions, press Enter to add.
                                </Text>

                                <Pressable
                                    style={[
                                        styles.shareModalSendButton,
                                        shareSending
                                            ? styles.shareModalSendButtonDisabled
                                            : null,
                                    ]}
                                    disabled={shareSending}
                                    onPress={handleSendMeetingInvite}
                                >
                                    {shareSending ? (
                                        <ActivityIndicator
                                            size="small"
                                            color={COLORS.WHITE}
                                        />
                                    ) : (
                                        <Text
                                            style={
                                                styles.shareModalSendButtonText
                                            }
                                        >
                                            Send meeting invite
                                        </Text>
                                    )}
                                </Pressable>
                            </View>
                        )}
                    </View>
                </KeyboardAvoidingView>
            </Modal>
        </SafeAreaView>
    );
};

export default FollowupDetailsView;
