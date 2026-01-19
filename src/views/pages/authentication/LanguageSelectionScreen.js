import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import normalize from '../../../utils/normalize';
import {typography, colors} from '../../../theme';
import {useNavigation} from '@react-navigation/native';
import {useTranslation} from 'react-i18next';
import {setAppLanguage} from '../../../config/i18n';

export const LanguageSelectionScreen = () => {
  const navigation = useNavigation();
  const {t} = useTranslation();

  const onSelectLanguage = async lang => {
    await setAppLanguage(lang);
    navigation.reset({
      index: 0,
      routes: [{name: 'Onboarding'}],
    });
  };

  return (
    <View style={styles.container}>
      {/* <Text style={styles.title}>{t('language.select')}</Text> */}
      <Text style={styles.title}>Select your language</Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => onSelectLanguage('en')}>
        {/* <Text style={styles.buttonText}>{t('language.english')}</Text> */}
        <Text style={styles.buttonText}>English</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => onSelectLanguage('ar')}>
        {/* <Text style={styles.buttonText}>{t('language.arabic')}</Text> */}

        <Text style={styles.buttonText}>الإنجليزية</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: normalize(20),
  },
  title: {
    fontSize: normalize(20),
    fontFamily: typography.fontFamily.bold,
    marginBottom: normalize(40),
  },
  button: {
    width: '80%',
    paddingVertical: normalize(14),
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
    marginVertical: normalize(10),
  },
  buttonText: {
    fontSize: normalize(16),
    color: colors.white,
    fontFamily: typography.fontFamily.bold,
  },
});
