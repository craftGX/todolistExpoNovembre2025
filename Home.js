import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Keyboard,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Dictionnaire des priorités, couleurs et libellés
const PRIORITIES = [
  { key: "URGENT_IMPORTANT", color: "#00e7ff", label: "Urgent & Important" },
  { key: "IMPORTANT_NON_URGENT", color: "#39ff14", label: "Important & Non urgent" },
  { key: "URGENT_NON_IMPORTANT", color: "#e600ff", label: "Urgent & Non important" },
  { key: "NON_URGENT_NON_IMPORTANT", color: "#a0a0a0", label: "Non urgent & Non important" },
];

export default function Home({ navigation }) {
  const [tasks, setTasks] = useState([]);
  const [input, setInput] = useState("");
  // Par défaut : Urgent & Important
  const [priority, setPriority] = useState(PRIORITIES[0].key);

  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem("tasks");
      if (saved) setTasks(JSON.parse(saved));
    })();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  const addTask = () => {
    if (!input.trim()) return;
    const newTask = {
      id: Date.now().toString(),
      text: input,
      priority,
      done: false,
      day: new Date().toISOString().substring(0, 10),
    };
    setTasks([newTask, ...tasks]);
    setInput("");
    Keyboard.dismiss();
  };

  const toggleDone = (id) =>
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const removeTask = (id) => setTasks(tasks.filter((t) => t.id !== id));

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Fluo Fokus</Text>
      <TextInput
        style={styles.input}
        placeholder="Ajouter une tâche..."
        placeholderTextColor="#777"
        value={input}
        onChangeText={setInput}
      />
      <Text style={styles.label}>Choisir la priorité :</Text>
      <View style={styles.prioRow}>
        {PRIORITIES.map((prio) => (
          <TouchableOpacity
            key={prio.key}
            style={[
              styles.prioBtn,
              { borderColor: prio.color },
              priority === prio.key && { backgroundColor: prio.color + "44" },
            ]}
            onPress={() => setPriority(prio.key)}
          >
            <Text style={[styles.prioTxt, { color: prio.color }]}>{prio.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TouchableOpacity
        style={[
          styles.addBtn,
          { backgroundColor: PRIORITIES.find((p) => p.key === priority).color },
        ]}
        onPress={addTask}
      >
        <Text style={styles.addBtnTxt}>Ajouter</Text>
      </TouchableOpacity>
      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.emptyMsg}>Aucune tâche</Text>}
        renderItem={({ item }) => {
          const prio = PRIORITIES.find((p) => p.key === item.priority);
          return (
            <View
              style={[
                styles.taskItem,
                { borderLeftColor: prio.color, backgroundColor: prio.color + "15" },
                item.done && styles.fait,
              ]}
            >
              <TouchableOpacity onPress={() => toggleDone(item.id)} style={{ flex: 1 }}>
                <Text style={styles.taskText}>
                  {item.done ? "✔️ " : ""}
                  {item.text}
                </Text>
                <Text style={[styles.catText, { color: prio.color }]}>{prio.label}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => removeTask(item.id)}>
                <Text style={styles.supprBtn}>🗑️</Text>
              </TouchableOpacity>
            </View>
          );
        }}
      />
      <TouchableOpacity
        style={styles.recapBtn}
        onPress={() => navigation.navigate("Récapitulatif")}
      >
        <Text style={styles.recapBtnTxt}>📆 Récapitulatif</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#000",
    flex: 1,
    padding: 18,
    paddingTop: 38,
    alignItems: "center",
  },
  title: { color: "#00e7ff", fontWeight: "bold", fontSize: 33, marginBottom: 14 },
  input: {
    borderColor: "#333",
    borderWidth: 2,
    borderRadius: 9,
    padding: 10,
    color: "#fff",
    width: "97%",
    fontSize: 18,
    marginBottom: 5,
    backgroundColor: "#111",
  },
  label: {
    color: "#fff",
    fontSize: 16,
    marginTop: 3,
    marginBottom: 3,
    alignSelf: "flex-start",
    marginLeft: 4,
  },
  prioRow: { flexDirection: "column", width: "100%", marginBottom: 10 },
  prioBtn: {
    borderWidth: 2,
    borderRadius: 16,
    padding: 8,
    marginVertical: 5,
    justifyContent: "center",
  },
  prioTxt: { textAlign: "center", fontWeight: "bold", fontSize: 16 },
  addBtn: { padding: 13, borderRadius: 15, width: "100%", marginBottom: 20, marginTop: 6 },
  addBtnTxt: { color: "#000", fontWeight: "bold", fontSize: 19, textAlign: "center" },
  taskItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginVertical: 5,
    padding: 13,
    borderRadius: 12,
    width: "99%",
    borderLeftWidth: 7,
  },
  fait: { opacity: 0.5 },
  taskText: { color: "#fff", fontSize: 17 },
  catText: { fontSize: 12, marginTop: 8 },
  supprBtn: { fontSize: 20, color: "#fff", marginLeft: 10 },
  recapBtn: { marginTop: 8, width: "70%", backgroundColor: "#fff", borderRadius: 10, padding: 11 },
  recapBtnTxt: { color: "#00e7ff", fontWeight: "bold", textAlign: "center", fontSize: 16 },
  emptyMsg: {
    color: "#888",
    marginTop: 18,
    fontStyle: "italic",
    textAlign: "center",
    fontSize: 15,
  },
});
