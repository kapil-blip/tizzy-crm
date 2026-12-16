import { StyleSheet } from 'react-native';
import { COLORS } from '../../../../assets/themes/colors';

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.WHITE,
  },

  headerShadow: {
    height: 2,
    backgroundColor: '#E5EDF5',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },

  content: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND_COLOR,
  },

  topSection: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
  },

  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  searchContainer: {
    flex: 1,
    height: 38,
    borderRadius: 20,
    backgroundColor: COLORS.WHITE,
    borderWidth: 1,
    borderColor: '#E0E5EB',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },

  searchInput: {
    flex: 1,
    paddingVertical: 0,
    marginLeft: 8,
    color: '#3E4652',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 18,
  },

  filterButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.WHITE,
    borderWidth: 1,
    borderColor: '#E0E5EB',
    alignItems: 'center',
    justifyContent: 'center',
  },

  filterTabs: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 8,
    paddingRight: 4,
  },

  filterTab: {
    height: 32,
    paddingHorizontal: 14,
    borderRadius: 17,
    backgroundColor: '#BBD9F7',
    alignItems: 'center',
    justifyContent: 'center',
  },

  activeFilterTab: {
    backgroundColor: COLORS.PRIMARY,
  },

  filterTabText: {
    color: '#000000',
    fontFamily: 'BalooBhai2-Regular',
    fontWeight: '400',
    fontSize: 12,
    lineHeight: 14,
  },

  activeFilterTabText: {
    color: COLORS.WHITE,
  },

  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },

  card: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E7E9EB',
    shadowColor: '#7B91A8',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },

  avatarText: {
    color: COLORS.WHITE,
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 20,
  },

  headerInfo: {
    flex: 1,
    paddingRight: 8,
  },

  companyName: {
    color: '#292D35',
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 20,
  },

  emailText: {
    marginTop: 2,
    color: '#9AA9BF',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 16,
  },

  statusBadge: {
    minWidth: 58,
    height: 22,
    paddingHorizontal: 8,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },

  statusText: {
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 11,
    lineHeight: 14,
  },

  pendingBadge: {
    backgroundColor: '#FFF4D6',
  },

  pendingText: {
    color: '#D4A24C',
  },

  approvedBadge: {
    backgroundColor: '#E8FBF6',
  },

  approvedText: {
    color: '#25BBA2',
  },

  rejectedBadge: {
    backgroundColor: '#FFF0F3',
  },

  rejectedText: {
    color: '#F05C7C',
  },

  discountBox: {
    marginTop: 12,
    borderRadius: 8,
    backgroundColor: '#EEF5FC',
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  discountSide: {
    flex: 1,
  },

  discountSideRight: {
    flex: 1,
    alignItems: 'flex-end',
  },

  discountLabel: {
    color: '#6E747D',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    lineHeight: 14,
  },

  discountValue: {
    marginTop: 2,
    color: '#292D35',
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 18,
    lineHeight: 22,
  },

  discountValueRequested: {
    color: COLORS.PRIMARY,
  },

  noteText: {
    marginTop: 10,
    color: '#505665',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 18,
  },

  noteTitle: {
    color: '#1E1E1E',
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
  },

  metaRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  requestedByRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    paddingRight: 8,
  },

  requestedByLabel: {
    marginLeft: 6,
    color: '#6E747D',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    lineHeight: 16,
  },

  requestedByName: {
    color: COLORS.PRIMARY,
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 12,
    lineHeight: 16,
  },

  timestamp: {
    color: '#9AA9BF',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    lineHeight: 16,
  },

  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },

  approveButton: {
    flex: 1,
    height: 42,
    borderRadius: 24,
    backgroundColor: COLORS.ACCENT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  approveButtonText: {
    color: COLORS.WHITE,
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 18,
  },

  rejectButton: {
    flex: 1,
    height: 42,
    borderRadius: 24,
    backgroundColor: COLORS.WHITE,
    borderWidth: 1,
    borderColor: COLORS.ERROR,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  rejectButtonText: {
    color: COLORS.ERROR,
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 18,
  },

  emptyContainer: {
    paddingTop: 80,
    alignItems: 'center',
  },

  emptyText: {
    color: '#9AA9BF',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
  },

  footerLoader: {
    marginVertical: 16,
  },

  centerLoader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* ================= RESPOND MODAL ================= */

  respondOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },

  respondCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 18,
  },

  respondHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  respondTitle: {
    color: '#1F2937',
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 20,
    lineHeight: 26,
  },

  respondCloseButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  respondMessage: {
    marginTop: 10,
    color: '#64748B',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 15,
    lineHeight: 22,
  },

  respondMetaRow: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },

  respondQuotationNo: {
    color: COLORS.PRIMARY,
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 15,
    lineHeight: 20,
  },

  respondCompany: {
    color: '#94A3B8',
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 18,
    textTransform: 'uppercase',
  },

  respondFieldLabel: {
    marginTop: 16,
    marginBottom: 8,
    color: '#334155',
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 18,
  },

  respondRequired: {
    color: COLORS.ERROR,
  },

  respondTextArea: {
    minHeight: 96,
    borderWidth: 1,
    borderColor: '#D7DEE8',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#1F2937',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    lineHeight: 20,
    textAlignVertical: 'top',
  },

  respondErrorText: {
    marginTop: 6,
    color: COLORS.ERROR,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    lineHeight: 16,
  },

  respondActions: {
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },

  respondCancelButton: {
    minWidth: 88,
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D7DEE8',
    backgroundColor: COLORS.WHITE,
    alignItems: 'center',
    justifyContent: 'center',
  },

  respondCancelText: {
    color: '#475569',
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 18,
  },

  respondApproveButton: {
    minWidth: 96,
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: COLORS.ACCENT,
    alignItems: 'center',
    justifyContent: 'center',
  },

  respondRejectButton: {
    minWidth: 96,
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#F7577E',
    alignItems: 'center',
    justifyContent: 'center',
  },

  respondActionText: {
    color: COLORS.WHITE,
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 18,
  },
});

export default styles;
