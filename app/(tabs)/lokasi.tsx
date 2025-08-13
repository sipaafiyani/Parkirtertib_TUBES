import { useRouter, useFocusEffect } from 'expo-router';
import React, { useState, useEffect, useCallback } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getAllLokasiParkir, LokasiParkir } from '../../services/firestore';
import { Ionicons } from '@expo/vector-icons';

export default function LokasiScreen() {
  const router = useRouter();
  const [locations, setLocations] = useState<LokasiParkir[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const handleDetailClick = (location: LokasiParkir) => {
    router.push({
      pathname: '/detail-lokasi',
      params: { id: location.id }
    });
  };

  const handleAddNew = () => {
    router.push('/tambah-lokasi');
  };

  const loadLocations = async () => {
    try {
      const data = await getAllLokasiParkir();
      setLocations(data);
    } catch (error) {
      console.error('Error loading locations:', error);
      Alert.alert('Error', 'Gagal memuat data lokasi parkir');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadLocations();
    setRefreshing(false);
  };

  useEffect(() => {
    loadLocations();
  }, []);

  // Auto refresh when screen gets focus
  useFocusEffect(
    useCallback(() => {
      loadLocations();
    }, [])
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <Ionicons name="location" size={24} color="white" style={styles.headerIcon} />
            <Text style={styles.headerTitle}>Lokasi Parkir</Text>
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
            <Ionicons name="business" size={20} color="#4285f4" />
            <Text style={styles.statNumber}>{locations.length}</Text>
            <Text style={styles.statLabel}>Total Lokasi</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Ionicons name="checkmark-circle" size={20} color="#4caf50" />
            <Text style={styles.statNumber}>{locations.length}</Text>
            <Text style={styles.statLabel}>Aktif</Text>
          </View>
        </View>

        {/* Add Location Button */}
        <View style={styles.addLocationSection}>
          <TouchableOpacity style={styles.addLocationButton} onPress={handleAddNew}>
            <Ionicons name="add" size={20} color="white" style={styles.addIcon} />
            <Text style={styles.addLocationText}>Tambah Lokasi Baru</Text>
          </TouchableOpacity>
        </View>

        {/* Locations Section */}
        <View style={styles.locationsSection}>
          <Text style={styles.sectionTitle}>
            <Ionicons name="list" size={18} color="#333" /> Daftar Lokasi Parkir
          </Text>

          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#4285f4" />
              <Text style={styles.loadingText}>Memuat data...</Text>
            </View>
          ) : locations.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="business-outline" size={64} color="#ccc" />
              <Text style={styles.emptyText}>Belum ada lokasi parkir</Text>
              <Text style={styles.emptySubtext}>Tambah lokasi parkir pertama Anda</Text>
            </View>
          ) : (
            locations.map((location) => (
              <View key={location.id} style={styles.locationCard}>
                <View style={styles.locationContent}>
                  <View style={styles.locationIcon}>
                    <Ionicons name="business" size={24} color="#4285f4" />
                  </View>
                  
                  <View style={styles.locationInfo}>
                    <View style={styles.locationHeader}>
                      <Text style={styles.locationName}>{location.nama_lokasi}</Text>
                      <View style={styles.activeBadge}>
                        <Text style={styles.activeText}>Aktif</Text>
                      </View>
                    </View>
                    
                    <View style={styles.locationDetail}>
                      <Ionicons name="location" size={14} color="#666" />
                      <Text style={styles.locationAddress}>{location.alamat}</Text>
                    </View>
                    
                    <View style={styles.locationDetail}>
                      <Ionicons name="car" size={14} color="#666" />
                      <Text style={styles.locationCapacity}>Kapasitas: {location.kapasitas}</Text>
                    </View>
                    
                    <View style={styles.locationDetail}>
                      <Ionicons name="cash" size={14} color="#666" />
                      <Text style={styles.locationRate}>Tarif: {location.tarif}</Text>
                    </View>
                    
                    <View style={styles.locationDetail}>
                      <Ionicons name="time" size={14} color="#666" />
                      <Text style={styles.locationHours}>Jam: {location.jam_operasional}</Text>
                    </View>
                    
                    <View style={styles.actionButtons}>
                      <TouchableOpacity 
                        style={styles.detailButton} 
                        onPress={() => handleDetailClick(location)}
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
  addLocationSection: {
    marginBottom: 20,
  },
  addLocationButton: {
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
  addLocationText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
  },
  locationsSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  locationCard: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
    elevation: 3,
  },
  locationContent: {
    flexDirection: 'row',
  },
  locationIcon: {
    width: 50,
    height: 50,
    backgroundColor: '#f0f8ff',
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  locationInfo: {
    flex: 1,
  },
  locationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  activeBadge: {
    backgroundColor: '#e8f5e8',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  activeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#4caf50',
  },
  locationDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  locationAddress: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
    flex: 1,
  },
  locationCapacity: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
    flex: 1,
  },
  locationRate: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
    flex: 1,
  },
  locationHours: {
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
    marginTop: 8,
  },
  detailButton: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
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