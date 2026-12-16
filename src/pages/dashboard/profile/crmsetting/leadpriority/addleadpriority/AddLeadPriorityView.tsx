import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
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

import Header from '../../../../../../components/Header';
import { goBack } from '../../../../../../navigation/NavigationService';
import { settingsApi } from '../../../../../../services/apiservices/settingsApi';
import { useAppDispatch } from '../../../../../../store/hooks';
import {
  hideLoader,
  showLoader,
  showToast,
} from '../../../../../../store/slices/viewSlice';
import styles from './AddLeadPriorityStyle';

type FieldErrors = {
  name?: string;
  description?: string;
};

export default function AddLeadPriorityView() {
  const route = useRoute<any>();
  const priorityId = route.params?.priorityId as string | number | undefined;
  const isEdit = priorityId != null && priorityId !== '';
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (!isEdit) return;
    setName(String(route.params?.name ?? '').trim());
    setDescription(String(route.params?.description ?? '').trim());
  }, [isEdit, route.params]);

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
    if (!name.trim()) next.name = 'Priority name is required.';
    if (!description.trim()) next.description = 'Description is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    const payload = {
      name: name.trim(),
      description: description.trim(),
    };

    dispatch(showLoader({ transparent: true }));
    try {
      const response = isEdit
        ? await settingsApi.updateLeadPriority(priorityId, payload)
        : await settingsApi.createLeadPriority(payload);

      dispatch(
        showToast({
          message:
            response.message ||
            (response.success
              ? isEdit
                ? 'Lead priority updated successfully.'
                : 'Lead priority created successfully.'
              : isEdit
                ? 'Unable to update lead priority.'
                : 'Unable to create lead priority.'),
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
            ? 'Something went wrong while updating lead priority.'
            : 'Something went wrong while creating lead priority.',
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

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <StatusBar
        backgroundColor="#FFFFFF"
        barStyle="dark-content"
        translucent={false}
      />

      <Header
        title={isEdit ? 'Edit Lead Priority' : 'Add Lead Priority'}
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
          <View style={styles.fieldContainer}>
            {renderLabel('Priority Name', true)}
            <TextInput
              value={name}
              onChangeText={value => {
                setName(value);
                clearError('name');
              }}
              placeholder="e.g. Hot, Normal, Cold"
              placeholderTextColor="#9AAAC0"
              style={styles.input}
            />
            {renderError(errors.name)}
          </View>

          <View style={styles.fieldContainer}>
            {renderLabel('Description', true)}
            <TextInput
              value={description}
              onChangeText={value => {
                setDescription(value);
                clearError('description');
              }}
              placeholder="Enter description"
              placeholderTextColor="#9AAAC0"
              style={styles.textArea}
              multiline
            />
            {renderError(errors.description)}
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
    </SafeAreaView>
  );
}
