import AsyncStorage from '@react-native-async-storage/async-storage';
import { Song } from '../models/Song';
import { seedSongs } from './SongLibrary';

const STORAGE_KEY = '@cantica_songs';

export async function loadSongs() {
  try {
    const json = await AsyncStorage.getItem(STORAGE_KEY);
    if (json) {
      const arr = JSON.parse(json);
      return arr.map(Song.fromJSON);
    }
  } catch {}
  return null;
}

export async function saveSongs(songs) {
  try {
    const json = JSON.stringify(songs.map((s) => s.toJSON()));
    await AsyncStorage.setItem(STORAGE_KEY, json);
  } catch {}
}

export async function seedIfNeeded() {
  let songs = await loadSongs();
  if (!songs || songs.length === 0) {
    songs = seedSongs;
    await saveSongs(songs);
  }
  return songs;
}

export async function toggleFavorite(songId, songs) {
  const song = songs.find((s) => s.id === songId);
  if (song) {
    song.isFavorite = !song.isFavorite;
    await saveSongs(songs);
  }
  return [...songs];
}

export async function addTag(songId, tag, songs) {
  const song = songs.find((s) => s.id === songId);
  if (song && !song.tags.includes(tag)) {
    song.tags.push(tag);
    await saveSongs(songs);
  }
  return [...songs];
}
