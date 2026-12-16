import { StyleSheet } from 'react-native';
import { COLORS } from '../../assets/themes/colors';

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
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    zIndex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: '#F5F8FC',
  },

  searchWrap: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 4,
  },

  searchBox: {
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.WHITE,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#E8EEF5',
  },

  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    color: COLORS.GREY_800,
    fontFamily: 'BalooBhai2-Regular',
    paddingVertical: 0,
  },

  tabsWrap: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E6EDF5',
  },

  tabItem: {
    marginRight: 28,
    paddingBottom: 10,
  },

  tabText: {
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 15,
    color: COLORS.GREY_500,
  },

  tabTextActive: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    color: '#1B2430',
  },

  tabUnderline: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: -1,
    height: 3,
    borderRadius: 2,
    backgroundColor: COLORS.PRIMARY,
  },

  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 28,
    paddingTop: 6,
  },

  sectionLabel: {
    marginTop: 16,
    marginBottom: 8,
    color: COLORS.GREY_400,
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 12,
    letterSpacing: 0.8,
  },

  chatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },

  avatarWrap: {
    width: 50,
    height: 50,
    marginRight: 12,
  },

  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    color: COLORS.WHITE,
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 15,
  },

  statusDot: {
    position: 'absolute',
    right: 1,
    bottom: 1,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.BACKGROUND_COLOR,
  },

  statusOnline: {
    backgroundColor: '#22C55E',
  },

  statusOffline: {
    backgroundColor: '#C5CDD8',
  },

  chatBody: {
    flex: 1,
    minWidth: 0,
    paddingRight: 8,
  },

  chatTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },

  chatTitle: {
    flex: 1,
    color: '#1B2430',
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 22,
  },

  chatMeta: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    minWidth: 52,
  },

  chatTime: {
    color: COLORS.GREY_400,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    lineHeight: 16,
  },

  chatTimeUnread: {
    color: COLORS.PRIMARY,
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
  },

  chatPreview: {
    marginTop: 3,
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 18,
  },

  chatPreviewUnread: {
    color: COLORS.GREY_800,
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
  },

  unreadBadge: {
    marginTop: 6,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 6,
    borderRadius: 10,
    backgroundColor: COLORS.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
  },

  unreadBadgeText: {
    color: COLORS.WHITE,
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 11,
    lineHeight: 14,
  },

  emptyWrap: {
    paddingTop: 48,
    alignItems: 'center',
    paddingHorizontal: 24,
  },

  emptyText: {
    color: COLORS.GREY_400,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },

  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  chatRowSelected: {
    backgroundColor: '#EAF3FF',
    borderRadius: 12,
    marginHorizontal: -6,
    paddingHorizontal: 6,
  },

  selectionCheck: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: COLORS.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    backgroundColor: COLORS.WHITE,
  },

  selectionCheckActive: {
    backgroundColor: COLORS.PRIMARY,
  },

  actionSheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },

  actionSheetCard: {
    backgroundColor: COLORS.WHITE,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 24,
  },

  actionSheetHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D6DEE8',
    marginBottom: 14,
  },

  actionSheetTitle: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 16,
    color: '#1B2430',
    marginBottom: 4,
  },

  actionSheetSubtitle: {
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    color: COLORS.GREY_500,
    marginBottom: 14,
  },

  actionSheetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F6',
  },

  actionSheetBtnText: {
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 15,
    color: '#1B2430',
  },

  actionSheetBtnDanger: {
    color: COLORS.ERROR,
  },

  actionSheetCancel: {
    marginTop: 10,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  actionSheetCancelText: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 15,
    color: COLORS.GREY_800,
  },

  selectionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.WHITE,
    borderTopWidth: 1,
    borderTopColor: '#E8EEF5',
  },

  selectionBarLabel: {
    flex: 1,
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 14,
    color: COLORS.GREY_800,
  },

  selectionBarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#EAF3FF',
  },

  selectionBarBtnText: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 13,
    color: COLORS.PRIMARY,
  },
});
