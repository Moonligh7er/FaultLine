import React from 'react';
import { View, StyleSheet } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { PUBLIC_REPORT_ORIGIN } from '../services/contentReport';

// Cloudflare Turnstile for sign-in. Supabase Auth requires a CAPTCHA token
// with every magic-link request. Turnstile only runs on a hostname it was set
// up for, so the widget is served by app.fault-line.dev/captcha/app and posts
// its token back here. A token works once: change the `key` for a new one.
export const CAPTCHA_URL = `${PUBLIC_REPORT_ORIGIN}/captcha/app`;

export function parseCaptchaMessage(data: string): string | null {
  try {
    const msg = JSON.parse(data) as { type?: string; token?: unknown };
    if (msg.type === 'token' && typeof msg.token === 'string' && msg.token.length > 0 && msg.token.length <= 2048) {
      return msg.token;
    }
  } catch {}
  return null;
}

export default function SignInCaptcha({ onToken }: { onToken: (token: string | null) => void }) {
  return (
    <View style={styles.wrap}>
      <WebView
        source={{ uri: CAPTCHA_URL }}
        originWhitelist={[PUBLIC_REPORT_ORIGIN, 'https://challenges.cloudflare.com']}
        onMessage={(e: WebViewMessageEvent) => onToken(parseCaptchaMessage(e.nativeEvent.data))}
        onError={() => onToken(null)}
        // Stay on the CAPTCHA page; anything else opening here is refused.
        onShouldStartLoadWithRequest={(req) =>
          req.url.startsWith(CAPTCHA_URL) ||
          req.url.startsWith('https://challenges.cloudflare.com/') ||
          req.url === 'about:blank'
        }
        setSupportMultipleWindows={false}
        javaScriptEnabled
        scrollEnabled={false}
        style={styles.webview}
        accessibilityLabel="Security check"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', height: 72, marginTop: 8, overflow: 'hidden' },
  webview: { backgroundColor: 'transparent' },
});
