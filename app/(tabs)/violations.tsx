import { useRouter, useFocusEffect } from 'expo-router';
import React, { useState, useEffect, useCallback } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, ActivityIndicator, RefreshControl, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getAllPelanggaran, Pelanggaran } from '../../services/firestore';
import { Ionicons } from '@expo/vector-icons';

export default function ViolationsScreen() {
  const router = useRouter();
  const [violations, setViolations] = useState<Pelanggaran[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const handleDetailClick = (violation: Pelanggaran) => {
    router.push({
      pathname: '/detail-pelanggaran',
      params: {
        id: violation.id,
        type: violation.nama_aktivitas,
        location: violation.alamat,
        plate: violation.plat_kendaraan,
        time: violation.tanggal.toLocaleString('id-ID')
      }
    });
  };

  const handleAddNew = () => {
    router.push('/laporkan-insiden');
  };

  const loadViolations = async () => {
    try {
      const data = await getAllPelanggaran();
      setViolations(data);
    } catch (error) {
      console.error('Error loading violations:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadViolations();
    setRefreshing(false);
  };

  useEffect(() => {
    loadViolations();
  }, []);

  // Auto refresh when screen gets focus
  useFocusEffect(
    useCallback(() => {
      loadViolations();
    }, [])
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <Ionicons name="camera" size={24} color="white" style={styles.headerIcon} />
            <Text style={styles.headerTitle}>Data Pelanggaran</Text>
          </View>
        </View>
      </View>

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Stats Card */}
        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <Ionicons name="document-text" size={20} color="#4285f4" />
            <Text style={styles.statNumber}>{violations.length}</Text>
            <Text style={styles.statLabel}>Total Laporan</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Ionicons name="time" size={20} color="#f97316" />
            <Text style={styles.statNumber}>
              {violations.filter(v => {
                const today = new Date();
                const violationDate = new Date(v.tanggal);
                return violationDate.toDateString() === today.toDateString();
              }).length}
            </Text>
            <Text style={styles.statLabel}>Hari Ini</Text>
          </View>
        </View>

        {/* Add Photo Button */}
        <View style={styles.addPhotoSection}>
          <TouchableOpacity style={styles.addPhotoButton} onPress={handleAddNew}>
            <Ionicons name="add" size={20} color="white" style={styles.addIcon} />
            <Text style={styles.addPhotoText}>Tambah Pelanggaran Baru</Text>
          </TouchableOpacity>
        </View>

        {/* Violations Section */}
        <View style={styles.violationsSection}>
          <Text style={styles.sectionTitle}>
            <Ionicons name="list" size={18} color="#333" /> Data Pelanggaran
          </Text>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#4285f4" />
              <Text style={styles.loadingText}>Memuat data...</Text>
            </View>
          ) : violations.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="document-outline" size={64} color="#ccc" />
              <Text style={styles.emptyText}>Belum ada laporan pelanggaran</Text>
              <Text style={styles.emptySubtext}>Tambah laporan pertama Anda</Text>
            </View>
          ) : (
            violations.map((violation) => (
              <View key={violation.id} style={styles.violationCard}>
                <View style={styles.violationContent}>
                  {violation.foto_url ? (
                    <Image 
                      source={{ uri: violation.foto_url }} 
                      style={styles.photoThumbnail}
                    />
                  ) : (
                    <View style={styles.photoPlaceholder}>
                      <Ionicons name="camera" size={24} color="#666" />
                    </View>
                  )}
                  
                  <View style={styles.violationInfo}>
                    <View style={styles.violationHeader}>
                      <Text style={styles.violationType}>{violation.nama_aktivitas}</Text>
                      <View style={styles.newBadge}>
                        <Text style={styles.newText}>Baru</Text>
                      </View>
                    </View>
                    
                    <View style={styles.violationDetail}>
                      <Ionicons name="location" size={14} color="#666" />
                      <Text style={styles.violationLocation}>{violation.alamat}</Text>
                    </View>
                    
                    <View style={styles.violationDetail}>
                      <Ionicons name="car" size={14} color="#666" />
                      <Text style={styles.violationPlate}>Plat: {violation.plat_kendaraan}</Text>
                    </View>
                    
                    <View style={styles.violationDetail}>
                      <Ionicons name="time" size={14} color="#666" />
                      <Text style={styles.violationTime}>
                        {violation.tanggal.toLocaleString('id-ID')}
                      </Text>
                    </View>
                    
                    <View style={styles.actionButtons}>
                      <TouchableOpacity 
                        style={styles.detailButton} 
                        onPress={() => handleDetailClick(violation)}
                      >
                        <Ionicons name="eye" size={16} color="#333" style={styles.buttonIcon} />
                        <Text style={styles.detailButtonText}>Detail</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </View>
            ))
          )}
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
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  notificationContainer: {
    position: 'relative',
  },
  bellIcon: {
    fontSize: 20,
  },
  notificationBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#ff4444',
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  statsCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    flexDirection: 'row',
    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
    elevation: 3,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#e0e0e0',
    marginHorizontal: 20,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  addPhotoSection: {
    marginBottom: 20,
  },
  addPhotoButton: {
    backgroundColor: '#4285f4',
    borderRadius: 10,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
    elevation: 3,
  },
  addIcon: {
    marginRight: 10,
  },
  addPhotoText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
  violationsSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  violationCard: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
    elevation: 3,
  },
  violationContent: {
    flexDirection: 'row',
  },
  photoPlaceholder: {
    width: 60,
    height: 60,
    backgroundColor: '#e8e8e8',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  photoThumbnail: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 15,
    resizeMode: 'cover',
  },
  photoPlaceholderText: {
    fontSize: 20,
  },
  violationInfo: {
    flex: 1,
  },
  violationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  violationType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  newBadge: {
    backgroundColor: '#e8f5e8',
  },
  processedBadge: {
    backgroundColor: '#fff3cd',
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  newText: {
    color: '#2d5a2d',
  },
  processedText: {
    color: '#856404',
  },
  violationDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  violationLocation: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
    flex: 1,
  },
  violationPlate: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
    flex: 1,
  },
  violationTime: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
    flex: 1,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 10,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  detailButton: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  buttonIcon: {
    marginRight: 5,
  },
  detailButtonText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
});
