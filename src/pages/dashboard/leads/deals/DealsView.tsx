import React from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import Header from '../../../../components/Header';
import { goBack } from '../../../../navigation/NavigationService';
import { useAppSelector } from '../../../../store/hooks';
import { hasModuleAccess } from '../../../../utils/Utils';
import DealsTabView from './DealsTabView';

export default function DealsView() {
  const navigation = useNavigation();
  const permissions = useAppSelector(state => state.auth.permissions);
  const canViewCrmDeals = hasModuleAccess(permissions, 'crm_deals');
  const showBack = navigation.canGoBack();

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <Header
        title="Deals"
        leftIconType={showBack ? 'back' : undefined}
        onLeftPress={showBack ? () => goBack() : undefined}
        showNotificationAndChat={!showBack}
      />
      <View style={styles.content}>
        {canViewCrmDeals ? <DealsTabView /> : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    backgroundColor: '#F4F8FC',
  },
});
