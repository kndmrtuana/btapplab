import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from './glass/GlassCard';
import { GlassInput } from './glass/GlassInput';
import { GlassButton } from './glass/GlassButton';
import { useAuth } from '../context/AuthContext';
import { THEME } from '../constants/theme';

interface AuthModalProps {
  visible: boolean;
  onClose: () => void;
  initialMode?: 'signin' | 'signup';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  visible,
  onClose,
  initialMode = 'signin',
}) => {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async () => {
    setErrorMessage(null);
    if (!email.trim() || !password.trim()) {
      setErrorMessage('Lütfen e-posta ve şifrenizi girin.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Şifre en az 6 karakter olmalıdır.');
      return;
    }

    setLoading(true);

    if (mode === 'signin') {
      const { error } = await signIn(email, password);
      setLoading(false);
      if (error) {
        setErrorMessage(error.message || 'Giriş yapılamadı. Bilgilerinizi kontrol edin.');
      } else {
        Alert.alert('Hoş Geldiniz!', 'Başarıyla giriş yapıldı.');
        onClose();
      }
    } else {
      const { error, needsEmailConfirmation } = await signUp(email, password, fullName);
      setLoading(false);
      if (error) {
        setErrorMessage(error.message || 'Kayıt oluşturulamadı.');
      } else {
        if (needsEmailConfirmation) {
          Alert.alert(
            'Kayıt Başarılı!',
            'Lütfen e-posta adresinize gönderilen doğrulama bağlantısına tıklayarak hesabınızı onaylayın.'
          );
        } else {
          Alert.alert('Kayıt Başarılı!', 'Hesabınız oluşturuldu ve giriş yapıldı.');
        }
        onClose();
      }
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={onClose}
        />

        <GlassCard
          style={styles.card}
          borderRadius={26}
          gradientColors={['rgba(255, 255, 255, 0.18)', 'rgba(255, 255, 255, 0.06)']}
          borderColor="rgba(255, 255, 255, 0.28)"
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>
                {mode === 'signin' ? 'Giriş Yap' : 'Hesap Oluştur'}
              </Text>
              <Text style={styles.subtitle}>
                {mode === 'signin'
                  ? 'Bulut senkronizasyonu için hesabınıza giriş yapın.'
                  : 'Görevlerinizi tüm cihazlarda eşitlemek için kaydolun.'}
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              activeOpacity={0.7}
            >
              <Ionicons name="close" size={20} color={THEME.text.muted} />
            </TouchableOpacity>
          </View>

          {/* Mode Switcher Tabs */}
          <View style={styles.modeTabs}>
            <TouchableOpacity
              onPress={() => {
                setMode('signin');
                setErrorMessage(null);
              }}
              style={[styles.modeTab, mode === 'signin' && styles.modeTabActive]}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.modeTabText,
                  mode === 'signin' && styles.modeTabTextActive,
                ]}
              >
                Giriş Yap
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setMode('signup');
                setErrorMessage(null);
              }}
              style={[styles.modeTab, mode === 'signup' && styles.modeTabActive]}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.modeTabText,
                  mode === 'signup' && styles.modeTabTextActive,
                ]}
              >
                Kayıt Ol
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {errorMessage && (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={16} color={THEME.colors.danger} />
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            )}

            {mode === 'signup' && (
              <>
                <Text style={styles.label}>AD SOYAD</Text>
                <GlassInput
                  placeholder="Örn: Ahmet Yılmaz"
                  value={fullName}
                  onChangeText={setFullName}
                  leftIcon={<Ionicons name="person-outline" size={18} color={THEME.text.muted} />}
                  containerStyle={styles.inputSpacing}
                />
              </>
            )}

            <Text style={styles.label}>E-POSTA ADRESİ</Text>
            <GlassInput
              placeholder="ornek@email.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              leftIcon={<Ionicons name="mail-outline" size={18} color={THEME.text.muted} />}
              containerStyle={styles.inputSpacing}
            />

            <Text style={styles.label}>ŞİFRE</Text>
            <GlassInput
              placeholder="En az 6 karakter..."
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              leftIcon={<Ionicons name="lock-closed-outline" size={18} color={THEME.text.muted} />}
              containerStyle={styles.inputSpacing}
            />

            <View style={styles.actionContainer}>
              <GlassButton
                title={mode === 'signin' ? 'Giriş Yap' : 'Kayıt Ol'}
                variant="primary"
                size="large"
                loading={loading}
                onPress={handleSubmit}
                icon={
                  <Ionicons
                    name={mode === 'signin' ? 'log-in-outline' : 'person-add-outline'}
                    size={20}
                    color="#fff"
                  />
                }
              />
            </View>

            <View style={styles.footerNote}>
              <Text style={styles.footerText}>
                {mode === 'signin'
                  ? 'Henüz bir hesabınız yok mu?'
                  : 'Zaten bir hesabınız var mı?'}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setMode(mode === 'signin' ? 'signup' : 'signin');
                  setErrorMessage(null);
                }}
              >
                <Text style={styles.switchLink}>
                  {mode === 'signin' ? ' Kayıt Ol' : ' Giriş Yap'}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </GlassCard>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 5, 16, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    padding: 22,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  title: {
    color: THEME.text.primary,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  subtitle: {
    color: THEME.text.muted,
    fontSize: 12,
    marginTop: 4,
    maxWidth: 280,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeTabs: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 14,
    padding: 4,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  modeTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 10,
  },
  modeTabActive: {
    backgroundColor: 'rgba(139, 92, 246, 0.35)',
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.6)',
  },
  modeTabText: {
    color: THEME.text.muted,
    fontSize: 13,
    fontWeight: '500',
  },
  modeTabTextActive: {
    color: THEME.text.primary,
    fontWeight: '700',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.4)',
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
    gap: 8,
  },
  errorText: {
    color: '#fca5a5',
    fontSize: 12,
    flex: 1,
  },
  label: {
    color: THEME.text.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
    marginTop: 10,
    marginBottom: 6,
  },
  inputSpacing: {
    marginBottom: 6,
  },
  actionContainer: {
    marginTop: 18,
    marginBottom: 12,
  },
  footerNote: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 6,
  },
  footerText: {
    color: THEME.text.muted,
    fontSize: 13,
  },
  switchLink: {
    color: THEME.colors.secondary,
    fontSize: 13,
    fontWeight: '700',
  },
});
