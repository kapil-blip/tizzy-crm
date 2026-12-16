import { StyleSheet } from 'react-native';
import { COLORS } from '../../../assets/themes/colors';

export default StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#ffffff',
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

  headerIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 0,
  },

  headerAvatarWrap: {
    width: 40,
    height: 40,
    marginRight: 10,
  },

  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerAvatarText: {
    color: COLORS.WHITE,
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 13,
  },

  headerStatusDot: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: COLORS.WHITE,
    backgroundColor: '#22C55E',
  },

  headerTextCol: {
    flex: 1,
    minWidth: 0,
  },

  headerTitle: {
    color: '#1B2430',
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 17,
    lineHeight: 22,
  },

  headerSubtitle: {
    color: '#8B95A5',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 12,
    lineHeight: 16,
    marginTop: 1,
  },

  headerSelectionTitle: {
    color: '#1B2430',
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 18,
    lineHeight: 24,
  },

  messagesContent: {
    flexGrow: 1,
    paddingHorizontal: 14,
    // inverted list: paddingTop is visual bottom (near composer)
    paddingTop: 16,
    paddingBottom: 12,
  },

  dayLabel: {
    alignSelf: 'center',
    marginVertical: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: '#E8EEF5',
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 12,
    overflow: 'hidden',
  },

  messageRow: {
    // Bleed past list horizontal padding for full-width WhatsApp-style highlight.
    marginHorizontal: -14,
    paddingHorizontal: 14,
    paddingVertical: 2,
  },

  messageRowSelected: {
    backgroundColor: 'rgba(5, 97, 185, 0.14)',
  },

  bubbleRow: {
    marginBottom: 6,
    flexDirection: 'row',
    width: '100%',
  },

  bubbleRowMine: {
    justifyContent: 'flex-end',
  },

  bubble: {
    maxWidth: '78%',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: COLORS.WHITE,
    borderWidth: 1,
    borderColor: '#E7EEF7',
  },

  bubbleMine: {
    backgroundColor: '#0561B9',
    borderColor: '#0561B9',
    borderTopRightRadius:0
  },
  bubbleOther: {
    borderTopLeftRadius:0
  },

  bubbleDeleted: {
    opacity: 0.85,
  },

  bubbleTextDeleted: {
    color: '#6B7280',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
    fontStyle: 'italic',
    lineHeight: 20,
  },

  bubbleName: {
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 11,
    marginBottom: 2,
  },

  bubbleText: {
    color: '#1E1E1E',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 15,
    lineHeight: 21,
  },

  bubbleTextMine: {
    color: COLORS.WHITE,
  },

  bubbleMeta: {
    marginTop: 4,
    color: COLORS.GREY_400,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 11,
    alignSelf: 'flex-end',
  },

  bubbleMetaMine: {
    color: 'rgba(255,255,255,0.8)',
  },

  attachmentName: {
    marginTop: 4,
    color: COLORS.PRIMARY,
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 13,
  },

  attachmentNameMine: {
    color: '#DCEBFF',
  },

  bubbleMedia: {
    paddingHorizontal: 6,
    paddingTop: 6,
  },

  attachmentImage: {
    width: 220,
    height: 180,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.08)',
  },

  attachmentFileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 2,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: '#F4F8FC',
    maxWidth: 240,
  },

  attachmentFileCardMine: {
    backgroundColor: 'rgba(255,255,255,0.16)',
  },

  attachmentFileIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E8F1FB',
  },

  attachmentFileIconWrapMine: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },

  attachmentFileTextCol: {
    flex: 1,
    minWidth: 0,
  },

  attachmentFileName: {
    color: '#1B2430',
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 18,
  },

  attachmentFileNameMine: {
    color: COLORS.WHITE,
  },

  attachmentFileMeta: {
    marginTop: 1,
    color: COLORS.GREY_500,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 11,
  },

  attachmentFileMetaMine: {
    color: 'rgba(255,255,255,0.75)',
  },

  bubblePdf: {
    paddingHorizontal: 4,
    paddingTop: 4,
    paddingBottom: 6,
    overflow: 'hidden',
  },

  pdfCard: {
    width: 240,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },

  pdfPreview: {
    width: '100%',
    height: 148,
    backgroundColor: '#F7F8FA',
    alignItems: 'center',
    justifyContent: 'center',
  },

  pdfPreviewPdf: {
    width: '100%',
    height: '100%',
    backgroundColor: '#F7F8FA',
  },

  pdfPreviewFallback: {
    width: '78%',
    height: '78%',
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },

  pdfPreviewFallbackIcon: {
    opacity: 0.55,
  },

  pdfFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
    backgroundColor: '#F0F2F5',
  },

  pdfBadge: {
    width: 34,
    height: 40,
    borderRadius: 4,
    backgroundColor: '#E53935',
    alignItems: 'center',
    justifyContent: 'center',
  },

  pdfBadgeFold: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 0,
    height: 0,
    borderStyle: 'solid',
    borderTopWidth: 8,
    borderLeftWidth: 8,
    borderTopColor: '#F0F2F5',
    borderLeftColor: '#B71C1C',
  },

  pdfBadgeText: {
    color: COLORS.WHITE,
    fontFamily: 'BalooBhai2-Bold',
    fontWeight: '700',
    fontSize: 9,
    letterSpacing: 0.4,
  },

  pdfInfo: {
    flex: 1,
    minWidth: 0,
  },

  pdfFileName: {
    color: '#111B21',
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 13,
    lineHeight: 18,
  },

  pdfFileMeta: {
    marginTop: 1,
    color: '#667781',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 11,
    lineHeight: 15,
  },

  replyQuote: {
    flexDirection: 'row',
    alignItems: 'stretch',
    // Size to quoted content so short replies don't shrink a long quote.
    alignSelf: 'flex-start',
    maxWidth: '100%',
    marginBottom: 6,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#F0F2F5',
  },

  replyQuoteMine: {
    backgroundColor: 'rgba(0, 0, 0, 0.18)',
  },

  replyQuoteBar: {
    width: 4,
    backgroundColor: '#0561B9',
  },

  replyQuoteBarAccentYou: {
    backgroundColor: '#C58B3A',
  },

  replyQuoteBarAccentOther: {
    backgroundColor: '#06CF9C',
  },

  replyQuoteBody: {
    flexShrink: 1,
    paddingHorizontal: 8,
    paddingTop: 6,
    paddingBottom: 7,
  },

  replyQuoteAuthor: {
    color: '#0561B9',
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 17,
    marginBottom: 2,
  },

  replyQuoteAuthorYou: {
    color: '#C58B3A',
  },

  replyQuoteAuthorOther: {
    color: '#06CF9C',
  },

  replyQuoteAuthorMineBubble: {
    color: '#FFE6B8',
  },

  replyQuoteAuthorMineBubbleOther: {
    color: '#A7F3D0',
  },

  replyQuoteText: {
    color: '#3B4A54',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 17,
  },

  replyQuoteTextMine: {
    color: 'rgba(255,255,255,0.92)',
  },

  composerReply: {
    marginHorizontal: 12,
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'stretch',
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#F0F2F5',
  },

  composerReplyBar: {
    width: 4,
    backgroundColor: '#0561B9',
  },

  composerReplyBody: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },

  composerReplyAuthor: {
    color: '#0561B9',
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 17,
  },

  composerReplyText: {
    marginTop: 2,
    color: '#3B4A54',
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
    lineHeight: 17,
  },

  composerReplyClose: {
    width: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },

  composerPreview: {
    paddingHorizontal: 14,
    paddingTop: 8,
    backgroundColor: COLORS.WHITE,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  composerPreviewImage: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#EEF2F6',
  },

  composerPreviewName: {
    flex: 1,
    color: COLORS.GREY_800,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 13,
  },

  imageViewerRoot: {
    flex: 1,
    backgroundColor: '#000000',
  },

  imageViewerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },

  imageViewerTitle: {
    flex: 1,
    marginRight: 12,
    color: COLORS.WHITE,
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 16,
  },

  imageViewerCloseBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  imageViewerBody: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },

  imageViewerImage: {
    width: '100%',
    height: '100%',
  },

  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingHorizontal: 12,
    paddingTop: 8,
    backgroundColor: COLORS.WHITE,
    borderTopWidth: 1,
    borderTopColor: '#EEF2F6',
  },

  attachBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F4F8FC',
  },

  inputBox: {
    flex: 1,
    minHeight: 40,
    maxHeight: 110,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E1E5EA',
    backgroundColor: '#F8FBFE',
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 15,
    lineHeight: 20,
    color: '#252A34',
    fontFamily: 'BalooBhai2-Regular',
  },

  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    overflow: 'visible',
  },

  sendBtnDisabled: {
    opacity: 0.45,
  },

  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyWrap: {
    flex: 1,
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ scaleY: -1 }],
  },

  emptyText: {
    color: COLORS.GREY_400,
    fontFamily: 'BalooBhai2-Regular',
    fontSize: 14,
  },

  selectionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingTop: 10,
    backgroundColor: COLORS.WHITE,
    borderTopWidth: 1,
    borderTopColor: '#EEF2F6',
  },

  selectionCount: {
    flex: 1,
    fontFamily: 'BalooBhai2-SemiBold',
    fontWeight: '600',
    fontSize: 15,
    color: '#1B2430',
  },

  selectionCancelBtn: {
    height: 40,
    paddingHorizontal: 12,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F1F5F9',
  },

  selectionCancelText: {
    fontFamily: 'BalooBhai2-Medium',
    fontWeight: '500',
    fontSize: 13,
    color: COLORS.GREY_800,
  },

  selectionDeleteBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.ERROR,
  },

  selectionDeleteBtnDisabled: {
    opacity: 0.45,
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
});
