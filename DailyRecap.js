import React, { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Définition des catégories
const PRIORITIES = [
  { key: "URGENT_IMPORTANT", color: "#00e7ff", label: "Urgent & Important" },
  { key: "IMPORTANT_NON_URGENT", color: "#39ff14", label: "Important & Non urgent" },
  { key: "URGENT_NON_IMPORTANT", color: "#e600ff", label: "Urgent & Non important" },
  { key: "NON_URGENT_NON_IMPORTANT", color: "#a0a0a0", label: "Non urgent & Non important" },
];

export default function DailyRecap() {
  const [allTasks, setAllTasks] = useState([]);
  const [days, setDays] = useState([]);
  const [selectedDay, setSelectedDay] = useState(null);

  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem("tasks");
      if (saved) {
        const parsed = JSON.parse(saved);
        setAllTasks(parsed);
        // Extraire les jours uniques
        const daysUnique = [...new Set(parsed.map((t) => t.day))].sort((a, b) =>
          b.localeCompare(a)
        );
        setDays(daysUnique);
        // Par défaut : aujourd'hui si existant, sinon dernier jour trouvé
        const today = new Date().toISOString().substring(0, 10);
        setSelectedDay(daysUnique.includes(today) ? today : daysUnique[0]);
      }
    })();
  }, []);

  const tasksOfDay = allTasks.filter((t) => t.day === selectedDay);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Récapitulatif</Text>
      <ScrollView horizontal style={styles.daysRow}>
        {days.map((day) => (
          <TouchableOpacity
            key={day}
            style={[styles.dayBtn, selectedDay === day && styles.dayBtnSelected]}
            onPress={() => setSelectedDay(day)}
          >
            <Text style={[styles.dayBtnTxt, selectedDay === day && styles.dayBtnTxtSelected]}>
              {day}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <Text style={styles.dayTitle}>
        {selectedDay ? `Tâches du ${selectedDay}` : "Sélectionne une date"}
      </Text>
      {PRIORITIES.map((prio) => {
        const list = tasksOfDay.filter((t) => t.priority === prio.key);
        return (
          <View key={prio.key} style={styles.catSection}>
            <Text style={[styles.catTitle, { color: prio.color }]}>
              {prio.label} ({list.length})
            </Text>
            <FlatList
              data={list}
              keyExtractor={(item) => item.id}
              ListEmptyComponent={<Text style={styles.emptySmall}>Aucune</Text>}
              renderItem={({ item }) => (
                <View
                  style={[
                    styles.itemRecap,
                    { borderLeftColor: prio.color, backgroundColor: prio.color + "15" },
                    item.done && styles.fait,
                  ]}
                >
                  <Text style={styles.taskTxt}>
                    {item.text} {item.done ? "✔️" : ""}
                  </Text>
                </View>
              )}
            />
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000", padding: 18 },
  title: { color: "#fff", fontSize: 24, fontWeight: "bold", marginBottom: 8, alignSelf: "center" },
  daysRow: { flexDirection: "row", marginBottom: 8 },
  dayBtn: {
    paddingVertical: 7,
    paddingHorizontal: 15,
    backgroundColor: "#1a1a1a",
    borderRadius: 20,
    marginHorizontal: 3,
  },
  dayBtnSelected: { backgroundColor: "#00e7ff" },
  dayBtnTxt: { color: "#fff", fontWeight: "bold" },
  dayBtnTxtSelected: { color: "#000" },
  dayTitle: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 18,
    marginBottom: 3,
    alignSelf: "center",
  },
  catSection: { width: "100%", marginBottom: 12 },
  catTitle: { fontSize: 16, fontWeight: "bold", marginBottom: 2, marginTop: 5 },
  itemRecap: {
    width: "97%",
    padding: 10,
    borderRadius: 8,
    marginVertical: 2,
    backgroundColor: "#191919",
    borderLeftWidth: 6,
  },
  fait: { opacity: 0.5 },
  taskTxt: { color: "#fff", fontSize: 15 },
  emptySmall: { color: "#787", marginBottom: 2, textAlign: "center", fontStyle: "italic" },
});
