import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from './glass/GlassCard';
import { GlassButton } from './glass/GlassButton';
import { AuthModal } from './AuthModal';
import { useAuth } from '../context/AuthContext';
import { TaskStatsData } from '../types/task';
import { THEME } from '../constants/theme';

interface ProfileViewProps {
  stats: TaskStatsData;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ stats }) => {
  const { user, profile, signOut } = useAuth();
  const [authModalVisible, setAuthModalVisible] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

  const handleSignOut = () => {
    Alert.alert('Çıkış Yap', 'Oturumunuzu kapatmak istediğinize emin misiniz?', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Çıkış Yap',
        style: 'destructive',
        onPress: async () => {
          await signOut();
        },
      },
    ]);
  };

  const displayName = profile?.full_name || user?.user_metadata?.full_name || 'Kullanıcı';
  const displayEmail = user?.email || 'Misafir Kullanıcı';
  const initials = displayName
    .split(' ')
    .map((w: string) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'K';

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* User Header Glass Card */}
      <GlassCard
        style={styles.userCard}
        borderRadius={26}
        gradientColors={['rgba(255, 255, 255, 0.16)', 'rgba(255, 255, 255, 0.05)']}
      >
        <View style={styles.userRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user ? initials : '✨'}</Text>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user ? displayName : 'Misafir Modu'}</Text>
            <Text style={styles.userEmail}>{displayEmail}</Text>
            <View style={styles.statusBadge}>
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: user ? THEME.colors.success : THEME.colors.warning },
                ]}
              />
              <Text style={styles.statusText}>
                {user ? 'Supabase Bulut Aktif' : 'Yerel Depolama (Oturum Açılmadı)'}
              </Text>
            </View>
          </View>
        </View>

        {!user ? (
          <View style={styles.authButtonsRow}>
            <GlassButton
              title="Giriş Yap"
              variant="primary"
              size="medium"
              style={{ flex: 1 }}
              onPress={() => {
                setAuthMode('signin');
                setAuthModalVisible(true);
              }}
              icon={<Ionicons name="log-in-outline" size={18} color="#fff" />}
            />
            <GlassButton
              title="Kayıt Ol"
              variant="glass"
              size="medium"
              style={{ flex: 1 }}
              onPress={() => {
                setAuthMode('signup');
                setAuthModalVisible(true);
              }}
              icon={<Ionicons name="person-add-outline" size={18} color="#fff" />}
            />
          </View>
        ) : (
          <View style={styles.signOutWrapper}>
            <GlassButton
              title="Oturumu Kapat"
              variant="danger"
              size="medium"
              onPress={handleSignOut}
              icon={<Ionicons name="log-out-outline" size={18} color="#ef4444" />}
            />
          </View>
        )}
      </GlassCard>

      {/* Stats Summary Glass Card */}
      <Text style={styles.sectionHeader}>GÖREV İSTATİSTİKLERİ</Text>
      <GlassCard style={styles.statsCard} borderRadius={22}>
        <View style={styles.statRow}>
          <View style={styles.statBox}>
            <Ionicons name="trophy-outline" size={24} color={THEME.colors.secondary} />
            <Text style={styles.statNumber}>{stats.completed}</Text>
            <Text style={styles.statLabel}>Tamamlanan</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statBox}>
            <Ionicons name="time-outline" size={24} color={THEME.colors.warning} />
            <Text style={styles.statNumber}>{stats.active}</Text>
            <Text style={styles.statLabel}>Bekleyen</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statBox}>
            <Ionicons name="pie-chart-outline" size={24} color={THEME.colors.primary} />
            <Text style={styles.statNumber}>%{stats.percentage}</Text>
            <Text style={styles.statLabel}>Başarı Oranı</Text>
          </View>
        </View>
      </GlassCard>

      {/* Backend & Cloud Details */}
      <Text style={styles.sectionHeader}>BULUT & SİSTEM</Text>
      <GlassCard style={styles.infoCard} borderRadius={22}>
        <View style={styles.infoRow}>
          <View style={styles.infoIconWrapper}>
            <Ionicons name="server-outline" size={18} color={THEME.colors.secondary} />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Backend Sağlayıcı</Text>
            <Text style={styles.infoSubtitle}>Supabase PostgreSQL (EU West)</Text>
          </View>
        </View>

        <View style={styles.innerDivider} />

        <View style={styles.infoRow}>
          <View style={styles.infoIconWrapper}>
            <Ionicons name="shield-checkmark-outline" size={18} color={THEME.colors.success} />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Veri Güvenliği</Text>
            <Text style={styles.infoSubtitle}>Row Level Security (RLS) Etkin</Text>
          </View>
        </View>

        <View style={styles.innerDivider} />

        <View style={styles.infoRow}>
          <View style={styles.infoIconWrapper}>
            <Ionicons name="sync-outline" size={18} color={THEME.colors.primary} />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Senkronizasyon</Text>
            <Text style={styles.infoSubtitle}>
              {user ? 'Bulut ve Cihaz Eşitleniyor' : 'Yalnızca Cihaz Hafızası'}
            </Text>
          </View>
        </View>
      </GlassCard>

      <AuthModal
        visible={authModalVisible}
        onClose={() => setAuthModalVisible(false)}
        initialMode={authMode}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 110,
  },
  userCard: {
    padding: 20,
    marginBottom: 20,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatar: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: 'rgba(168, 85, 247, 0.25)',
    borderWidth: 1.5,
    borderColor: 'rgba(168, 85, 247, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '800',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    color: THEME.text.primary,
    fontSize: 19,
    fontWeight: '700',
    marginBottom: 3,
  },
  userEmail: {
    color: THEME.text.muted,
    fontSize: 13,
    marginBottom: 6,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  statusText: {
    color: THEME.text.secondary,
    fontSize: 11,
    fontWeight: '500',
  },
  authButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
  },
  signOutWrapper: {
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
  },
  sectionHeader: {
    color: THEME.text.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 10,
    marginLeft: 4,
  },
  statsCard: {
    padding: 18,
    marginBottom: 20,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    color: THEME.text.primary,
    fontSize: 20,
    fontWeight: '800',
    marginTop: 6,
  },
  statLabel: {
    color: THEME.text.muted,
    fontSize: 11,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 36,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  infoCard: {
    padding: 16,
    marginBottom: 20,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 14,
  },
  infoIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    color: THEME.text.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  infoSubtitle: {
    color: THEME.text.muted,
    fontSize: 12,
    marginTop: 2,
  },
  innerDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    marginVertical: 4,
  },
});
