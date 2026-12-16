import { StyleSheet } from 'react-native';
import { COLORS } from '../../assets/themes/colors';

export default StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.WHITE,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.WHITE,
  },

  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },

  headerContent: {
    flex: 1,
    marginLeft: 8,
  },

  headerTitle: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 20,
    color: COLORS.GREY_900,
  },

  headerSubtitle: {
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    color: COLORS.GREY_400,
  },

  headerBadge: {
    minWidth: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },

  headerBadgeText: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 13,
    color: COLORS.WHITE,
  },

  bottomShadow: {
    height: 1,
    width: '100%',
    backgroundColor: '#EEF2F6',
    elevation: 2,
  },

  countRow: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 14,
    gap: 8,
  },

  countCard: {
    flex: 1,
    backgroundColor: '#F5F8FC',
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 12,
  },

  countValue: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 20,
    color: COLORS.PRIMARY,
  },

  overdueCount: {
    color: COLORS.ERROR,
  },

  countLabel: {
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 12,
    color: COLORS.GREY_600,
  },

  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
  },

  tabBtn: {
    marginRight: 28,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },

  tabBtnActive: {
    borderBottomColor: COLORS.PRIMARY,
  },

  tabText: {
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 15,
    color: COLORS.GREY_400,
  },

  tabTextActive: {
    color: COLORS.PRIMARY,
    fontFamily: 'BalooBhai2-SemiBold',
  },

  listContent: {
    padding: 12,
    flexGrow: 1,
  },

  notificationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.WHITE,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#EEF2F6',
  },

  notificationRowUnread: {
    backgroundColor: '#F8FBFF',
    borderColor: '#DCEBFA',
  },

  avatarWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EAF2FB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  contentWrap: {
    flex: 1,
    minWidth: 0,
  },

  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  notificationTitle: {
    flex: 1,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 15,
    color: COLORS.GREY_900,
  },

  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.PRIMARY,
    marginLeft: 6,
  },

  labelRow: {
    flexDirection: 'row',
    marginTop: 4,
  },

  statusBadge: {
    borderRadius: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },

  overdueBadge: {
    backgroundColor: '#FFF0F0',
  },

  dueBadge: {
    backgroundColor: '#EAF4FF',
  },

  statusText: {
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 11,
  },

  overdueText: {
    color: COLORS.ERROR,
  },

  dueText: {
    color: COLORS.PRIMARY,
  },

  subtitle: {
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    color: COLORS.GREY_600,
    marginTop: 4,
  },

  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },

  metaText: {
    flex: 1,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 11,
    color: COLORS.GREY_400,
    marginLeft: 4,
  },

  loaderWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },

  emptyIconWrap: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#EAF2FB',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },

  emptyTitle: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 20,
    color: COLORS.PRIMARY,
  },

  emptySubtitle: {
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    color: COLORS.GREY_400,
    textAlign: 'center',
    marginTop: 6,
  },
});