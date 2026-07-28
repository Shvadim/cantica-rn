export class LyricParser {
  static parse(raw) {
    return raw.split('\n').map((line) => this.parseLine(line));
  }

  static parseLine(line) {
    const chords = [];
    let clean = '';
    let idx = 0;
    let inChord = false;
    let chordBuffer = '';

    for (const ch of line) {
      if (ch === '[') {
        inChord = true;
        chordBuffer = '';
      } else if (ch === ']') {
        inChord = false;
        chords.push({ chord: chordBuffer, index: idx });
      } else if (inChord) {
        chordBuffer += ch;
      } else {
        clean += ch;
        idx++;
      }
    }

    return {
      id: `${Date.now()}_${Math.random()}`,
      text: clean,
      chords,
      get isChordOnlyLine() {
        return clean.trim().length === 0 && chords.length > 0;
      },
    };
  }
}
