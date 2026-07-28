import React, { useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { Theme } from '../theme/Theme';
import { TagChip } from '../components/TagChip';

export default function FavoritesScreen({ songs, onToggleFavorite, navigation }) {
  const favorites = useMemo(() => songs.filter((s) => s.isFavorite), [songs]);

  const renderItem = ({ item: song }) => (
    <TouchableOpacity
      style={s.row}
      onPress={() => navigation.navigate('SongDetail', { songId: song.id })}
      activeOpacity={0.7}
    >
      <View style={s.rowContent}>
        <View style={{ flex: 1 }}>
          <Text style={s.songTitle}>{song.title}</Text>
          <Text style={s.songMeta}>
            {song.author} · {song.language}
          </Text>
        </View>
        <TouchableOpacity onPress={() => onToggleFavorite(song.id)}>
          <Text style={s.heartActive}>♥</Text>
        </TouchableOpacity>
      </View>
      <View style={s.tagsRow}>
        {song.tags.slice(0, 4).map((tag) => (
          <TagChip key={tag} tag={tag} />
        ))}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={s.container}>
      {favorites.length === 0 ? (
        <View style={s.empty}>
          <Text style={{ fontSize: 40 }}>♡</Text>
          <Text style={s.emptyTitle}>Нет избранных гимнов</Text>
          <Text style={s.emptyDesc}>
            Нажмите на сердечко у песни, чтобы добавить её сюда.
          </Text>
        </View>
      ) : (
        <FlatList
          data={favorites}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 30 }}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Theme.parchment },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyTitle: { fontSize: 17, fontWeight: '600', color: Theme.ink, marginTop: 12 },
  emptyDesc: { fontSize: 13, color: '#888', marginTop: 6, textAlign: 'center' },
  row: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: Theme.gold + '33',
  },
  rowContent: { flexDirection: 'row', alignItems: 'flex-start' },
  songTitle: { fontSize: 17, fontFamily: 'serif', fontWeight: '600', color: Theme.ink },
  songMeta: { fontSize: 12, color: '#888', marginTop: 2 },
  heartActive: { fontSize: 22, color: Theme.burgundy, marginLeft: 8 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
});
