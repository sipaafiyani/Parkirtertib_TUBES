import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, ActivityIndicator, Image, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { addPelanggaran } from '../services/firestore';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

export default function LaporkanInsidenScreen() {
  const router = useRouter();
  const [namaAktivitas, setNamaAktivitas] = useState('');
  const [alamat, setAlamat] = useState('');
  const [platKendaraan, setPlatKendaraan] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [foto, setFoto] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  const aktivitasOptions = [
    'Parkir Sembarangan',
    'Parkir di Trotoar', 
    'Double Parking',
    'Parkir di Zebra Cross',
    'Parkir Tanpa Izin'
  ];

  const handleBackPress = () => {
    router.back();
  };

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (permissionResult.granted === false) {
      Alert.alert('Izin Diperlukan', 'Aplikasi memerlukan izin untuk mengakses galeri foto.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled) {
      setFoto(result.assets[0].base64 || null);
    }
  };

  const takePhoto = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    
    if (permissionResult.granted === false) {
      Alert.alert('Izin Diperlukan', 'Aplikasi memerlukan izin untuk mengakses kamera.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled) {
      setFoto(result.assets[0].base64 || null);
    }
  };

  const pickImageWeb = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (event: any) => {
      const file = event.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const base64 = e.target?.result as string;
          // Remove data:image/...;base64, prefix
          const base64Data = base64.split(',')[1];
          setFoto(base64Data);
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  const showImagePicker = () => {
    if (Platform.OS === 'web') {
      pickImageWeb();
    } else {
      Alert.alert(
        'Pilih Foto',
        'Pilih sumber foto untuk bukti pelanggaran:',
        [
          { text: 'Kamera', onPress: takePhoto },
          { text: 'Galeri', onPress: pickImage },
          { text: 'Batal', style: 'cancel' }
        ]
      );
    }
  };

  const handleSubmit = async () => {
    // Validasi form
    if (!namaAktivitas.trim() || !alamat.trim() || !platKendaraan.trim()) {
      Alert.alert(
        'Peringatan',
        'Mohon lengkapi semua field yang diperlukan.',
        [{ text: 'OK' }]
      );
      return;
    }

    setLoading(true);
    
    try {
      const docId = await addPelanggaran({
        nama_aktivitas: namaAktivitas,
        alamat: alamat,
        plat_kendaraan: platKendaraan.toUpperCase(),
        tanggal: new Date(),
        latitude: latitude ? parseFloat(latitude) : undefined,
        longitude: longitude ? parseFloat(longitude) : undefined,
        foto_url: foto ? `data:image/jpeg;base64,${foto}` : undefined
      });
      
      console.log('Successfully created document with ID:', docId);
      
      // Reset form immediately 
      setNamaAktivitas('');
      setAlamat('');
      setPlatKendaraan('');
      setLatitude('');
      setLongitude('');
      setFoto(null);
      
      // Show success alert with platform-specific approach
      if (Platform.OS === 'web') {
        // Web: Use confirm dialog as fallback
        const result = window.confirm(
          '✅ Berhasil!\n\nLaporan pelanggaran berhasil dikirim dan tersimpan di database.\n\nKlik OK untuk melihat detail, atau Cancel untuk menambah lagi.'
        );
        if (result) {
          router.push({
            pathname: '/detail-pelanggaran',
            params: { id: docId }
          });
        }
      } else {
        // Mobile: Use React Native Alert
        Alert.alert(
          '✅ Berhasil!',
          'Laporan pelanggaran berhasil dikirim dan tersimpan di database.',
          [
            {
              text: 'Lihat Detail',
              onPress: () => {
                router.push({
                  pathname: '/detail-pelanggaran',
                  params: { id: docId }
                });
              }
            },
            {
              text: 'Tambah Lagi',
              style: 'cancel',
              onPress: () => {
                // Stay on current page, form already reset
              }
            }
          ]
        );
      }
    } catch (error: any) {
      console.error('Error submitting pelanggaran:', error);
      
      // Show detailed error
      const errorMessage = error?.message || 'Terjadi kesalahan tidak dikenal';
      Alert.alert(
        '❌ Gagal Mengirim',
        `Error: ${errorMessage}\n\nSilakan periksa koneksi internet dan coba lagi.`,
        [
          { 
            text: 'Coba Lagi',
            style: 'default'
          },
          {
            text: 'Batal',
            style: 'cancel'
          }
        ]
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBackPress}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Ionicons name="camera" size={24} color="white" style={styles.headerIcon} />
          <Text style={styles.headerTitle}>Tambah Pelanggaran</Text>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Form Card */}
        <View style={styles.formCard}>
          <Text style={styles.cardTitle}>Detail Pelanggaran</Text>

          {/* Jenis Pelanggaran */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              <Ionicons name="warning" size={16} color="#666" /> Jenis Pelanggaran
            </Text>
            <View style={styles.dropdownContainer}>
              {aktivitasOptions.map((option, index) => (
                <TouchableOpacity 
                  key={index}
                  style={[
                    styles.optionButton, 
                    namaAktivitas === option && styles.optionButtonSelected
                  ]}
                  onPress={() => setNamaAktivitas(option)}
                >
                  <Text style={[
                    styles.optionText,
                    namaAktivitas === option && styles.optionTextSelected
                  ]}>{option}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Alamat */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              <Ionicons name="location" size={16} color="#666" /> Alamat Lokasi
            </Text>
            <TextInput
              style={styles.textInput}
              placeholder="Contoh: Jl. Sudirman No. 123"
              value={alamat}
              onChangeText={setAlamat}
              placeholderTextColor="#999"
            />
          </View>

          {/* Plat Kendaraan */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              <Ionicons name="car" size={16} color="#666" /> Plat Kendaraan
            </Text>
            <TextInput
              style={styles.textInput}
              placeholder="Contoh: B 1234 ABC"
              value={platKendaraan}
              onChangeText={setPlatKendaraan}
              placeholderTextColor="#999"
              autoCapitalize="characters"
            />
          </View>

          {/* Koordinat Lokasi (Opsional) */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              <Ionicons name="navigate" size={16} color="#666" /> Koordinat Lokasi (Opsional)
            </Text>
            <View style={styles.coordinateContainer}>
              <TextInput
                style={[styles.textInput, styles.coordinateInput]}
                placeholder="Latitude"
                value={latitude}
                onChangeText={setLatitude}
                placeholderTextColor="#999"
                keyboardType="numeric"
              />
              <TextInput
                style={[styles.textInput, styles.coordinateInput]}
                placeholder="Longitude"
                value={longitude}
                onChangeText={setLongitude}
                placeholderTextColor="#999"
                keyboardType="numeric"
              />
            </View>
            <Text style={styles.coordinateHint}>
              Contoh: -6.2088, 106.8456 (Jakarta)
            </Text>
          </View>

          {/* Foto Bukti */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              <Ionicons name="camera" size={16} color="#666" /> Foto Bukti (Opsional)
            </Text>
            
            {foto ? (
              <View style={styles.photoContainer}>
                <Image 
                  source={{ uri: `data:image/jpeg;base64,${foto}` }} 
                  style={styles.photoPreview} 
                />
                <View style={styles.photoActions}>
                  <TouchableOpacity style={styles.changePhotoButton} onPress={showImagePicker}>
                    <Ionicons name="refresh" size={16} color="#4285f4" />
                    <Text style={styles.changePhotoText}>Ganti Foto</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.removePhotoButton} onPress={() => setFoto(null)}>
                    <Ionicons name="trash" size={16} color="#ff4444" />
                    <Text style={styles.removePhotoText}>Hapus</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <TouchableOpacity style={styles.photoButton} onPress={showImagePicker}>
                <View style={styles.photoButtonContent}>
                  <Ionicons name="camera-outline" size={32} color="#666" />
                  <Text style={styles.photoButtonText}>Tambah Foto Bukti</Text>
                  <Text style={styles.photoButtonHint}>
                    {Platform.OS === 'web' 
                      ? 'Ketuk untuk pilih foto dari komputer' 
                      : 'Ketuk untuk ambil foto atau pilih dari galeri'
                    }
                  </Text>
                </View>
              </TouchableOpacity>
            )}
          </View>

          {/* Info Tanggal */}
          <View style={styles.infoCard}>
            <Ionicons name="time" size={20} color="#4285f4" />
            <Text style={styles.infoText}>
              Waktu pelaporan: {new Date().toLocaleString('id-ID')}
            </Text>
          </View>

          {/* Submit Button */}
          <TouchableOpacity 
            style={[styles.submitButton, loading && styles.submitButtonDisabled]} 
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Ionicons name="send" size={20} color="white" style={styles.submitIcon} />
            )}
            <Text style={styles.submitButtonText}>
              {loading ? 'Mengirim...' : 'Kirim Laporan'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#4285f4',
    paddingTop: 20,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 15,
  },
  backIcon: {
    fontSize: 24,
    color: 'white',
    fontWeight: 'bold',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerIcon: {
    marginRight: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  formCard: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
    elevation: 5,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 25,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  dropdownInput: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  placeholderText: {
    color: '#999',
    fontSize: 16,
  },
  dropdownIcon: {
    fontSize: 12,
    color: '#666',
  },
  textInput: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    color: '#333',
  },
  dateTimeContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  dateTimeInput: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateTimeInputSmall: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    padding: 15,
    justifyContent: 'center',
    alignItems: 'center',
    width: 50,
  },
  calendarIcon: {
    fontSize: 16,
  },
  clockIcon: {
    fontSize: 16,
  },
  textAreaInput: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    color: '#333',
    height: 100,
  },
  fileInput: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fileInputText: {
    color: '#999',
    fontSize: 16,
  },
  fileIcon: {
    fontSize: 16,
  },
  fileHint: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  dropdownContainer: {
    gap: 8,
  },
  optionButton: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    padding: 12,
    marginBottom: 4,
  },
  optionButtonSelected: {
    backgroundColor: '#4285f4',
    borderColor: '#4285f4',
  },
  optionText: {
    fontSize: 14,
    color: '#333',
    textAlign: 'center',
  },
  optionTextSelected: {
    color: 'white',
    fontWeight: '600',
  },
  infoCard: {
    backgroundColor: '#e3f2fd',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  infoText: {
    fontSize: 14,
    color: '#1976d2',
    marginLeft: 8,
    flex: 1,
  },
  submitButton: {
    backgroundColor: '#4285f4',
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
    elevation: 3,
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
  },
  submitIcon: {
    marginRight: 10,
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  coordinateContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  coordinateInput: {
    flex: 1,
  },
  coordinateHint: {
    fontSize: 12,
    color: '#999',
    marginTop: 5,
    fontStyle: 'italic',
  },
  photoButton: {
    backgroundColor: '#f8f9fa',
    borderWidth: 2,
    borderColor: '#e9ecef',
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 120,
  },
  photoButtonContent: {
    alignItems: 'center',
  },
  photoButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginTop: 8,
  },
  photoButtonHint: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 4,
  },
  photoContainer: {
    marginTop: 8,
  },
  photoPreview: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    resizeMode: 'cover',
  },
  photoActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 12,
    gap: 12,
  },
  changePhotoButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0f8ff',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#4285f4',
  },
  changePhotoText: {
    color: '#4285f4',
    fontWeight: '600',
    marginLeft: 6,
  },
  removePhotoButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff5f5',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ff4444',
  },
  removePhotoText: {
    color: '#ff4444',
    fontWeight: '600',
    marginLeft: 6,
  },
});
