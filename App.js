import React, { useState, useEffect } from "react";
import {View,Text,TextInput,TouchableOpacity,FlatList,StyleSheet,Alert,SafeAreaView,KeyboardAvoidingView,Platform,} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ANOTACOES_KEY = "anotacoes_do_app";

export default function App() {
  const [anotacao, setAnotacao] = useState("");
  const [listaAnotacoes, setListaAnotacoes] = useState([]);
  const [editandoId, setEditandoId] = useState(null);

  useEffect(() => {
    carregarAnotacoes();
  }, []);

  const salvarAnotacao = async () => {
    if (!anotacao.trim()) {
      Alert.alert("Erro", "A anotação não pode estar vazia.");
      return;
    }

    try {
      const data = await AsyncStorage.getItem(ANOTACOES_KEY);
      let anotacoes = data ? JSON.parse(data) : [];

      if (editandoId) {
        anotacoes = anotacoes.map((item) =>
          item.id === editandoId ? { ...item, texto: anotacao } : item
        );
        setEditandoId(null);
        Alert.alert("Sucesso", "Anotação editada!");
      } else {
        const novaAnotacao = {
          id: new Date().getTime(),
          texto: anotacao,
          data: new Date().toLocaleString(),
        };
        anotacoes.push(novaAnotacao);
        Alert.alert("Sucesso", "Anotação salva!");
      }

      await AsyncStorage.setItem(ANOTACOES_KEY, JSON.stringify(anotacoes));
      setAnotacao("");
      setListaAnotacoes(anotacoes);
    } catch (e) {
      console.error(e);
      Alert.alert("Erro", "Não foi possível salvar a anotação.");
    }
  };

  const carregarAnotacoes = async () => {
    try {
      const data = await AsyncStorage.getItem(ANOTACOES_KEY);
      setListaAnotacoes(data ? JSON.parse(data) : []);
    } catch (e) {
      console.error(e);
      setListaAnotacoes([]);
    }
  };

  const excluirAnotacao = async (id) => {
    try {
      const novasAnotacoes = listaAnotacoes.filter((item) => item.id !== id);
      await AsyncStorage.setItem(ANOTACOES_KEY, JSON.stringify(novasAnotacoes));
      setListaAnotacoes(novasAnotacoes);

      if (editandoId === id) {
        setEditandoId(null);
        setAnotacao("");
      }
    } catch (e) {
      console.error(e);
      Alert.alert("Erro", "Não foi possível excluir a anotação.");
    }
  };

  const editarAnotacao = (item) => {
    setAnotacao(item.texto);
    setEditandoId(item.id);
  };

  const renderItem = ({ item }) => (
    <View style={styles.item}>
      <Text style={styles.itemData}>{item.data}</Text>
      <Text style={styles.itemTexto}>{item.texto}</Text>

      <View style={styles.itemBotoes}>
        <TouchableOpacity onPress={() => editarAnotacao(item)} style={styles.botaoEditar}>
          <Text style={styles.textoBotao}> Editar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => excluirAnotacao(item.id)}
          style={styles.botaoExcluir}
        >
          <Text style={styles.textoBotao}> Excluir</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.contentContainer}
      >
        <Text style={styles.titulo}> Meu App de Anotações</Text>
        <Text style={styles.contador}>Total de anotações: {listaAnotacoes.length}</Text>
        <TextInput
          style={styles.input}
          placeholder="Escreva sua anotação..."
          placeholderTextColor="#999"
          value={anotacao}
          onChangeText={setAnotacao}
          multiline
        />
        <View style={styles.botoes}>
          <TouchableOpacity
            style={[styles.botaoSalvar, editandoId && styles.botaoSalvarEditando]}
            onPress={salvarAnotacao}
          >
            <Text style={styles.textoBotaoSalvar}>
              {editandoId ? "Salvar Alteração" : "Salvar Anotação"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.botaoCarregar} onPress={carregarAnotacoes}>
            <Text style={styles.textoBotaoCarregar}>Carregar Anotações</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.subtitulo}>Anotações Salvas</Text>
        <FlatList
          data={listaAnotacoes}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          style={styles.lista}
          contentContainerStyle={styles.listaContent}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f0f4f7",
  },
  contentContainer: {
    flex: 1,
    padding: 20,
  },
  titulo: {
    fontSize: 28,
    fontWeight: "800",
    marginBottom: 5,
    textAlign: "center",
    color: "#2c3e50",
  },
  contador: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 20,
    color: "#7f8c8d",
  },
  subtitulo: {
    fontSize: 20,
    fontWeight: "700",
    marginTop: 20,
    marginBottom: 10,
    color: "#34495e",
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e0e7eb",
    borderRadius: 12,
    padding: 15,
    minHeight: 100,
    marginBottom: 15,
    fontSize: 16,
    color: "#34495e",
    textAlignVertical: "top",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  botoes: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  botaoSalvar: {
    backgroundColor: "#3498db",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    flex: 1,
    marginRight: 10,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  botaoSalvarEditando: {
    backgroundColor: "#2ecc71",
  },
  botaoCarregar: {
    backgroundColor: "#ecf0f1",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    flex: 1,
    marginLeft: 10,
    alignItems: "center",
    borderColor: "#bdc3c7",
    borderWidth: 1,
  },
  textoBotaoSalvar: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  textoBotaoCarregar: {
    color: "#34495e",
    fontWeight: "600",
    fontSize: 16,
  },
  lista: {
    flex: 1,
  },
  listaContent: {
    paddingBottom: 20,
  },
  item: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  itemData: {
    fontSize: 12,
    color: "#95a5a6",
    marginBottom: 8,
  },
  itemTexto: {
    fontSize: 16,
    color: "#34495e",
    marginBottom: 15,
    lineHeight: 22,
  },
  itemBotoes: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  botaoEditar: {
    backgroundColor: "#3498db",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginRight: 10,
  },
  botaoExcluir: {
    backgroundColor: "#e74c3c",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  textoBotao: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
});