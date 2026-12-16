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
import styles from './AddDesignationStyle';

type FieldErrors = {
  name?: string;
  employeeCount?: string;
};

export default function AddDesignationView() {
  const route = useRoute<any>();
  const designationId = route.params?.designationId as
    | string
    | number
    | undefined;
  const isEdit = designationId != null && designationId !== '';
  const dispatch = useAppDispatch();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState('');
  const [department, setDepartment] = useState('');
  const [employeeCount, setEmployeeCount] = useState('0');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (!isEdit) return;
    setName(String(route.params?.name ?? '').trim());
    setDepartment(String(route.params?.department ?? '').trim());
    setEmployeeCount(
      String(
        route.params?.employeeCount != null ? route.params.employeeCount : 0,
      ),
    );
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
    if (!name.trim()) next.name = 'Designation name is required.';

    const count = Number(employeeCount.trim());
    if (
      employeeCount.trim() === '' ||
      Number.isNaN(count) ||
      count < 0 ||
      !Number.isInteger(count)
    ) {
      next.employeeCount = 'Enter a valid employee count.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    const payload = {
      name: name.trim(),
      description: description.trim(),
      department: department.trim(),
      employee_count: Number(employeeCount.trim()),
    };

    dispatch(showLoader({ transparent: true }));
    try {
      const response = isEdit
        ? await settingsApi.updateDesignation(designationId, payload)
        : await settingsApi.createDesignation(payload);

      dispatch(
        showToast({
          message:
            response.message ||
            (response.success
              ? isEdit
                ? 'Designation updated successfully.'
                : 'Designation created successfully.'
              : isEdit
                ? 'Unable to update designation.'
                : 'Unable to create designation.'),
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
            ? 'Something went wrong while updating designation.'
            : 'Something went wrong while creating designation.',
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
        title={isEdit ? 'Edit Designation' : 'Add Designation'}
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
            {renderLabel('Designation Name', true)}
            <TextInput
              value={name}
              onChangeText={value => {
                setName(value);
                clearError('name');
              }}
              placeholder="e.g. Sales Executive"
              placeholderTextColor="#9AAAC0"
              style={styles.input}
            />
            {renderError(errors.name)}
          </View>

          <View style={styles.fieldContainer}>
            {renderLabel('Department')}
            <TextInput
              value={department}
              onChangeText={setDepartment}
              placeholder="e.g. Sales, Accounts, Management"
              placeholderTextColor="#9AAAC0"
              style={styles.input}
            />
          </View>

          <View style={styles.fieldContainer}>
            {renderLabel('Employee Count')}
            <TextInput
              value={employeeCount}
              onChangeText={value => {
                setEmployeeCount(value.replace(/[^0-9]/g, ''));
                clearError('employeeCount');
              }}
              placeholder="0"
              placeholderTextColor="#9AAAC0"
              style={styles.input}
              keyboardType="number-pad"
            />
            {renderError(errors.employeeCount)}
          </View>

          <View style={styles.fieldContainer}>
            {renderLabel('Description')}
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Optional description..."
              placeholderTextColor="#9AAAC0"
              style={styles.textArea}
              multiline
            />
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
