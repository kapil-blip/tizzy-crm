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

  textArea: {
    minHeight: 96,
    borderWidth: 1,
    borderColor: '#E0E4E9',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 10,
    fontSize: 14,
    color: COLORS.GREY_800,
    fontFamily: 'BalooBhai2-Regular',
    backgroundColor: COLORS.WHITE,
    textAlignVertical: 'top',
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
});
