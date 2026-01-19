import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {useTranslation} from 'react-i18next';

const NoPermissionView = () => {
  const {t} = useTranslation();

  return (
    <View style={styles.noDataContainer}>
      <Text style={styles.noDataText}>{t('common.noPermission')}</Text>
    </View>
  );
};

export default NoPermissionView;

const styles = StyleSheet.create({
  noDataContainer: {
    flex: 1,
    justifyContent: 'center', // 🟢 Vertical center
    alignItems: 'center', // 🟢 Horizontal center
    padding: 15,
    paddingBottom: 80,
  },
  noDataText: {
    color: '#A0A0A0',
    fontSize: 14,
    textAlign: 'center',
  },
});
