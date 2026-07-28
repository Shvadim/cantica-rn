import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { Theme } from '../theme/Theme';

function charWidth(ch) {
  return ch === ' ' ? 6 : 10;
}

export function ChordAnnotatedLine({ text, chords, isActive }) {
  return (
    <View>
      <View style={s.chordRow}>
        {text.split('').map((ch, idx) => {
          const cp = chords.find((c) => c.index === idx);
          return (
            <View key={idx} style={[s.charCell, { width: charWidth(ch) }]}>
              <Text style={[s.chordText, { color: Theme.violet }]}>
                {cp ? cp.chord : ''}
              </Text>
            </View>
          );
        })}
      </View>
      <View style={s.lyricRow}>
        {text.split('').map((ch, idx) => (
          <View key={idx} style={[s.charCell, { width: charWidth(ch) }]}>
            <Text
              style={[
                s.lyricText,
                { color: isActive ? Theme.burgundy : Theme.ink },
              ]}
            >
              {ch}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export function ChordLineView({ line, isActive = false, showChords = true }) {
  if (line.isChordOnlyLine) {
    return (
      <View style={s.chordOnlyRow}>
        {line.chords.map((cp, i) => (
          <Text key={i} style={[s.chordText, { color: Theme.violet, marginRight: 14 }]}>
            {cp.chord}
          </Text>
        ))}
      </View>
    );
  }
  if (showChords && line.chords.length > 0) {
    return <ChordAnnotatedLine text={line.text} chords={line.chords} isActive={isActive} />;
  }
  return (
    <Text style={[s.plainText, { color: isActive ? Theme.burgundy : Theme.ink }]}>
      {line.text || ' '}
    </Text>
  );
}

const s = StyleSheet.create({
  chordRow: {
    flexDirection: 'row',
    height: 18,
    alignItems: 'flex-end',
  },
  lyricRow: {
    flexDirection: 'row',
  },
  charCell: {
    alignItems: 'flex-start',
  },
  chordText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  lyricText: {
    fontSize: 16,
    fontFamily: 'serif',
  },
  chordOnlyRow: {
    flexDirection: 'row',
    paddingVertical: 2,
  },
  plainText: {
    fontSize: 16,
    fontFamily: 'serif',
    paddingVertical: 1,
  },
});
