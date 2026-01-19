import React from "react";
import { useTranslation } from "react-i18next";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from "react-native";
const { width } = Dimensions.get("window");

const CancelSubscriptionModal = ({ visible, onConfirm, onCancel }) => {
  const { t } = useTranslation();
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          {/* Warning Icon */}
          <View style={styles.iconContainer}>
            <Text style={styles.warningIcon}>⚠️</Text>
          </View>

          {/* Title */}
          <Text style={styles.title}>
            {t("billing.cancel_subscription_title")}
          </Text>

          {/* Description */}
          <Text style={styles.description}>
            {t("billing.cancel_subscription_description")}
          </Text>
          <Text style={styles.descriptiontwo}>
            {t("billing.resubscribe_anytime")}
          </Text>
          {/* Buttons */}
          <TouchableOpacity style={styles.confirmButton} onPress={onConfirm}>
            <Text style={styles.confirmText}>
              {t("billing.confirm_cancellation")}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
            <Text style={styles.cancelText}> {t("billing.keep_my_plan")}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default CancelSubscriptionModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: width * 0.85,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#FFF3E0",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  warningIcon: {
    fontSize: 26,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 10,
    color: "#3D3A3A",
    textAlign: "center",
  },
  description: {
    fontSize: 14,
    color: "#484848",
    textAlign: "center",
    marginBottom: 20,
  },
  descriptiontwo: {
    fontSize: 13,
    color: "#5A5A5A",
    textAlign: "center",
    marginBottom: 20,
  },
  boldText: {
    fontWeight: "600",
    color: "#000",
  },
  confirmButton: {
    width: "100%",
    backgroundColor: "#E53935",
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  confirmText: {
    color: "#FFFFFF",
    fontWeight: "600",
    textAlign: "center",
  },
  cancelButton: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#FF7A00",
    paddingVertical: 12,
    borderRadius: 8,
  },
  cancelText: {
    color: "#FF7A00",
    fontWeight: "600",
    textAlign: "center",
  },
});
