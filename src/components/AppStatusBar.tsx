import React from 'react';
import { StatusBar, StatusBarStyle } from 'react-native';
import { COLORS } from '../assets/themes/colors';

type AppStatusBarProps = {
  backgroundColor?: string;
  barStyle?: StatusBarStyle;
};

export default function AppStatusBar({
  backgroundColor = 'white',
  barStyle = 'light-content',
}: AppStatusBarProps) {
  return (
    <StatusBar
      hidden={false}
      translucent={false}
      backgroundColor={backgroundColor}
      barStyle={barStyle}
    />
  );
}
