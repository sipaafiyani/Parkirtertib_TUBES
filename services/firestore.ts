import { db } from '../firebase.config';

export interface Pelanggaran {
  id?: string;
  nama_aktivitas: string;
  alamat: string;
  plat_kendaraan: string;
  tanggal: Date;
  latitude?: number;
  longitude?: number;
  foto_url?: string;
  created_at: Date;
}

export interface LokasiParkir {
  id?: string;
  nama_lokasi: string;
  alamat: string;
  kapasitas: string;
  tarif: string;
  jam_operasional: string;
  fasilitas: string;
  kontak: string;
  created_at: Date;
}

const COLLECTION_NAME = 'pelanggaran';
const LOKASI_PARKIR_COLLECTION = 'lokasi_parkir';

// Helper function to remove undefined fields
const cleanData = (obj: any) => {
  const cleaned: any = {};
  Object.keys(obj).forEach(key => {
    if (obj[key] !== undefined) {
      cleaned[key] = obj[key];
    }
  });
  return cleaned;
};

// Tambah pelanggaran baru
export const addPelanggaran = async (data: Omit<Pelanggaran, 'id' | 'created_at'>) => {
  try {
    const { Timestamp, collection, addDoc } = require('firebase/firestore');
    const pelanggaranData = cleanData({
      ...data,
      tanggal: Timestamp.fromDate(data.tanggal),
      created_at: Timestamp.fromDate(new Date())
    });
    const docRef = await addDoc(collection(db, COLLECTION_NAME), pelanggaranData);
    return docRef.id;
  } catch (error) {
    console.error('Error adding pelanggaran:', error);
    throw error;
  }
};

// Get semua pelanggaran
export const getAllPelanggaran = async (): Promise<Pelanggaran[]> => {
  try {
    const { collection, query, orderBy, getDocs } = require('firebase/firestore');
    const q = query(collection(db, COLLECTION_NAME), orderBy('created_at', 'desc'));
    const querySnapshot = await getDocs(q);
    
    const pelanggaran: Pelanggaran[] = [];
    
    querySnapshot.forEach((doc: any) => {
      const data = doc.data();
      pelanggaran.push({
        id: doc.id,
        ...data,
        tanggal: data.tanggal.toDate(),
        created_at: data.created_at.toDate()
      } as Pelanggaran);
    });
    
    return pelanggaran;
  } catch (error) {
    console.error('Error getting pelanggaran:', error);
    throw error;
  }
};

// Get pelanggaran by ID
export const getPelanggaranById = async (id: string): Promise<Pelanggaran | null> => {
  try {
    const { doc, getDoc } = require('firebase/firestore');
    const docSnap = await getDoc(doc(db, COLLECTION_NAME, id));
    
    if (docSnap.exists()) {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        ...data,
        tanggal: data.tanggal.toDate(),
        created_at: data.created_at.toDate()
      } as Pelanggaran;
    }
    
    return null;
  } catch (error) {
    console.error('Error getting pelanggaran by ID:', error);
    throw error;
  }
};

// === LOKASI PARKIR FUNCTIONS ===

// Tambah lokasi parkir baru
export const addLokasiParkir = async (data: Omit<LokasiParkir, 'id' | 'created_at'>) => {
  try {
    const { Timestamp, collection, addDoc } = require('firebase/firestore');
    const lokasiData = {
      ...data,
      created_at: Timestamp.fromDate(new Date())
    };
    const docRef = await addDoc(collection(db, LOKASI_PARKIR_COLLECTION), lokasiData);
    return docRef.id;
  } catch (error) {
    console.error('Error adding lokasi parkir:', error);
    throw error;
  }
};

// Get semua lokasi parkir
export const getAllLokasiParkir = async (): Promise<LokasiParkir[]> => {
  try {
    const { collection, query, orderBy, getDocs } = require('firebase/firestore');
    const q = query(collection(db, LOKASI_PARKIR_COLLECTION), orderBy('created_at', 'desc'));
    const querySnapshot = await getDocs(q);
    
    const lokasiParkir: LokasiParkir[] = [];
    
    querySnapshot.forEach((doc: any) => {
      const data = doc.data();
      lokasiParkir.push({
        id: doc.id,
        ...data,
        created_at: data.created_at.toDate()
      } as LokasiParkir);
    });
    
    return lokasiParkir;
  } catch (error) {
    console.error('Error getting lokasi parkir:', error);
    throw error;
  }
};

// Get lokasi parkir by ID
export const getLokasiParkirById = async (id: string): Promise<LokasiParkir | null> => {
  try {
    const { doc, getDoc } = require('firebase/firestore');
    const docSnap = await getDoc(doc(db, LOKASI_PARKIR_COLLECTION, id));
    
    if (docSnap.exists()) {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        ...data,
        created_at: data.created_at.toDate()
      } as LokasiParkir;
    }
    
    return null;
  } catch (error) {
    console.error('Error getting lokasi parkir by ID:', error);
    throw error;
  }
};

// Update lokasi parkir
export const updateLokasiParkir = async (id: string, data: Omit<LokasiParkir, 'id' | 'created_at'>) => {
  try {
    const { doc, updateDoc } = require('firebase/firestore');
    const docRef = doc(db, LOKASI_PARKIR_COLLECTION, id);
    await updateDoc(docRef, data);
  } catch (error) {
    console.error('Error updating lokasi parkir:', error);
    throw error;
  }
};

// Delete lokasi parkir
export const deleteLokasiParkir = async (id: string) => {
  try {
    const { doc, deleteDoc } = require('firebase/firestore');
    const docRef = doc(db, LOKASI_PARKIR_COLLECTION, id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error deleting lokasi parkir:', error);
    throw error;
  }
};