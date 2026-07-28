import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, FlatList, Modal } from 'react-native';
import { Theme } from './src/theme/Theme';
import { LyricParser } from './src/services/LyricParser';
import { ChordLineView } from './src/components/ChordLineView';
import { TagChip, TagFilterRow } from './src/components/TagChip';
import { StaffView } from './src/components/StaffView';
import { KaraokeView } from './src/components/KaraokeView';
import { AISingSheet } from './src/components/AISingSheet';
import { seedSongs } from './src/services/SongLibrary';

const TABS = [
  { key: 'songs', label: 'Песни', icon: '\u266B' },
  { key: 'tags', label: 'Теги', icon: '\uD83C\uDFF7' },
  { key: 'fav', label: 'Избранное', icon: '\u2665' },
  { key: 'settings', label: 'Настройки', icon: '\u2699' },
];

export default function App() {
  const [songs, setSongs] = useState(() => seedSongs.map(s => ({ ...s })));
  const [tab, setTab] = useState('songs');
  const [screen, setScreen] = useState(null);
  const [screenSong, setScreenSong] = useState(null);

  const toggleFav = useCallback((id) => {
    setSongs(prev => prev.map(s => s.id === id ? { ...s, isFavorite: !s.isFavorite } : s));
  }, []);

  const addTag = useCallback((id, tag) => {
    setSongs(prev => prev.map(s => s.id === id && !s.tags.includes(tag) ? { ...s, tags: [...s.tags, tag] } : s));
  }, []);

  const openDetail = useCallback((song) => {
    const fresh = songs.find(s => s.id === song.id) || song;
    setScreenSong(fresh);
    setScreen('detail');
  }, [songs]);

  const openAI = useCallback((song) => {
    const fresh = songs.find(s => s.id === song.id) || song;
    setScreenSong(fresh);
    setScreen('ai');
  }, [songs]);

  const openKaraoke = useCallback((song) => {
    const fresh = songs.find(s => s.id === song.id) || song;
    setScreenSong(fresh);
    setScreen('karaoke');
  }, [songs]);

  const goBack = useCallback(() => {
    setScreen(null);
    setScreenSong(null);
  }, []);

  if (screen === 'karaoke' && screenSong) {
    return <KaraokeView song={screenSong} onClose={goBack} />;
  }

  if (screen === 'ai' && screenSong) {
    return <AISingSheet song={screenSong} onClose={goBack} />;
  }

  if (screen === 'detail' && screenSong) {
    const song = songs.find(x => x.id === screenSong.id) || screenSong;
    return (
      <SongDetail
        song={song}
        onBack={goBack}
        onToggleFavorite={toggleFav}
        onAddTag={addTag}
        onOpenAI={() => openAI(song)}
        onOpenKaraoke={() => openKaraoke(song)}
      />
    );
  }

  return (
    <View style={s.root}>
      <View style={s.header}>
        <Text style={s.headerTitle}>Cantica</Text>
      </View>
      <View style={s.body}>
        {tab === 'songs' && <SongsTab songs={songs} onToggleFavorite={toggleFav} onOpen={openDetail} />}
        {tab === 'tags' && <TagsTab songs={songs} onOpen={openDetail} />}
        {tab === 'fav' && <FavTab songs={songs} onToggleFavorite={toggleFav} onOpen={openDetail} />}
        {tab === 'settings' && <SettingsTab songs={songs} />}
      </View>
      <View style={s.tabBar}>
        {TABS.map(t => (
          <TouchableOpacity key={t.key} style={s.tabItem} onPress={() => setTab(t.key)}>
            <Text style={[s.tabIcon, tab === t.key && s.tabIconActive]}>{t.icon}</Text>
            <Text style={[s.tabLabel, tab === t.key && s.tabLabelActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

function SongsTab({ songs, onToggleFavorite, onOpen }) {
  const [search, setSearch] = useState('');
  const [selectedTags, setSelectedTags] = useState(new Set());
  const [showFilter, setShowFilter] = useState(false);

  const allTags = useMemo(() => {
    const set = new Set();
    songs.forEach(s => s.tags.forEach(t => set.add(t)));
    return [...set].sort();
  }, [songs]);

  const filtered = useMemo(() => {
    return songs.filter(s => {
      const ms = !search || s.title.toLowerCase().includes(search.toLowerCase()) || s.author.toLowerCase().includes(search.toLowerCase());
      const mt = selectedTags.size === 0 || s.tags.some(t => selectedTags.has(t));
      return ms && mt;
    });
  }, [songs, search, selectedTags]);

  const toggleTag = useCallback((tag) => {
    setSelectedTags(prev => {
      const next = new Set(prev);
      if (next.has(tag)) next.delete(tag); else next.add(tag);
      return next;
    });
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <View style={s.searchBar}>
        <TextInput style={s.searchInput} placeholder="Поиск по названию или автору" placeholderTextColor={Theme.ink + '66'} value={search} onChangeText={setSearch} />
        <TouchableOpacity style={s.filterBtn} onPress={() => setShowFilter(true)}>
          <Text style={{ color: Theme.violet, fontSize: 22 }}>{selectedTags.size > 0 ? '\u2713' : '\u2630'}</Text>
        </TouchableOpacity>
      </View>
      {selectedTags.size > 0 && (
        <View style={{ paddingHorizontal: 16, paddingBottom: 4 }}>
          <TagFilterRow tags={allTags} selected={selectedTags} onTap={toggleTag} />
        </View>
      )}
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={({ item: song }) => (
          <TouchableOpacity style={s.songRow} onPress={() => onOpen(song)}>
            <View style={s.songRowInner}>
              <View style={{ flex: 1 }}>
                <Text style={s.songTitle}>{song.title}</Text>
                <Text style={s.songMeta}>{song.author} \u00B7 {song.language}</Text>
              </View>
              <TouchableOpacity onPress={() => onToggleFavorite(song.id)}>
                <Text style={[s.heart, song.isFavorite && s.heartActive]}>{song.isFavorite ? '\u2665' : '\u2661'}</Text>
              </TouchableOpacity>
            </View>
            <View style={s.tagsRow}>
              {song.tags.slice(0, 4).map(tag => <TagChip key={tag} tag={tag} />)}
            </View>
          </TouchableOpacity>
        )}
        contentContainerStyle={{ paddingBottom: 10 }}
      />
      <Modal visible={showFilter} animationType="slide" transparent>
        <View style={s.modalOverlay}>
          <View style={s.modalCard}>
            <View style={s.modalHeader}>
              <TouchableOpacity onPress={() => setShowFilter(false)}><Text style={s.modalBtn}>Готово</Text></TouchableOpacity>
              <Text style={s.modalTitle}>Фильтр по тегам</Text>
              <TouchableOpacity onPress={() => setSelectedTags(new Set())}><Text style={s.modalBtn}>Очистить</Text></TouchableOpacity>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', padding: 16 }}>
              {allTags.map(tag => (
                <TagChip key={tag} tag={tag} isSelected={selectedTags.has(tag)} onPress={() => toggleTag(tag)} />
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function TagsTab({ songs, onOpen }) {
  const [selectedTag, setSelectedTag] = useState(null);
  const allTags = useMemo(() => {
    const set = new Set();
    songs.forEach(s => s.tags.forEach(t => set.add(t)));
    return [...set].sort();
  }, [songs]);
  const counts = useMemo(() => {
    const c = {};
    songs.forEach(s => s.tags.forEach(t => { c[t] = (c[t] || 0) + 1; }));
    return c;
  }, [songs]);
  const filtered = useMemo(() => selectedTag ? songs.filter(s => s.tags.includes(selectedTag)) : [], [songs, selectedTag]);

  return (
    <ScrollView contentContainerStyle={s.tagScroll}>
      <Text style={s.sectionTitle}>Все теги</Text>
      <View style={s.tagGrid}>
        {allTags.map(tag => (
          <TouchableOpacity key={tag} style={[s.tagCard, { backgroundColor: selectedTag === tag ? Theme.colorFor(tag) : Theme.colorFor(tag) + '1f' }]} onPress={() => setSelectedTag(selectedTag === tag ? null : tag)}>
            <Text style={[s.tagName, { color: selectedTag === tag ? '#fff' : Theme.colorFor(tag) }]}>{tag}</Text>
            <Text style={[s.tagCount, { color: selectedTag === tag ? '#fff' : '#888' }]}>{counts[tag] || 0}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {selectedTag && (
        <>
          <View style={{ height: 1, backgroundColor: Theme.gold + '66', marginVertical: 18 }} />
          <Text style={s.resultTitle}>Песни с тегом \u00AB{selectedTag}\u00BB</Text>
          {filtered.map(song => (
            <TouchableOpacity key={song.id} style={s.songRow} onPress={() => onOpen(song)}>
              <View style={{ flex: 1 }}>
                <Text style={s.songTitle}>{song.title}</Text>
                <Text style={s.songMeta}>{song.author}</Text>
              </View>
              <Text style={{ fontSize: 20, color: '#bbb' }}>\u203A</Text>
            </TouchableOpacity>
          ))}
        </>
      )}
    </ScrollView>
  );
}

function FavTab({ songs, onToggleFavorite, onOpen }) {
  const favs = useMemo(() => songs.filter(s => s.isFavorite), [songs]);
  if (favs.length === 0) {
    return (
      <View style={s.emptyState}>
        <Text style={{ fontSize: 40 }}>\u2661</Text>
        <Text style={s.emptyTitle}>Нет избранных гимнов</Text>
        <Text style={s.emptyDesc}>Нажмите на сердечко у песни</Text>
      </View>
    );
  }
  return (
    <FlatList
      data={favs}
      keyExtractor={item => item.id}
      renderItem={({ item: song }) => (
        <TouchableOpacity style={s.songRow} onPress={() => onOpen(song)}>
          <View style={s.songRowInner}>
            <View style={{ flex: 1 }}>
              <Text style={s.songTitle}>{song.title}</Text>
              <Text style={s.songMeta}>{song.author}</Text>
            </View>
            <TouchableOpacity onPress={() => onToggleFavorite(song.id)}>
              <Text style={s.heartActive}>{"\u2665"}</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      )}
    />
  );
}

function SettingsTab({ songs }) {
  return (
    <ScrollView contentContainerStyle={s.settingsScroll}>
      <View style={s.section}>
        <Text style={s.sectionTitle}>AI-исполнение</Text>
        <View style={s.row}>
          <Text style={s.rowLabel}>Голос по умолчанию</Text>
          <Text style={s.rowValue}>Eve \u2014 сопрано</Text>
        </View>
        <View style={s.row}>
          <Text style={s.rowLabel}>Темп</Text>
          <Text style={s.rowValue}>0.9x</Text>
        </View>
      </View>
      <View style={s.section}>
        <Text style={s.sectionTitle}>Отображение</Text>
        <View style={s.row}>
          <Text style={s.rowLabel}>Показывать аккорды</Text>
          <Text style={[s.rowValue, { color: Theme.violet }]}>{"\u2713"}</Text>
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
        <Text style={s.aboutTitle}>Cantica</Text>
        <Text style={s.aboutDesc}>Цифровой католический песенник с аккордами, нотным станом, AI-исполнением и караоке.</Text>
      </View>
    </ScrollView>
  );
}

function SongDetail({ song, onBack, onToggleFavorite, onAddTag, onOpenAI, onOpenKaraoke }) {
  const [displayMode, setDisplayMode] = useState('lyrics');
  const [showChords, setShowChords] = useState(true);
  const [showTagInput, setShowTagInput] = useState(false);
  const [tagInput, setTagInput] = useState('');

  const parsed = useMemo(() => LyricParser.parse(song.lyrics), [song.lyrics]);
  const allChords = useMemo(() => parsed.flatMap(l => l.chords.map(c => c.chord)), [parsed]);

  return (
    <View style={s.detailRoot}>
      <View style={s.detailHeader}>
        <TouchableOpacity onPress={onBack} style={s.backBtn}>
          <Text style={s.backBtnText}>{"\u2039"} Назад</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onToggleFavorite(song.id)}>
          <Text style={[s.heart, song.isFavorite && s.heartActive]}>{song.isFavorite ? '\u2665' : '\u2661'}</Text>
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={s.detailScroll}>
        <Text style={s.detailTitle}>{song.title}</Text>
        <Text style={s.detailMeta}>{song.author} \u00B7 {song.language} \u00B7 {song.tempo} BPM</Text>

        <View style={s.tagsRow}>
          {song.tags.map(tag => <TagChip key={tag} tag={tag} />)}
          <TouchableOpacity style={s.addTagBtn} onPress={() => setShowTagInput(true)}>
            <Text style={{ color: Theme.violet, fontSize: 14 }}>{"\uFF0B"}</Text>
          </TouchableOpacity>
        </View>

        <View style={s.modeSwitch}>
          <TouchableOpacity style={[s.modeBtn, displayMode === 'lyrics' && s.modeBtnActive]} onPress={() => setDisplayMode('lyrics')}>
            <Text style={[s.modeBtnText, displayMode === 'lyrics' && s.modeBtnTextActive]}>Текст</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.modeBtn, displayMode === 'staff' && s.modeBtnActive]} onPress={() => setDisplayMode('staff')}>
            <Text style={[s.modeBtnText, displayMode === 'staff' && s.modeBtnTextActive]}>Ноты</Text>
          </TouchableOpacity>
        </View>

        <View style={s.toggleRow}>
          <TouchableOpacity onPress={() => setShowChords(!showChords)}>
            <Text style={[s.toggleText, { color: Theme.violet }]}>{showChords ? '\u2611 Аккорды' : '\u2610 Аккорды'}</Text>
          </TouchableOpacity>
          <View style={s.actionBtns}>
            <TouchableOpacity style={s.aiBtn} onPress={onOpenAI}>
              <Text style={{ color: Theme.violet, fontWeight: 'bold', fontSize: 13 }}>{"\u2728"} AI</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.karaokeBtn} onPress={onOpenKaraoke}>
              <Text style={{ color: Theme.gold, fontWeight: 'bold', fontSize: 13 }}>{"\uD83C\uDFA4"} Караоке</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={s.card}>
          {displayMode === 'lyrics' ? (
            parsed.map(line => (
              <View key={line.id} style={s.lyricLine}>
                <ChordLineView line={line} showChords={showChords} />
              </View>
            ))
          ) : (
            song.melody.length > 0 ? (
              <>
                <StaffView melody={song.melody} chordLabels={allChords} />
                <Text style={{ fontSize: 12, color: '#888', marginTop: 10 }}>
                  Мелодия: {song.melody.slice(0, 8).join(' ')}{song.melody.length > 8 ? ' \u2026' : ''}
                </Text>
              </>
            ) : (
              <View style={{ alignItems: 'center', padding: 30 }}>
                <Text style={{ fontSize: 32 }}>{"\uD83C\uDFB5"}</Text>
                <Text style={{ fontSize: 16, fontWeight: '600', color: Theme.ink, marginTop: 8 }}>Ноты не заданы</Text>
              </View>
            )
          )}
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>

      <Modal visible={showTagInput} transparent animationType="fade">
        <View style={s.modalOverlay}>
          <View style={s.alertCard}>
            <Text style={s.alertTitle}>Новый тег</Text>
            <TextInput style={s.alertInput} placeholder="Название тега" value={tagInput} onChangeText={setTagInput} autoFocus />
            <View style={s.alertBtns}>
              <TouchableOpacity onPress={() => { setTagInput(''); setShowTagInput(false); }} style={{ padding: 8 }}>
                <Text style={{ color: '#888' }}>Отмена</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => {
                const t = tagInput.trim();
                if (t && !song.tags.includes(t)) { onAddTag(song.id, t); setTagInput(''); setShowTagInput(false); }
              }} style={s.alertOk}>
                <Text style={{ color: '#fff', fontWeight: '600' }}>Добавить</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: Theme.parchment },
  header: { paddingTop: 48, paddingBottom: 12, paddingHorizontal: 20, backgroundColor: Theme.parchmentDeep, borderBottomWidth: 0.5, borderBottomColor: Theme.gold + '33' },
  headerTitle: { fontSize: 28, fontFamily: 'serif', fontWeight: 'bold', color: Theme.ink },
  body: { flex: 1 },
  tabBar: { flexDirection: 'row', borderTopWidth: 0.5, borderTopColor: Theme.gold + '33', backgroundColor: Theme.parchmentDeep, paddingBottom: 8 },
  tabItem: { flex: 1, alignItems: 'center', paddingVertical: 8 },
  tabIcon: { fontSize: 20, color: '#999' },
  tabIconActive: { color: Theme.violet },
  tabLabel: { fontSize: 11, color: '#999', marginTop: 2 },
  tabLabelActive: { color: Theme.violet, fontWeight: '600' },
  searchBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10 },
  searchInput: { flex: 1, fontSize: 16, color: Theme.ink, backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 0.5, borderColor: Theme.gold + '44' },
  filterBtn: { marginLeft: 10, padding: 10 },
  songRow: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: Theme.gold + '33' },
  songRowInner: { flexDirection: 'row', alignItems: 'flex-start' },
  songTitle: { fontSize: 17, fontFamily: 'serif', fontWeight: '600', color: Theme.ink },
  songMeta: { fontSize: 12, color: '#888', marginTop: 2 },
  heart: { fontSize: 22, color: Theme.violet + '80', marginLeft: 8 },
  heartActive: { color: Theme.burgundy },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  tagScroll: { padding: 20, paddingBottom: 40 },
  sectionTitle: { fontSize: 22, fontFamily: 'serif', fontWeight: 'bold', color: Theme.ink, marginBottom: 14 },
  tagGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tagCard: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 100, minWidth: 110, alignItems: 'center' },
  tagName: { fontSize: 14, fontWeight: '600' },
  tagCount: { fontSize: 11, marginTop: 2 },
  resultTitle: { fontSize: 16, fontWeight: 'bold', color: Theme.ink, marginBottom: 10 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyTitle: { fontSize: 17, fontWeight: '600', color: Theme.ink, marginTop: 12 },
  emptyDesc: { fontSize: 13, color: '#888', marginTop: 6, textAlign: 'center' },
  settingsScroll: { padding: 16, paddingBottom: 40 },
  section: { backgroundColor: 'rgba(255,255,255,0.5)', borderRadius: 14, padding: 16, marginBottom: 16, borderWidth: 0.5, borderColor: Theme.gold + '33' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 0.5, borderBottomColor: '#eee' },
  rowLabel: { fontSize: 15, color: Theme.ink },
  rowValue: { fontSize: 15, color: '#888' },
  aboutTitle: { fontSize: 18, fontFamily: 'serif', fontWeight: 'bold', color: Theme.ink, marginBottom: 4 },
  aboutDesc: { fontSize: 13, color: '#888', lineHeight: 18 },
  detailRoot: { flex: 1, backgroundColor: Theme.parchment },
  detailHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 48, paddingHorizontal: 16, paddingBottom: 8 },
  backBtn: { paddingVertical: 4 },
  backBtnText: { fontSize: 18, color: Theme.violet, fontWeight: '600' },
  detailScroll: { padding: 20 },
  detailTitle: { fontSize: 28, fontFamily: 'serif', fontWeight: 'bold', color: Theme.ink, marginBottom: 8 },
  detailMeta: { fontSize: 13, color: '#888', marginBottom: 12 },
  addTagBtn: { width: 28, height: 28, borderRadius: 14, borderWidth: 1.5, borderColor: Theme.violet, alignItems: 'center', justifyContent: 'center' },
  modeSwitch: { flexDirection: 'row', backgroundColor: Theme.parchmentDeep, borderRadius: 10, padding: 3, marginBottom: 10 },
  modeBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 8 },
  modeBtnActive: { backgroundColor: '#fff' },
  modeBtnText: { fontSize: 14, color: '#888' },
  modeBtnTextActive: { color: Theme.ink, fontWeight: '600' },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  toggleText: { fontSize: 14, fontWeight: '600' },
  actionBtns: { flexDirection: 'row', gap: 8 },
  aiBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100, backgroundColor: Theme.violet + '22' },
  karaokeBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100, backgroundColor: Theme.gold + '33' },
  card: { backgroundColor: 'rgba(247,242,224,0.7)', borderRadius: 16, borderWidth: 0.8, borderColor: 'rgba(199,163,77,0.3)', padding: 16 },
  lyricLine: { paddingHorizontal: 12, paddingVertical: 4, marginBottom: 2 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: Theme.parchment, borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingBottom: 40 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 0.5, borderBottomColor: Theme.gold + '44' },
  modalTitle: { fontSize: 16, fontFamily: 'serif', fontWeight: 'bold', color: Theme.ink },
  modalBtn: { fontSize: 15, color: Theme.violet, fontWeight: '600' },
  alertCard: { backgroundColor: '#fff', borderRadius: 16, padding: 24, width: 300, alignSelf: 'center', marginTop: '30%' },
  alertTitle: { fontSize: 17, fontWeight: 'bold', marginBottom: 14, color: Theme.ink },
  alertInput: { borderWidth: 1, borderColor: '#ddd', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, marginBottom: 16, color: Theme.ink },
  alertBtns: { flexDirection: 'row', justifyContent: 'flex-end', gap: 16 },
  alertOk: { backgroundColor: Theme.violet, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
});
