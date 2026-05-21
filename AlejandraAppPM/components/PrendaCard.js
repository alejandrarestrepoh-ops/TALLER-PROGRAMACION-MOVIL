import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';

const PrendaCard = ({ prenda, onDelete, onEdit }) => {
  const imageUri = typeof prenda.imagen === 'string' && prenda.imagen.trim() ? prenda.imagen : null;

  return (
    <View style={styles.card}>
      {/* Icono / Imagen */}
    <View style={styles.imageContainer}>
       {prenda.imageBase64 ? (
         <Image source={{ uri: prenda.imageBase64 }} style={styles.image} />
      ) : (
         <Text style={styles.icon}>👕</Text>
     )}
    </View>

      {/* Información */}
      <View style={styles.infoContainer}>
        <Text style={styles.nombre}>{prenda.nombre}</Text>
        
        <View style={styles.details}>
          <Text style={styles.detailText}>
            Talla: <Text style={styles.bold}>{prenda.talla}</Text>
          </Text>
          <Text style={styles.detailText}>
            Color: <Text style={styles.bold}>{prenda.color}</Text>
          </Text>
        </View>

        <Text style={styles.precio}>
          ${prenda.precio?.toLocaleString() || '0'}
        </Text>

        {prenda.disponible !== false && (
          <Text style={styles.disponible}>● Disponible</Text>
        )}
      </View>

      {/* Acciones */}
      <View style={styles.actions}>
        <TouchableOpacity
           style={[styles.actionButton, styles.editButton]}
           onPress={() => onEdit(prenda)}
        >
          <Text style={styles.buttonText}>Editar</Text>
        </TouchableOpacity>
        <TouchableOpacity
           style={[styles.actionButton, styles.deleteButton]}
           onPress={() => onDelete(prenda.id)}
        >
          <Text style={styles.buttonText}>Eliminar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
imageContainer: {
  width: 90,
  height: 90,
  borderRadius: 12,
  overflow: 'hidden',
  marginRight: 16,
  backgroundColor: '#f0f0f0',
},
image: {
  width: '100%',
  height: '100%',
  resizeMode: 'cover',
},
  icon: {
    fontSize: 40,
  },
  infoContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  nombre: {
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  details: { marginBottom: 6 },
  detailText: {
    fontSize: 14,
    color: '#555',
  },
  bold: { fontWeight: '600' },
  precio: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#28a745',
    marginVertical: 4,
  },
  disponible: {
    color: '#28a745',
    fontWeight: '600',
  },
  actions: {
    justifyContent: 'center',
    gap: 8,
  },
  actionButton: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 6,
    alignItems: 'center',
  },
  editButton: { backgroundColor: '#2196F3' },
  deleteButton: { backgroundColor: '#ff4757' },
  buttonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default PrendaCard;