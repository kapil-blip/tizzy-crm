import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import {
  errorCodes,
  isErrorWithCode,
  keepLocalCopy,
  pick,
  types,
} from '@react-native-documents/picker';

import Header from '../../../../../components/Header';
import Icon from '../../../../../components/Icon';
import PdfViewer from '../../../../../components/PdfViewer';
import { COLORS } from '../../../../../assets/themes/colors';
import { goBack } from '../../../../../navigation/NavigationService';
import {
  settingsApi,
  type CompanyFileUpload,
  type CompanyProfileAsset,
  type CompanyProfileData,
} from '../../../../../services/apiservices/settingsApi';
import { useAppDispatch, useAppSelector } from '../../../../../store/hooks';
import {
  hideLoader,
  showLoader,
  showToast,
} from '../../../../../store/slices/viewSlice';
import styles from './CompanyProfileStyle';

const LOGO_MAX_BYTES = 2 * 1024 * 1024;
const PDF_MAX_BYTES = 30 * 1024 * 1024;
const LOGO_NAME_REGEX = /\.(png|jpe?g|gif|webp)$/i;

const toFileUri = (path: string) =>
  path.startsWith('file://') ? path : `file://${path}`;

const isRemoteUri = (uri: string) =>
  uri.startsWith('http://') || uri.startsWith('https://');

const resolveLocalPdfUri = async (uri: string, fileName: string) => {
  if (!uri.startsWith('content://')) {
    return uri.startsWith('file://') ? uri : toFileUri(uri);
  }

  const [copy] = await keepLocalCopy({
    files: [
      {
        uri,
        fileName: fileName || 'company-profile.pdf',
        convertVirtualFileToType: 'application/pdf',
      },
    ],
    destination: 'cachesDirectory',
  });

  if (copy.status !== 'success' || !copy.localUri) {
    throw new Error(
      copy.status === 'error'
        ? copy.copyError || 'Unable to copy selected PDF.'
        : 'Unable to copy selected PDF.',
    );
  }

  return copy.localUri.startsWith('file://')
    ? copy.localUri
    : toFileUri(copy.localUri);
};

const formatBytes = (value?: number | string | null) => {
  const size = typeof value === 'string' ? Number(value) : value;
  if (!size || !Number.isFinite(size) || size <= 0) return '';
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

const formatUpdatedAt = (value?: string | null) => {
  if (!value?.trim()) return '';
  return value.trim().replace('T', ' ').replace(/\.\d+Z?$/, '');
};

const hasAsset = (asset?: CompanyProfileAsset | null) =>
  !!asset &&
  asset.exists !== false &&
  !!(asset.url?.trim() || asset.name?.trim());

const buildFileMeta = (asset?: CompanyProfileAsset | null) => {
  const parts: string[] = [];
  const source = asset?.source?.trim();
  parts.push(source || 'Uploaded');
  const sizeLabel =
    asset?.size_label?.trim() || formatBytes(asset?.size ?? null);
  if (sizeLabel) parts.push(sizeLabel);
  const updated = formatUpdatedAt(asset?.updated_at);
  if (updated) parts.push(`Updated ${updated}`);
  return parts.join(' · ');
};

export default function CompanyProfileView() {
  const dispatch = useAppDispatch();
  const authToken = useAppSelector(state => state.auth.token);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [profile, setProfile] = useState<CompanyProfileData | null>(null);
  const [selectedLogo, setSelectedLogo] = useState<CompanyFileUpload | null>(
    null,
  );
  const [selectedPdf, setSelectedPdf] = useState<CompanyFileUpload | null>(
    null,
  );
  const [savingLogo, setSavingLogo] = useState(false);
  const [savingPdf, setSavingPdf] = useState(false);
  const [pdfVisible, setPdfVisible] = useState(false);
  const [pdfViewerUri, setPdfViewerUri] = useState('');
  const [pdfViewerTitle, setPdfViewerTitle] = useState('Company Profile PDF');

  const applyProfile = (data?: CompanyProfileData | null) => {
    if (!data) return;
    setProfile(data);
  };

  const fetchProfile = useCallback(
    async (mode: 'initial' | 'refresh' | 'silent' = 'initial') => {
      try {
        if (mode === 'initial') setLoading(true);
        if (mode === 'refresh') setRefreshing(true);

        const response = await settingsApi.getCompanyProfile();
        if (!response.success || !response.data) {
          dispatch(
            showToast({
              message: response.message || 'Unable to fetch company profile.',
              type: 'error',
            }),
          );
          return;
        }

        applyProfile(response.data);
      } catch (error) {
        console.log('Company profile fetch error:', error);
        dispatch(
          showToast({
            message: 'Unable to fetch company profile.',
            type: 'error',
          }),
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [dispatch],
  );

  useFocusEffect(
    useCallback(() => {
      fetchProfile('initial');
    }, [fetchProfile]),
  );

  const handlePickLogo = async () => {
    try {
      const [file] = await pick({
        allowMultiSelection: false,
        type: [types.images],
      });
      if (!file) return;

      const fileName = file.name ?? 'company-logo.png';
      if (!LOGO_NAME_REGEX.test(fileName)) {
        dispatch(
          showToast({
            message: 'Use PNG, JPG, GIF or WebP image.',
            type: 'error',
          }),
        );
        return;
      }

      if ((file.size ?? 0) > LOGO_MAX_BYTES) {
        dispatch(
          showToast({
            message: 'Logo must be 2MB or less.',
            type: 'error',
          }),
        );
        return;
      }

      setSelectedLogo({
        uri: file.uri,
        name: fileName,
        type: file.type || 'image/png',
      });
    } catch (error) {
      if (isErrorWithCode(error) && error.code === errorCodes.OPERATION_CANCELED) {
        return;
      }
      dispatch(
        showToast({
          message: 'Unable to pick logo file.',
          type: 'error',
        }),
      );
    }
  };

  const handlePickPdf = async () => {
    try {
      const [file] = await pick({
        allowMultiSelection: false,
        type: [types.pdf],
      });
      if (!file) return;

      const fileName = file.name ?? 'company-profile.pdf';
      if (!/\.pdf$/i.test(fileName)) {
        dispatch(
          showToast({
            message: 'PDF only.',
            type: 'error',
          }),
        );
        return;
      }

      if ((file.size ?? 0) > PDF_MAX_BYTES) {
        dispatch(
          showToast({
            message: 'PDF must be 30MB or less.',
            type: 'error',
          }),
        );
        return;
      }

      // Copy content:// into app cache so View PDF / upload can read it.
      const localUri = await resolveLocalPdfUri(file.uri, fileName);
      setSelectedPdf({
        uri: localUri,
        name: fileName,
        type: file.type || 'application/pdf',
      });
    } catch (error) {
      if (isErrorWithCode(error) && error.code === errorCodes.OPERATION_CANCELED) {
        return;
      }
      console.log('Pick company PDF error:', error);
      dispatch(
        showToast({
          message: 'Unable to pick PDF file.',
          type: 'error',
        }),
      );
    }
  };

  const handleViewPdf = async (
    pdfUrl?: string | null,
    title: string = 'Company Profile PDF',
  ) => {
    const sourceUri = pdfUrl?.trim();
    if (!sourceUri) {
      dispatch(
        showToast({
          message: `${title} link unavailable.`,
          type: 'error',
        }),
      );
      return;
    }

    try {
      dispatch(showLoader({ transparent: true }));
      const uri = isRemoteUri(sourceUri)
        ? sourceUri
        : await resolveLocalPdfUri(sourceUri, title);
      setPdfViewerUri(uri);
      setPdfViewerTitle(title);
      setPdfVisible(true);
    } catch (error) {
      console.log('View company PDF error:', error);
      dispatch(
        showToast({
          message: 'Unable to open PDF.',
          type: 'error',
        }),
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  const handleSaveLogo = async () => {
    if (!selectedLogo) {
      dispatch(
        showToast({
          message: 'Please choose a logo file first.',
          type: 'error',
        }),
      );
      return;
    }

    try {
      setSavingLogo(true);
      dispatch(showLoader({ transparent: true }));
      const response = await settingsApi.updateCompanyLogo(selectedLogo);
      if (!response.success) {
        dispatch(
          showToast({
            message: response.message || 'Unable to save company logo.',
            type: 'error',
          }),
        );
        return;
      }

      applyProfile(response.data || null);
      setSelectedLogo(null);
      dispatch(
        showToast({
          message: response.message || 'Company logo saved.',
          type: 'success',
        }),
      );
      fetchProfile('silent');
    } catch (error) {
      console.log('Save company logo error:', error);
      dispatch(
        showToast({
          message: 'Unable to save company logo.',
          type: 'error',
        }),
      );
    } finally {
      setSavingLogo(false);
      dispatch(hideLoader());
    }
  };

  const handleSavePdf = async () => {
    if (!selectedPdf) {
      dispatch(
        showToast({
          message: 'Please choose a PDF file first.',
          type: 'error',
        }),
      );
      return;
    }

    try {
      setSavingPdf(true);
      dispatch(showLoader({ transparent: true }));
      const response = await settingsApi.updateCompanyPdf(selectedPdf);
      if (!response.success) {
        dispatch(
          showToast({
            message: response.message || 'Unable to save company PDF.',
            type: 'error',
          }),
        );
        return;
      }

      applyProfile(response.data || null);
      setSelectedPdf(null);
      dispatch(
        showToast({
          message: response.message || 'Company profile PDF saved.',
          type: 'success',
        }),
      );
      fetchProfile('silent');
    } catch (error) {
      console.log('Save company PDF error:', error);
      dispatch(
        showToast({
          message: 'Unable to save company PDF.',
          type: 'error',
        }),
      );
    } finally {
      setSavingPdf(false);
      dispatch(hideLoader());
    }
  };

  const confirmRemoveLogo = () => {
    Alert.alert('Remove logo', 'Remove the current company logo?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          void handleRemoveLogo();
        },
      },
    ]);
  };

  const handleRemoveLogo = async () => {
    try {
      dispatch(showLoader({ transparent: true }));
      const response = await settingsApi.deleteCompanyLogo();
      if (!response.success) {
        dispatch(
          showToast({
            message: response.message || 'Unable to remove logo.',
            type: 'error',
          }),
        );
        return;
      }

      applyProfile(response.data || null);
      setSelectedLogo(null);
      dispatch(
        showToast({
          message: response.message || 'Company logo removed.',
          type: 'success',
        }),
      );
      fetchProfile('silent');
    } catch (error) {
      console.log('Remove company logo error:', error);
      dispatch(
        showToast({
          message: 'Unable to remove logo.',
          type: 'error',
        }),
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  const confirmRemovePdf = () => {
    Alert.alert('Remove PDF', 'Remove the current company profile PDF?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          void handleRemovePdf();
        },
      },
    ]);
  };

  const handleRemovePdf = async () => {
    try {
      dispatch(showLoader({ transparent: true }));
      const response = await settingsApi.deleteCompanyPdf();
      if (!response.success) {
        dispatch(
          showToast({
            message: response.message || 'Unable to remove PDF.',
            type: 'error',
          }),
        );
        return;
      }

      applyProfile(response.data || null);
      setSelectedPdf(null);
      dispatch(
        showToast({
          message: response.message || 'Company profile PDF removed.',
          type: 'success',
        }),
      );
      fetchProfile('silent');
    } catch (error) {
      console.log('Remove company PDF error:', error);
      dispatch(
        showToast({
          message: 'Unable to remove PDF.',
          type: 'error',
        }),
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  const logo = profile?.logo;
  const pdf = profile?.pdf;
  const logoExists = hasAsset(logo) || !!selectedLogo;
  const pdfExists = hasAsset(pdf) || !!profile?.exists || !!selectedPdf;
  const displayLogoUri = selectedLogo?.uri || logo?.url?.trim() || '';
  const displayLogoName =
    selectedLogo?.name || logo?.name || 'company-logo.png';
  const displayLogoMeta = selectedLogo
    ? 'Selected · Not saved yet'
    : buildFileMeta(logo);
  const savedPdfUrl = pdf?.url?.trim() || profile?.url?.trim() || '';
  const savedPdfName =
    pdf?.name?.trim() ||
    pdf?.download_name?.trim() ||
    profile?.download_name?.trim() ||
    profile?.name?.trim() ||
    'company-profile.pdf';
  const displayPdfUri = selectedPdf?.uri || savedPdfUrl;
  const displayPdfName = selectedPdf?.name || savedPdfName;
  const displayPdfMeta = selectedPdf
    ? 'Selected · Not saved yet'
    : buildFileMeta(pdf) || 'Uploaded';

  if (loading) {
    return (
      <SafeAreaView style={styles.screen} edges={['top']}>
        <Header
          title="Company Profile"
          leftIconType="back"
          onLeftPress={() => goBack()}
        />
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={COLORS.PRIMARY} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <Header
        title="Company Profile"
        leftIconType="back"
        onLeftPress={() => goBack()}
      />
      <View style={styles.bottomShadow} />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchProfile('refresh')}
            colors={[COLORS.PRIMARY]}
            tintColor={COLORS.PRIMARY}
          />
        }
      >
        {/* Company logo */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Company logo</Text>
          <Text style={styles.cardHint}>
            Used on quotations, invoices, CRM emails, and the CRM header. PNG /
            JPG / GIF / WebP, max 2 MB.
          </Text>

          {logoExists ? (
            <View style={styles.fileBox}>
              <View style={styles.fileRow}>
                {displayLogoUri ? (
                  <Image
                    source={
                      selectedLogo
                        ? { uri: displayLogoUri }
                        : {
                            uri: displayLogoUri,
                            headers: authToken
                              ? {
                                  Authorization: `Bearer ${authToken}`,
                                  Accept: '*/*',
                                }
                              : undefined,
                          }
                    }
                    style={styles.logoThumb}
                    resizeMode="contain"
                  />
                ) : (
                  <View style={[styles.logoThumb, styles.pdfThumb]}>
                    <Icon
                      family="Feather"
                      name="image"
                      size={22}
                      color={COLORS.PRIMARY}
                    />
                  </View>
                )}
                <View style={styles.fileMeta}>
                  <Text style={styles.fileName} numberOfLines={1}>
                    {displayLogoName}
                  </Text>
                  <Text style={styles.fileSub} numberOfLines={2}>
                    {displayLogoMeta}
                  </Text>
                </View>
              </View>
              <View style={styles.fileActions}>
                {selectedLogo ? (
                  <Pressable
                    style={styles.secondaryBtn}
                    onPress={() => setSelectedLogo(null)}
                  >
                    <Text style={styles.secondaryBtnText}>Clear</Text>
                  </Pressable>
                ) : (
                  <Pressable
                    style={styles.secondaryBtn}
                    onPress={confirmRemoveLogo}
                  >
                    <Text style={styles.secondaryBtnText}>Remove</Text>
                  </Pressable>
                )}
              </View>
            </View>
          ) : (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>No company logo uploaded yet.</Text>
            </View>
          )}

          <Text style={styles.fieldLabel}>
            {hasAsset(logo) || selectedLogo ? 'Replace logo' : 'Upload logo'}
          </Text>
          <Pressable style={styles.pickRow} onPress={handlePickLogo}>
            <View style={styles.pickButton}>
              <Text style={styles.pickButtonText}>Choose file</Text>
            </View>
            <Text style={styles.pickFileName} numberOfLines={1}>
              {selectedLogo?.name || 'No file chosen'}
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.saveButton,
              savingLogo || !selectedLogo ? styles.saveButtonDisabled : null,
            ]}
            disabled={savingLogo || !selectedLogo}
            onPress={handleSaveLogo}
          >
            {savingLogo ? (
              <ActivityIndicator size="small" color={COLORS.WHITE} />
            ) : (
              <Text style={styles.saveButtonText}>Save company logo</Text>
            )}
          </Pressable>
        </View>

        {/* Company PDF */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Company profile PDF</Text>
          <Text style={styles.cardHint}>
            This is the PDF attached on quotation / invoice emails. Replace it
            below (max 30 MB).
          </Text>

          {pdfExists ? (
            <View style={styles.fileBox}>
              <View style={styles.fileRow}>
                <View style={styles.pdfThumb}>
                  <Icon
                    family="Feather"
                    name="file-text"
                    size={22}
                    color={COLORS.PRIMARY}
                  />
                </View>
                <View style={styles.fileMeta}>
                  <Text style={styles.fileName} numberOfLines={1}>
                    {displayPdfName}
                  </Text>
                  <Text style={styles.fileSub} numberOfLines={2}>
                    {displayPdfMeta}
                  </Text>
                </View>
              </View>
              <View style={styles.fileActions}>
                <Pressable
                  style={styles.secondaryBtn}
                  onPress={() =>
                    handleViewPdf(displayPdfUri, displayPdfName)
                  }
                >
                  <Text style={styles.secondaryBtnText}>View PDF</Text>
                </Pressable>
                {selectedPdf ? (
                  <Pressable
                    style={styles.secondaryBtn}
                    onPress={() => setSelectedPdf(null)}
                  >
                    <Text style={styles.secondaryBtnText}>Clear</Text>
                  </Pressable>
                ) : (
                  <Pressable
                    style={styles.secondaryBtn}
                    onPress={confirmRemovePdf}
                  >
                    <Text style={styles.secondaryBtnText}>Remove</Text>
                  </Pressable>
                )}
              </View>
            </View>
          ) : (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>
                No company profile PDF uploaded yet.
              </Text>
            </View>
          )}

          <Text style={styles.fieldLabel}>
            {hasAsset(pdf) || !!profile?.exists || selectedPdf
              ? 'Replace PDF'
              : 'Upload PDF'}{' '}
            <Text style={styles.required}>*</Text>
          </Text>
          <Pressable style={styles.pickRow} onPress={handlePickPdf}>
            <View style={styles.pickButton}>
              <Text style={styles.pickButtonText}>Choose file</Text>
            </View>
            <Text style={styles.pickFileName} numberOfLines={1}>
              {selectedPdf?.name || 'No file chosen'}
            </Text>
          </Pressable>
          <Text style={styles.pickHint}>PDF only, max 30MB.</Text>

          <Pressable
            style={[
              styles.saveButton,
              savingPdf || !selectedPdf ? styles.saveButtonDisabled : null,
            ]}
            disabled={savingPdf || !selectedPdf}
            onPress={handleSavePdf}
          >
            {savingPdf ? (
              <ActivityIndicator size="small" color={COLORS.WHITE} />
            ) : (
              <Text style={styles.saveButtonText}>
                Save company profile PDF
              </Text>
            )}
          </Pressable>
        </View>
      </ScrollView>

      <PdfViewer
        mode="fullscreen"
        visible={pdfVisible}
        onClose={() => setPdfVisible(false)}
        title={pdfViewerTitle}
        source={{
          uri: pdfViewerUri,
          cache: true,
          ...(isRemoteUri(pdfViewerUri)
            ? {
                headers: {
                  Accept: 'application/pdf',
                  ...(authToken
                    ? { Authorization: `Bearer ${authToken}` }
                    : {}),
                },
              }
            : {}),
        }}
        onError={error => {
          console.log('Company profile PDF load error:', error);
          console.log('Company profile PDF source:', pdfViewerUri);
          dispatch(
            showToast({
              message: `Unable to load ${pdfViewerTitle.toLowerCase()}.`,
              type: 'error',
            }),
          );
        }}
      />
    </SafeAreaView>
  );
}
