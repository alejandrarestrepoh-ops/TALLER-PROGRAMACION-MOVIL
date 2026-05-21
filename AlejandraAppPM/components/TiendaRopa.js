import React, { useState, useEffect, useMemo } from 'react';
import { 
  View, Text, TextInput, ScrollView, StyleSheet, TouchableOpacity, 
  ActivityIndicator, Alert, Image, KeyboardAvoidingView 
} from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../contexts/AuthContext';
import { collection, onSnapshot, addDoc, serverTimestamp, query, orderBy, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';
import CameraModal from './CameraModal';
import PrendaCard from './PrendaCard';
import SavedPhotosComponent from './SavedPhotosComponent';
import MapComponent from './MapComponent';
import { MaterialIcons } from '@expo/vector-icons';

const Tab = createBottomTabNavigator();

const TiendaRopa = () => {
  const { user, logout } = useAuth();
  const navigation = useNavigation();

  const [busqueda, setBusqueda] = useState('');
  const [prendasData, setPrendasData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [showCamera, setShowCamera] = useState(false);

  // Estados individuales (como quiere la profesora)
  const [nombre, setNombre] = useState('');
  const [talla, setTalla] = useState('');
  const [color, setColor] = useState('');
  const [precio, setPrecio] = useState('');
  const [imagen, setImagen] = useState(null);

  // Función para manejar la foto
  const handlePhotoTaken = (uri) => {
    setImagen(uri);
  };

  // 1. ESCUCHA EN TIEMPO REAL
  useEffect(() => {
    const q = query(collection(db, 'prendas'), orderBy('createdAt', 'desc'));
    
    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setPrendasData(data);
      setLoading(false);
    }, (err) => {
      console.error('Error Firestore:', err);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  // 2. BUSCADOR
  const prendasFiltradas = useMemo(() => {
    const term = busqueda.toLowerCase().trim();
    if (!term) return prendasData;
    return prendasData.filter((p) =>
      p.nombre?.toLowerCase().includes(term) ||
      p.color?.toLowerCase().includes(term) ||
      p.talla?.toLowerCase().includes(term)
    );
  }, [busqueda, prendasData]);

  // 3. AGREGAR / ACTUALIZAR PRENDA
  const manejarEnvio = async () => {
    if (!nombre.trim() || !talla.trim() || !color.trim() || !precio) {
      Alert.alert('Error', 'Todos los campos son obligatorios.');
      return;
    }

    try {
      if (editingId) {
        await updateDoc(doc(db, 'prendas', editingId), {
          nombre: nombre.trim(),
          talla: talla.trim().toUpperCase(),
          color: color.trim().toLowerCase(),
          precio: parseInt(precio, 10),
          imageBase64: imagen || null,
          updatedAt: serverTimestamp(),
        });
        setEditingId(null);
        Alert.alert('Éxito', 'Prenda actualizada correctamente.');
      } else {
        await addDoc(collection(db, 'prendas'), {
          nombre: nombre.trim(),
          talla: talla.trim().toUpperCase(),
          color: color.trim().toLowerCase(),
          precio: parseInt(precio, 10),
          imageBase64: imagen || null,
          disponible: true,
          createdAt: serverTimestamp(),
        });
        Alert.alert('Éxito', 'Prenda añadida al inventario.');
      }

      // Limpiar campos
      setNombre('');
      setTalla('');
      setColor('');
      setPrecio('');
      setImagen(null);
    } catch (e) {
      console.error(e);
      Alert.alert('Error', 'Hubo un problema al guardar.');
    }
  };

  // 4. ELIMINAR
  const eliminarPrenda = (id) => {
    Alert.alert('Eliminar', '¿Seguro que deseas borrar esta prenda?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteDoc(doc(db, 'prendas', id));
          } catch (e) {
            Alert.alert('Error', 'No se pudo eliminar la prenda.');
          }
        },
      },
    ]);
  };

  // 5. PREPARAR EDICIÓN
  const prepararEdicion = (prenda) => {
  setEditingId(prenda.id);
  setNombre(prenda.nombre || '');
  setTalla(prenda.talla || '');
  setColor(prenda.color || '');
  setPrecio(prenda.precio?.toString() || '');
  setImagen(prenda.imageBase64 || null);
  
  navigation.navigate('MainApp', { screen: 'Registro' });
};

  const handleLogout = async () => {
    Alert.alert(
      "Cerrar Sesión",
      "¿Estás seguro de que deseas cerrar sesión?",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Cerrar Sesión", style: "destructive", onPress: () => logout() }
      ]
    );
  };

  // ==================== PANTALLAS ====================

  const RegistroScreen = () => (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <Text style={styles.titulo}>{editingId ? 'Editando Prenda' : 'Nueva Prenda'}</Text>
        
        <View style={styles.formContainer}>
          <Text style={styles.labelForm}>
            {editingId ? 'Modifica los datos de la prenda' : 'Ingresa los datos de la nueva prenda'}
          </Text>

          <TouchableOpacity style={styles.cameraButton} onPress={() => setShowCamera(true)}>
            <Text style={styles.cameraButtonText}>
              {imagen ? '📸 Cambiar Foto' : '📸 Tomar Foto del Producto'}
            </Text>
          </TouchableOpacity>

          {imagen && <Image source={{ uri: imagen }} style={styles.previewImage} />}

          <TextInput
            style={styles.input}
            placeholder="Nombre de la prenda"
            value={nombre}
            onChangeText={setNombre}           // ← Como quiere la profesora
          />
          <View style={styles.row}>
            <TextInput
              style={[styles.input, { flex: 1, marginRight: 6 }]}
              placeholder="Talla"
              value={talla}
              onChangeText={setTalla}          // ← Como quiere la profesora
            />
            <TextInput
              style={[styles.input, { flex: 1, marginLeft: 6 }]}
              placeholder="Color"
              value={color}
              onChangeText={setColor}          // ← Como quiere la profesora
            />
          </View>
          <TextInput
            style={styles.input}
            placeholder="Precio ($)"
            keyboardType="numeric"
            value={precio}
            onChangeText={setPrecio}           // ← Como quiere la profesora
          />

          <TouchableOpacity
            style={[styles.botonPrincipal, editingId && styles.botonEditar]}
            onPress={manejarEnvio}
          >
            <Text style={styles.textoBoton}>
              {editingId ? 'GUARDAR CAMBIOS' : 'AÑADIR PRENDA'}
            </Text>
          </TouchableOpacity>

          {editingId && (
            <TouchableOpacity onPress={() => {
              setEditingId(null);
              setNombre(''); setTalla(''); setColor(''); setPrecio(''); setImagen(null);
            }}>
              <Text style={styles.cancelarTexto}>Cancelar</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

     <CameraModal
      visible={showCamera}
      onClose={() => setShowCamera(false)}
      onPhotoTaken={handlePhotoTaken}
/>
    </KeyboardAvoidingView>
  );

  // ... (InventarioScreen y SettingsScreen se mantienen igual)

  const InventarioScreen = () => (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <Text style={styles.titulo}>Inventario</Text>
      <TextInput
        style={styles.buscador}
        placeholder="🔍 Buscar por nombre, color o talla..."
        value={busqueda}
        onChangeText={setBusqueda}
      />

      <View style={styles.lista}>
        {prendasFiltradas.length > 0 ? (
          prendasFiltradas.map((prenda) => (
            <PrendaCard
              key={prenda.id}
              prenda={prenda}
              onDelete={() => eliminarPrenda(prenda.id)}
              onEdit={() => prepararEdicion(prenda)}
            />
          ))
        ) : (
          <Text style={styles.noResultados}>
            {busqueda ? 'No se encontraron resultados' : 'Aún no hay prendas registradas'}
          </Text>
        )}
      </View>
    </ScrollView>
  );

  const SettingsScreen = () => (
    <View style={styles.settingsContainer}>
      <Text style={styles.titulo}>Mi Cuenta</Text>
      <View style={styles.userInfo}>
        <Text style={styles.label}>Correo electrónico</Text>
        <Text style={styles.userEmail}>{user?.email}</Text>
      </View>
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Cerrar Sesión</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#000" /></View>;
  }

 return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size }) => {
          const iconMap = {
            Registro: 'add-circle',
            Inventario: 'list',
            Fotos: 'photo-camera',
            Settings: 'person',
            Mapa: 'map',
          };
          const iconName = iconMap[route.name] || 'help';
          return <MaterialIcons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#8E8E93',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
          borderTopWidth: 1,
          borderTopColor: '#E5E5EA',
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
      })}
    >
      <Tab.Screen name="Registro" component={RegistroScreen} options={{ tabBarLabel: 'Nueva' }} />
      <Tab.Screen name="Inventario" component={InventarioScreen} options={{ tabBarLabel: 'Inventario' }} />
      <Tab.Screen name="Fotos" component={SavedPhotosComponent} options={{ tabBarLabel: 'Fotos' }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ tabBarLabel: 'Cuenta' }} />
      <Tab.Screen name="Mapa" component={MapComponent} options={{ tabBarLabel: 'Mapa' }} />
    </Tab.Navigator>
  );
};

// Estilos (agrega los que faltan)
const styles = StyleSheet.create({
  container: 
  { 
    flex: 1, 
    backgroundColor: '#f8f9fa' 
  },
  scrollContent: 
  { 
    paddingBottom: 100
  },
  center: 
  { flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  titulo: 
  { 
    fontSize: 28, 
    fontWeight: 'bold', 
    textAlign: 'center', 
    marginTop: 40, 
    marginBottom: 20 
  },
  formContainer: 
  { 
    backgroundColor: '#fff', 
    margin: 15, 
    padding: 20, 
    borderRadius: 12, 
    elevation: 3 
  },
  labelForm: 
  { 
    fontSize: 14, 
    color: '#666', 
    marginBottom: 12 
  },
  input: 
  { 
    backgroundColor: '#f1f1f1', 
    padding: 12, 
    borderRadius: 8,
    marginBottom: 10 
  },
  row: 
  { 
    flexDirection: 'row' 
  },
  cameraButton: 
  { 
    backgroundColor: '#2196F3', 
    padding: 15, 
    borderRadius: 10, 
    alignItems: 'center', 
    marginBottom: 15 
  },
  cameraButtonText: 
  { 
    color: 'white', 
    fontWeight: 'bold' 
  },
  previewImage: 
  { 
    width: '100%', 
    height: 200, 
    borderRadius: 12, 
    marginBottom: 15, 
    resizeMode: 'cover' 
  },
  botonPrincipal: 
  { 
    backgroundColor: '#000', 
    padding: 15, 
    borderRadius: 8, 
    alignItems: 'center', 
    marginTop: 10 
  },
  botonEditar: 
  { 
    backgroundColor: '#2196F3' 
  },
  textoBoton: 
  { 
    color: 'white', 
    fontWeight: 'bold'
 },
  cancelarTexto: 
  { 
    textAlign: 'center', 
    color: 'red', 
    marginTop: 15 
  },
  buscador: 
  { 
    backgroundColor: '#fff', 
    margin: 15, 
    padding: 12, 
    borderRadius: 25, 
    borderWidth: 1, 
    borderColor: '#ddd' 
  },
  lista: 
  { 
    paddingHorizontal: 15 
  },
  noResultados: 
  {
   textAlign: 'center', 
   color: '#888', 
   marginTop: 40, 
   fontSize: 16 
  },
  settingsContainer: 
  { 
    flex: 1, 
    padding: 25, 
    alignItems: 'center', 
    backgroundColor: '#f8f9fa' 
  },
  userInfo: 
  { 
    marginVertical: 30, 
    alignItems: 'center' 
  },
  label: 
  { 
    fontSize: 16, 
    color: '#666' 
  },
  userEmail: 
  { 
    fontSize: 18, 
    fontWeight: '600', 
    color: '#333', 
    marginTop: 8 
  },
  logoutButton: 
  { 
    backgroundColor: '#ff3b30', 
    paddingVertical: 14,
    paddingHorizontal: 50, 
    borderRadius: 10, 
    marginTop: 40 
  },
  logoutText: 
  { 
    color: 'white', 
    fontSize: 16, 
    fontWeight: 'bold' 
  },
});

export default TiendaRopa;