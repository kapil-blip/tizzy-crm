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

  card: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.CARD_BORDER,
  },

  orderTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 4,
  },

  orderTitle: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 18,
    lineHeight: 24,
    marginRight: 8,
  },

  crmBadge: {
    backgroundColor: '#E8EEF5',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },

  crmBadgeText: {
    color: COLORS.GREY_600,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 11,
    lineHeight: 15,
  },

  activeBadge: {
    backgroundColor: '#DCFCE7',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginRight: 6,
  },

  activeBadgeText: {
    color: '#15803D',
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 12,
    lineHeight: 16,
  },

  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 8,
  },

  viewPoBtn: {
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.PRIMARY,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.WHITE,
  },

  viewPoBtnText: {
    color: COLORS.PRIMARY,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 12,
    lineHeight: 16,
  },

  poModeBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#7C3AED',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginTop: 4,
  },

  poModeBadgeText: {
    color: COLORS.WHITE,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 12,
    lineHeight: 16,
  },

  orderMeta: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 14,
  },

  fieldRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },

  fieldWrap: {
    flex: 1,
  },

  fieldLabel: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 6,
  },

  fieldBox: {
    minHeight: 42,
    borderWidth: 1,
    borderColor: '#E1E5EA',
    borderRadius: 10,
    paddingHorizontal: 12,
    backgroundColor: COLORS.WHITE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  fieldValue: {
    flex: 1,
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    lineHeight: 18,
    marginRight: 8,
  },

  fieldPlaceholder: {
    color: '#9AA9BF',
  },

  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  actionBtn: {
    flexGrow: 1,
    minWidth: '30%',
    height: 42,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    paddingHorizontal: 10,
    gap: 6,
  },

  invoiceBtn: {
    backgroundColor: COLORS.PRIMARY,
  },

  activateBtn: {
    backgroundColor: '#16A34A',
  },

  quotationBtn: {
    backgroundColor: COLORS.WHITE,
    borderWidth: 1,
    borderColor: COLORS.PRIMARY,
  },

  actionBtnText: {
    color: COLORS.WHITE,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 13,
    lineHeight: 17,
  },

  quotationBtnText: {
    color: COLORS.PRIMARY,
  },

  sectionTitle: {
    color: COLORS.PRIMARY,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 12,
  },

  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },

  summaryItem: {
    width: '50%',
    marginBottom: 12,
    paddingRight: 8,
  },

  summaryLabel: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 11,
    lineHeight: 15,
  },

  summaryValue: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 14,
    lineHeight: 19,
    marginTop: 2,
  },

  customerName: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 18,
    lineHeight: 24,
  },

  customerCompany: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 12,
  },

  itemCard: {
    borderWidth: 1,
    borderColor: '#E8EEF5',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    backgroundColor: '#FAFCFF',
  },

  itemName: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 14,
    lineHeight: 19,
  },

  itemDesc: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    lineHeight: 16,
    marginTop: 2,
    marginBottom: 8,
  },

  itemMetaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },

  itemMeta: {
    width: '50%',
    marginBottom: 6,
  },

  totalsBlock: {
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#E8EEF5',
    paddingTop: 10,
  },

  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },

  totalLabel: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 13,
    lineHeight: 18,
  },

  totalValue: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 13,
    lineHeight: 18,
  },

  grandLabel: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 15,
    lineHeight: 20,
  },

  grandValue: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 16,
    lineHeight: 22,
  },

  journeyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 8,
  },

  journeyStep: {
    alignItems: 'center',
  },

  journeyDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    backgroundColor: COLORS.WHITE,
    alignItems: 'center',
    justifyContent: 'center',
  },

  journeyDotDone: {
    borderColor: COLORS.PRIMARY,
    backgroundColor: COLORS.PRIMARY,
  },

  journeyLine: {
    flex: 1,
    height: 2,
    backgroundColor: '#CBD5E1',
    marginHorizontal: 8,
    marginBottom: 18,
  },

  journeyLineDone: {
    backgroundColor: COLORS.PRIMARY,
  },

  journeyLabel: {
    color: COLORS.GREY_600,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 12,
    lineHeight: 16,
    marginTop: 6,
  },

  radioRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginBottom: 8,
  },

  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: COLORS.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },

  radioInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.PRIMARY,
  },

  radioText: {
    color: COLORS.GREY_800,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 13,
    lineHeight: 18,
  },

  helperText: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 12,
  },

  generateBtn: {
    height: 44,
    borderRadius: 10,
    backgroundColor: COLORS.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },

  generateBtnText: {
    color: COLORS.WHITE,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 14,
    lineHeight: 18,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },

  modalSheet: {
    backgroundColor: COLORS.WHITE,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 24,
  },

  modalTitle: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 10,
  },

  modalOption: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F6',
  },

  modalOptionText: {
    color: COLORS.GREY_800,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 14,
    lineHeight: 18,
  },

  modalOptionActive: {
    color: COLORS.PRIMARY,
    fontFamily: 'BalooBhai2-SemiBold',
  },

  emptyText: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: 40,
  },
  fullWidthBtn: {
    width: '100%',
  },
  
  invoiceRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 8,
  },
  
  halfWidthBtn: {
    flex: 1,
  },

  paymentStatusCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.CARD_BORDER,
  },

  paymentStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  paymentStatusLabel: {
    color: COLORS.GREY_600,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 14,
    lineHeight: 18,
    minWidth: 110,
  },

  paymentStatusField: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.CARD_BORDER,
    paddingHorizontal: 12,
    backgroundColor: COLORS.WHITE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  paymentStatusValue: {
    flex: 1,
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    lineHeight: 18,
    marginRight: 8,
  },

  updatePaymentBtn: {
    height: 44,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: COLORS.PRIMARY,
    backgroundColor: COLORS.WHITE,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
    paddingHorizontal: 16,
  },

  updatePaymentBtnText: {
    color: COLORS.PRIMARY,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 14,
    lineHeight: 18,
  },
});
