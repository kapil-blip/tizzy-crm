import { StyleSheet } from 'react-native';
import { COLORS } from '../../../../../../assets/themes/colors';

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
    paddingTop: 18,
    paddingBottom: 24,
  },

  sectionTitle: {
    color: '#1E1E1E',
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 12,
  },

  imageWrap: {
    alignItems: 'center',
    marginBottom: 22,
  },

  avatarCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#EEF2F7',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  avatarImage: {
    width: 110,
    height: 110,
  },

  addImageButton: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#075DB3',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: COLORS.WHITE,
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

  requiredMark: {
    color: COLORS.ERROR,
  },

  input: {
    height: 42,
    borderWidth: 1,
    borderColor: '#E0E4E9',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    color: COLORS.GREY_800,
    fontFamily: 'BalooBhai2-Regular',
    backgroundColor: COLORS.WHITE,
  },

  passwordWrap: {
    height: 42,
    borderWidth: 1,
    borderColor: '#E0E4E9',
    borderRadius: 8,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.WHITE,
  },

  passwordInput: {
    flex: 1,
    height: '100%',
    paddingVertical: 0,
    fontSize: 14,
    color: COLORS.GREY_800,
    fontFamily: 'BalooBhai2-Regular',
  },

  phoneRow: {
    height: 42,
    borderWidth: 1,
    borderColor: '#E0E4E9',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    backgroundColor: COLORS.WHITE,
  },

  countryCode: {
    height: '100%',
    width: 72,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    borderRightWidth: 1,
    borderRightColor: '#E2E6EB',
  },

  countryCodeText: {
    color: '#9AA9BF',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
  },

  phoneInput: {
    flex: 1,
    height: '100%',
    paddingHorizontal: 12,
    paddingVertical: 0,
    color: COLORS.GREY_800,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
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

  errorText: {
    color: COLORS.ERROR,
    fontSize: 12,
    fontFamily: 'BalooBhai2-Regular',
    marginTop: 4,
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
  },

  saveText: {
    color: COLORS.WHITE,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 16,
    lineHeight: 22,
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
