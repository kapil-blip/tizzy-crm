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

  listContent: {
    paddingTop: 16,
    paddingBottom: 24,
  },

  /* =========================
     PROFILE SUMMARY
  ========================= */

  profileCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E8ECF1',
    shadowColor: '#7A8EA8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },

  profileTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    overflow: 'hidden',
  },

  avatarImage: {
    width: 48,
    height: 48,
  },

  avatarText: {
    color: COLORS.WHITE,
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 20,
    lineHeight: 24,
  },

  profileInfo: {
    flex: 1,
  },

  profileName: {
    color: '#1E1E1E',
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 18,
    lineHeight: 22,
  },

  profileMeta: {
    color: '#8A94A6',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 3,
  },

  statsRow: {
    flexDirection: 'row',
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#EEF1F5',
  },

  statItem: {
    flex: 1,
    alignItems: 'center',
  },

  statValue: {
    color: '#1E1E1E',
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 20,
    lineHeight: 24,
  },

  statLabel: {
    color: '#8A94A6',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    lineHeight: 16,
    marginTop: 3,
    textAlign: 'center',
  },

  /* =========================
     LIST TOOLBAR
  ========================= */

  toolbarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },

  countText: {
    flex: 1,
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 18,
    paddingRight: 10,
  },

  filterButton: {
    width: 40,
    height: 40,
    borderRadius: 25,
    backgroundColor: COLORS.WHITE,
    borderWidth: 1,
    borderColor: '#E1E5EA',
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* =========================
     SESSION CARD
  ========================= */

  card: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E8ECF1',
    shadowColor: '#7A8EA8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },

  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  deviceIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D7E7F7',
    backgroundColor: '#F3F8FD',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },

  locationWrap: {
    flex: 1,
    paddingRight: 8,
  },

  locationTitle: {
    color: '#1E1E1E',
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 15,
    lineHeight: 20,
  },

  locationSubtitle: {
    color: '#8A94A6',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    lineHeight: 16,
    marginTop: 2,
  },

  statusBadge: {
    minHeight: 24,
    paddingHorizontal: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  statusActive: {
    backgroundColor: '#14B8A6',
  },

  statusLoggedOut: {
    backgroundColor: '#F0748A',
  },

  statusDefault: {
    backgroundColor: '#9AA3AF',
  },

  statusText: {
    color: COLORS.WHITE,
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 11,
    lineHeight: 14,
  },

  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    marginLeft: 42,
  },

  dateText: {
    color: '#8A94A6',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    lineHeight: 16,
    marginLeft: 6,
  },

  divider: {
    height: 1,
    backgroundColor: '#EEF1F5',
    marginTop: 12,
    marginBottom: 12,
  },

  metricsRow: {
    flexDirection: 'row',
  },

  metricItem: {
    flex: 1,
  },

  metricLabel: {
    color: '#9AA3AF',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 11,
    lineHeight: 14,
    marginBottom: 4,
  },

  metricValue: {
    color: '#1E1E1E',
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 13,
    lineHeight: 17,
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
});
