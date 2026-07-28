import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Theme } from '../theme/Theme';
import { TagChip } from '../components/TagChip';

export default function TagSearchScreen({ songs, navigation }) {
  const [selectedTag, setSelectedTag] = useState(null);

  const allTags = useMemo(() => {
    const set = new Set();
    songs.forEach((s) => s.tags.forEach((t) => set.add(t)));
    return [...set].sort();
  }, [songs]);

  const counts = useMemo(() => {
    const c = {};
    songs.forEach((s) => s.tags.forEach((t) => { c[t] = (c[t] || 0) + 1; }));
    return c;
  }, [songs]);

  const filtered = useMemo(() => {
    if (!selectedTag) return [];
    return songs.filter((s) => s.tags.includes(selectedTag));
  }, [songs, selectedTag]);

  return (
    <ScrollView style={s.container} contentContainerStyle={s.scroll}>
      <Text style={s.sectionTitle}>Все теги</Text>
      <View style={s.tagGrid}>
        {allTags.map((tag) => (
          <TouchableOpacity
            key={tag}
            style={[
              s.tagCard,
              {
                backgroundColor:
                  selectedTag === tag
                    ? Theme.colorFor(tag)
                    : Theme.colorFor(tag) + '1f',
              },
            ]}
            onPress={() => setSelectedTag(selectedTag === tag ? null : tag)}
          >
            <Text
              style={[
                s.tagName,
                { color: selectedTag === tag ? '#fff' : Theme.colorFor(tag) },
              ]}
            >
              {tag}
            </Text>
            <Text
              style={[
                s.tagCount,
                { color: selectedTag === tag ? '#fff' : '#888' },
              ]}
            >
              {counts[tag] || 0}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {selectedTag && (
        <>
          <View style={s.divider} />
          <Text style={s.resultTitle}>
            Песни с тегом «{selectedTag}»
          </Text>
          {filtered.map((song) => (
            <TouchableOpacity
              key={song.id}
              style={s.songRow}
              onPress={() =>
                navigation.navigate('SongDetail', { songId: song.id })
              }
            >
              <View style={{ flex: 1 }}>
                <Text style={s.songTitle}>{song.title}</Text>
                <Text style={s.songAuthor}>{song.author}</Text>
              </View>
              <Text style={s.chevron}>›</Text>
            </TouchableOpacity>
          ))}
        </>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Theme.parchment },
  scroll: { padding: 20, paddingBottom: 40 },
  sectionTitle: {
    fontSize: 22,
    fontFamily: 'serif',
    fontWeight: 'bold',
    color: Theme.ink,
    marginTop: 8,
    marginBottom: 14,
  },
  tagGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  tagCard: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 100,
    minWidth: 110,
    alignItems: 'center',
  },
  tagName: { fontSize: 14, fontWeight: '600' },
  tagCount: { fontSize: 11, marginTop: 2 },
  divider: {
    height: 1,
    backgroundColor: Theme.gold + '66',
    marginVertical: 18,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Theme.ink,
    marginBottom: 10,
  },
  songRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: 'rgba(247,242,224,0.7)',
    borderRadius: 10,
    marginBottom: 8,
  },
  songTitle: { fontSize: 16, fontFamily: 'serif', fontWeight: '600', color: Theme.ink },
  songAuthor: { fontSize: 12, color: '#888', marginTop: 2 },
  chevron: { fontSize: 20, color: '#bbb', marginLeft: 8 },
});
