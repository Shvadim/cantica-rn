import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Theme } from '../theme/Theme';

export default function SettingsScreen({ songs }) {
  const [defaultVoice] = useState('eve');
  const [defaultSpeed] = useState(0.9);

  const voices = [
    { id: 'eve', label: 'Eve — сопрано' },
    { id: 'ara', label: 'Ara — альт' },
    { id: 'rex', label: 'Rex — тенор' },
    { id: 'sal', label: 'Sal — баритон' },
    { id: 'leo', label: 'Leo — бас' },
  ];

  return (
    <ScrollView style={s.container} contentContainerStyle={s.scroll}>
      <View style={s.section}>
        <Text style={s.sectionTitle}>AI-исполнение</Text>
        <View style={s.row}>
          <Text style={s.rowLabel}>Голос по умолчанию</Text>
          <Text style={s.rowValue}>
            {voices.find((v) => v.id === defaultVoice)?.label || defaultVoice}
          </Text>
        </View>
        <View style={s.row}>
          <Text style={s.rowLabel}>Темп</Text>
          <Text style={s.rowValue}>{defaultSpeed.toFixed(1)}x</Text>
        </View>
      </View>

      <View style={s.section}>
        <Text style={s.sectionTitle}>Отображение</Text>
        <View style={s.row}>
          <Text style={s.rowLabel}>Показывать аккорды</Text>
          <Text style={[s.rowValue, { color: Theme.violet }]}>✓</Text>
        </View>
      </View>

      <View style={s.section}>
        <Text style={s.sectionTitle}>Библиотека</Text>
        <View style={s.row}>
          <Text style={s.rowLabel}>Песен в библиотеке</Text>
          <Text style={s.rowValue}>{songs.length}</Text>
        </View>
      </View>

      <View style={s.section}>
        <Text style={s.sectionTitle}>О приложении</Text>
        <View style={s.aboutBlock}>
          <Text style={s.aboutTitle}>Cantica</Text>
          <Text style={s.aboutDesc}>
            Цифровой католический песенник с аккордами, нотным станом,
            AI-исполнением и караоке.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Theme.parchment },
  scroll: { padding: 16, paddingBottom: 40 },
  section: {
    backgroundColor: 'rgba(255,255,255,0.5)',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 0.5,
    borderColor: Theme.gold + '33',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: Theme.ink,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: '#eee',
  },
  rowLabel: { fontSize: 15, color: Theme.ink },
  rowValue: { fontSize: 15, color: '#888' },
  aboutBlock: { paddingTop: 4 },
  aboutTitle: {
    fontSize: 18,
    fontFamily: 'serif',
    fontWeight: 'bold',
    color: Theme.ink,
    marginBottom: 4,
  },
  aboutDesc: { fontSize: 13, color: '#888', lineHeight: 18 },
});
