import { Platform } from 'react-native';
import { Directory, File, Paths } from 'expo-file-system';

const AUDIO_DIR_NAME = 'glossa-audio';

/**
 * Copies a temporary recording URI into persistent app storage on native devices.
 * On web (or if file copy fails), returns the original URI so playback still works for the session.
 */
export async function persistAudioClip(
  tempUri: string,
  prefix = 'clip'
): Promise<string> {
  if (Platform.OS === 'web') {
    return tempUri;
  }

  try {
    const audioDir = new Directory(Paths.document, AUDIO_DIR_NAME);
    if (!audioDir.exists) {
      audioDir.create({ intermediates: true, idempotent: true });
    }

    const extMatch = tempUri.match(/\.(m4a|mp3|wav|3gp|caf|aac|webm)(?:\?.*)?$/i);
    const ext = extMatch ? extMatch[1].toLowerCase() : 'm4a';
    const fileName = `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;

    const source = new File(tempUri);
    const destination = new File(audioDir, fileName);
    source.copy(destination);
    return destination.uri;
  } catch {
    return tempUri;
  }
}

export function deleteAudioClipIfOwned(uri?: string): void {
  if (!uri || Platform.OS === 'web') return;
  if (!uri.includes(AUDIO_DIR_NAME)) return;
  try {
    const file = new File(uri);
    if (file.exists) {
      file.delete();
    }
  } catch {
    // Ignore cleanup errors for missing or already-removed local clips
  }
}
