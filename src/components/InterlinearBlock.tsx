import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { InterlinearLine } from '../types/linguistics';
import { colors, fonts, radii, spacing } from '../theme';

interface InterlinearBlockProps {
  line: InterlinearLine;
  index: number;
}

export const InterlinearBlock: React.FC<InterlinearBlockProps> = ({
  line,
  index,
}) => {
  return (
    <View style={styles.block}>
      <Text style={styles.lineNum}>({index + 1})</Text>
      <View style={styles.body}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tierRow}
        >
          {line.tokens.map((tok) => (
            <View key={tok.id} style={styles.tokenCol}>
              <Text style={styles.surface}>{tok.surface || '—'}</Text>
              <Text style={styles.morpheme}>{tok.morpheme || '—'}</Text>
              <Text style={styles.gloss}>{tok.gloss || '—'}</Text>
            </View>
          ))}
        </ScrollView>
        {line.freeTranslation ? (
          <Text style={styles.translation}>‘{line.freeTranslation}’</Text>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  block: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  lineNum: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.inkMuted,
    paddingTop: 2,
    minWidth: 24,
  },
  body: {
    flex: 1,
    gap: spacing.xs + 2,
  },
  tierRow: {
    flexDirection: 'row',
    gap: spacing.md + 2,
    paddingRight: spacing.md,
  },
  tokenCol: {
    minWidth: 36,
    gap: 2,
  },
  surface: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.ink,
  },
  morpheme: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.teal,
  },
  gloss: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.ochre,
    backgroundColor: colors.ochreLight,
    alignSelf: 'flex-start',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: radii.sm - 4,
  },
  translation: {
    fontFamily: fonts.serif,
    fontSize: 14,
    fontStyle: 'italic',
    color: colors.inkSecondary,
    marginTop: 2,
  },
});
