import React from 'react';
import { ActivityIndicator, Modal, View } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../store/store';
import { COLORS } from '../assets/themes/colors';

export default function Loader() {
  const loader = useSelector((state: RootState) => state.viewService.loader);

  return (
    <Modal
      visible={loader.visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: loader.transparent
            ? 'rgba(15, 23, 42, 0.18)'
            : COLORS.WHITE,
        }}
      >
        <ActivityIndicator size="large" color={COLORS.PRIMARY} />
      </View>
    </Modal>
  );
}
