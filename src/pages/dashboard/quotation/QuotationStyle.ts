import { StyleSheet } from 'react-native';
import { COLORS } from '../../../assets/themes/colors';

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#ffffff',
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

  content: {
    flex: 1,
    paddingHorizontal: 17,
    backgroundColor: COLORS.BACKGROUND_COLOR,
  },

  /* ================= SEARCH ================= */

  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
    marginBottom: 16,
  },

  searchContainer: {
    flex: 1,
    height: 41,

    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E1E5EA',
    borderRadius: 22,

    flexDirection: 'row',
    alignItems: 'center',

    paddingHorizontal: 13,
  },

  filterButton: {
    width: 40,
    height: 40,
    marginLeft: 9,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E1E5EA',
    alignItems: 'center',
    justifyContent: 'center',
  },

  searchInput: {
    flex: 1,
    marginLeft: 10,

    paddingVertical: 0,

    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    lineHeight: 18,

    color: '#333A45',
  },

  /* ================= CREATE BANNER ================= */

  createBanner: {
    minHeight: 172,

    backgroundColor: '#075DB6',

    borderRadius: 11,

    overflow: 'hidden',

    flexDirection: 'row',

    paddingTop: 39,
    paddingLeft: 21,
    paddingRight: 15,

    marginBottom: 19,

    position: 'relative',

    elevation: 3,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.12,
    shadowRadius: 4,
  },

  bannerIcon: {
    width: 43,
    height: 44,

    borderRadius: 8,

    backgroundColor: '#FFFFFF',

    alignItems: 'center',
    justifyContent: 'center',

    marginRight: 10,
  },

  bannerContent: {
    flex: 1,
    zIndex: 5,
  },

  bannerTitle: {
    color: '#FFFFFF',

    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',

    fontSize: 19,
    lineHeight: 23,
  },

  bannerDescription: {
    marginTop: 3,

    color: '#FFFFFF',

    fontFamily: 'BalooBhai2-Regular',

    fontSize: 14,
    lineHeight: 21,
  },

  addQuotationButton: {
    marginTop: 10,

    width: 160,
    height: 40,

    borderRadius: 10,

    backgroundColor: '#FFFFFF',

    alignItems: 'center',
    justifyContent: 'center',
  },

  addQuotationText: {
    color: '#303641',

    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',

    fontSize: 15,
    lineHeight: 19,
  },

  /* Decorative banner shapes */

  bannerCircleOne: {
    position: 'absolute',

    width: 50,
    height: 50,

    borderRadius: 25,

    right: -1,
    bottom: -1,

    backgroundColor: 'rgba(255,255,255,0.08)',
  },

  bannerCircleTwo: {
    position: 'absolute',

    width: 50,
    height: 50,

    borderRadius: 25,

    right: 49,
    bottom: 0,

    backgroundColor: 'rgba(255,255,255,0.08)',
  },

  bannerSquareOne: {
    position: 'absolute',

    width: 50,
    height: 50,

    right: 0,
    bottom: 49,

    backgroundColor: 'rgba(255,255,255,0.08)',
  },

  bannerSquareTwo: {
    position: 'absolute',

    width: 50,
    height: 50,

    right: 50,
    bottom: 49,

    backgroundColor: 'rgba(255,255,255,0.06)',
  },

  /* ================= FILTERS ================= */

  filterTabs: {
    height: 42,

    backgroundColor: COLORS.BACKGROUND_COLOR,

    borderWidth: 1,
    borderColor: '#E0E5EB',

    borderRadius: 22,

    flexDirection: 'row',
    alignItems: 'center',

    padding: 3,

    marginBottom: 17,
  },

  filterTab: {
    flex: 1,
    height: 36,

    borderRadius: 19,

    alignItems: 'center',
    justifyContent: 'center',

    paddingHorizontal: 4,
  },

  activeFilterTab: {
    backgroundColor: '#075DB6',
  },

  filterTabText: {
    color: '#555B69',
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 17,
    textAlign: 'center',
  },

  activeFilterTabText: {
    color: '#FFFFFF',
  },

  /* ================= LIST ================= */

  listContent: {
    paddingBottom: 110,
  },

  /* ================= CARD ================= */

  quotationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E4E7EB',
    marginBottom: 10,
    paddingHorizontal: 15,
    paddingTop: 17,
    paddingBottom: 14,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    position: 'relative',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',

    minHeight: 48,
  },
  customerInfo: {
    flex: 1,
  },
  customerName: {
    color: '#1E1E1E',
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 18,
    lineHeight: 22,
  },
  companyName: {
    marginTop: 8,
    color: COLORS.GREY_400,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    lineHeight: 17,
  },
  menuButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* ================= DROPDOWN ================= */

  // menuOverlay: {
  //   flex: 1,
  // },

  // dropdownMenu: {
  //   position: 'absolute',

  //   top: 45,
  //   right: 13,

  //   width: 155,

  //   backgroundColor: '#FFFFFF',

  //   borderRadius: 8,

  //   borderWidth: 1,
  //   borderColor: '#E1E5EA',

  //   paddingVertical: 5,

  //   zIndex: 20,

  //   elevation: 8,

  //   shadowColor: '#000',
  //   shadowOffset: {
  //     width: 0,
  //     height: 3,
  //   },
  //   shadowOpacity: 0.15,
  //   shadowRadius: 6,
  // },

  dropdownItem: {
    height: 38,

    paddingHorizontal: 12,

    flexDirection: 'row',
    alignItems: 'center',
  },

  dropdownText: {
    marginLeft: 9,

    color: '#3D444F',

    fontFamily: 'BalooBhai2-Regular',

    fontSize: 14,
    lineHeight: 18,
  },

  /* ================= QUOTATION NUMBER ================= */

  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    gap: 8,
  },

  quotationNumberContainer: {
    alignSelf: 'flex-start',
    backgroundColor: '#E9EDF1',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },

  quotationNumber: {
    color: COLORS.GREY_900,
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 14,
    lineHeight: 16,
  },

  divider: {
    height: 1,
    backgroundColor: '#E5E7EA',
    marginTop: 10,
    marginBottom: 12,
  },

  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexShrink: 1,
    gap: 6,
  },

  statusBadge: {
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },

  customerStatusBadge: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 5,
    minWidth: 78,
    alignItems: 'center',
  },

  statusPending: {
    backgroundColor: '#F5C14D',
  },

  statusApproved: {
    backgroundColor: '#3CB371',
  },

  statusRejected: {
    backgroundColor: '#E57373',
  },

  statusBadgeText: {
    color: '#FFFFFF',
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.4,
  },

  serviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },

  serviceIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E1E5EA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    backgroundColor: '#FFFFFF',
  },

  serviceIconGrid: {
    width: 16,
    height: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },

  serviceIconCell: {
    width: 8,
    height: 8,
  },

  serviceIconBlue: {
    backgroundColor: '#2E7CF6',
    borderTopLeftRadius: 1,
  },

  serviceIconRed: {
    backgroundColor: '#E8453C',
    borderTopRightRadius: 1,
  },

  serviceIconGreen: {
    backgroundColor: '#2EBA4F',
    borderBottomLeftRadius: 1,
  },

  serviceIconYellow: {
    backgroundColor: '#F4B400',
    borderBottomRightRadius: 1,
  },

  serviceInfo: {
    flex: 1,
  },

  serviceName: {
    color: '#1E1E1E',
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 15,
    lineHeight: 20,
  },

  serviceMeta: {
    marginTop: 2,
    color: '#5F6878',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 18,
  },

  createdByRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
    gap: 8,
  },

  createdByRowCustomer: {
    alignItems: 'flex-end',
    marginTop: 4,
  },

  createdByContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    minWidth: 0,
    paddingBottom: 2,
    marginRight: 8,
  },

  customerStatusGroup: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    flexShrink: 0,
    marginLeft: 'auto',
    gap: 12,
  },

  customerStatusCol: {
    alignItems: 'center',
  },

  customerStatusLabel: {
    color: '#8A94A3',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 16,
    marginBottom: 6,
  },

  createdByText: {
    flexShrink: 1,
    marginLeft: 5,
    color: '#666666',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    lineHeight: 18,
  },

  /* ================= ACTIONS ================= */

  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },

  editButton: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#B8D7F7',
    alignItems: 'center',
    justifyContent: 'center',
  },

  editButtonText: {
    color: '#28313C',

    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',

    fontSize: 15,
    lineHeight: 19,
  },

  sendButton: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#075DB6',
    alignItems: 'center',
    justifyContent: 'center',
  },

  sendButtonText: {
    color: '#FFFFFF',

    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',

    fontSize: 15,
    lineHeight: 19,
  },

  quotationList: {
    flex: 1,
  },

  footerLoader: {
    marginVertical: 16,
  },

  /* ================= EMPTY ================= */

  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',

    paddingVertical: 60,
  },

  emptyText: {
    color: '#8A94A3',

    fontFamily: 'BalooBhai2-Regular',

    fontSize: 15,
  },

  /* ================= FLOATING BUTTON ================= */

  floatingButton: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: COLORS.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    zIndex: 20,
  },

  quotationCardBanner: {
    width: '100%',
    backgroundColor: '#075DB3',
    borderRadius: 10,
    overflow: 'hidden',
    padding: 16,
    marginBottom: 16,
  },

  quotationPatternBg: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 188,
    height: 188,
    zIndex: 1,
  },

  quotationCardContent: {
    zIndex: 2,
  },

  quotationTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  quotationIconTile: {
    width: 42,
    height: 42,
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },

  quotationTextWrap: {
    flex: 1,
    marginLeft: 12,
    paddingRight: 10,
    minWidth: 0,
  },

  quotationTitle: {
    color: '#FFFFFF',
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 20,
    lineHeight: 20,
  },

  quotationSubtitle: {
    marginTop: 8,
    color: '#FFFFFF',
    fontFamily: 'BalooBhai2-Regular',
    fontWeight: '400',
    fontSize: 14,
    lineHeight: 24,
    // opacity: 0.98,
  },

  quotationCtaButton: {
    width: 152,
    height: 38,
    marginTop: 12,
    marginLeft: 12,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  quotationCtaButtonText: {
    color: '#2C3139',
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'center',
  },
  statusTabs: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 0,
    paddingVertical: 0,
    backgroundColor: COLORS.BACKGROUND_COLOR,
    gap: 14,
    marginBottom: 16,
  },
  
  statusTab: {
    flex: 1,
    height: 32,
    borderRadius: 32,
    backgroundColor: '#B5D6F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  activeStatusTab: {
    backgroundColor: '#0864B9',
  },
  
  statusTabText: {
    fontSize: 12,
    fontFamily:'BalooBhai2-Regular',
    fontWeight: '400',
    color: COLORS.BLACK,
  },
  
  activeStatusTabText: {
    color: '#FFFFFF',
  },
  menuOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.04)',
  },
  
  dropdownMenu: {
    position: 'absolute',
    width: 260,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingTop: 16,
    paddingBottom: 10,
    elevation: 12,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  
  menuSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#222222',
    textAlign: 'center',
    marginBottom: 8,
  },
  
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  
  menuOption: {
    width: '50%',
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
    gap: 4,
  },
  
  menuOptionText: {
    fontSize: 12,
    fontWeight: '400',
    color: '#454545',
    textAlign: 'center',
  },
  sendModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.60)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  
  sendModalContainer: {
    width: '100%',
    maxWidth: 720,
    backgroundColor: COLORS.WHITE,
    borderRadius: 17,
    paddingHorizontal: 24,
    paddingVertical: 25,
  },
  
  sendModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 25,
    marginRight:5
  },
  
  sendModalTitle: {
    fontSize: 21,
    fontWeight: '700',
    color: '#30343B',
  },
  sendModalCloseButton: {
    position: 'absolute',
    right: 0,
    top: 0,
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  
  emailLabel: {
    width: 32,
    paddingTop: 8,
    color: '#687386',
    fontSize: 13,
  },
  
  emailContent: {
    flex: 1,
  },
  
  emailChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  
  emailChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EAF2FC',
    borderRadius: 18,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  
  emailChipText: {
    color: '#263238',
    fontSize: 12,
  },
  
  emailRemove: {
    color: '#777E87',
    fontSize: 17,
    marginLeft: 7,
  },
  
  emailInput: {
    fontSize: 13,
    color: '#30343B',
    paddingVertical: 7,
  },
  
  internalTeamTitle: {
    color: '#858B94',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: 8,
    marginBottom: 10,
    marginLeft: 32,
  },
  
  emailSuggestions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginLeft: 32,
  },
  
  emailSuggestion: {
    backgroundColor: '#F5F7FA',
    borderWidth: 1,
    borderColor: '#DCE1E7',
    borderRadius: 18,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  
  emailSuggestionText: {
    color: '#424B57',
    fontSize: 11,
  },
  
  emailHint: {
    marginLeft: 32,
    color: '#9299A3',
    fontSize: 11,
    marginTop: 14,
    marginBottom: 24,
  },
  
  sendModalButton: {
    alignSelf: 'center',
    width: 128,
    height: 42,
    borderRadius: 24,
    backgroundColor: COLORS.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  sendModalButtonText: {
    color: COLORS.WHITE,
    fontSize: 14,
    fontWeight: '600',
  },
  discountTabsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EAF2FC',
    borderRadius: 30,
    padding: 4,
    marginTop: 14,
    marginBottom: 12,
  },
  
  discountTab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: 25,
  },
  
  activeDiscountTab: {
    backgroundColor: COLORS.WHITE,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  
  discountTabText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#596575',
  },
  
  activeDiscountTabText: {
    color: COLORS.PRIMARY,
    fontWeight: '600',
  },

  discountRequestMenuButton: {
    marginTop: 4,
    marginBottom: 4,
    height: 42,
    borderRadius: 10,
    backgroundColor: COLORS.PRIMARY,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 12,
  },

  discountRequestMenuButtonText: {
    color: COLORS.WHITE,
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 18,
  },

  discountRequestOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },

  discountRequestCard: {
    backgroundColor: COLORS.WHITE,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 18,
  },

  discountRequestHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },

  discountRequestTitle: {
    flex: 1,
    paddingRight: 12,
    color: '#1F2937',
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 16,
    lineHeight: 22,
  },

  discountRequestCloseButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  discountRequestRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },

  discountRequestField: {
    flex: 1,
    minWidth: 0,
  },

  discountRequestLabel: {
    marginBottom: 8,
    color: '#64748B',
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 18,
  },

  discountRequestSelect: {
    minHeight: 42,
    borderWidth: 1,
    borderColor: '#D7DEE8',
    borderRadius: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.WHITE,
  },

  discountRequestSelectText: {
    flex: 1,
    marginRight: 8,
    color: '#1F2937',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    lineHeight: 18,
  },

  discountRequestPlaceholder: {
    color: '#94A3B8',
  },

  discountRequestOptions: {
    marginTop: 6,
    borderWidth: 1,
    borderColor: '#D7DEE8',
    borderRadius: 10,
    backgroundColor: COLORS.WHITE,
    overflow: 'hidden',
  },

  discountRequestOption: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF2F7',
  },

  discountRequestOptionText: {
    color: '#1F2937',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 18,
  },

  discountRequestInput: {
    minHeight: 42,
    borderWidth: 1,
    borderColor: '#D7DEE8',
    borderRadius: 10,
    paddingHorizontal: 12,
    color: '#1F2937',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    lineHeight: 18,
  },

  discountRequestHint: {
    marginTop: 6,
    color: '#64748B',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 11,
    lineHeight: 15,
  },

  discountRequestError: {
    marginTop: 6,
    color: COLORS.ERROR,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 11,
    lineHeight: 15,
  },

  discountRequestTextArea: {
    minHeight: 96,
    borderWidth: 1,
    borderColor: '#D7DEE8',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#1F2937',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    lineHeight: 20,
    textAlignVertical: 'top',
    marginBottom: 16,
  },

  discountRequestSubmitButton: {
    alignSelf: 'center',
    minWidth: 140,
    height: 42,
    borderRadius: 24,
    backgroundColor: COLORS.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },

  discountRequestSubmitText: {
    color: COLORS.WHITE,
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 14,
    lineHeight: 18,
  },
});

export default styles;