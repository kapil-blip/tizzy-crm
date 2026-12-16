import { StyleSheet } from 'react-native';
import { COLORS } from '../../../../assets/themes/colors';

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.WHITE,
  },

  flex: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND_COLOR,
  },
  headerShadow: {
    height: 2,
    backgroundColor: '#E5EDF5',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  scrollContent: {
    paddingHorizontal: 15,
    paddingTop: 16,
    paddingBottom: 20,
    flexGrow: 1,
  },

  card: {
    borderWidth: 1,
    borderColor: '#D9E1EA',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    marginBottom: 16,
    overflow: 'hidden',
  },

  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },

  statusCol: {
    marginRight: 28,
  },

  statusLabel: {
    color: '#8A94A3',
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },

  statusValue: {
    color: '#111111',
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 2,
  },

  historyButton: {
    marginLeft: 'auto',
    backgroundColor: '#E7F1FB',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },

  historyButtonText: {
    color: '#0561B9',
    fontFamily: 'BalooBhai2-Medium',
    fontSize: 12,
    lineHeight: 16,
  },

  cardDivider: {
    height: 1,
    backgroundColor: '#E6EDF3',
  },

  quoteBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F8FC',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },

  quoteBarLeft: {
    flexShrink: 0,
    maxWidth: '42%',
  },

  quoteBarCenter: {
    flex: 1,
    paddingHorizontal: 8,
  },

  quoteBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  chevronCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D5DEE8',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },

  brandTitle: {
    textAlign: 'center',
    color: '#111111',
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 18,
  },

  letterBody: {
    paddingHorizontal: 14,
    paddingTop: 16,
    paddingBottom: 18,
  },

  metaLabel: {
    color: '#222222',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 18,
  },

  metaValue: {
    color: '#111111',
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 15,
    lineHeight: 20,
    marginTop: 2,
  },

  metaDate: {
    color: '#222222',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 6,
  },

  logo: {
    width: 86,
    height: 30,
  },

  toBlock: {
    marginBottom: 20,
  },

  toText: {
    color: '#222222',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    lineHeight: 20,
  },

  subject: {
    textAlign: 'center',
    color: '#111111',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 18,
  },

  body: {
    color: '#222222',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 12,
  },

  sectionTitle: {
    color: '#111111',
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 15,
    lineHeight: 20,
    marginTop: 10,
    marginBottom: 10,
  },

  tableScroll: {
    marginBottom: 16,
  },

  table: {
    minWidth: 860,
    borderRadius: 8,
    overflow: 'hidden',
  },

  tableHead: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F4F8',
    paddingVertical: 11,
    paddingHorizontal: 14,
  },

  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#ECEFF3',
  },

  tableSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: '#F4F5F7',
  },

  colSku: {
    width: 150,
    color: '#333333',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 18,
    paddingRight: 8,
  },

  colDesc: {
    width: 240,
    color: '#333333',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 18,
    paddingRight: 8,
  },

  colDomain: {
    width: 130,
    color: '#333333',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 18,
    paddingRight: 8,
  },

  colPrice: {
    width: 120,
    color: '#333333',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'right',
    paddingRight: 8,
  },

  colQty: {
    width: 90,
    color: '#333333',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },

  colTotal: {
    width: 120,
    color: '#333333',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'right',
  },

  headText: {
    color: '#222222',
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
  },

  summaryBold: {
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    color: '#111111',
  },

  terms: {
    color: '#222222',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 12,
  },

  signName: {
    color: '#111111',
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 14,
    lineHeight: 20,
  },

  officeWrap: {
    marginTop: 22,
    alignItems: 'center',
  },

  officeTitle: {
    color: '#222222',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },

  officeName: {
    color: '#111111',
    fontFamily: 'BalooBhai2-SemiBold',
    fontSize: 15,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 2,
  },

  officeText: {
    color: '#222222',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 2,
  },

  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    flexWrap: 'wrap',
  },

  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 8,
    marginTop: 4,
  },

  contactText: {
    color: '#222222',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    lineHeight: 16,
    marginLeft: 5,
  },

  footerBar: {
    backgroundColor: '#F4F7FB',
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },

  discountButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },

  discountText: {
    color: '#111111',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    lineHeight: 18,
    marginLeft: 8,
  },

  footerIcon: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },

  emptyText: {
    marginTop: 40,
    textAlign: 'center',
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
  },
});

export default styles;
