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
import { Category, Priority } from '../types/task';
import { THEME } from '../constants/theme';

interface AddTaskModalProps {
  visible: boolean;
  onClose: () => void;
  onAddTask: (task: {
    title: string;
    description?: string;
    category: Exclude<Category, 'All'>;
    priority: Priority;
    dueDate?: string;
  }) => void;
}

const DUE_DATE_PRESETS = ['Bugün', 'Yarın', 'Bu Hafta', 'Tarihsiz'];

export const AddTaskModal: React.FC<AddTaskModalProps> = ({
  visible,
  onClose,
  onAddTask,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Exclude<Category, 'All'>>('Work');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState<string>('Bugün');

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert('Eksik Bilgi', 'Lütfen görev için bir başlık girin.');
      return;
    }

    onAddTask({
      title: title.trim(),
      description: description.trim() ? description.trim() : undefined,
      category,
      priority,
      dueDate: dueDate !== 'Tarihsiz' ? dueDate : undefined,
    });

    // Reset Form
    setTitle('');
    setDescription('');
    setCategory('Work');
    setPriority('medium');
    setDueDate('Bugün');
    onClose();
  };

  const categories = THEME.categories.filter((c) => c.key !== 'All') as {
    key: Exclude<Category, 'All'>;
    label: string;
    icon: string;
    color: string;
  }[];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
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
          style={styles.modalContent}
          borderRadius={28}
          gradientColors={['rgba(255, 255, 255, 0.18)', 'rgba(255, 255, 255, 0.08)']}
          borderColor="rgba(255, 255, 255, 0.3)"
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>Yeni Görev Ekle</Text>
              <Text style={styles.headerSubtitle}>Cam efektli listene yeni bir hedef ekle</Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              activeOpacity={0.7}
            >
              <Ionicons name="close" size={20} color={THEME.text.muted} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Title Input */}
            <Text style={styles.sectionLabel}>GÖREV BAŞLIĞI</Text>
            <GlassInput
              placeholder="Örn: Proje sunumunu tamamla..."
              value={title}
              onChangeText={setTitle}
              allowClear
              containerStyle={styles.inputContainer}
              leftIcon={<Ionicons name="checkbox-outline" size={18} color={THEME.colors.primary} />}
            />

            {/* Description Input */}
            <Text style={styles.sectionLabel}>AÇIKLAMA (OPSİYONEL)</Text>
            <GlassInput
              placeholder="Ek detaylar, notlar veya bağlantılar..."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={2}
              style={{ height: 60, textAlignVertical: 'top' }}
              containerStyle={[styles.inputContainer, { minHeight: 70 }]}
              leftIcon={<Ionicons name="document-text-outline" size={18} color={THEME.text.muted} />}
            />

            {/* Category Selector */}
            <Text style={styles.sectionLabel}>KATEGORİ</Text>
            <View style={styles.pillRow}>
              {categories.map((c) => {
                const isSelected = category === c.key;
                return (
                  <TouchableOpacity
                    key={c.key}
                    onPress={() => setCategory(c.key)}
                    style={[
                      styles.pill,
                      isSelected && {
                        borderColor: c.color,
                        backgroundColor: 'rgba(255, 255, 255, 0.18)',
                      },
                    ]}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={c.icon as any}
                      size={13}
                      color={isSelected ? c.color : THEME.text.muted}
                      style={{ marginRight: 5 }}
                    />
                    <Text
                      style={[
                        styles.pillText,
                        isSelected && { color: THEME.text.primary, fontWeight: '700' },
                      ]}
                    >
                      {c.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Priority Selector */}
            <Text style={styles.sectionLabel}>ÖNCELİK DERECESİ</Text>
            <View style={styles.pillRow}>
              {(['low', 'medium', 'high'] as Priority[]).map((p) => {
                const isSelected = priority === p;
                const pInfo = THEME.priorities[p];
                return (
                  <TouchableOpacity
                    key={p}
                    onPress={() => setPriority(p)}
                    style={[
                      styles.pill,
                      isSelected && {
                        borderColor: pInfo.color,
                        backgroundColor: pInfo.bg,
                      },
                    ]}
                    activeOpacity={0.7}
                  >
                    <View
                      style={[
                        styles.priorityDot,
                        { backgroundColor: isSelected ? pInfo.color : THEME.text.muted },
                      ]}
                    />
                    <Text
                      style={[
                        styles.pillText,
                        isSelected && { color: pInfo.color, fontWeight: '700' },
                      ]}
                    >
                      {pInfo.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Due Date Presets */}
            <Text style={styles.sectionLabel}>ZAMAN PLANI</Text>
            <View style={styles.pillRow}>
              {DUE_DATE_PRESETS.map((d) => {
                const isSelected = dueDate === d;
                return (
                  <TouchableOpacity
                    key={d}
                    onPress={() => setDueDate(d)}
                    style={[
                      styles.pill,
                      isSelected && {
                        borderColor: THEME.colors.secondary,
                        backgroundColor: 'rgba(6, 182, 212, 0.15)',
                      },
                    ]}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.pillText,
                        isSelected && { color: THEME.colors.secondary, fontWeight: '700' },
                      ]}
                    >
                      {d}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Action Buttons */}
            <View style={styles.actions}>
              <GlassButton
                title="Görevi Oluştur"
                variant="primary"
                size="large"
                onPress={handleSave}
                icon={<Ionicons name="sparkles" size={18} color="#fff" />}
              />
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
    backgroundColor: 'rgba(5, 5, 16, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    padding: 22,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    maxHeight: '88%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerTitle: {
    color: THEME.text.primary,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  headerSubtitle: {
    color: THEME.text.muted,
    fontSize: 12,
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionLabel: {
    color: THEME.text.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginTop: 14,
    marginBottom: 8,
  },
  inputContainer: {
    marginBottom: 4,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 6,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  pillText: {
    color: THEME.text.secondary,
    fontSize: 12,
    fontWeight: '500',
  },
  priorityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  actions: {
    marginTop: 22,
    marginBottom: Platform.OS === 'ios' ? 24 : 12,
  },
});
