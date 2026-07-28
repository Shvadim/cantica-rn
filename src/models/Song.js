let _uuid = 0;
function uuid() {
  return 'uuid_' + (++_uuid) + '_' + Date.now().toString(36);
}

class Song {
  constructor(data = {}) {
    this.id = data.id || uuid();
    this.title = data.title || '';
    this.author = data.author || 'Traditional';
    this.language = data.language || 'Latin';
    this.lyrics = data.lyrics || '';
    this.tags = data.tags || [];
    this.isFavorite = data.isFavorite || false;
    this.musicalKey = data.musicalKey || 'C';
    this.tempo = data.tempo || 90;
    this.melody = data.melody || [];
    this.dateAdded = data.dateAdded || new Date().toISOString();
  }

  toJSON() {
    return {
      id: this.id,
      title: this.title,
      author: this.author,
      language: this.language,
      lyrics: this.lyrics,
      tags: this.tags,
      isFavorite: this.isFavorite,
      musicalKey: this.musicalKey,
      tempo: this.tempo,
      melody: this.melody,
      dateAdded: this.dateAdded,
    };
  }

  static fromJSON(json) {
    return new Song(json);
  }
}

export { Song };
