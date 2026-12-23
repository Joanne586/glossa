import { Platform, Share } from 'react-native';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import {
  InterlinearText,
  LanguageProject,
  LexiconEntry,
} from '../types/linguistics';

function safeSlug(input: string): string {
  return (
    input
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'language'
  );
}

function escapeCsvCell(value: string): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function escapeLatex(value: string): string {
  return String(value ?? '')
    .replace(/\\/g, '\\textbackslash{}')
    .replace(/([&%$#_{}])/g, '\\$1');
}

export function buildJsonArchive(
  language: LanguageProject,
  entries: LexiconEntry[],
  texts: InterlinearText[]
): string {
  const payload = {
    schema: 'glossa-archive-v1',
    exportedAt: new Date().toISOString(),
    language,
    counts: {
      entries: entries.length,
      texts: texts.length,
    },
    entries,
    texts,
  };
  return JSON.stringify(payload, null, 2);
}

export function buildLexiconCsv(entries: LexiconEntry[]): string {
  const headers = [
    'headword',
    'ipa',
    'part_of_speech',
    'gloss',
    'notes',
    'speaker',
    'location',
    'tags',
    'has_audio',
    'srs_reps',
    'srs_interval_days',
    'srs_ease_factor',
  ];

  const rows = entries.map((e) =>
    [
      e.headword,
      e.ipa,
      e.partOfSpeech,
      e.gloss,
      e.notes,
      e.speaker,
      e.location,
      e.tags.join('; '),
      e.audioUri ? 'yes' : 'no',
      String(e.srs.reps),
      String(e.srs.intervalDays),
      String(e.srs.easeFactor),
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}

export function buildLatexGb4e(
  language: LanguageProject,
  texts: InterlinearText[]
): string {
  const header = [
    `% Glossa LaTeX Interlinear Export (gb4e format)`,
    `% Language: ${language.name} (${language.isoCode})`,
    `% Generated: ${new Date().toISOString()}`,
    `% Preamble: \\usepackage{gb4e}`,
    '',
  ];

  if (texts.length === 0) {
    return [...header, '% No interlinear texts recorded for this language yet.'].join('\n');
  }

  const blocks = texts.map((text) => {
    const titleComment = `% === ${text.title}${text.speaker ? ` — ${text.speaker}` : ''} ===`;
    const examples = text.lines.map((line) => {
      const morphLine = line.tokens.map((t) => escapeLatex(t.morpheme || t.surface)).join(' ');
      const glossLine = line.tokens.map((t) => escapeLatex(t.gloss || '?')).join(' ');
      const translation = escapeLatex(line.freeTranslation || '');
      return [
        '\\begin{exe}',
        '  \\ex',
        `  \\gll ${morphLine} \\\\`,
        `       ${glossLine} \\\\`,
        `  \\glt \`${translation}'`,
        '\\end{exe}',
      ].join('\n');
    });
    return [titleComment, ...examples].join('\n\n');
  });

  return [...header, ...blocks].join('\n\n');
}

export async function shareExportFile(
  language: LanguageProject,
  format: 'json' | 'csv' | 'tex',
  content: string
): Promise<'shared-file' | 'shared-text'> {
  const ext = format;
  const mimeMap = {
    json: 'application/json',
    csv: 'text/csv',
    tex: 'text/plain',
  };
  const labelMap = {
    json: `${language.name} JSON Archive`,
    csv: `${language.name} Lexicon CSV`,
    tex: `${language.name} LaTeX (gb4e)`,
  };
  const fileName = `glossa-${safeSlug(language.isoCode || language.name)}.${ext}`;

  if (Platform.OS !== 'web') {
    try {
      const canShareFile = await Sharing.isAvailableAsync();
      if (canShareFile) {
        const exportFile = new File(Paths.cache, fileName);
        exportFile.create({ overwrite: true });
        exportFile.write(content);
        await Sharing.shareAsync(exportFile.uri, {
          mimeType: mimeMap[format],
          dialogTitle: `Export ${labelMap[format]}`,
        });
        return 'shared-file';
      }
    } catch {
      // Fall back to plain text share sheet below
    }
  }

  await Share.share({
    title: labelMap[format],
    message: content,
  });
  return 'shared-text';
}
