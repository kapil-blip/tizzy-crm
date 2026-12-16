import { StyleSheet } from 'react-native';
import { COLORS } from '../../../../assets/themes/colors';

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
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 28,
  },

  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    gap: 10,
  },

  dateField: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E1E5EA',
    backgroundColor: COLORS.WHITE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },

  dateFieldText: {
    flex: 1,
    color: COLORS.GREY_800,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    lineHeight: 18,
    marginRight: 8,
  },

  datePlaceholder: {
    color: '#9AA9BF',
  },

  statsScroll: {
    marginBottom: 14,
  },

  statsContent: {
    paddingRight: 8,
  },

  statCard: {
    width: 128,
    backgroundColor: COLORS.WHITE,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 12,
    marginRight: 10,
    borderWidth: 1,
    borderColor: COLORS.CARD_BORDER,
    shadowColor: '#7A8EA8',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },

  statIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },

  statValue: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 18,
    lineHeight: 24,
  },

  statLabel: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 14,
    lineHeight: 16,
    marginTop: 2,
  },

  sectionCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.CARD_BORDER,
    shadowColor: '#7A8EA8',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },

  sectionTitle: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 18,
    lineHeight: 22,
  },

  sectionSubtitle: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    lineHeight: 18,
    marginTop: 2,
    marginBottom: 14,
  },

  kpiRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },

  kpiItem: {
    width: '33.33%',
    marginBottom: 12,
    paddingRight: 6,
  },

  kpiLabel: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 14,
    lineHeight: 14,
  },

  kpiValue: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 16,
    lineHeight: 20,
    marginTop: 2,
  },

  chartArea: {
    height: 150,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
    paddingTop: 10,
  },

  chartColumn: {
    alignItems: 'center',
    flex: 1,
  },

  chartBar: {
    width: 14,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    backgroundColor: '#DCEAFB',
    marginBottom: 8,
    minHeight: 4,
  },

  chartLabel: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    lineHeight: 14,
  },

  insightsHeader: {
    marginBottom: 4,
  },

  insightsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  insightCard: {
    width: '48.5%',
    backgroundColor: COLORS.WHITE,
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.CARD_BORDER,
    borderTopWidth: 3,
  },

  insightIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },

  insightLabel: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 14,
    lineHeight: 16,
  },

  insightValue: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 16,
    lineHeight: 20,
    marginTop: 4,
  },

  insightMeta: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 10,
    lineHeight: 15,
    marginTop: 4,
  },

  forecastRow: {
    marginBottom: 14,
  },

  forecastTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },

  forecastLabel: {
    color: COLORS.GREY_800,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 16,
    lineHeight: 18,
    flex: 1,
    paddingRight: 8,
  },

  forecastValue: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 16,
    lineHeight: 18,
  },

  forecastTrack: {
    height: 10,
    borderRadius: 999,
    backgroundColor: '#EEF3F8',
    overflow: 'hidden',
  },

  forecastFill: {
    height: '100%',
    borderRadius: 999,
  },

  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 12,
  },

  searchContainer: {
    height: 40,
    minWidth: 140,
    maxWidth: 180,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E1E5EA',
    backgroundColor: COLORS.WHITE,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },

  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: COLORS.GREY_800,
    fontFamily: 'BalooBhai2-Regular',
    paddingVertical: 0,
  },

  employeeCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.CARD_BORDER,
  },

  employeeTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },

  employeeAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },

  employeeAvatarText: {
    color: COLORS.WHITE,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 16,
    lineHeight: 20,
  },

  employeeInfo: {
    flex: 1,
  },

  employeeName: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 16,
    lineHeight: 20,
  },

  employeeRole: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    lineHeight: 16,
  },

  employeeMetrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },

  employeeMetric: {
    width: '25%',
    marginBottom: 8,
  },

  employeeMetricLabel: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 14,
    lineHeight: 14,
  },

  employeeMetricValue: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 16,
    lineHeight: 18,
    marginTop: 4,
  },

  categoryCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.CARD_BORDER,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  categoryIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  categoryContent: {
    flex: 1,
  },

  categoryTitle: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 16,
    lineHeight: 20,
  },

  categoryDesc: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    lineHeight: 16,
    marginTop: 4,
    marginBottom: 8,
  },

  categoryLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },

  categoryLinkChip: {
    backgroundColor: '#F1F5F9',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },

  categoryLinkText: {
    color: COLORS.GREY_800,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 12,
    lineHeight: 14,
  },

  emptyText: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: 20,
  },
});
