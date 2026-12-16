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
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 28,
  },

  subtitle: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    lineHeight: 18,
    marginBottom: 14,
  },

  statsScroll: {
    marginBottom: 14,
  },

  statsContent: {
    paddingRight: 8,
  },

  kpiCard: {
    width: 118,
    backgroundColor: COLORS.WHITE,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginRight: 10,
    borderWidth: 1,
    borderColor: COLORS.CARD_BORDER,
  },

  kpiIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },

  kpiValue: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 18,
    lineHeight: 22,
  },

  kpiLabel: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 14,
    lineHeight: 16,
    marginTop: 4,
  },

  sectionCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.CARD_BORDER,
  },

  sectionTitle: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 18,
    lineHeight: 22,
  },

  sectionMeta: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    lineHeight: 18,
    marginTop: 2,
    marginBottom: 14,
  },

  chartScrollContent: {
    paddingRight: 8,
    alignItems: 'flex-end',
    minHeight: 180,
  },

  chartArea: {
    height: 160,
    flexDirection: 'row',
    alignItems: 'flex-end',
  },

  chartColumn: {
    width: 56,
    alignItems: 'center',
    marginRight: 10,
  },

  chartBar: {
    width: 28,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    backgroundColor: COLORS.PRIMARY,
    marginBottom: 8,
    minHeight: 4,
  },

  chartLabel: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    lineHeight: 13,
    textAlign: 'center',
  },

  chartAmount: {
    color: COLORS.GREY_800,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 12,
    lineHeight: 13,
    marginBottom: 4,
  },

  listHeader: {
    marginBottom: 10,
  },

  rowCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.CARD_BORDER,
  },

  rowTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 8,
  },

  quotationText: {
    flex: 1,
    color: COLORS.PRIMARY,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 16,
    lineHeight: 20,
    paddingRight: 8,
  },

  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },

  statusText: {
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 14,
    lineHeight: 16,
  },

  customerText: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 14,
    lineHeight: 19,
    marginBottom: 10,
  },

  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },

  metaItem: {
    width: '50%',
    marginBottom: 8,
    paddingRight: 8,
  },

  metaLabel: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 12,
    lineHeight: 14,
  },

  metaValue: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 14,
    lineHeight: 18,
    marginTop: 1,
  },

  emptyText: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: 24,
  },
});
