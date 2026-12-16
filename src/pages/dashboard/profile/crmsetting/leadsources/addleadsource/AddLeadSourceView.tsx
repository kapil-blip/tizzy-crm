import React, { useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute } from '@react-navigation/native';
import { pick, types } from '@react-native-documents/picker';

import Header from '../../../../../../components/Header';
import Icon from '../../../../../../components/Icon';
import { goBack } from '../../../../../../navigation/NavigationService';
import { settingsApi } from '../../../../../../services/apiservices/settingsApi';
import type { LeadSourceImageUpload } from '../../../../../../services/apiservices/settingsApi';
import { useAppDispatch } from '../../../../../../store/hooks';
import {
  hideLoader,
  showLoader,
  showToast,
} from '../../../../../../store/slices/viewSlice';
import { COLORS } from '../../../../../../assets/themes/colors';
import styles from './AddLeadSourceStyle';

type FieldErrors = {
  logo?: string;
  name?: string;
  status?: string;
};

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const IMAGE_REGEX = /\.(jpe?g|png|gif|webp|svg)$/i;

const normalizeStatus = (value?: string | null) => {
  const normalized = value?.trim().toLowerCase();
  if (normalized === 'active' || normalized === 'inactive') return normalized;
  return 'active';
};

export default function AddLeadSourceView() {
  const route = useRoute<any>();
  const sourceId = route.params?.sourceId as string | number | undefined;
  const isEdit = sourceId != null && sourceId !== '';
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState('');
  const [status, setStatus] = useState('active');
  const [logo, setLogo] = useState<LeadSourceImageUpload | null>(null);
  const [existingLogoUrl, setExistingLogoUrl] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [statusModalVisible, setStatusModalVisible] = useState(false);

  useEffect(() => {
    if (!isEdit) return;

    setName(String(route.params?.name ?? '').trim());
    setStatus(normalizeStatus(route.params?.status));
    setExistingLogoUrl(String(route.params?.logoUrl ?? '').trim());
  }, [isEdit, route.params]);

  const statusLabel =
    STATUS_OPTIONS.find(item => item.value === status)?.label || '';

  const clearError = (key: keyof FieldErrors) => {
    setErrors(prev => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const validate = () => {
    const next: FieldErrors = {};
    if (!isEdit && !logo) next.logo = 'Logo is required.';
    if (!name.trim()) next.name = 'Source name is required.';
    if (!status) next.status = 'Status is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handlePickLogo = async () => {
    try {
      const [file] = await pick({
        allowMultiSelection: false,
        type: [types.images],
      });
      if (!file) return;

      const fileName = file.name ?? 'logo.jpg';
      if (!IMAGE_REGEX.test(fileName)) {
        dispatch(
          showToast({
            message: 'Use PNG, JPG, GIF, WEBP or SVG image.',
            type: 'error',
          }),
        );
        return;
      }
      if ((file.size ?? 0) > MAX_IMAGE_SIZE) {
        dispatch(
          showToast({
            message: 'Image must be 5MB or less.',
            type: 'error',
          }),
        );
        return;
      }

      setLogo({
        uri: file.uri,
        name: fileName,
        type: file.type || 'image/jpeg',
      });
      clearError('logo');
    } catch {
      // User cancelled picker.
    }
  };

  const handleSave = async () => {
    if (!validate()) return;

    dispatch(showLoader({ transparent: true }));
    try {
      const payload = {
        name: name.trim(),
        status,
      };

      const response = isEdit
        ? await settingsApi.updateLeadSource(sourceId, payload, logo)
        : await settingsApi.createLeadSource(payload, logo);

      dispatch(
        showToast({
          message:
            response.message ||
            (response.success
              ? isEdit
                ? 'Lead source updated successfully.'
                : 'Lead source created successfully.'
              : isEdit
                ? 'Unable to update lead source.'
                : 'Unable to create lead source.'),
          type: response.success ? 'success' : 'error',
        }),
      );

      if (response.success) {
        goBack();
      }
    } catch {
      dispatch(
        showToast({
          message: isEdit
            ? 'Something went wrong while updating lead source.'
            : 'Something went wrong while creating lead source.',
          type: 'error',
        }),
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  const renderLabel = (label: string, required = false) => (
    <Text style={styles.label}>
      {label}
      {required ? <Text style={styles.requiredMark}> *</Text> : null}
    </Text>
  );

  const renderError = (message?: string) =>
    message ? <Text style={styles.errorText}>{message}</Text> : null;

  const previewUri = logo?.uri || existingLogoUrl;

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <StatusBar
        backgroundColor="#FFFFFF"
        barStyle="dark-content"
        translucent={false}
      />

      <Header
        title={isEdit ? 'Edit Lead Source' : 'Add Lead Source'}
        leftIconType="back"
        onLeftPress={() => goBack()}
      />
      <View style={styles.bottomShadow} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.sectionTitle}>Logo</Text>
          <View style={styles.imageWrap}>
            <View>
              <View style={styles.logoCircle}>
                {previewUri ? (
                  <Image
                    source={{ uri: previewUri }}
                    style={styles.logoImage}
                  />
                ) : (
                  <Icon
                    family="Feather"
                    name="image"
                    size={40}
                    color="#9AA9BF"
                  />
                )}
              </View>
              <Pressable style={styles.addImageButton} onPress={handlePickLogo}>
                <Icon family="Feather" name="plus" size={18} color="#FFFFFF" />
              </Pressable>
            </View>
            <Text style={styles.fileName} numberOfLines={1}>
              {logo?.name || (existingLogoUrl ? 'Current logo' : 'Choose File')}
            </Text>
            {renderError(errors.logo)}
          </View>

          <View style={styles.fieldContainer}>
            {renderLabel('Source Name', true)}
            <TextInput
              value={name}
              onChangeText={value => {
                setName(value);
                clearError('name');
              }}
              placeholder="Enter lead source name"
              placeholderTextColor="#9AAAC0"
              style={styles.input}
            />
            {renderError(errors.name)}
          </View>

          <View style={styles.fieldContainer}>
            {renderLabel('Status', true)}
            <Pressable
              style={styles.dropdown}
              onPress={() => setStatusModalVisible(true)}
            >
              <Text
                style={[
                  styles.dropdownText,
                  !statusLabel && styles.placeholderText,
                ]}
              >
                {statusLabel || 'Select Status'}
              </Text>
              <Icon
                family="Feather"
                name="chevron-down"
                size={18}
                color={COLORS.GREY_800}
              />
            </Pressable>
            {renderError(errors.status)}
          </View>
        </ScrollView>

        <View
          style={[
            styles.saveContainer,
            { paddingBottom: Math.max(insets.bottom, 10) },
          ]}
        >
          <Pressable
            style={({ pressed }) => [
              styles.saveButton,
              { opacity: pressed ? 0.85 : 1 },
            ]}
            onPress={handleSave}
          >
            <Text style={styles.saveText}>Save</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <Modal
        visible={statusModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setStatusModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setStatusModalVisible(false)}
        >
          <Pressable style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Select Status</Text>
            <ScrollView
              nestedScrollEnabled
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {STATUS_OPTIONS.map(item => (
                <Pressable
                  key={item.value}
                  style={styles.option}
                  onPress={() => {
                    setStatus(item.value);
                    clearError('status');
                    setStatusModalVisible(false);
                  }}
                >
                  <Text style={styles.optionText}>{item.label}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
