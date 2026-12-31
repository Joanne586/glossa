import React, { useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useGlossa } from '../storage/GlossaContext';
import { colors, fonts, radii, spacing } from '../theme';

export const WelcomeLanguageModal: React.FC = () => {
  const { db, setActiveLanguage, addLanguage, completeOnboarding } = useGlossa();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [isoCode, setIsoCode] = useState('');
  const [family, setFamily] = useState('');
  const [region, setRegion] = useState('');

  const visible = db.hasSelectedLanguage === false;

  const handlePickLanguage = (languageId: string) => {
    setActiveLanguage(languageId);
    completeOnboarding();
  };

  const handleCreateCustom = () => {
    if (!name.trim()) {
      Alert.alert('Missing name', 'Enter the name of the language you want to work on.');
      return;
    }
    addLanguage({ name, isoCode, family, region });
    completeOnboarding();
  };

  return (
    <Modal visible={visible} animationType="fade" statusBarTranslucent={false}>
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.hero}>
            <View style={styles.badge}>
              <Ionicons name="globe-outline" size={14} color={colors.teal} />
              <Text style={styles.badgeText}>MULTI-LANGUAGE · OFFLINE</Text>
            </View>
            <Text style={styles.title}>Welcome to Glossa</Text>
            <Text style={styles.sub}>
              Document lexicons, record audio, build Leipzig interlinear glosses, and study vocabulary for any language — all saved offline on your device.
            </Text>
          </View>

          {creating ? (
            <View style={styles.formCard}>
              <View style={styles.formHeader}>
                <Text style={styles.sectionTitle}>Create Your Language Project</Text>
                <TouchableOpacity onPress={() => setCreating(false)}>
                  <Text style={styles.backLink}>Back</Text>
                </TouchableOpacity>
              </View>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Language name * (e.g. Igbo, Swahili, French, Welsh)"
                placeholderTextColor={colors.inkMuted}
              />
              <TextInput
                style={[styles.input, { fontFamily: fonts.mono }]}
                value={isoCode}
                onChangeText={setIsoCode}
                placeholder="ISO 639-3 code (optional, e.g. ibo, swa)"
                placeholderTextColor={colors.inkMuted}
                autoCapitalize="none"
                maxLength={5}
              />
              <TextInput
                style={styles.input}
                value={family}
                onChangeText={setFamily}
                placeholder="Language family (optional)"
                placeholderTextColor={colors.inkMuted}
              />
              <TextInput
                style={styles.input}
                value={region}
                onChangeText={setRegion}
                placeholder="Region or field site (optional)"
                placeholderTextColor={colors.inkMuted}
              />
              <TouchableOpacity style={styles.primaryBtn} onPress={handleCreateCustom}>
                <Text style={styles.primaryBtnText}>Start Documenting</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <TouchableOpacity
                style={styles.createHeroBtn}
                onPress={() => setCreating(true)}
                activeOpacity={0.85}
              >
                <View style={styles.createIcon}>
                  <Ionicons name="add" size={22} color="#FFFFFF" />
                </View>
                <View style={styles.createText}>
                  <Text style={styles.createTitle}>Add Your Own Language</Text>
                  <Text style={styles.createSub}>
                    Start a fresh project for any language or dialect
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
              </TouchableOpacity>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>
                  Or explore {db.languages.length} sample languages
                </Text>
                <Text style={styles.sectionSub}>
                  You can switch languages anytime from the top header or delete samples later.
                </Text>

                <View style={styles.grid}>
                  {db.languages.map((lang) => {
                    const count = db.entries.filter((e) => e.languageId === lang.id).length;
                    return (
                      <TouchableOpacity
                        key={lang.id}
                        style={styles.langTile}
                        onPress={() => handlePickLanguage(lang.id)}
                        activeOpacity={0.8}
                      >
                        <View style={styles.tileTop}>
                          <Text style={styles.iso}>{lang.isoCode.toUpperCase()}</Text>
                          <Text style={styles.count}>{count} words</Text>
                        </View>
                        <Text style={styles.langName}>{lang.name}</Text>
                        <Text style={styles.langRegion} numberOfLines={1}>
                          {lang.region}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: 40 },
  hero: { gap: spacing.sm, paddingTop: spacing.md },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.tealLight,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.pill,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontFamily: fonts.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.teal,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 32,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.4,
  },
  sub: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.inkSecondary,
  },
  createHeroBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.teal,
    borderRadius: radii.lg,
    padding: spacing.md + 2,
  },
  createIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  createText: { flex: 1, gap: 2 },
  createTitle: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
  createSub: { fontSize: 12, color: '#D8ECEC' },
  section: { gap: spacing.xs + 2 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: colors.ink },
  sectionSub: { fontSize: 13, color: colors.inkMuted, marginBottom: spacing.xs },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm + 2,
  },
  langTile: {
    width: '48%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.md,
    gap: 4,
  },
  tileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  iso: {
    fontFamily: fonts.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.teal,
    backgroundColor: colors.tealLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  count: { fontSize: 11, color: colors.inkMuted },
  langName: { fontSize: 16, fontWeight: '700', color: colors.ink },
  langRegion: { fontSize: 12, color: colors.inkSecondary },
  formCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backLink: { fontSize: 14, fontWeight: '600', color: colors.teal },
  input: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    fontSize: 14,
    color: colors.ink,
  },
  primaryBtn: {
    backgroundColor: colors.teal,
    borderRadius: radii.md,
    paddingVertical: 13,
    alignItems: 'center',
  },
  primaryBtnText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
});
