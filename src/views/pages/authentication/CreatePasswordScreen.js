// src/screens/Auth/CreatePasswordScreen.js
import React, {useState} from 'react';
import {View, StyleSheet, ImageBackground, Platform} from 'react-native';
import {BackgroundRectImgBg, Logo} from '../../../assets/startUpImg';
import normalize from '../../../utils/normalize';
import {useTranslation} from 'react-i18next';
import {colors, typography} from '../../../theme';
import SvgRenderer from '../../components/SvgRenderer';
import AppButton from '../../components/AppButton';
import InputField from '../../components/InputField';
import AppText from '../../components/AppText';
import {useNavigation} from '@react-navigation/native';
import {useToast} from 'react-native-toast-notifications';
import useAuth from '../../../hooks/useAuth';
import Loader from '../../components/Loader';
import {showErrorToast, showSuccessToast} from '../../../config/Toast';

const CreatePasswordScreen = ({route}) => {
  const {t} = useTranslation(); // Added Hook
  const toast = useToast();
  const {setUpPassword, isLoading} = useAuth();

  const navigation = useNavigation();
  const params = route?.params || {};
  const userType = params?.userType || 'User';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleCreatePassword = async () => {
    // 1. Basic Validation using translations
    if (!password.trim()) {
      showErrorToast(toast, t('validation.enterPassword'));
      return;
    }
    if (!confirmPassword.trim()) {
      showErrorToast(toast, t('validation.enterConfirmPassword'));
      return;
    }

    // 2. Logic Validation: Check if passwords match
    if (password !== confirmPassword) {
      showErrorToast(toast, t('validation.passwordMismatch'));
      return;
    }

    // 3. Prepare Form Data
    const formdata = new FormData();

    if (userType === 'Academia') {
      formdata.append(
        'Academia_PasswordSetup.PasswordSetup.password',
        password,
      );
      formdata.append(
        'Academia_PasswordSetup.PasswordSetup.confirmPassword',
        confirmPassword,
      );
    } else {
      formdata.append('User_PasswordSetup.PasswordSetup.password', password);
      formdata.append(
        'User_PasswordSetup.PasswordSetup.confirmPassword',
        confirmPassword,
      );
    }

    try {
      const response = await setUpPassword({
        payload: formdata,
        userType: params.userType,
      });

      if (response && response.data) {
        showSuccessToast(toast, t('validation.passwordSuccess'));
        navigation.replace('LoginScreen', {userType});
      } else {
        showErrorToast(
          toast,
          response?.message || t('validation.passwordFail'),
        );
      }
    } catch (error) {
      console.error('Create Password Error:', error);
      showErrorToast(toast, error.message || t('validation.networkError'));
    }
  };

  return (
    <View style={styles.container}>
      <Logo style={styles.icon} />
      <Loader visible={isLoading} />
      <View style={styles.childContainer}>
        <ImageBackground
          source={BackgroundRectImgBg}
          style={styles.svgBackground}
          resizeMode="cover">
          <View style={styles.childContainer1}>
            <View style={styles.avatarWrapper}>
              <SvgRenderer
                name={
                  userType === 'merchant'
                    ? 'merchantIcon'
                    : userType === 'Academia'
                    ? 'instituteIcon'
                    : 'userIcon'
                }
                width={64}
                height={70}
              />
            </View>

            {/* Translation Applied */}
            <AppText style={styles.title}>{t('setupPassword.title')}</AppText>

            <View style={styles.form}>
              <InputField
                label={t('setupPassword.newPassword')}
                value={password}
                onChangeText={setPassword}
                placeholder={t('setupPassword.placeholder')}
                secureTextEntry={true}
              />

              <InputField
                label={t('setupPassword.confirmPassword')}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder={t('setupPassword.placeholder')}
                secureTextEntry={true}
              />

              <View style={styles.buttonSpacing}>
                <AppButton
                  title={t('setupPassword.submit')}
                  onPress={handleCreatePassword}
                />
              </View>
            </View>
          </View>
        </ImageBackground>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    marginTop: Platform.OS === 'android' ? normalize(2) : normalize(40),
    backgroundColor: colors.white,
  },
  childContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: normalize(70),
    width: '100%',
    height: '100%',
  },
  childContainer1: {
    alignItems: 'center',
    marginTop: normalize(-50),
    width: '100%',
    height: '100%',
  },
  svgBackground: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
  },
  avatarWrapper: {
    alignItems: 'center',
    marginBottom: normalize(20),
    backgroundColor: colors.white,
    borderRadius: normalize(35),
    width: normalize(126),
    height: normalize(126),
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.lightOrange,
  },
  icon: {
    height: 64,
    marginTop: normalize(20),
  },
  form: {
    paddingHorizontal: normalize(32),
    paddingVertical: normalize(14),
    width: '100%',
  },
  title: {
    fontFamily: typography.fontFamily.medium,
    fontSize: normalize(18),
    lineHeight: normalize(24),
    fontWeight: '700',
    marginBottom: normalize(16),
    textAlign: 'center',
    color: colors.primary,
  },
  buttonSpacing: {
    marginTop: normalize(10),
  },
});

export default CreatePasswordScreen;
