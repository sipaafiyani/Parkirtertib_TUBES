import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState, useEffect, useCallback } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, ActivityIndicator, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getLokasiParkirById, updateLokasiParkir, deleteLokasiParkir, LokasiParkir } from '../services/firestore';
import { Ionicons } from '@expo/vector-icons';

export default function DetailLokasiScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [location, setLocation] = useState<LokasiParkir | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [updating, setUpdating] = useState(false);
  
  // Edit form states
  const [namaLokasi, setNamaLokasi] = useState('');
  const [alamat, setAlamat] = useState('');
  const [kapasitas, setKapasitas] = useState('');
  const [tarif, setTarif] = useState('');
  const [jamOperasional, setJamOperasional] = useState('');
  const [fasilitas, setFasilitas] = useState('');
  const [kontak, setKontak] = useState('');

  const loadLocationDetail = useCallback(async () => {
    try {
      if (params.id) {
        const data = await getLokasiParkirById(params.id as string);
        if (data) {
          setLocation(data);
          // Initialize edit form with current data
          setNamaLokasi(data.nama_lokasi);
          setAlamat(data.alamat);
          setKapasitas(data.kapasitas);
          setTarif(data.tarif);
          setJamOperasional(data.jam_operasional);
          setFasilitas(data.fasilitas);
          setKontak(data.kontak);
        }
      }
    } catch (error) {
      console.error('Error loading location detail:', error);
      Alert.alert('Error', 'Gagal memuat detail lokasi parkir');
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    loadLocationDetail();
  }, [loadLocationDetail]);

  const handleBackPress = () => {
    if (isEditing) {
      Alert.alert(
        'Keluar Mode Edit',
        'Perubahan yang belum disimpan akan hilang. Yakin ingin keluar?',
        [
          { text: 'Batal', style: 'cancel' },
          { 
            text: 'Keluar',
            onPress: () => setIsEditing(false)
          }
        ]
      );
    } else {
      router.back();
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    if (!location) return;
    
    // Reset form to original values
    setNamaLokasi(location.nama_lokasi);
    setAlamat(location.alamat);
    setKapasitas(location.kapasitas);
    setTarif(location.tarif);
    setJamOperasional(location.jam_operasional);
    setFasilitas(location.fasilitas);
    setKontak(location.kontak);
    
    setIsEditing(false);
  };

  const handleSaveEdit = async () => {
    if (!location?.id) return;

    // Validasi form
    if (!namaLokasi.trim() || !alamat.trim() || !kapasitas.trim() || !tarif.trim() || !jamOperasional.trim()) {
      Alert.alert(
        'Peringatan',
        'Mohon lengkapi semua field yang diperlukan.',
        [{ text: 'OK' }]
      );
      return;
    }

    setUpdating(true);
    
    try {
      await updateLokasiParkir(location.id, {
        nama_lokasi: namaLokasi,
        alamat: alamat,
        kapasitas: kapasitas,
        tarif: tarif,
        jam_operasional: jamOperasional,
        fasilitas: fasilitas || '-',
        kontak: kontak || '-'
      });
      
      // Reload data and exit edit mode
      await loadLocationDetail();
      setIsEditing(false);
      
      // Show success message
      if (Platform.OS === 'web') {
        window.alert('✅ Berhasil!\\n\\nData lokasi parkir berhasil diperbarui.');
      } else {
        Alert.alert('✅ Berhasil!', 'Data lokasi parkir berhasil diperbarui.');
      }
    } catch (error: any) {
      console.error('Error updating location:', error);
      
      const errorMessage = error?.message || 'Terjadi kesalahan tidak dikenal';
      Alert.alert(
        '❌ Gagal Update',
        `Error: ${errorMessage}\\n\\nSilakan periksa koneksi internet dan coba lagi.`,
        [{ text: 'OK' }]
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = () => {
    if (!location?.id) return;

    if (Platform.OS === 'web') {
      // Web: Use window.confirm
      const confirmed = window.confirm(
        'Hapus Lokasi Parkir\n\nApakah Anda yakin ingin menghapus lokasi parkir ini? Tindakan ini tidak dapat dibatalkan.'
      );
      if (confirmed) {
        confirmDelete();
      }
    } else {
      // Mobile: Use React Native Alert
      Alert.alert(
        'Hapus Lokasi Parkir',
        'Apakah Anda yakin ingin menghapus lokasi parkir ini? Tindakan ini tidak dapat dibatalkan.',
        [
          { text: 'Batal', style: 'cancel' },
          { 
            text: 'Hapus',
            style: 'destructive',
            onPress: confirmDelete
          }
        ]
      );
    }
  };

  const confirmDelete = async () => {
    if (!location?.id) return;

    setUpdating(true);
    
    try {
      await deleteLokasiParkir(location.id);
      
      // Show success message and navigate back
      if (Platform.OS === 'web') {
        window.alert('✅ Berhasil!\\n\\nLokasi parkir berhasil dihapus.');
      } else {
        Alert.alert('✅ Berhasil!', 'Lokasi parkir berhasil dihapus.');
      }
      
      router.back();
    } catch (error: any) {
      console.error('Error deleting location:', error);
      
      const errorMessage = error?.message || 'Terjadi kesalahan tidak dikenal';
      Alert.alert(
        '❌ Gagal Hapus',
        `Error: ${errorMessage}\\n\\nSilakan periksa koneksi internet dan coba lagi.`,
        [{ text: 'OK' }]
      );
      setUpdating(false);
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
          <Text style={styles.headerTitle}>
            {isEditing ? 'Edit Lokasi Parkir' : 'Detail Lokasi Parkir'}
          </Text>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#4285f4" />
            <Text style={styles.loadingText}>Memuat detail...</Text>
          </View>
        ) : !location ? (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={64} color="#ff4444" />
            <Text style={styles.errorText}>Data tidak ditemukan</Text>
            <TouchableOpacity style={styles.backToListButton} onPress={() => router.back()}>
              <Text style={styles.backToListText}>Kembali ke Daftar</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* Main Info Card */}
            <View style={styles.infoCard}>
              {/* Location Header */}
              <View style={styles.locationHeader}>
                <Text style={styles.locationName}>
                  {isEditing ? (
                    <TextInput
                      style={styles.editInput}
                      value={namaLokasi}
                      onChangeText={setNamaLokasi}
                      placeholder="Nama lokasi"
                    />
                  ) : (
                    location.nama_lokasi
                  )}
                </Text>
                <View style={styles.statusBadge}>
                  <Text style={styles.statusText}>Aktif</Text>
                </View>
              </View>

              {/* Details Grid */}
              <View style={styles.detailsGrid}>
                <View style={styles.detailRow}>
                  <View style={styles.detailLabelContainer}>
                    <Ionicons name="location" size={16} color="#4285f4" />
                    <Text style={styles.detailLabel}>Alamat</Text>
                  </View>
                  {isEditing ? (
                    <TextInput
                      style={[styles.editInput, styles.editTextArea]}
                      value={alamat}
                      onChangeText={setAlamat}
                      placeholder="Alamat lengkap"
                      multiline={true}
                      numberOfLines={3}
                    />
                  ) : (
                    <Text style={styles.detailValue}>{location.alamat}</Text>
                  )}
                </View>

                <View style={styles.detailRow}>
                  <View style={styles.detailLabelContainer}>
                    <Ionicons name="car" size={16} color="#4285f4" />
                    <Text style={styles.detailLabel}>Kapasitas</Text>
                  </View>
                  {isEditing ? (
                    <TextInput
                      style={styles.editInput}
                      value={kapasitas}
                      onChangeText={setKapasitas}
                      placeholder="Kapasitas kendaraan"
                    />
                  ) : (
                    <Text style={styles.detailValue}>{location.kapasitas}</Text>
                  )}
                </View>

                <View style={styles.detailRow}>
                  <View style={styles.detailLabelContainer}>
                    <Ionicons name="cash" size={16} color="#4285f4" />
                    <Text style={styles.detailLabel}>Tarif</Text>
                  </View>
                  {isEditing ? (
                    <TextInput
                      style={styles.editInput}
                      value={tarif}
                      onChangeText={setTarif}
                      placeholder="Tarif parkir"
                    />
                  ) : (
                    <Text style={styles.detailValue}>{location.tarif}</Text>
                  )}
                </View>

                <View style={styles.detailRow}>
                  <View style={styles.detailLabelContainer}>
                    <Ionicons name="time" size={16} color="#4285f4" />
                    <Text style={styles.detailLabel}>Jam Operasional</Text>
                  </View>
                  {isEditing ? (
                    <TextInput
                      style={styles.editInput}
                      value={jamOperasional}
                      onChangeText={setJamOperasional}
                      placeholder="Jam operasional"
                    />
                  ) : (
                    <Text style={styles.detailValue}>{location.jam_operasional}</Text>
                  )}
                </View>

                <View style={styles.detailRow}>
                  <View style={styles.detailLabelContainer}>
                    <Ionicons name="construct" size={16} color="#4285f4" />
                    <Text style={styles.detailLabel}>Fasilitas</Text>
                  </View>
                  {isEditing ? (
                    <TextInput
                      style={[styles.editInput, styles.editTextArea]}
                      value={fasilitas}
                      onChangeText={setFasilitas}
                      placeholder="Fasilitas yang tersedia"
                      multiline={true}
                      numberOfLines={3}
                    />
                  ) : (
                    <Text style={styles.detailValue}>{location.fasilitas}</Text>
                  )}
                </View>

                <View style={styles.detailRow}>
                  <View style={styles.detailLabelContainer}>
                    <Ionicons name="call" size={16} color="#4285f4" />
                    <Text style={styles.detailLabel}>Kontak</Text>
                  </View>
                  {isEditing ? (
                    <TextInput
                      style={styles.editInput}
                      value={kontak}
                      onChangeText={setKontak}
                      placeholder="Nomor kontak"
                      keyboardType="phone-pad"
                    />
                  ) : (
                    <Text style={styles.detailValue}>{location.kontak}</Text>
                  )}
                </View>

                <View style={styles.detailRow}>
                  <View style={styles.detailLabelContainer}>
                    <Ionicons name="calendar" size={16} color="#4285f4" />
                    <Text style={styles.detailLabel}>Ditambahkan</Text>
                  </View>
                  <Text style={styles.detailValue}>
                    {location.created_at.toLocaleString('id-ID')}
                  </Text>
                </View>
              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionButtonsContainer}>
              {isEditing ? (
                <>
                  <TouchableOpacity 
                    style={styles.cancelButton} 
                    onPress={handleCancelEdit}
                    disabled={updating}
                  >
                    <Ionicons name="close" size={20} color="#666" style={styles.buttonIcon} />
                    <Text style={styles.cancelButtonText}>Batal</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={[styles.saveButton, updating && styles.disabledButton]} 
                    onPress={handleSaveEdit}
                    disabled={updating}
                  >
                    {updating ? (
                      <ActivityIndicator color="white" size="small" />
                    ) : (
                      <Ionicons name="save" size={20} color="white" style={styles.buttonIcon} />
                    )}
                    <Text style={styles.saveButtonText}>
                      {updating ? 'Menyimpan...' : 'Simpan'}
                    </Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <TouchableOpacity 
                    style={styles.editButton} 
                    onPress={handleEdit}
                  >
                    <Ionicons name="create" size={20} color="#4285f4" style={styles.buttonIcon} />
                    <Text style={styles.editButtonText}>Edit</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={styles.deleteButton} 
                    onPress={handleDelete}
                  >
                    <Ionicons name="trash" size={20} color="#ff4444" style={styles.buttonIcon} />
                    <Text style={styles.deleteButtonText}>Hapus</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </>
        )}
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
  infoCard: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
    elevation: 5,
  },
  locationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  locationName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  statusBadge: {
    backgroundColor: '#4caf50',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  statusText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 60,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 16,
  },
  errorContainer: {
    alignItems: 'center',
    padding: 60,
  },
  errorText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ff4444',
    marginTop: 16,
    marginBottom: 20,
  },
  backToListButton: {
    backgroundColor: '#4285f4',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  backToListText: {
    color: 'white',
    fontWeight: 'bold',
  },
  detailsGrid: {
    marginBottom: 25,
  },
  detailRow: {
    marginBottom: 15,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    lineHeight: 22,
  },
  editInput: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333',
    marginTop: 4,
  },
  editTextArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  actionButtonsContainer: {
    marginTop: 20,
    flexDirection: 'row',
    gap: 12,
  },
  editButton: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#4285f4',
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4285f4',
  },
  deleteButton: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#ff4444',
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ff4444',
  },
  cancelButton: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#666',
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
  },
  saveButton: {
    backgroundColor: '#4285f4',
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  buttonIcon: {
    marginRight: 8,
  },
});