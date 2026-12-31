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

export const LanguageSwitcherButton: React.FC = () => {
  const { db, activeLanguage, setActiveLanguage, addLanguage } = useGlossa();
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [isoCode, setIsoCode] = useState('');
  const [family, setFamily] = useState('');
  const [region, setRegion] = useState('');

  const handleSelect = (id: string) => {
    setActiveLanguage(id);
    setAdding(false);
    setOpen(false);
  };

  const handleCreate = () => {
    if (!name.trim()) {
      Alert.alert('Missing name', 'Please enter a language name.');
      return;
    }
    addLanguage({ name, isoCode, family, region });
    setName('');
    setIsoCode('');
    setFamily('');
    setRegion('');
    setAdding(false);
    setOpen(false);
  };

  return (
    <>
      <TouchableOpacity
        style={styles.pill}
        onPress={() => {
          setAdding(false);
          setOpen(true);
        }}
        activeOpacity={0.75}
        accessibilityLabel="Switch active language"
      >
        <Text style={styles.iso}>{activeLanguage.isoCode.toUpperCase()}</Text>
        <Text style={styles.name} numberOfLines={1}>
          {activeLanguage.name}
        </Text>
        <Ionicons name="chevron-down" size={14} color={colors.inkSecondary} />
      </TouchableOpacity>

      <Modal
        visible={open}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setOpen(false)}
      >
        <SafeAreaView style={styles.modalSafe} edges={['top', 'bottom']}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => setOpen(false)}>
              <Text style={styles.cancel}>Close</Text>
            </TouchableOpacity>
            <Text style={styles.title}>
              {adding ? 'Add Language' : `Switch Language (${db.languages.length})`}
            </Text>
            <TouchableOpacity onPress={() => setAdding((a) => !a)}>
              <Text style={styles.addToggle}>{adding ? 'List' : '+ New'}</Text>
            </TouchableOpacity>
          </View>

          {adding ? (
            <ScrollView contentContainerStyle={styles.formBody} keyboardShouldPersistTaps="handled">
              <View style={styles.field}>
                <Text style={styles.label}>Language Name *</Text>
                <TextInput
                  style={styles.input}
                  value={name}
                  onChangeText={setName}
                  placeholder="e.g. English, French, Pidgin, Zulu, Welsh"
                  placeholderTextColor={colors.inkMuted}
                />
              </View>
              <View style={styles.field}>
                <Text style={styles.label}>ISO 639-3 Code</Text>
                <TextInput
                  style={[styles.input, { fontFamily: fonts.mono }]}
                  value={isoCode}
                  onChangeText={setIsoCode}
                  placeholder="e.g. eng, fra, pcm, zul"
                  placeholderTextColor={colors.inkMuted}
                  autoCapitalize="none"
                  maxLength={5}
                />
              </View>
              <View style={styles.field}>
                <Text style={styles.label}>Language Family</Text>
                <TextInput
                  style={styles.input}
                  value={family}
                  onChangeText={setFamily}
                  placeholder="e.g. Indo-European, Niger-Congo"
                  placeholderTextColor={colors.inkMuted}
                />
              </View>
              <View style={styles.field}>
                <Text style={styles.label}>Region / Field Site</Text>
                <TextInput
                  style={styles.input}
                  value={region}
                  onChangeText={setRegion}
                  placeholder="Where is it spoken?"
                  placeholderTextColor={colors.inkMuted}
                />
              </View>
              <TouchableOpacity style={styles.createBtn} onPress={handleCreate}>
                <Text style={styles.createBtnText}>Create & Switch</Text>
              </TouchableOpacity>
            </ScrollView>
          ) : (
            <ScrollView contentContainerStyle={styles.listBody}>
              <Text style={styles.hint}>
                Tap any language below to view its lexicon, glosses, and spaced-repetition deck — or tap + New to add your own.
              </Text>
              {db.languages.map((lang) => {
                const active = lang.id === activeLanguage.id;
                const entryCount = db.entries.filter((e) => e.languageId === lang.id).length;
                const textCount = db.texts.filter((t) => t.languageId === lang.id).length;
                return (
                  <TouchableOpacity
                    key={lang.id}
                    style={[styles.langCard, active && styles.langCardActive]}
                    onPress={() => handleSelect(lang.id)}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.isoBox, active && styles.isoBoxActive]}>
                      <Text style={[styles.isoBoxText, active && { color: '#FFFFFF' }]}>
                        {lang.isoCode.toUpperCase()}
                      </Text>
                    </View>
                    <View style={styles.langInfo}>
                      <Text style={styles.langName}>{lang.name}</Text>
                      <Text style={styles.langMeta}>
                        {lang.family} · {entryCount} words · {textCount}{' '}
                        {textCount === 1 ? 'gloss' : 'glosses'}
                      </Text>
                    </View>
                    {active ? (
                      <Ionicons name="checkmark-circle" size={22} color={colors.teal} />
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.pill,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  iso: {
    fontFamily: fonts.mono,
    fontSize: 10,
    fontWeight: '700',
    color: colors.teal,
    backgroundColor: colors.tealLight,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  name: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.ink,
    maxWidth: 150,
  },
  modalSafe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  cancel: { fontSize: 15, color: colors.inkSecondary, minWidth: 50 },
  title: { fontSize: 16, fontWeight: '700', color: colors.ink },
  addToggle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.teal,
    minWidth: 50,
    textAlign: 'right',
  },
  listBody: { padding: spacing.lg, gap: spacing.sm + 2 },
  hint: { fontSize: 13, color: colors.inkSecondary, lineHeight: 19, marginBottom: 4 },
  langCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.md,
  },
  langCardActive: {
    borderColor: colors.teal,
    backgroundColor: '#F4FAFA',
  },
  isoBox: {
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: radii.sm,
    minWidth: 46,
    alignItems: 'center',
  },
  isoBoxActive: { backgroundColor: colors.teal },
  isoBoxText: { fontFamily: fonts.mono, fontSize: 11, fontWeight: '700', color: colors.inkSecondary },
  langInfo: { flex: 1, gap: 2 },
  langName: { fontSize: 16, fontWeight: '700', color: colors.ink },
  langMeta: { fontSize: 12, color: colors.inkMuted },
  formBody: { padding: spacing.lg, gap: spacing.md },
  field: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600', color: colors.ink },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    fontSize: 15,
    color: colors.ink,
  },
  createBtn: {
    backgroundColor: colors.teal,
    borderRadius: radii.md,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  createBtnText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
});
