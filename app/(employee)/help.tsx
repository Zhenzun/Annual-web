import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export default function Help() {
  const contactHR = () => {
    Linking.openURL('mailto:hr@company.com?subject=Bantuan%20Annual%20App&body=Halo%20HR%20Team,');
  };

  const callHR = () => {
    Linking.openURL('tel:+622112345678');
  };

  const faqItems = [
    {
      question: "Berapa lama proses approval cuti?",
      answer: "Biasanya 1-2 hari kerja. Jika lebih dari 3 hari, silakan hubungi HR."
    },
    {
      question: "Apakah bisa membatalkan pengajuan cuti?",
      answer: "Ya, selama status masih 'Menunggu'. Setelah disetujui, pembatalan perlu konfirmasi atasan."
    },
    {
      question: "Dokumen apa yang perlu dilampirkan untuk cuti sakit?",
      answer: "Surat keterangan dokter asli yang mencantumkan tanggal dan diagnosa."
    },
    {
      question: "Bagaimana jika kuota cuti habis?",
      answer: "Anda bisa mengajukan cuti tanpa gaji dengan persetujuan atasan dan HR."
    },
    {
      question: "Kapan cuti tahunan direset?",
      answer: "Setiap 1 Januari. Sisa cuti tahun sebelumnya tidak dapat dibawa."
    }
  ];

  const tips = [
    "💡 Ajukan cuti minimal 3 hari sebelumnya untuk memudahkan proses approval",
    "💡 Periksa kuota cuti sebelum mengajukan untuk menghindari penolakan",
    "💡 Aktifkan notifikasi untuk mendapatkan update status pengajuan real-time",
    "💡 Simpan bukti approval cuti untuk keperluan administrasi",
    "💡 Hubungi HR segera jika ada ketidaksesuaian dalam data cuti Anda"
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Bantuan ❓</Text>
        <Text style={styles.subtitle}>Dapatkan bantuan untuk menggunakan sistem</Text>
      </View>

      {/* Contact Card */}
      <Card style={styles.section}>
        <CardContent>
          <View style={styles.contactCard}>
            <LinearGradient
              colors={['#06B6D4', '#2563EB']}
              style={styles.contactIcon}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons name="mail" size={32} color="#fff" />
            </LinearGradient>
            <Text style={styles.contactTitle}>Butuh Bantuan?</Text>
            <Text style={styles.contactDescription}>
              Tim HR kami siap membantu Anda dengan pertanyaan seputar cuti, profil, atau sistem secara umum.
            </Text>
            
            <View style={styles.contactInfo}>
              <View style={styles.contactItem}>
                <Ionicons name="mail" size={20} color="#06B6D4" />
                <View style={styles.contactTextContainer}>
                  <Text style={styles.contactLabel}>Email</Text>
                  <Text style={styles.contactValue}>hr@company.com</Text>
                </View>
              </View>
              <View style={styles.contactItem}>
                <Ionicons name="call" size={20} color="#06B6D4" />
                <View style={styles.contactTextContainer}>
                  <Text style={styles.contactLabel}>Telepon</Text>
                  <Text style={styles.contactValue}>+62 21 1234 5678</Text>
                </View>
              </View>
              <View style={styles.contactItem}>
                <Ionicons name="time" size={20} color="#06B6D4" />
                <View style={styles.contactTextContainer}>
                  <Text style={styles.contactLabel}>Jam Operasional</Text>
                  <Text style={styles.contactValue}>Senin - Jumat, 09:00 - 17:00 WIB</Text>
                </View>
              </View>
            </View>

            <View style={styles.contactButtons}>
              <Button 
                title="Email HR" 
                onPress={contactHR}
                size="lg"
              />
              <Button 
                title="Telepon HR" 
                variant="outline"
                onPress={callHR}
                size="lg"
              />
            </View>
          </View>
        </CardContent>
      </Card>

      {/* FAQ Section */}
      <Card style={styles.section}>
        <CardHeader>
          <CardTitle>Pertanyaan Umum (FAQ)</CardTitle>
        </CardHeader>
        <CardContent>
          <View style={styles.faqList}>
            {faqItems.map((item, index) => (
              <View key={index} style={styles.faqItem}>
                <View style={styles.faqQuestion}>
                  <Ionicons name="help-circle" size={20} color="#06B6D4" />
                  <Text style={styles.faqQuestionText}>{item.question}</Text>
                </View>
                <Text style={styles.faqAnswer}>{item.answer}</Text>
              </View>
            ))}
          </View>
        </CardContent>
      </Card>

      {/* Tips Section */}
      <Card style={styles.section}>
        <CardHeader>
          <CardTitle>Tips & Panduan</CardTitle>
        </CardHeader>
        <CardContent>
          <View style={styles.tipsList}>
            {tips.map((tip, index) => (
              <View key={index} style={styles.tipItem}>
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            ))}
          </View>
        </CardContent>
      </Card>

      {/* Quick Guide */}
      <Card style={styles.section}>
        <CardHeader>
          <CardTitle>Panduan Cepat</CardTitle>
        </CardHeader>
        <CardContent>
          <View style={styles.guideList}>
            <View style={styles.guideItem}>
              <View style={styles.guideStep}>
                <Text style={styles.guideNumber}>1</Text>
              </View>
              <View style={styles.guideContent}>
                <Text style={styles.guideTitle}>Pilih Jenis Cuti</Text>
                <Text style={styles.guideDescription}>Pilih jenis cuti yang sesuai dengan kebutuhan Anda</Text>
              </View>
            </View>
            <View style={styles.guideItem}>
              <View style={styles.guideStep}>
                <Text style={styles.guideNumber}>2</Text>
              </View>
              <View style={styles.guideContent}>
                <Text style={styles.guideTitle}>Isi Formulir</Text>
                <Text style={styles.guideDescription}>Isi tanggal cuti dan alasan dengan jelas</Text>
              </View>
            </View>
            <View style={styles.guideItem}>
              <View style={styles.guideStep}>
                <Text style={styles.guideNumber}>3</Text>
              </View>
              <View style={styles.guideContent}>
                <Text style={styles.guideTitle}>Tunggu Approval</Text>
                <Text style={styles.guideDescription}>Pantau status pengajuan di halaman riwayat</Text>
              </View>
            </View>
          </View>
        </CardContent>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    padding: 24,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#64748B',
  },
  section: {
    margin: 16,
    marginTop: 0,
  },
  contactCard: {
    alignItems: 'center',
    padding: 24,
  },
  contactIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  contactTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 8,
    textAlign: 'center',
  },
  contactDescription: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  contactInfo: {
    width: '100%',
    gap: 16,
    marginBottom: 24,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
  },
  contactTextContainer: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 4,
  },
  contactValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
  },
  contactButtons: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  faqList: {
    gap: 20,
  },
  faqItem: {
    gap: 8,
  },
  faqQuestion: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  faqQuestionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
    flex: 1,
    lineHeight: 22,
  },
  faqAnswer: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 20,
    marginLeft: 32,
  },
  tipsList: {
    gap: 12,
  },
  tipItem: {
    padding: 12,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
  },
  tipText: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 20,
  },
  guideList: {
    gap: 16,
  },
  guideItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  guideStep: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#06B6D4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  guideNumber: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  guideContent: {
    flex: 1,
  },
  guideTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 4,
  },
  guideDescription: {
    fontSize: 14,
    color: '#64748B',
    lineHeight: 20,
  },
});