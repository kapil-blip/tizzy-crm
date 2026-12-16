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
    paddingHorizontal: 16,
  },

  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 14,
  },

  searchContainer: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E1E5EA',
    backgroundColor: COLORS.WHITE,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },

  filterButton: {
    width: 40,
    height: 40,
    marginLeft: 9,
    borderRadius: 25,
    backgroundColor: COLORS.WHITE,
    borderWidth: 1,
    borderColor: '#E1E5EA',
    alignItems: 'center',
    justifyContent: 'center',
  },

  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: COLORS.GREY_800,
    fontFamily: 'BalooBhai2-Regular',
    paddingVertical: 0,
  },

  statsRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },

  statCard: {
    flex: 1,
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.CARD_BORDER,
    alignItems: 'center',
  },

  statCardLast: {
    marginRight: 0,
  },

  statLabel: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 11,
    lineHeight: 14,
    textAlign: 'center',
  },

  statValue: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 20,
    lineHeight: 26,
    marginTop: 4,
  },

  listContent: {
    paddingBottom: 100,
  },

  employeeCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E6E8EB',
    shadowColor: '#7A8EA8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },

  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    overflow: 'hidden',
  },

  avatarImage: {
    width: 44,
    height: 44,
  },

  avatarText: {
    color: COLORS.WHITE,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 18,
    lineHeight: 22,
  },

  infoWrap: {
    flex: 1,
    paddingRight: 8,
  },

  name: {
    color: '#1E1E1E',
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 16,
    lineHeight: 22,
  },

  designation: {
    color: '#9AA9BF',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2,
  },

  statusBadge: {
    minHeight: 22,
    paddingHorizontal: 10,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },

  statusActive: {
    backgroundColor: '#E3F8F4',
  },

  statusOnLeave: {
    backgroundColor: '#FFF4E5',
  },

  statusInactive: {
    backgroundColor: '#FFE8EE',
  },

  statusDefault: {
    backgroundColor: '#E8F1FA',
  },

  statusText: {
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 11,
    lineHeight: 14,
  },

  statusActiveText: {
    color: '#02BC9C',
  },

  statusOnLeaveText: {
    color: '#F59E0B',
  },

  statusInactiveText: {
    color: '#E04B4B',
  },

  statusDefaultText: {
    color: '#075DB3',
  },

  contactBlock: {
    marginTop: 12,
    paddingLeft: 56,
  },

  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },

  contactText: {
    flex: 1,
    color: COLORS.GREY_800,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 18,
    marginLeft: 8,
  },

  emptyText: {
    marginTop: 40,
    textAlign: 'center',
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
  },

  footerLoader: {
    paddingVertical: 16,
  },

  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#075DB3',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#075DB3',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 6,
  },
});
