import { StyleSheet } from 'react-native';
import { COLORS } from '../../../../assets/themes/colors';

export default StyleSheet.create({
  container: {
    flex: 1,
  },

  listContent: {
    paddingBottom: 100,
    paddingTop: 12,
  },

  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },

  searchContainer: {
    flex: 1,
    height: 40,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E1E5EA',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
  },

  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    color: COLORS.GREY_800,
    fontFamily: 'BalooBhai2-Regular',
    paddingVertical: 0,
  },

  countText: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 12,
  },

  card: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E6E8EB',
    shadowColor: '#7A8EA8',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },

  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 10,
  },

  quoteNo: {
    flex: 1,
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 15,
    lineHeight: 20,
    paddingRight: 8,
  },

  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: '#CCFBF1',
  },

  statusText: {
    color: '#0F766E',
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 12,
    lineHeight: 16,
  },

  pendingBadge: {
    backgroundColor: '#FEF3C7',
  },

  pendingText: {
    color: '#B45309',
  },

  activeBadge: {
    backgroundColor: '#DCFCE7',
  },

  activeText: {
    color: '#15803D',
  },

  companyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },

  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },

  avatarText: {
    color: COLORS.WHITE,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 16,
    lineHeight: 20,
  },

  companyInfo: {
    flex: 1,
  },

  companyName: {
    color: COLORS.PRIMARY,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 15,
    lineHeight: 20,
  },

  contactLine: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    lineHeight: 16,
    marginTop: 2,
  },

  planName: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 14,
    lineHeight: 19,
    marginBottom: 4,
  },

  planMeta: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 12,
  },

  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  assignedWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 8,
  },

  assignedAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    backgroundColor: COLORS.PRIMARY,
  },

  assignedAvatarText: {
    color: COLORS.WHITE,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 11,
    lineHeight: 14,
  },

  assignedInfo: {
    flex: 1,
  },

  assignedName: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 13,
    lineHeight: 17,
  },

  assignedMeta: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 11,
    lineHeight: 15,
  },

  viewBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#E1E5EA',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.WHITE,
  },

  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },

  emptyTitle: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 16,
    lineHeight: 22,
    marginTop: 12,
  },

  emptyText: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },

  footerLoader: {
    marginVertical: 16,
  },
});
