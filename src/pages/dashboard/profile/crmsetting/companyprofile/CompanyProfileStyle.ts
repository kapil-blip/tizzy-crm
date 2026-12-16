import { StyleSheet } from 'react-native';
import { COLORS } from '../../../../../assets/themes/colors';

const styles = StyleSheet.create({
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
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 32,
    backgroundColor: COLORS.WHITE,
  },

  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  card: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E4EAF1',
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },

  cardTitle: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 18,
    color: '#1F2937',
    marginBottom: 6,
  },

  cardHint: {
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 19,
    color: '#64748B',
    marginBottom: 14,
  },

  fileBox: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    padding: 12,
    marginBottom: 16,
  },

  fileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  logoThumb: {
    width: 52,
    height: 52,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  pdfThumb: {
    width: 52,
    height: 52,
    borderRadius: 10,
    backgroundColor: '#EAF2FC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  fileMeta: {
    flex: 1,
    minWidth: 0,
  },

  fileName: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 14,
    color: '#1E293B',
  },

  fileSub: {
    marginTop: 3,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    color: '#64748B',
  },

  fileActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },

  secondaryBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#EEF2F7',
  },

  secondaryBtnText: {
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 13,
    color: '#334155',
  },

  emptyBox: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
    borderRadius: 12,
    paddingVertical: 18,
    paddingHorizontal: 14,
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: '#F8FAFC',
  },

  emptyText: {
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    color: '#94A3B8',
  },

  fieldLabel: {
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 13,
    color: '#475569',
    marginBottom: 8,
  },

  required: {
    color: '#E53935',
  },

  pickRow: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },

  pickButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#EAF2FC',
  },

  pickButtonText: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 13,
    color: COLORS.PRIMARY,
  },

  pickFileName: {
    flex: 1,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    color: '#64748B',
    textAlign: 'right',
  },

  pickHint: {
    marginTop: 8,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    color: '#94A3B8',
  },

  saveButton: {
    marginTop: 18,
    minHeight: 48,
    borderRadius: 10,
    backgroundColor: COLORS.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
  },

  saveButtonDisabled: {
    opacity: 0.65,
  },

  saveButtonText: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 15,
    color: COLORS.WHITE,
  },
});

export default styles;
