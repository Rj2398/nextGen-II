import {
  Dimensions,
  View,
  Text,
  ActivityIndicator,
  Modal,
  StyleSheet,
} from 'react-native';
import React from 'react';
import {useTranslation} from 'react-i18next';

const Loader = ({visible}) => {
  const {t} = useTranslation();

  return (
    <Modal visible={visible} transparent>
      <View style={styles.modalView}>
        {/* ❌ FIX APPLIED HERE: Changed "x-large" to "large" */}
        <ActivityIndicator size="large" color="#fff" />
        <Text style={{color: '#fff', fontSize: 18}}>{t('common.loader')}</Text>
      </View>
    </Modal>
  );
};

export default Loader;

const styles = StyleSheet.create({
  modalView: {
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
