import { StyleSheet } from 'react-native';
import { COLORS } from '../../../../../assets/themes/colors';

export default StyleSheet.create({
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
    zIndex: 1,
  },

  content: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND_COLOR,
    paddingHorizontal: 16,
  },

  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 14,
  },

  searchContainer: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E1E5EA',
    backgroundColor: COLORS.WHITE,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },

  filterButton: {
    width: 40,
    height: 40,
    marginLeft: 9,
    borderRadius: 25,
    backgroundColor: COLORS.WHITE,
    borderWidth: 1,
    borderColor: '#E1E5EA',
    alignItems: 'center',
    justifyContent: 'center',
  },

  exportButton: {
    width: 40,
    height: 40,
    marginLeft: 9,
    borderRadius: 25,
    backgroundColor: COLORS.WHITE,
    borderWidth: 1,
    borderColor: '#E1E5EA',
    alignItems: 'center',
    justifyContent: 'center',
  },

  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },

  sectionTitle: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 20,
    color: '#000000',
    flexShrink: 1,
    paddingRight: 8,
  },

  sectionHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  sectionSubtitle: {
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 16,
    color: '#000000',
  },

  exportCsvChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#EEF5FC',
    borderWidth: 1,
    borderColor: '#D7E8F8',
  },

  exportCsvChipText: {
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 12,
    color: '#0565C9',
  },

  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: COLORS.GREY_800,
    fontFamily: 'BalooBhai2-Regular',
    paddingVertical: 0,
  },

  listContent: {
    paddingBottom: 24,
  },

  /* =========================
     EMPLOYEE SUMMARY
  ========================= */

  employeeSummaryCard: {
    backgroundColor: '#E8F3FC',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingTop: 14,
    paddingBottom: 12,
    marginBottom: 14,
  },

  employeeSummaryTitle: {
    color: '#2C3139',
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 15,
    lineHeight: 20,
    marginBottom: 12,
    paddingHorizontal: 2,
  },

  employeeSummaryRow: {
    flexDirection: 'row',
    gap: 8,
  },

  employeeSummaryItem: {
    flex: 1,
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  employeeSummaryValueRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },

  employeeSummaryValue: {
    color: '#1E1E1E',
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 22,
    lineHeight: 26,
  },

  employeeSummaryUnit: {
    color: '#1E1E1E',
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 11,
    lineHeight: 16,
    marginLeft: 3,
    marginBottom: 3,
  },

  employeeSummaryLabel: {
    color: '#8A94A6',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    lineHeight: 16,
    marginTop: 4,
    textAlign: 'center',
  },

  /* =========================
     ADMIN SUMMARY
  ========================= */

  adminSummaryRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },

  adminSummaryItem: {
    flex: 1,
    backgroundColor: COLORS.WHITE,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E8ECF1',
    shadowColor: '#7A8EA8',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },

  adminSummaryValue: {
    color: '#000000',
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 22,
    lineHeight: 26,
  },

  adminSummaryLabel: {
    color: '#000000',
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 14,
    lineHeight: 16,
    marginTop: 4,
    textAlign: 'center',
  },

  /* =========================
     LIST CARD
  ========================= */

  card: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E8ECF1',
    shadowColor: '#7A8EA8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },

  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  deviceIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#EEF5FC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    marginTop: 1,
  },

  locationWrap: {
    flex: 1,
    paddingRight: 8,
  },

  locationTitle: {
    color: '#1E1E1E',
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 18,
    lineHeight: 20,
  },

  locationSubtitle: {
    color: '#7B7E8D',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    lineHeight: 16,
    marginTop: 2,
  },

  statusBadge: {
    minHeight: 24,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  statusActive: {
    backgroundColor: COLORS.PRESENT_BG,
  },
  statusTextActive: {
    color: COLORS.PRESENT_TEXT,
  },
  statusInactive: {
    backgroundColor: COLORS.ABSENT_BG,
  },  
  statusTextInactive: {
    color: COLORS.ABSENT_TEXT,
  },
  statusText: {
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 11,
    lineHeight: 14,
    color: COLORS.WHITE,
  },

  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    // marginLeft: 38,
  },

  dateText: {
    color: '#666666',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    lineHeight: 16,
    marginLeft: 6,
  },

  divider: {
    height: 1,
    backgroundColor: '#EEF1F5',
    marginTop: 12,
    marginBottom: 12,
  },

  metricsRow: {
    flexDirection: 'row',
  },

  metricItem: {
    flex: 1,
  },

  metricLabel: {
    color: '#9AA3AF',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 11,
    lineHeight: 14,
    marginBottom: 4,
  },

  metricValue: {
    color: '#1E1E1E',
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 14,
    lineHeight: 18,
  },

  emptyText: {
    marginTop: 40,
    textAlign: 'center',
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
  },

  footerLoader: {
    paddingVertical: 16,
  },
});
