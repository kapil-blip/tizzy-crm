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
  contentContainer: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND_COLOR,
  },

  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 28,
  },

  profileCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.CARD_BORDER,
    marginBottom: 16,
  },

  profileTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginRight: 14,
  },

  avatarImage: {
    width: 64,
    height: 64,
  },

  avatarText: {
    color: COLORS.WHITE,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 24,
    lineHeight: 30,
  },

  profileInfo: {
    flex: 1,
    paddingRight: 8,
  },

  name: {
    color: '#1E1E1E',
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 20,
    lineHeight: 26,
  },

  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },

  roleBadge: {
    backgroundColor: '#E7F1FB',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginRight: 8,
    marginBottom: 4,
  },

  roleBadgeText: {
    color: '#075DB3',
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 12,
    lineHeight: 16,
  },

  empBadge: {
    backgroundColor: '#EEF2F7',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 4,
  },

  empBadgeText: {
    color: COLORS.GREY_800,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 12,
    lineHeight: 16,
  },

  statusBadge: {
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },

  statusActive: {
    backgroundColor: '#E3F8F4',
  },

  statusInactive: {
    backgroundColor: '#FFE8EE',
  },

  statusDefault: {
    backgroundColor: '#E8F1FA',
  },

  statusText: {
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 12,
    lineHeight: 16,
  },

  statusActiveText: {
    color: '#02BC9C',
  },

  statusInactiveText: {
    color: '#E04B4B',
  },

  statusDefaultText: {
    color: '#075DB3',
  },

  statsRow: {
    flexDirection: 'row',
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#EEF2F7',
  },

  statItem: {
    flex: 1,
    alignItems: 'center',
  },

  statValue: {
    color: '#1E1E1E',
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 18,
    lineHeight: 24,
  },

  statLabel: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 11,
    lineHeight: 14,
    marginTop: 2,
    letterSpacing: 0.3,
  },

  sectionTitle: {
    color: '#1E1E1E',
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 10,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },

  viewAll: {
    color: '#075DB3',
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 13,
    lineHeight: 18,
  },

  infoCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: COLORS.CARD_BORDER,
    marginBottom: 16,
  },

  infoRow: {
    marginBottom: 14,
  },

  infoRowLast: {
    marginBottom: 0,
  },

  infoLabel: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 2,
  },

  infoValue: {
    color: '#1E1E1E',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 15,
    lineHeight: 20,
  },

  actionCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.CARD_BORDER,
    marginBottom: 16,
    overflow: 'hidden',
  },

  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F7',
  },

  actionItemLast: {
    borderBottomWidth: 0,
  },

  actionIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#E7F1FB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  actionLabel: {
    flex: 1,
    color: '#1E1E1E',
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 14,
    lineHeight: 20,
  },

  activityCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 6,
    borderWidth: 1,
    borderColor: COLORS.CARD_BORDER,
    marginBottom: 16,
  },

  activityRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  activityTrack: {
    width: 18,
    alignItems: 'center',
    marginRight: 10,
  },

  activityDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#075DB3',
    marginTop: 4,
  },

  activityLine: {
    width: 2,
    flex: 1,
    minHeight: 24,
    backgroundColor: '#E6EDF3',
    marginTop: 4,
  },

  activityContent: {
    flex: 1,
    paddingBottom: 16,
  },

  activityTitle: {
    color: '#1E1E1E',
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 14,
    lineHeight: 20,
  },

  activityTime: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    lineHeight: 16,
    marginTop: 2,
  },

  emptyText: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 40,
  },

  emptyInline: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    paddingBottom: 10,
  },
});
