import {StyleSheet} from 'react-native';
import {COLORS} from '../../../../assets/themes/colors';

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.WHITE,
  },
  bottomShadow: {
    height: 1,
    borderColor: '#FFFFFF',
    width: '100%',
    shadowColor: '#000000',
    shadowOffset: { width: 5, height: 5 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
    zIndex: 1
  },
  content: {
    paddingHorizontal: 15,
    paddingTop: 16,
    paddingBottom: 30,
    backgroundColor: COLORS.BACKGROUND_COLOR,
  },

  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Common card
  card: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E4EAF1',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 7,
    shadowOffset: {width: 0, height: 2},
  },

  cardHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  headingIcon: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: '#EAF3FC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  sectionTitle: {
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 17,
    color: '#263548',
  },

  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  divider: {
    height: 1,
    backgroundColor: '#E5EAF0',
    marginVertical: 15,
  },

  // Lead information
  companyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
    gap: 10,
  },

  companyInfo: {
    flex: 1,
  },

  companyName: {
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 17,
    lineHeight: 23,
    color: '#263548',
  },

  leadName: {
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    color: '#7B8797',
    marginTop: 2,
  },

  viewLeadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#B8D5F1',
    backgroundColor: '#F3F8FD',
  },

  viewLeadText: {
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 12,
    color: COLORS.PRIMARY,
  },

  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 13,
    gap: 11,
  },

  detailIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  detailTextContainer: {
    flex: 1,
  },

  detailLabel: {
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    color: '#8792A2',
    marginBottom: 1,
  },

  contactText: {
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 13,
    color: '#344256',
  },

  infoGrid: {
    flexDirection: 'row',
    gap: 12,
  },

  infoItem: {
    flex: 1,
  },

  infoValue: {
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 13,
    color: '#344256',
    marginTop: 5,
  },

  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    marginTop: 0,
  },

  statusBadgeText: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 11,
    color: COLORS.WHITE,
  },

  nextFollowupBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F7FD',
    borderWidth: 1,
    borderColor: '#DCEAF8',
    borderRadius: 9,
    padding: 12,
    marginTop: 17,
    gap: 11,
  },

  nextFollowupIcon: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: '#DFEDFB',
    alignItems: 'center',
    justifyContent: 'center',
  },

  nextFollowupContent: {
    flex: 1,
  },

  nextFollowupValue: {
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 13,
    color: '#263F5B',
  },

  // History
  historySection: {
    marginBottom: 16,
  },

  historyList: {
    marginTop: 12,
  },

  countBadge: {
    minWidth: 27,
    height: 27,
    paddingHorizontal: 7,
    borderRadius: 14,
    backgroundColor: '#EAF3FC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  countBadgeText: {
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 12,
    color: COLORS.PRIMARY,
  },

  historyCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D6E4F2',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingTop: 13,
    paddingBottom: 10,
    marginBottom: 10,
    elevation: 1,
    shadowColor: '#0B4F9C',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },

  historyTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 10,
  },

  historyDate: {
    flex: 1,
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 15,
    lineHeight: 21,
    color: '#0A4A94',
  },

  historyStatusBadge: {
    maxWidth: '42%',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 7,
  },

  historyStatusBadgeText: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 11,
    lineHeight: 14,
    color: COLORS.WHITE,
  },

  historyMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },

  historyAssigned: {
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 18,
    color: '#1E293B',
  },

  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 14,
    backgroundColor: '#EAF3FC',
  },

  typeBadgeText: {
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 12,
    color: COLORS.PRIMARY,
  },

  historyNote: {
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 20,
    color: '#64748B',
    marginBottom: 6,
  },

  meetingLinkBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 2,
  },

  meetingLinkText: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 13,
    color: COLORS.PRIMARY,
  },

  historyFooter: {
    marginTop: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#EEF3F9',
  },

  historyAdded: {
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 11,
    lineHeight: 15,
    color: '#94A3B8',
  },

  historyActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 2,
    marginBottom: 6,
  },

  shareInviteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: '#EAF3FC',
  },

  shareInviteBtnText: {
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 12,
    color: COLORS.PRIMARY,
  },

  // Share meeting banner
  shareMeetingCard: {
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FDBA74',
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
  },

  shareMeetingCardShared: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },

  shareMeetingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 10,
  },

  shareMeetingHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    flex: 1,
  },

  shareMeetingLabel: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 11,
    letterSpacing: 0.6,
    color: '#78716C',
  },

  shareMeetingLabelShared: {
    color: '#57534E',
  },

  notSharedBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    backgroundColor: '#FED7AA',
  },

  notSharedBadgeText: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 10,
    color: '#C2410C',
  },

  sharedBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    backgroundColor: '#DCFCE7',
  },

  sharedBadgeText: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 10,
    color: '#15803D',
  },

  shareAgainButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  shareAgainButtonText: {
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 12,
    color: '#334155',
  },

  shareMeetingRow: {
    gap: 8,
  },

  shareMeetingInput: {
    minHeight: 42,
    borderWidth: 1,
    borderColor: '#F0E0D0',
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    color: '#334155',
  },

  shareMeetingInputShared: {
    minHeight: 42,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    color: '#2563EB',
  },

  shareMeetingButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 42,
    paddingHorizontal: 14,
    borderRadius: 9,
    backgroundColor: COLORS.PRIMARY,
  },

  shareMeetingButtonText: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 13,
    color: COLORS.WHITE,
  },

  shareMeetingHint: {
    marginTop: 10,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    lineHeight: 18,
    color: '#78716C',
  },

  shareMeetingHintEmail: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    color: '#44403C',
  },

  shareMeetingSharedMeta: {
    marginTop: 10,
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 18,
    color: '#166534',
  },

  sharedRecipientsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },

  sharedRecipientChip: {
    maxWidth: '100%',
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#86EFAC',
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },

  sharedRecipientName: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 12,
    color: '#166534',
  },

  sharedRecipientEmail: {
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 11,
    color: '#22C55E',
    marginTop: 1,
  },

  // Share meeting modal
  shareModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.60)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },

  shareModalBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },

  shareModalContainer: {
    width: '100%',
    maxWidth: 720,
    maxHeight: '85%',
    backgroundColor: COLORS.WHITE,
    borderRadius: 17,
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 20,
    overflow: 'visible',
    zIndex: 10,
  },

  shareModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },

  shareModalTitle: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '700',
    fontSize: 20,
    color: '#30343B',
  },

  shareModalCloseButton: {
    position: 'absolute',
    right: 0,
    top: 0,
    padding: 2,
  },

  shareModalFieldLabel: {
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 12,
    color: '#687386',
    marginBottom: 8,
  },

  shareModalLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 18,
  },

  shareModalLinkInput: {
    flex: 1,
    minHeight: 42,
    borderWidth: 1,
    borderColor: '#E0E6ED',
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#F8FAFC',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    color: '#334155',
  },

  copyLinkButton: {
    minHeight: 42,
    paddingHorizontal: 14,
    borderRadius: 9,
    backgroundColor: COLORS.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
  },

  copyLinkButtonText: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 13,
    color: COLORS.WHITE,
  },

  shareEmailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },

  shareEmailLabel: {
    width: 28,
    paddingTop: 10,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 13,
    color: '#687386',
  },

  shareEmailContent: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D7E3F2',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    minHeight: 48,
  },

  shareEmailChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },

  shareEmailChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#EAF2FC',
    borderRadius: 18,
    paddingVertical: 5,
    paddingHorizontal: 8,
  },

  shareEmailChipLocked: {
    backgroundColor: '#DBEAFE',
  },

  shareEmailAvatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
  },

  shareEmailAvatarText: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 10,
    color: COLORS.WHITE,
    textTransform: 'uppercase',
  },

  shareEmailChipText: {
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 12,
    color: '#263238',
    maxWidth: 160,
  },

  shareEmailRemove: {
    color: '#777E87',
    fontSize: 16,
    marginLeft: 2,
    lineHeight: 16,
  },

  shareEmailInput: {
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    color: '#30343B',
    paddingVertical: 6,
    minWidth: 120,
  },

  shareSuggestionsSlot: {
    marginLeft: 28,
    height: 168,
    marginBottom: 4,
  },

  shareSuggestionsTitle: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '700',
    fontSize: 10,
    letterSpacing: 0.8,
    color: '#858B94',
    marginBottom: 8,
  },

  shareSuggestionsList: {
    flexGrow: 0,
    height: 140,
  },

  shareSuggestionsScrollContent: {
    gap: 6,
    paddingBottom: 4,
  },

  shareSuggestionChip: {
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: '#DCE1E7',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },

  shareSuggestionChipText: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 12,
    color: '#30343B',
  },

  shareSuggestionChipEmail: {
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 11,
    color: '#687386',
    marginTop: 1,
  },

  shareEmailHint: {
    marginLeft: 28,
    color: '#9299A3',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 11,
    lineHeight: 16,
    marginTop: 8,
    marginBottom: 22,
  },

  shareModalSendButton: {
    alignSelf: 'center',
    minWidth: 180,
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 24,
    backgroundColor: COLORS.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
  },

  shareModalSendButtonDisabled: {
    opacity: 0.65,
  },

  shareModalSendButtonText: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 14,
    color: COLORS.WHITE,
  },

  // Add follow-up form
  label: {
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 13,
    color: '#465468',
    marginTop: 15,
    marginBottom: 7,
  },

  required: {
    color: '#E53935',
  },

  input: {
    minHeight: 43,
    borderWidth: 1,
    borderColor: '#E0E6ED',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    color: '#303E50',
    backgroundColor: '#FFFFFF',
  },

  noteInput: {
    minHeight: 95,
    borderWidth: 1,
    borderColor: '#E0E6ED',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    color: '#303E50',
    backgroundColor: '#FFFFFF',
  },

  saveButton: {
    minHeight: 46,
    backgroundColor: '#0763B7',
    borderRadius: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 23,
    elevation: 2,
    shadowColor: '#0763B7',
    shadowOpacity: 0.18,
    shadowRadius: 4,
    shadowOffset: {width: 0, height: 2},
  },

  saveButtonText: {
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 15,
    color: COLORS.WHITE,
  },

  emptyText: {
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    color: '#8994A3',
    textAlign: 'center',
    paddingVertical: 22,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    paddingHorizontal: 25,
},

modalContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    maxHeight: '70%',
},

modalTitle: {
    fontSize: 17,
    fontFamily: 'BalooBhai2-SemiBold',
    color: '#263445',
    marginBottom: 12,
},

option: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF0F3',
},

optionText: {
    fontSize: 14,
    fontFamily: 'BalooBhai2-Medium',
    color: '#263445',
},
});

export default styles;