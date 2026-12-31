import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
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
import {
  buildJsonArchive,
  buildLatexGb4e,
  buildLexiconCsv,
  shareExportFile,
} from '../utils/exporters';

type ExportFormat = 'json' | 'csv' | 'tex';

export const ProjectsScreen: React.FC = () => {
  const {
    db,
    activeLanguage,
    setActiveLanguage,
    addLanguage,
    deleteLanguage,
    resetDemoData,
  } = useGlossa();

  const [newModal, setNewModal] = useState(false);
  const [name, setName] = useState('');
  const [isoCode, setIsoCode] = useState('');
  const [family, setFamily] = useState('');
  const [region, setRegion] = useState('');

  const [exportModal, setExportModal] = useState(false);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('json');
  const [sharing, setSharing] = useState(false);

  const [privacyModal, setPrivacyModal] = useState(false);

  const activeEntries = useMemo(
    () => db.entries.filter((e) => e.languageId === activeLanguage.id),
    [db.entries, activeLanguage.id]
  );

  const activeTexts = useMemo(
    () => db.texts.filter((t) => t.languageId === activeLanguage.id),
    [db.texts, activeLanguage.id]
  );

  const audioCount = useMemo(() => {
    const entryClips = db.entries.filter((e) => Boolean(e.audioUri)).length;
    const textClips = db.texts.filter((t) => Boolean(t.audioUri)).length;
    return entryClips + textClips;
  }, [db.entries, db.texts]);

  const exportContent = useMemo(() => {
    if (exportFormat === 'csv') return buildLexiconCsv(activeEntries);
    if (exportFormat === 'tex') return buildLatexGb4e(activeLanguage, activeTexts);
    return buildJsonArchive(activeLanguage, activeEntries, activeTexts);
  }, [exportFormat, activeLanguage, activeEntries, activeTexts]);

  const handleOpenExport = (format: ExportFormat) => {
    setExportFormat(format);
    setExportModal(true);
  };

  const handleShareExport = async () => {
    try {
      setSharing(true);
      await shareExportFile(activeLanguage, exportFormat, exportContent);
    } catch {
      Alert.alert(
        'Export failed',
        'Could not open the share sheet on this device. You can still select and copy the preview below.'
      );
    } finally {
      setSharing(false);
    }
  };

  const handleCreate = () => {
    if (!name.trim()) {
      Alert.alert('Missing name', 'Enter the language name to create a project.');
      return;
    }
    addLanguage({ name, isoCode, family, region });
    setName('');
    setIsoCode('');
    setFamily('');
    setRegion('');
    setNewModal(false);
  };

  const handleDeleteProject = (id: string, langName: string) => {
    if (db.languages.length <= 1) {
      Alert.alert('Cannot delete', 'Keep at least one language project active.');
      return;
    }
    Alert.alert(
      'Delete language project?',
      `This removes “${langName}” and all of its entries, glosses, and audio clips.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteLanguage(id),
        },
      ]
    );
  };

  const handleReset = () => {
    Alert.alert(
      'Reset sample data?',
      'Restore all 7 starter sample languages (Swahili, Igbo, Hausa, Yorùbá, Cusco Quechua, Japanese, and Arabic)?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: resetDemoData },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>OFFLINE ARCHIVE</Text>
            <Text style={styles.title}>Languages</Text>
          </View>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => setNewModal(true)}
          >
            <Ionicons name="add" size={18} color="#FFFFFF" />
            <Text style={styles.addBtnText}>New</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Active Field Projects</Text>
          {db.languages.map((lang) => {
            const isActive = lang.id === activeLanguage.id;
            const entryCount = db.entries.filter(
              (e) => e.languageId === lang.id
            ).length;
            const textCount = db.texts.filter(
              (t) => t.languageId === lang.id
            ).length;

            return (
              <TouchableOpacity
                key={lang.id}
                style={[styles.langCard, isActive && styles.langCardActive]}
                onPress={() => setActiveLanguage(lang.id)}
                activeOpacity={0.82}
              >
                <View style={styles.langCardTop}>
                  <View style={styles.langLeft}>
                    <View
                      style={[
                        styles.isoBadge,
                        isActive && { backgroundColor: colors.teal },
                      ]}
                    >
                      <Text
                        style={[
                          styles.isoText,
                          isActive && { color: '#FFFFFF' },
                        ]}
                      >
                        {lang.isoCode.toUpperCase()}
                      </Text>
                    </View>
                    <View style={styles.langInfo}>
                      <Text style={styles.langName}>{lang.name}</Text>
                      <Text style={styles.langMeta}>{lang.family}</Text>
                    </View>
                  </View>
                  {isActive ? (
                    <Ionicons
                      name="checkmark-circle"
                      size={22}
                      color={colors.teal}
                    />
                  ) : db.languages.length > 1 ? (
                    <TouchableOpacity
                      onPress={() => handleDeleteProject(lang.id, lang.name)}
                      hitSlop={10}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={18}
                        color={colors.inkMuted}
                      />
                    </TouchableOpacity>
                  ) : null}
                </View>

                <View style={styles.langStatsRow}>
                  <Text style={styles.langStat}>
                    {entryCount} {entryCount === 1 ? 'entry' : 'entries'}
                  </Text>
                  <Text style={styles.dot}>·</Text>
                  <Text style={styles.langStat}>
                    {textCount} {textCount === 1 ? 'text' : 'texts'}
                  </Text>
                  <Text style={styles.dot}>·</Text>
                  <Text style={styles.langStat}>{lang.region}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Local Device Storage</Text>
          <View style={styles.storageCard}>
            <View style={styles.storageRow}>
              <Text style={styles.storageLabel}>Lexicon entries</Text>
              <Text style={styles.storageVal}>{db.entries.length}</Text>
            </View>
            <View style={styles.storageRow}>
              <Text style={styles.storageLabel}>Interlinear texts</Text>
              <Text style={styles.storageVal}>{db.texts.length}</Text>
            </View>
            <View style={styles.storageRow}>
              <Text style={styles.storageLabel}>Audio clips saved</Text>
              <Text style={styles.storageVal}>{audioCount}</Text>
            </View>
            <View style={[styles.storageRow, { borderBottomWidth: 0 }]}>
              <Text style={styles.storageLabel}>Total SRS reviews</Text>
              <Text style={styles.storageVal}>{db.stats.totalReviews}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Export {activeLanguage.name}</Text>
          <View style={styles.exportGrid}>
            <TouchableOpacity
              style={styles.exportTile}
              onPress={() => handleOpenExport('json')}
            >
              <Ionicons name="code-slash-outline" size={20} color={colors.teal} />
              <Text style={styles.exportTileTitle}>JSON</Text>
              <Text style={styles.exportTileSub}>Full backup</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.exportTile}
              onPress={() => handleOpenExport('csv')}
            >
              <Ionicons name="grid-outline" size={20} color={colors.sage} />
              <Text style={styles.exportTileTitle}>CSV</Text>
              <Text style={styles.exportTileSub}>Spreadsheet</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.exportTile}
              onPress={() => handleOpenExport('tex')}
            >
              <Ionicons name="document-outline" size={20} color={colors.ochre} />
              <Text style={styles.exportTileTitle}>LaTeX</Text>
              <Text style={styles.exportTileSub}>gb4e gloss</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.infoRowBtn}
            onPress={() => setPrivacyModal(true)}
          >
            <View style={styles.infoRowLeft}>
              <Ionicons name="shield-checkmark-outline" size={18} color={colors.teal} />
              <Text style={styles.infoRowText}>Privacy Policy & Offline Guarantee</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.inkMuted} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
            <Ionicons name="refresh-outline" size={16} color={colors.inkSecondary} />
            <Text style={styles.resetText}>Reset demo fieldwork data</Text>
          </TouchableOpacity>

          <Text style={styles.versionText}>
            Glossa v1.0.0 · Offline-first · Zero ads or tracking
          </Text>
        </View>
      </ScrollView>

      {/* New Language Modal */}
      <Modal
        visible={newModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setNewModal(false)}
      >
        <SafeAreaView style={styles.modalSafe} edges={['top', 'bottom']}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setNewModal(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>New Language</Text>
            <TouchableOpacity style={styles.saveBtn} onPress={handleCreate}>
              <Text style={styles.saveText}>Create</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.modalBody}>
            <View style={styles.field}>
              <Text style={styles.label}>Language Name *</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="e.g. Ainu, Igbo, Navajo"
                placeholderTextColor={colors.inkMuted}
              />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>ISO 639-3 Code</Text>
              <TextInput
                style={[styles.input, { fontFamily: fonts.mono }]}
                value={isoCode}
                onChangeText={setIsoCode}
                placeholder="e.g. ain, ibo, nav"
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
                placeholder="e.g. Isolate, Niger-Congo"
                placeholderTextColor={colors.inkMuted}
              />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>Region / Field Site</Text>
              <TextInput
                style={styles.input}
                value={region}
                onChangeText={setRegion}
                placeholder="e.g. Hokkaido, Enugu"
                placeholderTextColor={colors.inkMuted}
              />
            </View>
          </View>
        </SafeAreaView>
      </Modal>

      {/* Export Modal */}
      <Modal
        visible={exportModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setExportModal(false)}
      >
        <SafeAreaView style={styles.modalSafe} edges={['top', 'bottom']}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setExportModal(false)}>
              <Text style={styles.cancelText}>Close</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Export Archive</Text>
            <TouchableOpacity
              style={styles.saveBtn}
              onPress={handleShareExport}
              disabled={sharing}
            >
              {sharing ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.saveText}>Share</Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.formatTabs}>
            {(
              [
                { id: 'json', label: 'JSON' },
                { id: 'csv', label: 'CSV' },
                { id: 'tex', label: 'LaTeX (gb4e)' },
              ] as const
            ).map((tab) => {
              const active = exportFormat === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  style={[styles.formatTab, active && styles.formatTabActive]}
                  onPress={() => setExportFormat(tab.id)}
                >
                  <Text
                    style={[
                      styles.formatTabText,
                      active && styles.formatTabTextActive,
                    ]}
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <ScrollView contentContainerStyle={styles.modalBody}>
            <Text style={styles.jsonHint}>
              {exportFormat === 'json'
                ? 'Full archive snapshot for backups, Python scripts, or ELAN workflows.'
                : exportFormat === 'csv'
                ? 'UTF-8 spreadsheet ready for Excel, Google Sheets, or FLEx import.'
                : 'Ready-to-paste Leipzig interlinear examples using the LaTeX gb4e package.'}
            </Text>
            <View style={styles.jsonBox}>
              <Text selectable style={styles.jsonText}>
                {exportContent}
              </Text>
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Privacy Policy & About Modal */}
      <Modal
        visible={privacyModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setPrivacyModal(false)}
      >
        <SafeAreaView style={styles.modalSafe} edges={['top', 'bottom']}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Privacy & Data Safety</Text>
            <TouchableOpacity
              style={styles.saveBtn}
              onPress={() => setPrivacyModal(false)}
            >
              <Text style={styles.saveText}>Done</Text>
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.privacyBody}>
            <Text style={styles.privacyHeading}>100% Offline & On-Device</Text>
            <Text style={styles.privacyPara}>
              Glossa does not require an account, does not connect to any cloud server, and does not collect, sell, or share personal information. All language projects, lexicon entries, interlinear glosses, review intervals, and audio clips remain exclusively on your device.
            </Text>

            <Text style={styles.privacyHeading}>Microphone Permission</Text>
            <Text style={styles.privacyPara}>
              The microphone is accessed only when you explicitly tap Record inside an entry or gloss editor. Recordings are saved locally inside Glossa&apos;s private app storage folder and are never uploaded anywhere.
            </Text>

            <Text style={styles.privacyHeading}>No Analytics or Ads</Text>
            <Text style={styles.privacyPara}>
              Glossa contains zero advertising SDKs, zero third-party analytics trackers, and zero crash telemetry transmissions.
            </Text>

            <Text style={styles.privacyHeading}>Exports & Your Control</Text>
            <Text style={styles.privacyPara}>
              When you tap Share to export JSON, CSV, or LaTeX files, the file is handed off only to the app you choose on Android or iOS. You can delete individual entries, language projects, or uninstall the app at any time to permanently erase all local data.
            </Text>

            <Text style={styles.privacyHeading}>Contact</Text>
            <Text style={styles.privacyPara}>
              Questions or feedback? Reach out to joanneezeh2023@gmail.com.
            </Text>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, gap: spacing.xl, paddingBottom: 48 },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  eyebrow: {
    fontFamily: fonts.mono,
    fontSize: 11,
    fontWeight: '700',
    color: colors.teal,
    marginBottom: 3,
  },
  title: { fontFamily: fonts.serif, fontSize: 28, fontWeight: '700', color: colors.ink },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.teal,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radii.pill,
  },
  addBtnText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  section: { gap: spacing.sm + 2 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: colors.inkSecondary },
  langCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md + 2,
    gap: spacing.sm,
  },
  langCardActive: { borderColor: colors.teal, backgroundColor: '#F4FAFA' },
  langCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  langLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 },
  isoBadge: {
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: radii.sm,
    minWidth: 46,
    alignItems: 'center',
  },
  isoText: { fontFamily: fonts.mono, fontSize: 12, fontWeight: '700', color: colors.inkSecondary },
  langInfo: { flex: 1 },
  langName: { fontSize: 17, fontWeight: '700', color: colors.ink },
  langMeta: { fontSize: 12, color: colors.inkSecondary },
  langStatsRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  langStat: { fontSize: 12, color: colors.inkMuted },
  dot: { color: colors.borderStrong },
  storageCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md + 2,
  },
  storageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  storageLabel: { fontSize: 14, color: colors.inkSecondary },
  storageVal: { fontFamily: fonts.mono, fontSize: 14, fontWeight: '700', color: colors.ink },
  exportGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  exportTile: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    gap: 3,
  },
  exportTileTitle: { fontSize: 14, fontWeight: '700', color: colors.ink },
  exportTileSub: { fontSize: 11, color: colors.inkMuted },
  actions: { gap: spacing.sm },
  infoRowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 13,
  },
  infoRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoRowText: { fontSize: 14, fontWeight: '600', color: colors.ink },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
  },
  resetText: { fontSize: 13, fontWeight: '600', color: colors.inkSecondary },
  versionText: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.inkMuted,
    textAlign: 'center',
  },
  modalSafe: { flex: 1, backgroundColor: colors.bg },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  cancelText: { fontSize: 15, color: colors.inkSecondary, minWidth: 52 },
  modalTitle: { fontSize: 16, fontWeight: '700', color: colors.ink },
  saveBtn: {
    backgroundColor: colors.teal,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radii.pill,
    minWidth: 64,
    alignItems: 'center',
  },
  saveText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  formatTabs: {
    flexDirection: 'row',
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  formatTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
  },
  formatTabActive: {
    backgroundColor: colors.teal,
  },
  formatTabText: { fontSize: 12, fontWeight: '700', color: colors.inkSecondary },
  formatTabTextActive: { color: '#FFFFFF' },
  modalBody: { padding: spacing.lg, gap: spacing.md },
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
  jsonHint: { fontSize: 13, color: colors.inkSecondary, lineHeight: 19 },
  jsonBox: {
    backgroundColor: colors.ink,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  jsonText: { fontFamily: fonts.mono, fontSize: 12, color: '#E8F0EE', lineHeight: 18 },
  privacyBody: { padding: spacing.lg, gap: spacing.sm + 2 },
  privacyHeading: {
    fontFamily: fonts.serif,
    fontSize: 17,
    fontWeight: '700',
    color: colors.ink,
    marginTop: spacing.xs,
  },
  privacyPara: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.inkSecondary,
  },
});
