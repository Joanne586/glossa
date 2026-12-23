import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, radii, spacing } from '../theme';

interface State {
  hasError: boolean;
  message: string;
}

/**
 * Prevents uncaught JS render exceptions from crashing straight to the Android launcher.
 */
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(_error: Error, _info: React.ErrorInfo): void {
    // Intentionally kept local/offline — no third-party telemetry is sent.
  }

  handleRecover = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView style={styles.safe}>
          <View style={styles.card}>
            <View style={styles.iconWrap}>
              <Ionicons name="alert-circle-outline" size={38} color={colors.ochre} />
            </View>
            <Text style={styles.title}>Something went wrong</Text>
            <Text style={styles.body}>
              Your fieldwork archive is stored safely offline on this device. Tap below to reload Glossa.
            </Text>
            {this.state.message ? (
              <Text style={styles.detail} numberOfLines={3}>
                {this.state.message}
              </Text>
            ) : null}
            <TouchableOpacity style={styles.btn} onPress={this.handleRecover}>
              <Text style={styles.btnText}>Reload Glossa</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xxl,
    alignItems: 'center',
    gap: spacing.md,
  },
  iconWrap: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: colors.ochreLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 22,
    fontWeight: '700',
    color: colors.ink,
    textAlign: 'center',
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.inkSecondary,
    textAlign: 'center',
  },
  detail: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.inkMuted,
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.sm,
    width: '100%',
    textAlign: 'center',
  },
  btn: {
    backgroundColor: colors.teal,
    paddingHorizontal: spacing.xl,
    paddingVertical: 13,
    borderRadius: radii.md,
    marginTop: spacing.xs,
    width: '100%',
    alignItems: 'center',
  },
  btnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
