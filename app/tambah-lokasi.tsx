import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, ActivityIndicator, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { addLokasiParkir } from '../services/firestore';
import { Ionicons } from '@expo/vector-icons';

export default function TambahLokasiScreen() {
  const router = useRouter();
  const [namaLokasi, setNamaLokasi] = useState('');
  const [alamat, setAlamat] = useState('');
  const [kapasitas, setKapasitas] = useState('');
  const [tarif, setTarif] = useState('');
  const [jamOperasional, setJamOperasional] = useState('');
  const [fasilitas, setFasilitas] = useState('');
  const [kontak, setKontak] = useState('');
  const [loading, setLoading] = useState(false);

  const handleBackPress = () => {
    router.back();
  };

  const handleSubmit = async () => {
    // Validasi form
    if (!namaLokasi.trim() || !alamat.trim() || !kapasitas.trim() || !tarif.trim() || !jamOperasional.trim()) {
      Alert.alert(
        'Peringatan',
        'Mohon lengkapi semua field yang diperlukan.',
        [{ text: 'OK' }]
      );
      return;
    }

    setLoading(true);
    
    try {
      const docId = await addLokasiParkir({
        nama_lokasi: namaLokasi,
        alamat: alamat,
        kapasitas: kapasitas,
        tarif: tarif,
        jam_operasional: jamOperasional,
        fasilitas: fasilitas || '-',
        kontak: kontak || '-'
      });
      
      console.log('Successfully created location with ID:', docId);
      
      // Reset form immediately 
      setNamaLokasi('');
      setAlamat('');
      setKapasitas('');
      setTarif('');
      setJamOperasional('');
      setFasilitas('');
      setKontak('');
      
      // Show success alert with platform-specific approach
      if (Platform.OS === 'web') {
        // Web: Use confirm dialog as fallback
        const result = window.confirm(
          '✅ Berhasil!\\n\\nLokasi parkir berhasil ditambahkan dan tersimpan di database.\\n\\nKlik OK untuk melihat detail, atau Cancel untuk menambah lagi.'
        );
        if (result) {
          router.push({
            pathname: '/detail-lokasi',
            params: { id: docId }
          });
        }
      } else {
        // Mobile: Use React Native Alert
        Alert.alert(
          '✅ Berhasil!',
          'Lokasi parkir berhasil ditambahkan dan tersimpan di database.',
          [
            {
              text: 'Lihat Detail',
              onPress: () => {
                router.push({
                  pathname: '/detail-lokasi',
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
      console.error('Error submitting lokasi parkir:', error);
      
      // Show detailed error
      const errorMessage = error?.message || 'Terjadi kesalahan tidak dikenal';
      Alert.alert(
        '❌ Gagal Menambahkan',
        `Error: ${errorMessage}\\n\\nSilakan periksa koneksi internet dan coba lagi.`,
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
          <Ionicons name="business" size={24} color="white" style={styles.headerIcon} />
          <Text style={styles.headerTitle}>Tambah Lokasi Parkir</Text>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Form Card */}
        <View style={styles.formCard}>
          <Text style={styles.cardTitle}>Informasi Lokasi Parkir</Text>

          {/* Nama Lokasi */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              <Ionicons name="business" size={16} color="#666" /> Nama Lokasi *
            </Text>
            <TextInput
              style={styles.textInput}
              placeholder="Contoh: Parkir Plaza Central"
              value={namaLokasi}
              onChangeText={setNamaLokasi}
              placeholderTextColor="#999"
            />
          </View>

          {/* Alamat */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              <Ionicons name="location" size={16} color="#666" /> Alamat Lengkap *
            </Text>
            <TextInput
              style={[styles.textInput, styles.textAreaInput]}
              placeholder="Contoh: Jl. Sudirman No. 123, Jakarta Pusat"
              value={alamat}
              onChangeText={setAlamat}
              placeholderTextColor="#999"
              multiline={true}
              numberOfLines={3}
            />
          </View>

          {/* Kapasitas */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              <Ionicons name="car" size={16} color="#666" /> Kapasitas *
            </Text>
            <TextInput
              style={styles.textInput}
              placeholder="Contoh: 100 kendaraan"
              value={kapasitas}
              onChangeText={setKapasitas}
              placeholderTextColor="#999"
            />
          </View>

          {/* Tarif */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              <Ionicons name="cash" size={16} color="#666" /> Tarif *
            </Text>
            <TextInput
              style={styles.textInput}
              placeholder="Contoh: Rp 5.000/jam"
              value={tarif}
              onChangeText={setTarif}
              placeholderTextColor="#999"
            />
          </View>

          {/* Jam Operasional */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              <Ionicons name="time" size={16} color="#666" /> Jam Operasional *
            </Text>
            <TextInput
              style={styles.textInput}
              placeholder="Contoh: 06:00 - 22:00"
              value={jamOperasional}
              onChangeText={setJamOperasional}
              placeholderTextColor="#999"
            />
          </View>

          {/* Fasilitas */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              <Ionicons name="construct" size={16} color="#666" /> Fasilitas (Opsional)
            </Text>
            <TextInput
              style={[styles.textInput, styles.textAreaInput]}
              placeholder="Contoh: CCTV, Security 24 jam, Toilet, ATM"
              value={fasilitas}
              onChangeText={setFasilitas}
              placeholderTextColor="#999"
              multiline={true}
              numberOfLines={3}
            />
          </View>

          {/* Kontak */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              <Ionicons name="call" size={16} color="#666" /> Kontak (Opsional)
            </Text>
            <TextInput
              style={styles.textInput}
              placeholder="Contoh: 021-1234567 atau 08123456789"
              value={kontak}
              onChangeText={setKontak}
              placeholderTextColor="#999"
              keyboardType="phone-pad"
            />
          </View>

          {/* Info Required Fields */}
          <View style={styles.infoCard}>
            <Ionicons name="information-circle" size={20} color="#4285f4" />
            <Text style={styles.infoText}>
              Field bertanda * wajib diisi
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
              <Ionicons name="save" size={20} color="white" style={styles.submitIcon} />
            )}
            <Text style={styles.submitButtonText}>
              {loading ? 'Menyimpan...' : 'Simpan Lokasi'}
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
  textInput: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    color: '#333',
  },
  textAreaInput: {
    height: 80,
    textAlignVertical: 'top',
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
});