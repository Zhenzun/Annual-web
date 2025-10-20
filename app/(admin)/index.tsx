import { Redirect } from 'expo-router';

export default function AdminIndex() {
  // File ini berfungsi untuk mengarahkan pengguna
  // dari rute dasar '/admin' atau '/(admin)' 
  // ke halaman default '/(admin)/dashboard'.
  return <Redirect href="/(admin)/dashboard" />;
}
