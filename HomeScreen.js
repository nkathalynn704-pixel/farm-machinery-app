import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { analyzeImage } from '../services/api';

export default function HomeScreen({ onResult, onOpenHistory }) {
  const [imageUri, setImageUri] = useState(null);
  const [loading, setLoading] = useState(false);

  const pickFromCamera = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Camera permission needed', 'Please allow camera access to take a photo.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.7 });
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const pickFromGallery = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Gallery permission needed', 'Please allow photo library access.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.7 });
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleAnalyze = async () => {
    if (!imageUri) return;
    setLoading(true);
    try {
      const data = await analyzeImage(imageUri);
      onResult(data, imageUri);
    } catch (err) {
      console.error(err);
      Alert.alert(
        'Something went wrong',
        'Could not analyze the photo. Check your internet connection and that the server is running.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.topBar}>
          <Text style={styles.title}>🚜 Farm Machinery Guide</Text>
          <TouchableOpacity onPress={onOpenHistory} style={styles.historyLink}>
            <Text style={styles.historyLinkText}>🕘 History</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.subtitle}>
          Take or choose a photo of a farm machine to get instant info.
        </Text>

        <View style={styles.imageBox}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.image} />
          ) : (
            <Text style={styles.placeholder}>No photo selected yet</Text>
          )}
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.button} onPress={pickFromCamera}>
            <Text style={styles.buttonText}>📷 Take Photo</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.button, styles.secondaryButton]} onPress={pickFromGallery}>
            <Text style={styles.buttonText}>🖼️ Choose Photo</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.analyzeButton, (!imageUri || loading) && styles.disabledButton]}
          onPress={handleAnalyze}
          disabled={!imageUri || loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.analyzeButtonText}>Identify Machine</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f7f2' },
  scroll: { padding: 20, alignItems: 'center' },
  topBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  title: { fontSize: 22, fontWeight: '800', color: '#2d5a27', flexShrink: 1 },
  historyLink: { paddingVertical: 6, paddingHorizontal: 10 },
  historyLinkText: { color: '#4a7c42', fontWeight: '600', fontSize: 13 },
  subtitle: { fontSize: 14, color: '#555', textAlign: 'center', marginTop: 6, marginBottom: 20 },
  imageBox: {
    width: '100%',
    height: 240,
    backgroundColor: '#e8ede6',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    overflow: 'hidden',
  },
  image: { width: '100%', height: '100%', resizeMode: 'cover' },
  placeholder: { color: '#888' },
  buttonRow: { flexDirection: 'row', marginBottom: 20 },
  button: {
    backgroundColor: '#4a7c42',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginRight: 12,
  },
  secondaryButton: { backgroundColor: '#6b8f63', marginRight: 0 },
  buttonText: { color: '#fff', fontWeight: '600' },
  analyzeButton: {
    backgroundColor: '#2d5a27',
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  disabledButton: { backgroundColor: '#a8b8a4' },
  analyzeButtonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
