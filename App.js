import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View, Button, TouchableOpacity } from "react-native";
import React, { useEffect, useState } from "react";
import axios from "axios";
import RNPickerSelect from "react-native-picker-select";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

const API_URL = "http://10.237.172.225:8000/foodschedules";

export default function App() {
  const [currentSchedule, setCurrentSchedule] = useState(null);
  const [selectedDay, setSelectedDay] = useState(null);

  const fetchSchedules = async () => {
    try {
      const res = await axios.get(API_URL);
      if (res.data.length > 0) {
        const schedule = res.data[0];
        setCurrentSchedule(schedule);

        // Auto-select Day 1 only if nothing selected yet
        if (!selectedDay && schedule.daily_plans?.length > 0) {
          setSelectedDay(schedule.daily_plans[0].day);
        }
      } else {
        setCurrentSchedule(null);
        setSelectedDay(null);
      }
    } catch (err) {
      console.error("Error fetching schedules", err.message);
    }
  };

  const addDemoSchedule = async () => {
    try {
      const currentMonth = new Date().getMonth() + 1;
      await axios.post(`${API_URL}/`, null, {
        params: { month: currentMonth, season: "Sharad" },
      });
      fetchSchedules();
    } catch (err) {
      console.error("Error adding schedule", err.response?.data || err);
    }
  };

  const deleteSchedule = async (month) => {
    try {
      await axios.delete(`${API_URL}/${month}`);
      setCurrentSchedule(null);
      setSelectedDay(null);
      fetchSchedules();
    } catch (err) {
      console.error("Error deleting schedule", err.message);
    }
  };

  useEffect(() => {
    fetchSchedules();
  }, []);

  const dayOptions =
    currentSchedule?.daily_plans.map((plan) => ({
      label: `Day ${plan.day}`,
      value: plan.day,
    })) || [];

  const selectedDayPlan =
    currentSchedule?.daily_plans.find((plan) => plan.day === selectedDay) ||
    null;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
        <View style={styles.container}>
          <Text style={styles.heading}>🌿 Ayurvedic Monthly Food Schedule</Text>

          {currentSchedule ? (
            <View style={styles.card}>
              <Text style={styles.month}>
                Month: {currentSchedule.month} ({currentSchedule.season})
              </Text>

              {dayOptions.length > 0 && (
                <View style={styles.dropdownContainer}>
                  <RNPickerSelect
                    onValueChange={(value) => setSelectedDay(value)}
                    items={dayOptions}
                    value={selectedDay}
                    placeholder={{ label: "Select a day...", value: null }}
                    style={{
                      inputIOS: styles.dropdown,
                      inputAndroid: styles.dropdown,
                    }}
                  />
                </View>
              )}

              {selectedDayPlan ? (
                <View style={styles.dayCard}>
                  <Text style={styles.dayTitle}>
                    📅 Day {selectedDayPlan.day}
                  </Text>
                  {selectedDayPlan.meals.map((meal, idx) => (
                    <Text key={idx} style={styles.meal}>
                      🍽️ {meal}
                    </Text>
                  ))}
                  {selectedDayPlan.tips.map((tip, idx) => (
                    <Text key={`tip-${idx}`} style={styles.tip}>
                      💡 {tip}
                    </Text>
                  ))}
                </View>
              ) : (
                <Text style={styles.hint}>
                  Please select a day to view meals & tips
                </Text>
              )}

              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => deleteSchedule(currentSchedule.month)}
              >
                <Text style={styles.delete}>🗑 Delete Schedule</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <Text style={styles.noData}>
              No schedules yet. Tap “Add Demo Schedule”.
            </Text>
          )}

          <Button title="➕ Add Demo Schedule" onPress={addDemoSchedule} />
          <StatusBar style="auto" />
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 16,
    paddingTop: 40,
  },
  heading: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 16,
    color: "#1C3B2D",
  },
  card: {
    backgroundColor: "#F7F7F7",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  month: {
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 12,
    color: "#344E41",
  },
  dropdownContainer: {
    borderWidth: 1,
    borderColor: "#B5C9B8",
    borderRadius: 8,
    marginBottom: 12,
    backgroundColor: "#fff",
  },
  dropdown: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontSize: 16,
    color: "#2C5F2D",
  },
  dayCard: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#D8E3D5",
    marginTop: 8,
  },
  dayTitle: {
    fontWeight: "bold",
    marginBottom: 6,
    fontSize: 16,
    color: "#1C3B2D",
  },
  meal: { fontSize: 15, marginBottom: 2 },
  tip: { color: "#007B83", marginTop: 2 },
  deleteButton: { marginTop: 12 },
  delete: { color: "red", textAlign: "center" },
  noData: { textAlign: "center", marginVertical: 16 },
  hint: { textAlign: "center", marginTop: 12, color: "#777" },
});
