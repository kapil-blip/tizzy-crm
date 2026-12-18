import { StyleSheet } from 'react-native';
import { COLORS } from '../themes/colors';

export default StyleSheet.create({
  handleIndicator: {
    width: 40,
    height: 4,
    backgroundColor: '#E2E8F0',
  },
  sheetBackground: {
    backgroundColor: COLORS.WHITE,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#EDF1F6',
  },
  headerTitle: {
    color: '#2C3139',
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 20,
    lineHeight: 25,
  },
  closeBtn: {
    padding: 8,
    marginRight: -4,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 8,
  },
  optionRow: {
    minHeight: 46,
    backgroundColor: COLORS.WHITE,
    borderBottomWidth: 1,
    borderBottomColor: '#E8E8E8',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  optionRowLast: {
    borderBottomWidth: 0,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  optionIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D2D6DD',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  optionText: {
    color: '#4C4C5C',
    fontFamily: 'BalooBhai2-Regular',
    fontWeight: '400',
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: 0,
  },
  optionTextSelected: {
    color: COLORS.PRIMARY,
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
  },
});
