// components/MapScreen.js
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { WebView } from 'react-native-webview';
import * as Location from 'expo-location';

export default function MapScreen() {
  const webViewRef = useRef(null);
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [latitude, setLatitude] = useState(40.7128);
  const [longitude, setLongitude] = useState(-74.0060);

  // Solicitar permisos de ubicación al cargar el componente
  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const location = await Location.getCurrentPositionAsync({});
          setLatitude(location.coords.latitude);
          setLongitude(location.coords.longitude);
        }
      } catch (error) {
        console.log('Error al obtener la ubicación:', error);
      }
    })();
  }, []);

  // Función para georeferenciar la dirección
  const handleGeocodeAddress = async () => {
    if (!address.trim()) {
      Alert.alert('Error', 'Por favor ingresa una dirección');
      return;
    }

    setLoading(true);
    try {
      const results = await Location.geocodeAsync(address);
      if (results.length > 0) {
        const { latitude: lat, longitude: lng } = results[0];
        setLatitude(lat);
        setLongitude(lng);
        updateMapLocation(lat, lng);
        Alert.alert('Éxito', `Ubicación encontrada: ${address}`);
      } else {
        Alert.alert('No encontrado', 'No se encontró la dirección especificada');
      }
    } catch (error) {
      console.error('Error al georeferenciar:', error);
      Alert.alert('Error', 'No se pudo georeferenciar la dirección');
    } finally {
      setLoading(false);
    }
  };

  // Función para obtener la ubicación actual
  const handleGetCurrentLocation = async () => {
    setLoading(true);
    try {
      const location = await Location.getCurrentPositionAsync({});
      setLatitude(location.coords.latitude);
      setLongitude(location.coords.longitude);
      updateMapLocation(location.coords.latitude, location.coords.longitude);
      setAddress('');
    } catch (error) {
      console.error('Error al obtener ubicación:', error);
      Alert.alert('Error', 'No se pudo obtener la ubicación actual');
    } finally {
      setLoading(false);
    }
  };

  // Actualizar la ubicación en el WebView
  const updateMapLocation = (lat, lng) => {
    webViewRef.current?.injectJavaScript(`
      map.setView([${lat}, ${lng}], 15);
      if (marker) {
        map.removeLayer(marker);
      }
      marker = L.marker([${lat}, ${lng}]).addTo(map).bindPopup('Ubicación');
      marker.openPopup();
    `);
  };

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css" />
      <script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"></script>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        html, body, #map {
          width: 100%;
          height: 100%;
        }
      </style>
    </head>
    <body>
      <div id="map"></div>
      <script>
        let map = L.map('map').setView([${latitude}, ${longitude}], 15);
        let marker = null;

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors',
          maxZoom: 19,
        }).addTo(map);

        marker = L.marker([${latitude}, ${longitude}]).addTo(map);
        marker.bindPopup('Tu ubicación').openPopup();
      </script>
    </body>
    </html>
  `;

  return (
    <View style={styles.container}>
      {/* WebView con el mapa */}
      <WebView
        ref={webViewRef}
        source={{ html: htmlContent }}
        style={styles.webview}
        javaScriptEnabled={true}
        domStorageEnabled={true}
      />

      {/* Contenedor de entrada de dirección */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Ingresa una dirección..."
          placeholderTextColor="#999"
          value={address}
          onChangeText={setAddress}
          editable={!loading}
        />

        <TouchableOpacity
          style={styles.searchButton}
          onPress={handleGeocodeAddress}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Buscar</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.locationButton}
          onPress={handleGetCurrentLocation}
          disabled={loading}
        >
          <Text style={styles.buttonText}>📍 Mi Ubicación</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  webview: {
    flex: 1,
  },
  inputContainer: {
    position: 'absolute',
    top: 20,
    left: 10,
    right: 10,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 8,
    padding: 8,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    zIndex: 10,
  },
  input: {
    height: 45,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 8,
    backgroundColor: '#fff',
  },
  searchButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 8,
  },
  locationButton: {
    backgroundColor: '#28A745',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});