import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  Pressable,
} from 'react-native';
import Header from '../../components/Header';
import {useNavigation} from '@react-navigation/native';
import {SafeAreaView} from 'react-native-safe-area-context';
import permissions from '../../../config/permissions.json';
import NoPermissionView from '../../components/NoPermissionView';
import {useTranslation} from 'react-i18next';
import Loader from '../../components/Loader';
import useBiiling from '../../../hooks/useBiiling';
import {colors} from '../../../theme';
import {handleApiError} from '../../../utils/errorHandler';
import {formatDate} from '../../../utils/formatDate';
import CancelSubscriptionModal from '../../components/user/CancelSubscriptionModal';
import FreeTrialCard from '../../components/FreeTrialCard';
import {useToast} from 'react-native-toast-notifications';
import {useStripe} from '@stripe/stripe-react-native';
import {showSuccessToast, showWarningToast} from '../../../config/Toast';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import CardPopup from '../../components/CardPopup';
import CardSaveForm from '../../components/CardSaveForm';
import store from '../../../store';
import {useDispatch} from 'react-redux';
import {sethasPaymentMethod} from '../../../store/slices/userSlice';

const Billing = () => {
  const permis = permissions.academia.billing;
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const {t} = useTranslation();
  const toast = useToast();
  const {initPaymentSheet, presentPaymentSheet} = useStripe();
  const [showCardForm, setShowCardForm] = useState(false);
  const {userInfo} = store.getState().user;
  const hasPaymentMethod =
    userInfo?.billingSubscription?.paymentMethodStatus?.hasPaymentMethod;

  const {
    data,
    isLoading,
    error,
    callrefatchQuery,
    callSetupIntent,
    setupIntentData,
    setupIntentError,
    callgetpaymentmethodQuery,
    setDefaultPaymentMethodMutation,
    setDeletePaymentMethodMutation,
    getpaymentmethodQueryData,
    getpaymentmethodQueryError,
    cencelPlan,
  } = useBiiling();

  const billinglist = data?.items ?? [];

  console.log('billingist', billinglist);

  const getSubscription = billinglist[0]?.subscription;
  console.log('getSubscription', getSubscription);
  const [showModal, setShowModal] = useState(false);
  console.log('setupIntentQuery', setupIntentData);
  const paymentmethodlist = getpaymentmethodQueryData?.items ?? [];
  console.log('getpaymentmethodQueryData', paymentmethodlist);

  const [showPopup, setShowPopup] = useState(false);
  const [selectedCard, setSelectedCard] = useState(null);

  useEffect(() => {
    if (error) {
      handleApiError(error, toast);
    }
    if (setupIntentError) {
      handleApiError(setupIntentError, toast);
    }
    if (getpaymentmethodQueryError) {
      handleApiError(getpaymentmethodQueryError, toast);
    }
  }, [error, setupIntentError, getpaymentmethodQueryError]);

  useEffect(() => {
    if (!setupIntentData?.clientSecret) return;

    //   if (setupIntentData?.clientSecret) {
    //   setShowCardForm(true);
    // }

    const openPaymentSheet = async () => {
      const {error} = await initPaymentSheet({
        setupIntentClientSecret: setupIntentData?.clientSecret,
        merchantDisplayName: 'NextGen',
      });

      if (error) {
        handleApiError(error, toast);
        return;
      }
      const {error: presentError} = await presentPaymentSheet();

      if (presentError) {
        console.log('presentError', presentError);
        handleApiError(error, toast);
      } else {
        showSuccessToast(toast, t('billing.card_saved_successfully'));
        console.log('presentError', 'Card saved successfully');
        dispatch(sethasPaymentMethod(true));
      }
    };

    openPaymentSheet();
  }, [setupIntentData]);

  const handleOpenPaymentMethods = async () => {
    try {
      const res = await callgetpaymentmethodQuery();

      // 👇 IMPORTANT: yahin se popup open karo
      if (res?.data?.items?.length > 0) {
        setShowPopup(true);
      }
    } catch (err) {
      handleApiError(err, toast);
    }
  };

  const handleOnSetDefault = async card => {
    try {
      if (card?.id) {
        const res = await setDefaultPaymentMethodMutation(card.id);
        if (res) {
          console.log('ddsdf', res);
          callrefatchQuery();
          showSuccessToast(toast, res?.message);
        }
      }
    } catch (err) {
      handleApiError(err, toast);
    }
  };
  const handleOnDelete = async card => {
    try {
      if (card?.id) {
        const res = await setDeletePaymentMethodMutation(card?.id);
        if (res) {
          console.log('ddsdf', res);
          showSuccessToast(toast, res?.message || t('errors.update'));
          callrefatchQuery();
        }
      }
    } catch (err) {
      handleApiError(err, toast);
    }
  };

  const handleStartTrial = () => {
    callSetupIntent();
  };

  const handlCancelPlan = () => {
    setShowModal(true);
  };
  //  const handleCencelConfirm = () => {
  // setShowModal(false)
  // };
  const handleCencelConfirm = async () => {
    const payload = {
      reason: 'Testing cancellation flow',
      immediate: false,
    };
    try {
      const response = await cencelPlan(payload);
      if (response) setShowModal(false);
      showSuccessToast(toast, response?.message || t('errors.update'));
    } catch (error) {
      console.log('$$$$$$$$$', error);
      handleApiError(error, toast);
    }
  };

  const getIconName = brand => {
    switch (brand) {
      case 'visa':
        return 'cc-visa';
      case 'mastercard':
        return 'cc-mastercard';
      case 'amex':
        return 'cc-amex';
      default:
        return 'credit-card';
    }
  };

  if (!permis) {
    return (
      <SafeAreaView style={styles.container}>
        <NoPermissionView />
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView style={styles.container}>
      {/* Custom Header */}
      {hasPaymentMethod && (
        <Header
          title={t('billing.title')}
          onBackPress={() => navigation.goBack()}
        />
      )}

      <Loader visible={isLoading} />

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Current Plan */}
        <View style={styles.card}>
          <View>
            <FreeTrialCard
              endDateText={formatDate(billinglist[0]?.contract?.trialEndsAt)}
              onStartTrial={handleStartTrial}
              day={billinglist[0]?.contract?.trialDays}
            />
          </View>
          <View style={[styles.row, {marginTop: 16}]}>
            <Image
              source={require('../../../assets/paper_plane.png')}
              style={styles.paperPlaneImage}
              resizeMode="contain"
            />
            <View style={styles.textContainer}>
              <Text style={styles.planTitle}>
                {billinglist[0]?.contract?.planTier ?? ''}{' '}
                {t('billing.plantitle')}
              </Text>
              <View style={styles.row}>
                <View
                  style={[styles.rowBetween, {marginStart: 10, marginTop: 10}]}>
                  <View style={styles.activeBadge}>
                    <Text style={styles.activeText}>
                      {billinglist[0]?.current_plan?.plan_status ?? ''}
                    </Text>
                  </View>
                </View>
                <Text
                  style={[styles.planSub, {marginStart: 10, marginTop: 10}]}>
                  {t('billing.since')}{' '}
                  {/* {billinglist[0]?.contract?.effectiveFrom ?? ""} */}
                  {formatDate(getSubscription?.subscriptionEnded)}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>{t('billing.whats_included')}</Text>
          {/* <View>
            {(billinglist[0]?.current_plan?.plan_features ?? []).map(
              (item, index) => (
                <View key={index} style={styles.bulletContainer}>
                  <View style={styles.bullet}>
                    <Image
                      source={require("../../../assets/check.png")}
                      style={styles.checkIcon}
                      resizeMode="contain"
                    />
                  </View>
                  <Text style={styles.bulletText}>
                    {item}
                  </Text>
                </View>
              )
            )}
          </View> */}
          <View style={styles.bulletContainer}>
            <View style={styles.bullet}>
              <Image
                source={require('../../../assets/check.png')}
                style={styles.checkIcon}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.bulletText}>
              {billinglist[0]?.contract?.trialDays} {t('billing.trial')}
            </Text>
          </View>
          <View style={styles.bulletContainer}>
            <View style={styles.bullet}>
              <Image
                source={require('../../../assets/check.png')}
                style={styles.checkIcon}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.bulletText}>
              {billinglist[0]?.contract?.currencyCode}{' '}
              {billinglist[0]?.contract?.customMonthlyCharge} {'/'}
              {t('billing.month_subscription')}
            </Text>
          </View>
          <View style={styles.bulletContainer}>
            <View style={styles.bullet}>
              <Image
                source={require('../../../assets/check.png')}
                style={styles.checkIcon}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.bulletText}>
              {billinglist[0]?.contract?.transactionCommissionRate}
              {'% '}
              {t('billing.tm')}
            </Text>
          </View>
          <View style={styles.bulletContainer}>
            <View style={styles.bullet}>
              <Image
                source={require('../../../assets/check.png')}
                style={styles.checkIcon}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.bulletText}>
              {billinglist[0]?.contract?.currencyCode}{' '}
              {billinglist[0]?.contract?.advertisementCharge} {t('billing.ac')}
            </Text>
          </View>
          <View style={styles.bulletContainer}>
            <View style={styles.bullet}>
              <Image
                source={require('../../../assets/check.png')}
                style={styles.checkIcon}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.bulletText}>
              {t('billing.customer_support_24_7')}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={() => handlCancelPlan()}>
            <Text style={styles.cancelBtnText}>{t('billing.change_plan')}</Text>
          </TouchableOpacity>
        </View>

        {/* Next Invoice */}
        <View style={styles.card}>
          <View style={styles.row}>
            <Image
              source={require('../../../assets/invoice.png')}
              style={styles.paperPlaneImage}
              resizeMode="contain"
            />
            <View style={styles.textContainer}>
              <Text style={[styles.invoiceTitle, {marginStart: 10}]}>
                {t('billing.next_invoice')}
              </Text>
              <View style={styles.row}>
                <View style={[styles.rowBetween, {marginStart: 10}]}>
                  <View style={styles.invoiceBadge}>
                    <Text style={styles.invoceText}>
                      {' '}
                      {billinglist[0]?.next_invoice?.next_invoice_status ?? ''}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.invoceSub, {marginStart: 10, width: 115}]}>
                  {billinglist[0]?.next_invoice?.next_invoice_date ?? ''}
                </Text>
              </View>
            </View>
          </View>

          <TouchableOpacity style={[styles.orangeBtn, {marginTop: 30}]}>
            <Text style={styles.orangeText}>{t('billing.pay_now')}</Text>
          </TouchableOpacity>
        </View>

        {/* Payment Method */}
        <View style={styles.card}>
          <Text style={styles.paymentTitle}>{t('billing.payment_method')}</Text>
          <View style={styles.rowBetween}>
            <View style={[styles.row]}>
              {/* <Image
                source={require("../../../assets/visa_icon.png")}
                style={styles.cardIcon}
                resizeMode="contain"
              /> */}
              <FontAwesome
                name={getIconName(getSubscription?.paymentMethodStatus?.brand)}
                size={31}
              />
              <View style={styles.textContainer}>
                <Text style={styles.planTitle}>
                  {'**** ****'}
                  {getSubscription?.paymentMethodStatus?.last4 ?? ''}
                </Text>
                {/* <Text style={[styles.cardNameSub, { marginStart: 10 }]}>
                  {billinglist[0]?.payment_method?.card_holder ?? ""}
                </Text> */}
                <Text style={[styles.planSub, {marginStart: 10}]}>
                  {t('billing.expires')}{' '}
                  {getSubscription?.paymentMethodStatus?.expiryMonth}
                  {'/'}
                  {getSubscription?.paymentMethodStatus?.expiryYear}
                </Text>
              </View>
            </View>
            {/* <Image
              source={require("../../../assets/delete_icon.png")}
              style={[
                styles.cardIcon,
                { alignContent: "flex-end", alignItems: "flex-end" },
              ]}
              resizeMode="contain"
            /> */}
          </View>
          <TouchableOpacity
            style={styles.orangeBtn}
            onPress={handleOpenPaymentMethods}>
            <Text style={styles.orangeText}>
              {t('billing.change_payment_card')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Recent Invoices */}
        <View style={[styles.card, {marginBottom: 20}]}>
          <View style={styles.row}>
            <Image
              source={require('../../../assets/paper_plane.png')}
              style={styles.paperPlaneImage}
              resizeMode="contain"
            />
            <Text style={[styles.recentinvoiceTitle, {marginStart: 10}]}>
              {t('billing.recent_invoices')}
            </Text>
          </View>

          {(billinglist[0]?.recent_invoices ?? []).map((item, index) => (
            <View style={[styles.recentcard]}>
              <View key={index} style={styles.invoiceRow}>
                <View style={styles.textContainerrecent}>
                  {/* --- TOP ROW --- */}
                  <View style={styles.dateAndDownloadRow}>
                    {/* This will push the download icon to the right */}
                    <Text style={styles.invoiceDate}>{item?.date ?? ''}</Text>
                    <Image
                      source={require('../../../assets/download_icon.png')}
                      style={styles.downloadImage}
                      resizeMode="contain"
                    />
                  </View>

                  {/* --- BOTTOM ROW --- */}
                  <View style={styles.statusAndAmountRow}>
                    {/* This will push the amount to the right */}
                    <Text style={styles.invoiceStatus}>
                      {item?.description ?? ''}
                    </Text>
                    <Text style={styles.invoiceAmount}>
                      {item?.amount ?? ''}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <CancelSubscriptionModal
        visible={showModal}
        onConfirm={() => {
          handleCencelConfirm();
        }}
        onCancel={() => setShowModal(false)}
      />
      {paymentmethodlist?.length > 0 && (
        <CardPopup
          visible={showPopup}
          cards={paymentmethodlist}
          onClose={() => setShowPopup(false)}
          onSelect={card => {
            setSelectedCard(card);
            setShowPopup(false);
          }}
          onSetDefault={card => {
            console.log('sfsf', card);
            handleOnSetDefault(card);
          }}
          ondelete={card => {
            console.log('sfsf', card);
            handleOnDelete(card);
          }}
        />
      )}
      {showCardForm && (
        <View style={styles.overlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setShowCardForm(false)}
          />

          <View style={styles.sheet}>
            <CardSaveForm
              setupIntentClientSecret={setupIntentData.clientSecret}
              onClose={() => setShowCardForm(false)}
            />
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

export default Billing;

const Colors = {
  primary: '#170F49',
  secondary: '#767E94',
  accent: '#FF8719',
  background: '#F7F5F4',
  white: '#FFFFFF',
  border: '#E3E3E3',
  divider: '#EEEEEE',

  // Badges & Status
  successBg: '#BBE6BE',
  successText: '#0E7215',
  errorBg: '#FFD7D7',
  errorText: '#AD5757',
  cancelBg: '#FFFAF5',

  // Text specific
  textDark: '#170F49',
  textGray: '#464D61',
  textLightGray: '#555555',
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
    zIndex: 999,
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '80%',
  },
  container: {flex: 1, backgroundColor: Colors.background},
  textContainer: {
    flexDirection: 'column',
    justifyContent: 'center',
  },
  textContainerrecent: {
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: Colors.white,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  recentcard: {
    width: '100%',
    backgroundColor: '#fff',
    marginTop: 16,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    borderColor: Colors.border,
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  paperPlaneImage: {width: 50, height: 50},
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  row: {flexDirection: 'row', alignItems: 'center'},

  planTitle: {
    fontSize: 16,
    fontFamily: 'Roboto',
    fontWeight: 'bold',
    color: Colors.textDark,
    marginStart: 10,
  },
  planSub: {
    color: Colors.secondary,
    fontSize: 13,
    marginTop: 2,
    fontFamily: 'Roboto',
    fontWeight: 'medium',
  },
  activeBadge: {
    backgroundColor: Colors.successBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  invoiceBadge: {
    backgroundColor: Colors.errorBg,
    paddingHorizontal: 25,
    paddingVertical: 4,
    borderRadius: 15,
  },
  activeText: {
    color: Colors.successText,
    fontSize: 12,
    fontWeight: 'medium',
    fontFamily: 'Inter',
  },

  divider: {height: 1, backgroundColor: Colors.divider, marginVertical: 10},
  sectionTitle: {
    fontSize: 12,
    fontFamily: 'Roboto',
    fontWeight: 'bold',
    color: Colors.textDark,
    marginBottom: 8,
  },

  bulletContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    marginTop: 10,
  },
  bullet: {width: 15, height: 15, borderRadius: 3, marginRight: 8},
  bulletText: {
    fontSize: 12,
    color: Colors.textDark,
    fontFamily: 'Roboto',
    fontWeight: 'regular',
  },
  priceText: {fontSize: 15, color: '#000', fontWeight: '700', marginTop: 10},
  cancelBtn: {
    backgroundColor: Colors.cancelBg,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 10,
    alignItems: 'center',
  },
  cancelBtnText: {color: '#000000', fontWeight: 'bold', fontFamily: 'Roboto'},
  invoiceTitle: {
    fontSize: 16,
    fontFamily: 'Roboto',
    fontWeight: 'medium',
    color: Colors.textDark,
    marginBottom: 8,
  },
  invoceSub: {
    color: Colors.secondary,
    fontSize: 13,
    marginTop: 2,
    fontFamily: 'Roboto',
    fontWeight: 'medium',
  },
  orangeBtn: {
    backgroundColor: Colors.accent,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 10,
    alignItems: 'center',
  },
  paymentTitle: {
    fontSize: 16,
    fontFamily: 'Inter',
    fontWeight: 'medium',
    color: Colors.textDark,
    marginBottom: 8,
  },
  orangeText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: 'Roboto',
    padding: 5,
  },
  cardNameSub: {
    color: Colors.textDark,
    fontSize: 13,
    marginTop: 2,
    fontFamily: 'Roboto',
    fontWeight: 'medium',
  },

  nextDate: {color: '#555', fontSize: 13, marginBottom: 8},

  cardIcon: {width: 31, height: 22, marginRight: 10},
  cardText: {fontSize: 14, color: '#000'},

  invoiceRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },
  invoceText: {
    textAlign: 'center',
    justifyContent: 'center',
    color: Colors.errorText,
    fontSize: 12,
    fontWeight: 'medium',
    fontFamily: 'Inter',
  },
  invoiceDate: {
    color: Colors.textGray,
    fontSize: 14,
    fontFamily: 'Roboto',
    fontWeight: '600',
  },
  invoiceStatus: {
    color: Colors.textGray,
    fontSize: 12,
    marginTop: 5,
    fontFamily: 'Roboto',
    fontWeight: '400',
  },
  invoiceAmount: {
    color: Colors.textGray,
    fontWeight: '700',
    fontFamily: 'Inter',
  },
  recentinvoiceTitle: {
    fontSize: 16,
    fontFamily: 'Roboto',
    fontWeight: 'bold',
    color: Colors.textDark,
    marginBottom: 8,
  },
  downloadImage: {width: 20, height: 20},
  statusAndAmountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginTop: 10,
  },
  dateAndDownloadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
});
