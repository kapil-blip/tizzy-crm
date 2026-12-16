import { StyleSheet } from 'react-native';
import { COLORS } from '../../../../assets/themes/colors';

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.WHITE,
  },

  flex: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND_COLOR,
  },

  scrollContent: {
    paddingHorizontal: 15,
    paddingTop: 16,
    paddingBottom: 28,
    flexGrow: 1,
  },

  quoteNo: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 14,
  },

  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  summaryCard: {
    width: '48.5%',
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.CARD_BORDER,
  },

  summaryTitle: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 12,
    lineHeight: 16,
  },

  summaryValue: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 22,
    lineHeight: 28,
    marginTop: 6,
  },

  summaryLine: {
    color: COLORS.GREY_800,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    lineHeight: 16,
    marginTop: 4,
  },

  sectionCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginTop: 4,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.CARD_BORDER,
  },

  sectionTitle: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 16,
    lineHeight: 22,
  },

  sectionSubtitle: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2,
    marginBottom: 16,
  },

  timelineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  timelineTrack: {
    width: 18,
    alignItems: 'center',
    marginRight: 10,
  },

  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 4,
  },

  timelineLine: {
    width: 2,
    flex: 1,
    minHeight: 28,
    backgroundColor: '#E6EDF3',
    marginTop: 4,
  },

  timelineContent: {
    flex: 1,
    paddingBottom: 18,
  },

  timelineTitle: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 14,
    lineHeight: 20,
  },

  timelineDescription: {
    color: COLORS.GREY_800,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2,
  },

  timelineTime: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    lineHeight: 16,
    marginTop: 4,
  },

  statusRow: {
    flexDirection: 'row',
  },

  statusCol: {
    flex: 1,
    position: 'relative',
    zIndex: 10,
  },

  statusColLast: {
    marginLeft: 12,
  },

  statusLabel: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginBottom: 8,
  },

  statusPill: {
    minHeight: 36,
    borderRadius: 18,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  statusApproved: {
    backgroundColor: '#16A34A',
  },

  statusRejected: {
    backgroundColor: COLORS.ERROR,
  },

  statusPending: {
    backgroundColor: '#E8EEF5',
  },

  statusPillText: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 13,
    lineHeight: 18,
    marginRight: 8,
  },

  statusApprovedText: {
    color: COLORS.WHITE,
  },

  statusRejectedText: {
    color: COLORS.WHITE,
  },

  statusPendingText: {
    color: COLORS.GREY_900,
  },

  emptyText: {
    marginTop: 40,
    textAlign: 'center',
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
  },
  statusDropdownOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.35)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },

  statusDropdownSheet: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },

  statusDropdownTitle: {
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 8,
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 15,
    lineHeight: 20,
  },

  statusDropdownOption: {
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F2F4',
  },

  statusDropdownOptionText: {
    fontSize: 14,
    color: '#2C3139',
    fontFamily: 'BalooBhai2-Regular',
  },

  statusDropdownSelectedText: {
    color: '#2563EB',
    fontWeight: '600',
  },
});

export default styles;
