import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Modal,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
} from "react-native";
import FontAwesome from "react-native-vector-icons/FontAwesome";

const CardPopup = ({
  visible,
  onClose,
  cards,
  onSelect,
  onSetDefault,
  ondelete,
}) => {
  const { t } = useTranslation();
  const [menuCardId, setMenuCardId] = useState(null);
  const getIconName = (brand) => {
    switch (brand) {
      case "visa":
        return "cc-visa";
      case "mastercard":
        return "cc-mastercard";
      case "amex":
        return "cc-amex";
      default:
        return "credit-card";
    }
  };
  const showCardAlert = (item) => {
    Alert.alert(
      t("billing.select_action"),
      "",
      [
        {
          text: t("billing.set_default"),
          onPress: () => {
            onSetDefault(item);
            onClose();
          },
        },
        {
          text: t("billing.delete"),
          style: "destructive",
          onPress: () => {
            ondelete(item);
            onClose();
          },
        },
        {
          text: t("common.cancel"),
          style: "cancel",
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>{t("billing.select_card")}</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.close}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Card List */}
          <FlatList
            data={cards}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <>
                <TouchableOpacity style={styles.cardRow}>
                  <FontAwesome name={getIconName(item.brand)} size={31} />

                  <View style={styles.cardInfo}>
                    <Text style={styles.cardText}>
                      {"**** ****"} {item.last4}
                    </Text>
                    <Text style={styles.expiry}>
                      {t("billing.expires")} {item.expiryMonth}/
                      {item.expiryYear}
                    </Text>
                  </View>

                  {/* DEFAULT badge – untouched */}
                  {item.isDefault && (
                    <View style={styles.defaultBadge}>
                      <Text style={styles.defaultText}>
                        {t("billing.default")}
                      </Text>
                    </View>
                  )}

                  {/* 3-dot sirf non-default */}
                  {!item.isDefault && (
                    <TouchableOpacity onPress={() => showCardAlert(item)}>
                      <FontAwesome name="ellipsis-v" size={20} />
                    </TouchableOpacity>
                  )}
                </TouchableOpacity>
              </>
            )}
          />
        </View>
      </View>
    </Modal>
  );
};

export default CardPopup;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  container: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
    maxHeight: "70%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
  },
  close: {
    fontSize: 18,
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderColor: "#ddd",
  },
  icon: {
    width: 40,
    height: 25,
    marginRight: 12,
  },
  cardInfo: {
    flex: 1,
    marginStart: 10,
  },
  cardText: {
    fontSize: 16,
    fontWeight: "500",
  },
  expiry: {
    fontSize: 12,
    color: "#666",
  },
  defaultBadge: {
    backgroundColor: "#e6f7ee",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  defaultText: {
    fontSize: 12,
    color: "#0a8f5b",
    fontWeight: "600",
  },
});
