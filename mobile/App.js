import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, TextInput, TouchableOpacity, 
  FlatList, SafeAreaView, Alert 
} from 'react-native';
import api from './src/services/api';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [taskTitle, setTaskTitle] = useState('');
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  
  const [searchText, setSearchText] = useState(''); 

  const loadTasks = async () => {
    try {
      const response = await api.get('/tasks');
      setTasks(response.data);
    } catch (error) {
      console.log("Erro ao conectar com o servidor");
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleSave = async () => {
    if (taskTitle.trim() === '') {
      setErrorMessage('Por favor, digite o nome da tarefa!');
      return; 
    }
    
    setErrorMessage('');

    try {
      if (editingTaskId) {
        await api.put(`/tasks/${editingTaskId}`, { title: taskTitle });
        setEditingTaskId(null);
      } else {
        await api.post('/tasks', { title: taskTitle });
      }
      
      setTaskTitle('');
      loadTasks();
    } catch (error) {
      setErrorMessage('Ocorreu um problema ao salvar a tarefa.');
    }
  };

  const handleEdit = (task) => {
    setTaskTitle(task.title);
    setEditingTaskId(task.id);
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      loadTasks();
    } catch (error) {
      alert("Erro ao excluir tarefa");
    }
  };

  const filteredTasks = tasks.filter(task => 
    task.title.toLowerCase().includes(searchText.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Minhas Tarefas</Text>

      <TextInput
        style={styles.searchInput}
        placeholder="Pesquisar tarefas..."
        value={searchText}
        onChangeText={setSearchText}
      />

      <View style={styles.inputArea}>
          <TextInput
            style={styles.input}
            placeholder={editingTaskId ? "Editando tarefa..." : "Adicionar nova tarefa..."}
            placeholderTextColor="#9CA3AF"
            value={taskTitle}
            onChangeText={(text) => {
              setTaskTitle(text);
              setErrorMessage('');
            }}
          />
          <TouchableOpacity 
            style={[styles.saveButton, editingTaskId ? styles.editModeBtn : null]} 
            onPress={handleSave}
            activeOpacity={0.8}
          >
            <Text style={styles.saveButtonText}>
              {editingTaskId ? '✔' : '+'}
            </Text>
          </TouchableOpacity>
        </View>

        {errorMessage !== '' && (
          <Text style={styles.errorText}>{errorMessage}</Text>
        )}

      <FlatList
        data={filteredTasks}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.taskCard}>
            <Text style={styles.taskText}>{item.title}</Text>
            
            <View style={styles.actions}>
              <TouchableOpacity onPress={() => handleEdit(item)} style={{ marginRight: 15 }}>
                <Text style={styles.editText}>Editar</Text>
              </TouchableOpacity>
              
              <TouchableOpacity onPress={() => handleDelete(item.id)}>
                <Text style={styles.deleteText}>Excluir</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Nenhuma tarefa encontrada.</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 20, paddingTop: 60 },
  header: { fontSize: 28, fontWeight: 'bold', color: '#333', marginBottom: 20 },
  
  searchInput: {
    height: 45, backgroundColor: '#f0f0f0', borderRadius: 8, 
    paddingHorizontal: 15, marginBottom: 20, borderWidth: 1, borderColor: '#ddd'
  },
  
  inputArea: { flexDirection: 'row', marginBottom: 20 },
  input: { 
    flex: 1, height: 50, backgroundColor: '#EEE', 
    borderRadius: 8, paddingHorizontal: 15 
  },
  saveButton: { 
    width: 50, height: 50, backgroundColor: '#007AFF', 
    marginLeft: 10, borderRadius: 8, justifyContent: 'center', alignItems: 'center' 
  },
  editModeBtn: { backgroundColor: '#34C759' },
  saveButtonText: { color: '#FFF', fontSize: 24, fontWeight: 'bold' },
  taskCard: { 
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#f9f9f9', padding: 15, borderRadius: 8, marginBottom: 10,
    borderWidth: 1, borderColor: '#eee'
  },
  taskText: { fontSize: 16, color: '#444', flex: 1 },
  actions: { flexDirection: 'row' },
  editText: { color: '#007AFF', fontWeight: '600' },
  deleteText: { color: '#FF3B30', fontWeight: '600' },
  emptyText: { textAlign: 'center', color: '#888', marginTop: 20 },
  errorText: { color: '#DC2626', marginBottom: 20, marginTop: -20, marginLeft: 5, fontWeight: '600', fontSize: 14 },
});