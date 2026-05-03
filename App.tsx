import {StatusBar, StyleSheet, Text, useColorScheme, View} from 'react-native';
import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';

import {todayWord} from './src/data/dailyWord';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <Text style={styles.eyebrow}>ONE DAY, ONE WORD</Text>
          <View style={styles.wordBlock}>
            <Text style={styles.word}>{todayWord.word}</Text>
            <Text style={styles.pronunciation}>{todayWord.pronunciation}</Text>
          </View>
          <Text style={styles.meaning}>{todayWord.meaning}</Text>
          <Text style={styles.example}>{todayWord.example}</Text>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F6F7F1',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  eyebrow: {
    color: '#53635A',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 18,
  },
  wordBlock: {
    borderBottomColor: '#D9DED3',
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingBottom: 22,
  },
  word: {
    color: '#162119',
    fontSize: 48,
    fontWeight: '800',
  },
  pronunciation: {
    color: '#53635A',
    fontSize: 18,
    marginTop: 8,
  },
  meaning: {
    color: '#203428',
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 30,
    marginTop: 24,
  },
  example: {
    color: '#4A554E',
    fontSize: 17,
    lineHeight: 26,
    marginTop: 14,
  },
});

export default App;
