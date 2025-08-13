import { useRouter, useFocusEffect } from 'expo-router';
import React, { useState, useEffect, useCallback } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getAllPelanggaran, Pelanggaran } from '../../services/firestore';
import { Ionicons } from '@expo/vector-icons';

export default function HomeScreen() {
  const router = useRouter();
  const [violations, setViolations] = useState<Pelanggaran[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [todayCount, setTodayCount] = useState(0);

  const handleLocationClick = () => {
    // Location tab removed
  };

  const handleLaporkanInsidenClick = () => {
    router.push('/laporkan-insiden');
  };

  const loadDashboardData = async () => {
    try {
      const data = await getAllPelanggaran();
      setViolations(data);
      
      // Count today's violations
      const today = new Date();
      const todayViolations = data.filter(v => {
        const violationDate = new Date(v.tanggal);
        return violationDate.toDateString() === today.toDateString();
      });
      setTodayCount(todayViolations.length);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Auto refresh when screen gets focus
  useFocusEffect(
    useCallback(() => {
      loadDashboardData();
    }, [])
  );

  const handlePelanggaranClick = () => {
    router.push('/(tabs)/violations');
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <Ionicons name="shield-checkmark" size={24} color="white" style={styles.headerIcon} />
            <Text style={styles.headerTitle}>Parkir Tertib</Text>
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
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#4285f4" />
            <Text style={styles.loadingText}>Memuat data...</Text>
          </View>
        ) : (
          <>
            {/* Top Stats Cards */}
            <View style={styles.topStatsContainer}>
              <TouchableOpacity style={styles.statCard} onPress={handlePelanggaranClick}>
                <View style={styles.statIconContainer}>
                  <Ionicons name="document-text" size={24} color="#4285f4" />
                </View>
                <Text style={[styles.statNumber, styles.blueNumber]}>{violations.length}</Text>
                <Text style={styles.statLabel}>Total Laporan</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.statCard}>
                <View style={styles.statIconContainer}>
                  <Ionicons name="today" size={24} color="#f97316" />
                </View>
                <Text style={[styles.statNumber, styles.orangeNumber]}>{todayCount}</Text>
                <Text style={styles.statLabel}>Hari Ini</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* Dashboard Penegakan Section */}
        <View style={styles.enforcementSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.warningIconHeader}>⚠️</Text>
            <Text style={styles.sectionTitle}>Dashboard Penegakan</Text>
          </View>

          <TouchableOpacity style={styles.incidentReportButton} onPress={handleLaporkanInsidenClick}>
            <Ionicons name="add-circle" size={20} color="#4285f4" style={styles.incidentIcon} />
            <Text style={styles.incidentButtonText}>Laporkan Pelanggaran Baru</Text>
          </TouchableOpacity>

          <View style={styles.dailyStatsSection}>
            <Text style={styles.dailyStatsTitle}>Status Hari Ini</Text>
            
            <View style={styles.dailyStatsGrid}>
              <View style={styles.dailyStatItem}>
                <Ionicons name="clipboard" size={16} color="#666" />
                <Text style={styles.dailyStatLabel}>Pelanggaran Tercatat:</Text>
                <Text style={styles.dailyStatValue}>{violations.length} kasus</Text>
              </View>
              <View style={styles.dailyStatItem}>
                <Ionicons name="camera" size={16} color="#666" />
                <Text style={styles.dailyStatLabel}>Laporan Hari Ini:</Text>
                <Text style={styles.dailyStatValue}>{todayCount} laporan</Text>
              </View>
              <View style={styles.dailyStatItem}>
                <Ionicons name="time" size={16} color="#666" />
                <Text style={styles.dailyStatLabel}>Terakhir Update:</Text>
                <Text style={styles.dailyStatValue}>
                  {violations.length > 0 
                    ? new Date(Math.max(...violations.map(v => v.created_at.getTime()))).toLocaleTimeString('id-ID', {hour: '2-digit', minute: '2-digit'})
                    : '-'
                  }
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Recent Activity */}
        {violations.length > 0 && (
          <View style={styles.recentSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.recentIcon}>🕒</Text>
              <Text style={styles.sectionTitle}>Aktivitas Terbaru</Text>
            </View>
            
            {violations.slice(0, 3).map((violation, index) => (
              <TouchableOpacity 
                key={violation.id} 
                style={styles.recentItem}
                onPress={() => router.push({
                  pathname: '/detail-pelanggaran',
                  params: { id: violation.id }
                })}
              >
                <View style={styles.recentItemLeft}>
                  <View style={styles.recentIcon}>
                    <Ionicons name="warning" size={16} color="#f97316" />
                  </View>
                  <View style={styles.recentInfo}>
                    <Text style={styles.recentTitle}>{violation.nama_aktivitas}</Text>
                    <Text style={styles.recentLocation}>{violation.alamat}</Text>
                  </View>
                </View>
                <Text style={styles.recentTime}>
                  {violation.created_at.toLocaleTimeString('id-ID', {hour: '2-digit', minute: '2-digit'})}
                </Text>
              </TouchableOpacity>
            ))}
            
            <TouchableOpacity style={styles.viewAllButton} onPress={handlePelanggaranClick}>
              <Text style={styles.viewAllText}>Lihat Semua</Text>
              <Ionicons name="arrow-forward" size={16} color="#4285f4" />
            </TouchableOpacity>
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.quickActionsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.quickActionsIcon}>⚡</Text>
            <Text style={styles.sectionTitle}>Aksi Cepat</Text>
          </View>
          
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity style={styles.quickActionCard} onPress={handleLaporkanInsidenClick}>
              <View style={styles.quickActionIcon}>
                <Ionicons name="camera" size={24} color="white" />
              </View>
              <Text style={styles.quickActionText}>Laporkan Pelanggaran</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.quickActionCard} onPress={handlePelanggaranClick}>
              <View style={[styles.quickActionIcon, styles.quickActionIconSecondary]}>
                <Ionicons name="list" size={24} color="white" />
              </View>
              <Text style={styles.quickActionText}>Lihat Semua Data</Text>
            </TouchableOpacity>
          </View>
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
    fontSize: 24,
    color: 'white',
  },
  notificationBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#ff4444',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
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
  topStatsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
    justifyContent: 'center',
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    boxShadow: '0px 2px 3.84px rgba(0, 0, 0, 0.1)',
    elevation: 5,
  },
  statIconContainer: {
    marginBottom: 8,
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
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  blueNumber: {
    color: '#3b82f6',
  },
  orangeNumber: {
    color: '#f97316',
  },
  redNumber: {
    color: '#ef4444',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
  },
  enforcementSection: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
    boxShadow: '0px 2px 3.84px rgba(0, 0, 0, 0.1)',
    elevation: 5,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  warningIconHeader: {
    fontSize: 20,
    marginRight: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  incidentReportButton: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 24,
    boxShadow: '0px 1px 2px rgba(0, 0, 0, 0.05)',
    elevation: 2,
  },
  incidentIcon: {
    marginRight: 8,
  },
  incidentButtonText: {
    color: '#1f2937',
    fontSize: 16,
    fontWeight: '600',
  },
  dailyStatsSection: {
    marginTop: 4,
  },
  dailyStatsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  dailyStatsGrid: {
    gap: 12,
  },
  dailyStatItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  dailyStatLabel: {
    fontSize: 14,
    color: '#1f2937',
    flex: 1,
  },
  dailyStatValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  locationSection: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    boxShadow: '0px 2px 3.84px rgba(0, 0, 0, 0.1)',
    elevation: 5,
  },
  locationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  locationSectionIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  locationTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  locationCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  locationInfo: {
    flex: 1,
  },
  locationName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  locationDetails: {
    fontSize: 14,
    color: '#6b7280',
  },
  locationStatus: {
    alignItems: 'flex-end',
  },
  activeButton: {
    backgroundColor: '#1f2937',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 4,
  },
  activeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  capacityText: {
    fontSize: 12,
    color: '#6b7280',
  },
  recentSection: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    boxShadow: '0px 2px 3.84px rgba(0, 0, 0, 0.1)',
    elevation: 5,
  },
  recentIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  recentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  recentItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  recentInfo: {
    marginLeft: 12,
    flex: 1,
  },
  recentTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  recentLocation: {
    fontSize: 12,
    color: '#666',
  },
  recentTime: {
    fontSize: 12,
    color: '#999',
    fontWeight: '500',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    paddingVertical: 8,
  },
  viewAllText: {
    fontSize: 14,
    color: '#4285f4',
    fontWeight: '600',
    marginRight: 8,
  },
  quickActionsSection: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    boxShadow: '0px 2px 3.84px rgba(0, 0, 0, 0.1)',
    elevation: 5,
  },
  quickActionsIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  quickActionCard: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  quickActionIcon: {
    backgroundColor: '#4285f4',
    borderRadius: 25,
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  quickActionIconSecondary: {
    backgroundColor: '#f97316',
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
});
