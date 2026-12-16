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

  flex: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 28,
  },

  fieldContainer: {
    marginBottom: 14,
  },

  label: {
    color: COLORS.GREY_800,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 14,
    lineHeight: 18,
    marginBottom: 6,
  },

  helperText: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    lineHeight: 16,
    marginTop: 6,
  },

  dropdown: {
    height: 42,
    borderWidth: 1,
    borderColor: '#E0E4E9',
    borderRadius: 8,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.WHITE,
  },

  dropdownText: {
    flex: 1,
    fontSize: 14,
    color: '#333333',
    fontFamily: 'BalooBhai2-Regular',
    marginRight: 8,
  },

  placeholderText: {
    color: '#9AAAC0',
  },

  selectAllRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 12,
  },

  selectAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E7F1FB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },

  selectAllText: {
    color: '#075DB3',
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 13,
    marginLeft: 6,
  },

  sectionCard: {
    backgroundColor: COLORS.WHITE,
    borderWidth: 1,
    borderColor: COLORS.CARD_BORDER,
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
  },

  moduleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },

  moduleBadge: {
    backgroundColor: '#E7F1FB',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginLeft: 8,
  },

  moduleBadgeText: {
    color: '#075DB3',
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 13,
    lineHeight: 18,
  },

  permHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
    marginBottom: 6,
  },

  permModuleHeader: {
    flex: 1,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 13,
    color: COLORS.GREY_900,
    paddingRight: 8,
  },

  permColsWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  permColHeader: {
    width: 46,
    textAlign: 'center',
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 12,
    color: '#6B7280',
  },

  permRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 8,
    marginBottom: 6,
  },

  permModuleName: {
    flex: 1,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    color: COLORS.GREY_800,
    paddingRight: 8,
  },

  permCol: {
    width: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },

  permToggle: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  permToggleActive: {
    borderColor: '#0355AC',
    backgroundColor: '#0355AC',
  },

  permToggleDisabled: {
    opacity: 0.45,
  },

  saveContainer: {
    backgroundColor: COLORS.WHITE,
    paddingHorizontal: 16,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F0F2F5',
  },

  saveButton: {
    height: 48,
    borderRadius: 24,
    backgroundColor: '#075DB3',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },

  saveText: {
    color: COLORS.WHITE,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 16,
    lineHeight: 22,
    marginLeft: 8,
  },

  emptyText: {
    textAlign: 'center',
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    marginTop: 40,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },

  modalContainer: {
    maxHeight: '70%',
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    paddingVertical: 10,
    overflow: 'hidden',
  },

  modalTitle: {
    fontSize: 17,
    fontFamily: 'BalooBhai2-SemiBold',
    color: '#222222',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },

  option: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },

  optionText: {
    fontSize: 15,
    color: '#333333',
    fontFamily: 'BalooBhai2-Regular',
  },
});
