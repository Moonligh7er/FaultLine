import React, { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, MODAL_ORIENTATIONS } from '../constants/theme';
import {
  CONTENT_REPORT_FAILURE,
  CONTENT_REPORT_REASONS,
  CONTENT_REPORT_SUCCESS,
  ContentReportReason,
  DETAILS_MAX,
  EMAIL_MAX,
  sendContentReport,
} from '../services/contentReport';

const TITLE = 'Report a problem with this post';

type SendState = 'idle' | 'sending' | 'sent' | 'error' | 'no-reason';

interface ModalProps {
  reportId: string;
  visible: boolean;
  onClose: () => void;
}

/** Modal form that flags a public report for review (content moderation). */
export function ContentReportModal({ reportId, visible, onClose }: ModalProps) {
  const [reason, setReason] = useState<ContentReportReason | null>(null);
  const [details, setDetails] = useState('');
  const [email, setEmail] = useState('');
  const [state, setState] = useState<SendState>('idle');

  // Start fresh each time the modal opens.
  useEffect(() => {
    if (visible) {
      setReason(null);
      setDetails('');
      setEmail('');
      setState('idle');
    }
  }, [visible]);

  const statusText =
    state === 'sent'
      ? CONTENT_REPORT_SUCCESS
      : state === 'error'
        ? CONTENT_REPORT_FAILURE
        : state === 'no-reason'
          ? 'Please choose a reason.'
          : '';

  // accessibilityLiveRegion covers Android; iOS needs an explicit announcement.
  useEffect(() => {
    if (statusText && Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(statusText);
  }, [statusText]);

  async function handleSend() {
    if (state === 'sending') return;
    if (!reason) {
      setState('no-reason');
      return;
    }
    setState('sending');
    const ok = await sendContentReport({ reportId, reason, details, email });
    setState(ok ? 'sent' : 'error');
  }

  const sending = state === 'sending';

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      supportedOrientations={MODAL_ORIENTATIONS}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.sheet} accessibilityViewIsModal>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <Text style={styles.title} accessibilityRole="header">{TITLE}</Text>
            <Text style={styles.intro}>Tell us what is wrong with this report. We review every flag.</Text>

            {state !== 'sent' && (
              <>
                <Text style={styles.fieldLabel}>Reason (required)</Text>
                <View accessibilityRole="radiogroup" accessibilityLabel="Reason (required)">
                  {CONTENT_REPORT_REASONS.map((r) => {
                    const checked = reason === r;
                    return (
                      <TouchableOpacity
                        key={r}
                        style={styles.option}
                        onPress={() => {
                          setReason(r);
                          if (state === 'no-reason') setState('idle');
                        }}
                        accessibilityRole="radio"
                        accessibilityLabel={r}
                        accessibilityState={{ checked, disabled: sending }}
                        disabled={sending}
                      >
                        <View style={[styles.radio, checked && styles.radioChecked]}>
                          {checked && <View style={styles.radioDot} />}
                        </View>
                        <Text style={styles.optionText}>{r}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <Text style={styles.fieldLabel}>Details (optional)</Text>
                <TextInput
                  accessibilityLabel="Details (optional)"
                  style={[styles.input, styles.textArea]}
                  value={details}
                  onChangeText={setDetails}
                  multiline
                  textAlignVertical="top"
                  maxLength={DETAILS_MAX}
                  editable={!sending}
                />

                <Text style={styles.fieldLabel}>Email (optional, if you'd like a reply)</Text>
                <TextInput
                  accessibilityLabel="Email (optional, if you'd like a reply)"
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  maxLength={EMAIL_MAX}
                  editable={!sending}
                />
              </>
            )}

            <Text
              style={[styles.status, state === 'sent' ? styles.statusOk : styles.statusError]}
              accessibilityLiveRegion="polite"
            >
              {statusText}
            </Text>

            <View style={styles.actions}>
              {state === 'sent' ? (
                <TouchableOpacity
                  style={[styles.button, styles.primary]}
                  onPress={onClose}
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                >
                  <Text style={styles.primaryText}>Close</Text>
                </TouchableOpacity>
              ) : (
                <>
                  <TouchableOpacity
                    style={[styles.button, styles.secondary]}
                    onPress={onClose}
                    accessibilityRole="button"
                    accessibilityLabel="Cancel"
                  >
                    <Text style={styles.secondaryText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.button, styles.primary, sending && styles.disabled]}
                    onPress={handleSend}
                    disabled={sending}
                    accessibilityRole="button"
                    accessibilityLabel={sending ? 'Sending report' : 'Send report'}
                    accessibilityState={{ disabled: sending, busy: sending }}
                  >
                    <Text style={styles.primaryText}>{sending ? 'Sending…' : 'Send report'}</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** The labelled control shown on a public report; opens the modal. */
export default function ContentReportButton({ reportId }: { reportId: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <TouchableOpacity
        style={styles.trigger}
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={TITLE}
      >
        <Text style={styles.triggerText}>{TITLE}</Text>
      </TouchableOpacity>
      <ContentReportModal reportId={reportId} visible={open} onClose={() => setOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  trigger: {
    minHeight: 44, justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
    borderWidth: 1, borderColor: COLORS.border, borderRadius: BORDER_RADIUS.md,
  },
  triggerText: { fontSize: FONT_SIZES.sm, fontWeight: '600', color: COLORS.textSecondary },

  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.7)' },
  sheet: {
    maxHeight: '90%', backgroundColor: COLORS.surface,
    borderTopLeftRadius: BORDER_RADIUS.xl, borderTopRightRadius: BORDER_RADIUS.xl,
    borderWidth: 1, borderColor: COLORS.border,
  },
  content: { padding: SPACING.lg, paddingBottom: SPACING.xl },
  title: { fontSize: FONT_SIZES.xl, fontWeight: '800', color: COLORS.text, marginBottom: SPACING.xs },
  intro: { fontSize: FONT_SIZES.md, color: COLORS.textSecondary, marginBottom: SPACING.sm },
  fieldLabel: { fontSize: FONT_SIZES.sm, fontWeight: '600', color: COLORS.textSecondary, marginBottom: SPACING.xs, marginTop: SPACING.md },

  option: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, minHeight: 44, paddingVertical: SPACING.xs },
  radio: {
    width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: COLORS.textLight,
    alignItems: 'center', justifyContent: 'center',
  },
  radioChecked: { borderColor: COLORS.primary },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primary },
  optionText: { flex: 1, fontSize: FONT_SIZES.md, color: COLORS.text },

  input: {
    backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md, padding: SPACING.md, minHeight: 44,
    fontSize: FONT_SIZES.md, color: COLORS.text,
  },
  textArea: { minHeight: 100 },

  status: { fontSize: FONT_SIZES.md, marginTop: SPACING.md, minHeight: 20 },
  statusOk: { color: COLORS.success },
  statusError: { color: COLORS.error },

  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: SPACING.sm, marginTop: SPACING.md },
  button: { minHeight: 44, minWidth: 44, paddingHorizontal: SPACING.lg, borderRadius: BORDER_RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  primary: { backgroundColor: COLORS.primary },
  primaryText: { fontSize: FONT_SIZES.md, fontWeight: '700', color: COLORS.textOnPrimary },
  secondary: { borderWidth: 1, borderColor: COLORS.border },
  secondaryText: { fontSize: FONT_SIZES.md, fontWeight: '600', color: COLORS.text },
  disabled: { opacity: 0.6 },
});
