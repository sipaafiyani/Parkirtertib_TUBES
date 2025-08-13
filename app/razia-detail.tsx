import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function RaziaDetailScreen() {
  const router = useRouter();

  const handleBackPress = () => {
    router.back();
  };

  const handleViewRoute = () => {
    // Functionality to view route to location
    console.log('View route to location');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBackPress}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.warningIcon}>⚠️</Text>
          <Text style={styles.headerTitle}>Detail Razia Aktif</Text>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Main Info Card */}
        <View style={styles.infoCard}>
          {/* Location */}
          <View style={styles.locationSection}>
            <Text style={styles.locationIcon}>📍</Text>
            <Text style={styles.locationText}>Jl. MH Thamrin Utara</Text>
          </View>

          {/* Details Grid */}
          <View style={styles.detailsGrid}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Status:</Text>
              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>Razia</Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Petugas Bertugas:</Text>
              <Text style={styles.detailValue}>Tim Razia</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Update Terakhir:</Text>
              <Text style={styles.detailValue}>Sedang berlangsung</Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Estimasi Kapasitas Terdampak:</Text>
              <Text style={styles.detailValue}>15 slot</Text>
            </View>
          </View>

          {/* Description */}
          <View style={styles.descriptionSection}>
            <Text style={styles.descriptionText}>
              Razia ini sedang berlangsung untuk menertibkan area parkir di lokasi ini. Mohon patuhi rambu lalu lintas dan arahan petugas.
            </Text>
          </View>

          {/* Route Button */}
          <TouchableOpacity style={styles.routeButton} onPress={handleViewRoute}>
            <Text style={styles.routeIcon}>✈️</Text>
            <Text style={styles.routeButtonText}>Lihat Rute ke Lokasi</Text>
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
  warningIcon: {
    fontSize: 24,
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
  locationSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
  },
  locationIcon: {
    fontSize: 24,
    marginRight: 10,
    color: '#ff4444',
  },
  locationText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  detailsGrid: {
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    paddingVertical: 5,
  },
  detailLabel: {
    fontSize: 16,
    color: '#666',
    flex: 1,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    textAlign: 'right',
    flex: 1,
  },
  statusBadge: {
    backgroundColor: '#ff4444',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  statusText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  descriptionSection: {
    marginBottom: 25,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#e8e8e8',
  },
  descriptionText: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  routeButton: {
    backgroundColor: '#4285f4',
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)',
    elevation: 3,
  },
  routeIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  routeButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
});
