import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
} from 'react-native';
import { Theme } from '../theme/Theme';
import { TagChip, TagFilterRow } from '../components/TagChip';

export default function SongListScreen({ songs, onToggleFavorite, navigation }) {
  const [search, setSearch] = useState('');
  const [selectedTags, setSelectedTags] = useState(new Set());
  const [showFilter, setShowFilter] = useState(false);

  const allTags = useMemo(() => {
    const set = new Set();
    songs.forEach((s) => s.tags.forEach((t) => set.add(t)));
    return [...set].sort();
  }, [songs]);

  const filtered = useMemo(() => {
    return songs.filter((s) => {
      const matchSearch =
        !search ||
        s.title.toLowerCase().includes(search.toLowerCase()) ||
        s.author.toLowerCase().includes(search.toLowerCase());
      const matchTags =
        selectedTags.size === 0 || s.tags.some((t) => selectedTags.has(t));
      return matchSearch && matchTags;
    });
  }, [songs, search, selectedTags]);

  const toggleTag = (tag) => {
    setSelectedTags((prev) => {
      const next = new Set(prev);
      if (next.has(tag)) next.delete(tag);
      else next.add(tag);
      return next;
    });
  };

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
        <TouchableOpacity
          onPress={() => onToggleFavorite(song.id)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={[s.heart, song.isFavorite && s.heartActive]}>
            {song.isFavorite ? '♥' : '♡'}
          </Text>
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
      <View style={s.searchBar}>
        <TextInput
          style={s.searchInput}
          placeholder="Поиск по названию или автору"
          placeholderTextColor={Theme.ink + '66'}
          value={search}
          onChangeText={setSearch}
        />
        <TouchableOpacity
          style={s.filterBtn}
          onPress={() => setShowFilter(true)}
        >
          <Text style={{ color: Theme.violet, fontSize: 18 }}>
            {selectedTags.size > 0 ? '⊞' : '☰'}
          </Text>
        </TouchableOpacity>
      </View>

      {selectedTags.size > 0 && (
        <View style={s.activeFilters}>
          <TagFilterRow tags={allTags} selected={selectedTags} onTap={toggleTag} />
        </View>
      )}

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 30 }}
      />

      <Modal visible={showFilter} animationType="slide" transparent>
        <View style={s.modalOverlay}>
          <View style={s.modalContent}>
            <View style={s.modalHeader}>
              <TouchableOpacity onPress={() => setShowFilter(false)}>
                <Text style={s.modalBtn}>Готово</Text>
              </TouchableOpacity>
              <Text style={s.modalTitle}>Фильтр по тегам</Text>
              <TouchableOpacity
                onPress={() => setSelectedTags(new Set())}
                disabled={selectedTags.size === 0}
              >
                <Text style={[s.modalBtn, selectedTags.size === 0 && s.disabled]}>
                  Очистить
                </Text>
              </TouchableOpacity>
            </View>
            <View style={s.modalTags}>
              {allTags.map((tag) => (
                <TagChip
                  key={tag}
                  tag={tag}
                  isSelected={selectedTags.has(tag)}
                  onPress={() => toggleTag(tag)}
                />
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Theme.parchment },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: Theme.parchmentDeep,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'serif',
    color: Theme.ink,
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 0.5,
    borderColor: Theme.gold + '44',
  },
  filterBtn: {
    marginLeft: 10,
    padding: 10,
  },
  activeFilters: {
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
  row: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: Theme.gold + '33',
  },
  rowContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  songTitle: {
    fontSize: 17,
    fontFamily: 'serif',
    fontWeight: '600',
    color: Theme.ink,
  },
  songMeta: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  heart: {
    fontSize: 22,
    color: Theme.violet + '80',
    marginLeft: 8,
  },
  heartActive: {
    color: Theme.burgundy,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    gap: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Theme.parchment,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 40,
    maxHeight: '60%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: Theme.gold + '44',
  },
  modalTitle: {
    fontSize: 16,
    fontFamily: 'serif',
    fontWeight: 'bold',
    color: Theme.ink,
  },
  modalBtn: {
    fontSize: 15,
    color: Theme.violet,
    fontWeight: '600',
  },
  disabled: { opacity: 0.4 },
  modalTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
  },
});
