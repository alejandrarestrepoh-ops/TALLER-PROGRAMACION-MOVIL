import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Image, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { collection, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import CameraModal from './CameraModal';

export default function SavedPhotosComponent() {
  const [prendas, setPrendas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPrenda, setSelectedPrenda] = useState(null);
  const [showCamera, setShowCamera] = useState(false);

  // Escuchar cambios en tiempo real en la colección 'prendas'
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'prendas'),
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setPrendas(data);
        setLoading(false);
      },
      (error) => {
        console.error('Error cargando prendas:', error);
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  // Tomar foto nueva para una prenda
  const handlePhotoTaken = async (uri) => {
    if (selectedPrenda) {
      try {
        await updateDoc(doc(db, 'prendas', selectedPrenda.id), {
          imageBase64: uri,
          updatedAt: new Date(),
        });
        Alert.alert('Éxito', 'Foto actualizada correctamente');
      } catch (error) {
        console.error('Error al actualizar foto:', error);
        Alert.alert('Error', 'No se pudo actualizar la foto');
      }
      setSelectedPrenda(null);
    }
    setShowCamera(false);
  };

  // Eliminar solo la foto (dejar el campo imageBase64 en null)
  const deletePhoto = async (prendaId) => {
    Alert.alert(
      'Eliminar foto',
      '¿Seguro que deseas eliminar la foto de esta prenda?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await updateDoc(doc(db, 'prendas', prendaId), {
                imageBase64: null,
                updatedAt: new Date(),
              });
              Alert.alert('Éxito', 'Foto eliminada');
            } catch (error) {
              console.error('Error al eliminar foto:', error);
              Alert.alert('Error', 'No se pudo eliminar la foto');
            }
          },
        },
      ]
    );
  };

  // Abrir cámara para cambiar la foto
  const changePhoto = (prenda) => {
    setSelectedPrenda(prenda);
    setShowCamera(true);
  };

  // Filtrar prendas que tienen foto
  const prendasConFoto = prendas.filter(p => p.imageBase64);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.message}>Cargando prendas...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Fotos de prendas</Text>
      <FlatList
        data={prendasConFoto}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Image source={{ uri: item.imageBase64 }} style={styles.image} />
            <Text style={styles.prendaNombre}>{item.nombre}</Text>
            <Text style={styles.detailText}>Talla: {item.talla} - Color: {item.color}</Text>
            <View style={styles.buttonContainer}>
              <TouchableOpacity style={styles.changeButton} onPress={() => changePhoto(item)}>
                <Text style={styles.buttonText}>Cambiar foto</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.deleteButton} onPress={() => deletePhoto(item.id)}>
                <Text style={styles.buttonText}>Eliminar foto</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.message}>No hay prendas con foto</Text>}
      />
      <CameraModal
        visible={showCamera}
        onClose={() => setShowCamera(false)}
        onPhotoTaken={handlePhotoTaken}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  card: {
    marginBottom: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 12,
    backgroundColor: '#f9f9f9',
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 10,
  },
  prendaNombre: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  detailText: {
    fontSize: 14,
    color: '#555',
    marginBottom: 8,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  changeButton: {
    backgroundColor: '#2196F3',
    padding: 10,
    borderRadius: 8,
    flex: 1,
    marginRight: 8,
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#dc2626',
    padding: 10,
    borderRadius: 8,
    flex: 1,
    marginLeft: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  message: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
    color: '#888',
  },
});