import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { DevLogger } from '@zearaez/devtool';

// The panel's copy buttons auto-detect `expo-clipboard` (bundled in Expo Go),
// so no clipboard wiring is required. To plug in a custom clipboard instead:
//
//   import * as Clipboard from 'expo-clipboard';
//   DevLogger.init({ clipboard: (text) => Clipboard.setStringAsync(text) });

export default function App() {
  const [lastResult, setLastResult] = useState('No requests yet');
  const [busy, setBusy] = useState(false);

  async function run(method: string, url: string, body?: unknown) {
    const start = Date.now();
    const init: RequestInit = {
      method,
      headers: {
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    };

    try {
      const res = await fetch(url, init);
      const text = await res.text();
      setLastResult(
        `${method} ${res.status} (${Math.round(Date.now() - start)}ms): ${
          text ? text.slice(0, 60) : '<empty>'
        }`
      );
    } catch (e) {
      setLastResult(`${method} failed: ${(e as Error).message}`);
    }
  }

  async function sendFailRequest() {
    const url = 'https://this-domain-should-not-exist.devlogger-fail.example/x';
    const start = Date.now();
    try {
      await fetch(url, { method: 'GET' });
      setLastResult(`FAIL (${Date.now() - start}ms): unexpectedly succeeded`);
    } catch (e) {
      const err = e as Error;
      setLastResult(`FAIL as expected: ${err.name} - ${err.message}`);
    }
  }

  function logConsoleExamples() {
    console.log('console.log demo', { a: 1, b: [2, 3] });
    console.info('console.info demo');
    console.warn('console.warn demo', new Error('warn example'));
    console.error('console.error demo', new Error('error example'));
    setLastResult('Wrote console logs. Open DevLogger → Console tab.');
  }

  async function bulk() {
    if (busy) return;
    setBusy(true);
    const start = Date.now();
    try {
      await Promise.all(
        Array.from({ length: 20 }, (_, i) =>
          fetch(`https://jsonplaceholder.typicode.com/todos/${(i % 10) + 1}`)
        )
      );
      setLastResult(`Bulk done in ${Math.round(Date.now() - start)}ms`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>DevLogger • Expo Go</Text>
        <Text style={styles.subtitle}>
          Fire some requests, then tap the floating bubble.
        </Text>

        <View style={styles.buttonCol}>
          <Button
            label="GET"
            onPress={() =>
              run('GET', 'https://jsonplaceholder.typicode.com/todos/1')
            }
          />
          <Button
            label="POST"
            onPress={() =>
              run('POST', 'https://jsonplaceholder.typicode.com/posts', {
                title: 'devlogger post',
                body: 'created from Expo demo',
                userId: 1,
              })
            }
          />
          <Button
            label="PUT"
            onPress={() =>
              run('PUT', 'https://jsonplaceholder.typicode.com/posts/1', {
                id: 1,
                title: 'devlogger put',
              })
            }
          />
          <Button
            label="DELETE"
            onPress={() =>
              run('DELETE', 'https://jsonplaceholder.typicode.com/posts/1')
            }
          />
          <Button label="FAIL (error)" onPress={sendFailRequest} />
          <Button label="Console logs" onPress={logConsoleExamples} />
          <Button label={busy ? 'Running…' : 'Fetch x20'} onPress={bulk} />
        </View>

        <Text style={styles.resultText} selectable>
          {lastResult}
        </Text>
      </ScrollView>

      <DevLogger.UI />
    </View>
  );
}

function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable style={styles.button} onPress={onPress}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b1020',
  },
  scroll: {
    paddingTop: 72,
    paddingBottom: 48,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#e5e7eb',
  },
  subtitle: {
    marginTop: 6,
    marginBottom: 20,
    color: '#9ca3af',
    textAlign: 'center',
  },
  buttonCol: {
    width: '100%',
    maxWidth: 360,
    alignSelf: 'center',
  },
  button: {
    backgroundColor: '#111827',
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#e5e7eb',
    fontWeight: '700',
  },
  resultText: {
    marginTop: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: '#e5e7eb',
    maxWidth: 360,
    backgroundColor: '#0f172a',
    borderRadius: 12,
  },
});
