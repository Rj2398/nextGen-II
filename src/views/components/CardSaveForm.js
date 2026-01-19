import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from 'react-native';
import { CardField, confirmSetupIntent, useConfirmPayment } from '@stripe/stripe-react-native';
import { useTranslation } from 'react-i18next';
import { useToast } from 'react-native-toast-notifications';
import { showErrorToast, showSuccessToast } from '../../config/Toast';

export default function CardSaveForm({ setupIntentClientSecret,onClose }) {
  const { t } = useTranslation();
  const { confirmPayment } = useConfirmPayment();
  const toast = useToast();

  const [cardDetails, setCardDetails] = useState({});
  const [loading, setLoading] = useState(false);

  const onSaveCard = async () => {
      
    if (!cardDetails.complete) {
      showErrorToast({
        toast,
        message: t('billing.card_required')
      });
      return;
    }
    setLoading(true);
    try {
      const { setupIntent, error } = await confirmSetupIntent(
        setupIntentClientSecret,
        {
          paymentMethodType: 'Card',
        }
      );

      if (error) {
         console.log("sfss",error.message)
         Alert.alert(error.message);
      } else if (setupIntent) {
           console.log("sfss",t('billing.card_saved_successfully'))
           Alert.alert( t('billing.card_saved_successfully'));
            onClose()
      }
    } catch (e) {
        console.log("sfss",e.message)
        Alert.alert(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {t('billing.enter_card_details')}
      </Text>

      <CardField
       postalCodeEnabled={false}
        placeholder={{
          number: t('billing.card_number'),
          expiration: t('billing.expiry_date'),
          cvc: t('billing.cvc'),
        }}
        style={styles.card}
       onCardChange={(details) => {
    console.log("cardDetails", details);
    setCardDetails(details);
  }}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={onSaveCard}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>
            {t('billing.save_card')}
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
}



const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  card: {
    height: 70,          // 🔥 IMPORTANT
    marginVertical: 16,  // 🔥 IMPORTANT
  },
  button: {
    backgroundColor: '#FF8719',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

