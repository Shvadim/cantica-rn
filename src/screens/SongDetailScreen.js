import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { Theme } from '../theme/Theme';
import { LyricParser } from '../services/LyricParser';
import { ChordLineView } from '../components/ChordLineView';
import { StaffView } from '../components/StaffView';
import { TagChip } from '../components/TagChip';
import { AISingSheet } from '../components/AISingSheet';
import { KaraokeView } from '../components/KaraokeView';

export default function SongDetailScreen({ song, songs, onToggleFavorite, onAddTag }) {
  const [displayMode, setDisplayMode] = useState('lyrics');
  const [showChords, setShowChords] = useState(true);
  const [showAI, setShowAI] = useState(false);
  const [showKaraoke, setShowKaraoke] = useState(false);
  const [showAddTag, setShowAddTag] = useState(false);
  const [tagInput, setTagInput] = useState('');

  const parsed = useMemo(() => LyricParser.parse(song.lyrics), [song.lyrics]);
  const allChords = useMemo(
    () => parsed.flatMap((l) => l.chords.map((c) => c.chord)),
    [parsed]
  );

  const handleAddTag = useCallback(() => {
    const t = tagInput.trim();
    if (t && !song.tags.includes(t)) {
      onAddTag(song.id, t);
      setTagInput('');
      setShowAddTag(false);
    }
  }, [tagInput, song, onAddTag]);

  return (
    <View style={s.container}>
      <ScrollView contentContainerStyle={s.scroll}>
        <Text style={s.title}>{song.title}</Text>
        <View style={s.metaRow}>
          <Text style={s.metaItem}>👤 {song.author}</Text>
          <Text style={s.metaDivider}>|</Text>
          <Text style={s.metaItem}>🌐 {song.language}</Text>
          <Text style={s.metaDivider}>|</Text>
          <Text style={s.metaItem}>♩ {song.tempo} BPM</Text>
        </View>

        <View style={s.tagsWrap}>
          {song.tags.map((tag) => (
            <TagChip key={tag} tag={tag} />
          ))}
          <TouchableOpacity
            style={s.addTagBtn}
            onPress={() => setShowAddTag(true)}
          >
            <Text style={{ color: Theme.violet, fontSize: 14 }}>＋</Text>
          </TouchableOpacity>
        </View>

        <View style={s.modeSwitch}>
          <TouchableOpacity
            style={[s.modeBtn, displayMode === 'lyrics' && s.modeBtnActive]}
            onPress={() => setDisplayMode('lyrics')}
          >
            <Text
              style={[s.modeBtnText, displayMode === 'lyrics' && s.modeBtnTextActive]}
            >
              Текст
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[s.modeBtn, displayMode === 'staff' && s.modeBtnActive]}
            onPress={() => setDisplayMode('staff')}
          >
            <Text
              style={[s.modeBtnText, displayMode === 'staff' && s.modeBtnTextActive]}
            >
              Ноты
            </Text>
          </TouchableOpacity>
        </View>

        <View style={s.toggleRow}>
          <TouchableOpacity onPress={() => setShowChords(!showChords)}>
            <Text style={[s.toggleText, { color: Theme.violet }]}>
              {showChords ? '☑ Аккорды' : '☐ Аккорды'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.actionBtn} onPress={() => setShowAI(true)}>
            <Text style={[s.actionBtnText, { color: Theme.violet }]}>✨ AI</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.actionBtnGold} onPress={() => setShowKaraoke(true)}>
            <Text style={[s.actionBtnText, { color: Theme.gold }]}>🎤 Караоке</Text>
          </TouchableOpacity>
        </View>

        {displayMode === 'lyrics' ? (
          <View style={s.card}>
            {parsed.map((line) => (
              <View key={line.id} style={s.lyricLine}>
                <ChordLineView line={line} showChords={showChords} />
              </View>
            ))}
          </View>
        ) : (
          <View style={s.card}>
            {song.melody.length > 0 ? (
              <>
                <StaffView melody={song.melody} chordLabels={allChords} />
                <Text style={s.melodyInfo}>
                  Мелодия: {song.melody.slice(0, 8).join(' ')}
                  {song.melody.length > 8 ? ' …' : ''}
                </Text>
              </>
            ) : (
              <View style={s.emptyMelody}>
                <Text style={{ fontSize: 32 }}>🎵</Text>
                <Text style={s.emptyTitle}>Ноты не заданы</Text>
                <Text style={s.emptyDesc}>Мелодия для этого гимна ещё не добавлена.</Text>
              </View>
            )}
          </View>
        )}

        <View style={{ height: 50 }} />
      </ScrollView>

      <Modal visible={showAddTag} transparent animationType="fade">
        <View style={s.modalOverlay}>
          <View style={s.alertCard}>
            <Text style={s.alertTitle}>Новый тег</Text>
            <TextInput
              style={s.alertInput}
              placeholder="Название тега"
              placeholderTextColor="#999"
              value={tagInput}
              onChangeText={setTagInput}
              autoFocus
            />
            <View style={s.alertBtns}>
              <TouchableOpacity
                style={s.alertBtnCancel}
                onPress={() => { setTagInput(''); setShowAddTag(false); }}
              >
                <Text style={{ color: '#888' }}>Отмена</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.alertBtnOk} onPress={handleAddTag}>
                <Text style={{ color: '#fff', fontWeight: '600' }}>Добавить</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showAI} animationType="slide">
        <AISingSheet song={song} onClose={() => setShowAI(false)} />
      </Modal>

      <Modal visible={showKaraoke} animationType="slide">
        <KaraokeView song={song} onClose={() => setShowKaraoke(false)} />
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Theme.parchment },
  scroll: { padding: 20 },
  title: {
    fontSize: 28,
    fontFamily: 'serif',
    fontWeight: 'bold',
    color: Theme.ink,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  metaItem: { fontSize: 13, color: '#888' },
  metaDivider: { fontSize: 13, color: '#ccc', marginHorizontal: 8 },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginBottom: 14,
    gap: 6,
  },
  addTagBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Theme.violet,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeSwitch: {
    flexDirection: 'row',
    backgroundColor: Theme.parchmentDeep,
    borderRadius: 10,
    padding: 3,
    marginBottom: 10,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  modeBtnActive: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  modeBtnText: { fontSize: 14, color: '#888' },
  modeBtnTextActive: { color: Theme.ink, fontWeight: '600' },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 10,
  },
  toggleText: { fontSize: 14, fontWeight: '600' },
  actionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 100,
    backgroundColor: Theme.violet + '22',
  },
  actionBtnGold: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 100,
    backgroundColor: Theme.gold + '33',
  },
  actionBtnText: { fontSize: 13, fontWeight: 'bold' },
  card: {
    backgroundColor: 'rgba(247,242,224,0.7)',
    borderRadius: 16,
    borderWidth: 0.8,
    borderColor: 'rgba(199,163,77,0.3)',
    padding: 16,
  },
  lyricLine: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: 2,
  },
  melodyInfo: { fontSize: 12, color: '#888', marginTop: 10 },
  emptyMelody: { alignItems: 'center', padding: 30 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: Theme.ink, marginTop: 8 },
  emptyDesc: { fontSize: 13, color: '#888', marginTop: 4 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  alertCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    width: 300,
  },
  alertTitle: { fontSize: 17, fontWeight: 'bold', marginBottom: 14, color: Theme.ink },
  alertInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    marginBottom: 16,
    color: Theme.ink,
  },
  alertBtns: { flexDirection: 'row', justifyContent: 'flex-end', gap: 16 },
  alertBtnCancel: { padding: 8 },
  alertBtnOk: {
    backgroundColor: Theme.violet,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
});
