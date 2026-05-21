import { useEffect, useRef, useState } from "react";
import { View, Text, Button, StyleSheet, Image, Modal, Alert } from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system';

const CameraModal = ({ visible, onClose, onPhotoTaken }) => {
  const [permission, requestPermission] = useCameraPermissions();
  const [photo, setPhoto] = useState(null);
  const [type, setType] = useState("back");
  const cameraRef = useRef(null);

  useEffect(() => {
    if (visible && permission && !permission.granted) {
      requestPermission();
    }
  }, [visible, permission]);

  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        const result = await cameraRef.current.takePictureAsync({ quality: 0.7 });
        
        // Comprimir imagen
        const compressedImage = await ImageManipulator.manipulateAsync(
          result.uri,
          [{ resize: { width: 800 } }],
          { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
        );

        // Convertir a base64
        const base64 = await FileSystem.readAsStringAsync(compressedImage.uri, {
          encoding: FileSystem.EncodingType.Base64,
        });
        const base64Image = `data:image/jpeg;base64,${base64}`;

        setPhoto(base64Image);
      } catch (error) {
        console.error('Error tomando foto:', error);
        Alert.alert('Error', 'No se pudo tomar la foto.');
      }
    }
  };

  const flipCamera = () => {
    setType((current) => (current === "back" ? "front" : "back"));
  };

  const useThisPhoto = () => {
    if (photo && onPhotoTaken) {
      onPhotoTaken(photo);
      onClose();
      setPhoto(null);
    }
  };

  if (!visible) return null;

  if (permission === null) {
    return <Text>Solicitando permisos...</Text>;
  }

  if (!permission.granted) {
    return (
      <Modal visible={visible} animationType="slide">
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text>No hay acceso a la cámara</Text>
          <Button title="Dar Permiso" onPress={requestPermission} />
          <Button title="Cancelar" onPress={onClose} />
        </View>
      </Modal>
    );
  }

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <SafeAreaView style={styles.container}>
        {!photo ? (
          <CameraView style={styles.camera} facing={type} ref={cameraRef}>
            <View style={styles.buttonContainer}>
              <Button title="Tomar foto" onPress={takePicture} />
              <Button title="Voltear cámara" onPress={flipCamera} />
              <Button title="Cancelar" onPress={onClose} color="red" />
            </View>
          </CameraView>
        ) : (
          <View style={styles.preview}>
            <Text style={styles.previewTitle}>Previsualización</Text>
            <Image source={{ uri: photo }} style={styles.image} />
            <View style={styles.previewButtons}>
              <Button title="Tomar otra foto" onPress={() => setPhoto(null)} />
              <Button title="Usar esta foto" onPress={useThisPhoto} color="green" />
            </View>
          </View>
        )}
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
    justifyContent: "flex-end",
  },
  buttonContainer: {
    backgroundColor: "rgba(0,0,0,0.5)",
    padding: 20,
    flexDirection: "row",
    justifyContent: "space-around",
  },
  preview: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  previewTitle: {
    color: 'white',
    fontSize: 18,
    marginBottom: 10,
  },
  image: {
    width: 300,
    height: 400,
    marginBottom: 20,
    borderRadius: 10,
  },
  previewButtons: {
    flexDirection: 'row',
    gap: 15,
  },
});

export default CameraModal;