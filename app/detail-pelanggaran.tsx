import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState, useEffect, useCallback } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, ActivityIndicator, Alert, Image, Platform, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getPelanggaranById, Pelanggaran } from '../services/firestore';
import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';

export default function DetailPelanggaranScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [violation, setViolation] = useState<Pelanggaran | null>(null);
  const [loading, setLoading] = useState(true);

  const loadViolationDetail = useCallback(async () => {
    try {
      if (params.id) {
        const data = await getPelanggaranById(params.id as string);
        setViolation(data);
      }
    } catch (error) {
      console.error('Error loading violation detail:', error);
      Alert.alert('Error', 'Gagal memuat detail pelanggaran');
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    loadViolationDetail();
  }, [loadViolationDetail]);

  const handleBackPress = () => {
    router.back();
  };

  const handleViewMap = async () => {
    if (violation?.latitude && violation?.longitude) {
      const lat = violation.latitude;
      const lng = violation.longitude;
      
      // Create different URLs for different platforms
      let mapUrl = '';
      
      if (Platform.OS === 'ios') {
        // iOS: Try Apple Maps first, fallback to Google Maps
        mapUrl = `maps://maps.apple.com/?q=${lat},${lng}`;
        const appleMapsSupported = await Linking.canOpenURL(mapUrl);
        
        if (!appleMapsSupported) {
          mapUrl = `https://maps.google.com/?q=${lat},${lng}`;
        }
      } else if (Platform.OS === 'android') {
        // Android: Try Google Maps app first, fallback to web
        mapUrl = `geo:${lat},${lng}?q=${lat},${lng}`;
        const geoSupported = await Linking.canOpenURL(mapUrl);
        
        if (!geoSupported) {
          mapUrl = `https://maps.google.com/?q=${lat},${lng}`;
        }
      } else {
        // Web: Direct to Google Maps
        mapUrl = `https://maps.google.com/?q=${lat},${lng}`;
      }
      
      try {
        await Linking.openURL(mapUrl);
      } catch (error) {
        console.error('Error opening map:', error);
        Alert.alert('Error', 'Tidak dapat membuka aplikasi peta');
      }
    } else {
      Alert.alert('Info', 'Koordinat lokasi tidak tersedia');
    }
  };

  const handleShare = async () => {
    if (!violation) return;
    
    const shareContent = `📍 Laporan Pelanggaran Parkir\n\n` +
      `🚨 Jenis: ${violation.nama_aktivitas}\n` +
      `📍 Lokasi: ${violation.alamat}\n` +
      `🚗 Plat: ${violation.plat_kendaraan}\n` +
      `📅 Tanggal: ${violation.tanggal.toLocaleString('id-ID')}\n\n` +
      `Dilaporkan melalui Aplikasi Parkir Tertib`;
    
    if (Platform.OS === 'web') {
      // Web: Use Web Share API or fallback to clipboard
      if (navigator.share) {
        try {
          await navigator.share({
            title: 'Laporan Pelanggaran Parkir',
            text: shareContent,
          });
        } catch (error) {
          // User cancelled or error occurred
          if (navigator.clipboard) {
            await navigator.clipboard.writeText(shareContent);
            window.alert('📋 Copied!\n\nData laporan telah disalin ke clipboard');
          } else {
            window.alert('ℹ️ Info\n\nFitur berbagi tidak didukung di browser ini');
          }
        }
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareContent);
        window.alert('📋 Copied!\n\nData laporan telah disalin ke clipboard');
      } else {
        window.alert('ℹ️ Info\n\nFitur berbagi tidak didukung di browser ini');
      }
    } else {
      // Mobile: Use React Native Share API
      try {
        const result = await Share.share({
          message: shareContent,
          title: 'Laporan Pelanggaran Parkir',
        });
        
        if (result.action === Share.sharedAction) {
          if (result.activityType) {
            // Shared via specific app
            console.log('Shared via:', result.activityType);
          } else {
            // Shared successfully
            console.log('Shared successfully');
          }
        } else if (result.action === Share.dismissedAction) {
          // User dismissed the share dialog
          console.log('Share dismissed');
        }
      } catch (error) {
        console.error('Share error:', error);
        Alert.alert('Error', 'Gagal membagikan data. Silakan coba lagi.');
      }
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
          <Ionicons name="document-text" size={24} color="white" style={styles.headerIcon} />
          <Text style={styles.headerTitle}>Detail Pelanggaran</Text>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#4285f4" />
            <Text style={styles.loadingText}>Memuat detail...</Text>
          </View>
        ) : !violation ? (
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
              {/* Violation Type and Status */}
              <View style={styles.violationHeader}>
                <Text style={styles.violationType}>{violation.nama_aktivitas}</Text>
                <View style={styles.statusBadge}>
                  <Text style={styles.statusText}>Terlaporkan</Text>
                </View>
              </View>

              {/* Photo Section */}
              <View style={styles.photoSection}>
                {violation.foto_url ? (
                  <Image 
                    source={{ uri: violation.foto_url }} 
                    style={styles.photoActual}
                  />
                ) : (
                  <View style={styles.photoPlaceholder}>
                    <View style={styles.photoIconContainer}>
                      <Ionicons name="camera" size={32} color="#666" />
                    </View>
                    <Text style={styles.photoPlaceholderText}>Tidak ada foto bukti</Text>
                  </View>
                )}
              </View>

              {/* Details Grid */}
              <View style={styles.detailsGrid}>
                <View style={styles.detailRow}>
                  <View style={styles.detailLabelContainer}>
                    <Ionicons name="location" size={16} color="#4285f4" />
                    <Text style={styles.detailLabel}>Lokasi</Text>
                  </View>
                  <Text style={styles.detailValue}>{violation.alamat}</Text>
                </View>

                <View style={styles.detailRow}>
                  <View style={styles.detailLabelContainer}>
                    <Ionicons name="car" size={16} color="#4285f4" />
                    <Text style={styles.detailLabel}>Nomor Plat</Text>
                  </View>
                  <Text style={styles.detailValue}>{violation.plat_kendaraan}</Text>
                </View>

                <View style={styles.detailRow}>
                  <View style={styles.detailLabelContainer}>
                    <Ionicons name="time" size={16} color="#4285f4" />
                    <Text style={styles.detailLabel}>Tanggal & Waktu</Text>
                  </View>
                  <Text style={styles.detailValue}>
                    {violation.tanggal.toLocaleString('id-ID')}
                  </Text>
                </View>

                <View style={styles.detailRow}>
                  <View style={styles.detailLabelContainer}>
                    <Ionicons name="calendar" size={16} color="#4285f4" />
                    <Text style={styles.detailLabel}>Dilaporkan</Text>
                  </View>
                  <Text style={styles.detailValue}>
                    {violation.created_at.toLocaleString('id-ID')}
                  </Text>
                </View>
              </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionButtonsContainer}>
              {violation.latitude && violation.longitude ? (
                <TouchableOpacity style={styles.mapButton} onPress={handleViewMap}>
                  <Ionicons name="map" size={20} color="white" style={styles.buttonIcon} />
                  <Text style={styles.mapButtonText}>Buka di Maps</Text>
                </TouchableOpacity>
              ) : null}
              
              <TouchableOpacity style={[styles.shareButton, !violation.latitude && styles.shareButtonFull]} onPress={handleShare}>
                <Ionicons name="share" size={20} color="#4285f4" style={styles.buttonIcon} />
                <Text style={styles.shareButtonText}>Bagikan</Text>
              </TouchableOpacity>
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
  violationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  violationType: {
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
  photoSection: {
    marginBottom: 25,
  },
  photoPlaceholder: {
    width: '100%',
    height: 200,
    backgroundColor: '#e8e8e8',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoIconContainer: {
    backgroundColor: 'white',
    borderRadius: 30,
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 1px 2px rgba(0, 0, 0, 0.1)',
    elevation: 2,
    marginBottom: 12,
  },
  photoPlaceholderText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  photoActual: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    resizeMode: 'cover',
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    textAlign: 'right',
    flex: 1,
  },
  actionButtonsContainer: {
    marginTop: 20,
    flexDirection: 'row',
    gap: 12,
  },
  mapButton: {
    backgroundColor: '#4285f4',
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
    elevation: 3,
    flex: 1,
    marginRight: 6,
  },
  mapButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
  shareButton: {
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
  shareButtonFull: {
    flex: 1,
  },
  shareButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4285f4',
  },
  buttonIcon: {
    marginRight: 8,
  },
});