import { CameraView, useCameraPermissions } from "expo-camera";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { detectPlate } from "../../scripts/api/roboflow";

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);

  // Si aún no pidió permisos
  if (!permission) {
    return (
      <View style={styles.center}>
        <Text>Cargando permisos...</Text>
      </View>
    );
  }

  // Si los permisos no fueron concedidos
  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text>Se requiere acceso a la cámara</Text>
        <TouchableOpacity onPress={requestPermission} style={styles.button}>
          <Text style={styles.text}>Permitir cámara</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const takePhoto = async () => {
    if (!cameraRef.current) return;
    setIsProcessing(true);
    try {
      const photoData = await cameraRef.current.takePictureAsync();
      setPhoto(photoData.uri);

      const data = await detectPlate(photoData.uri);
      setResult(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      {!photo ? (
        <CameraView style={{ flex: 1 }} facing="back" ref={cameraRef} />
      ) : (
        <Image source={{ uri: photo }} style={{ flex: 1 }} />
      )}

      <View style={styles.overlay}>
        {isProcessing ? (
          <ActivityIndicator size="large" color="#fff" />
        ) : (
          <TouchableOpacity style={styles.button} onPress={takePhoto}>
            <Text style={styles.text}>📸 Capturar</Text>
          </TouchableOpacity>
        )}
        {result && (
          <View style={{ alignItems: "center" }}>
            {result.predictions?.length > 0 ? (
              <>
                <Text style={styles.resultText}>🟢 Placa detectada</Text>
                <Text style={styles.resultText}>
                  Número de placa: [pendiente OCR]
                </Text>
              </>
            ) : (
              <Text style={styles.resultText}>
                No se detectó ninguna placa.
              </Text>
            )}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  overlay: {
    position: "absolute",
    bottom: 50,
    width: "100%",
    alignItems: "center",
  },
  button: {
    backgroundColor: "#222",
    paddingVertical: 14,
    paddingHorizontal: 25,
    borderRadius: 10,
    marginBottom: 10,
  },
  text: {
    color: "#fff",
    fontSize: 18,
  },
  resultText: {
    color: "#fff",
    textAlign: "center",
    marginTop: 10,
  },
});
