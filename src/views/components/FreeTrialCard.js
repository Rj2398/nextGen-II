import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";

const FreeTrialCard = ({ endDateText, onStartTrial ,day}) => {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>
          Welcome! Let's get you started 🎉
        </Text>

        <Text style={styles.subtitle}>
          Great news! Your {day}- free trial is ready. Simply add a payment
          method to begin exploring everything we have to offer. Don’t worry —
          you won’t be charged until{" "}
          <Text style={styles.boldText}>{endDateText}</Text>.
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={onStartTrial}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>Start My Free Trial</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default FreeTrialCard;
const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#4FD1C5", // green border
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1A202C",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: "#4A5568",
    lineHeight: 20,
    marginBottom: 16,
  },
  button: {
    backgroundColor: "#FF8719", // orange button
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
});