import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { Theme } from '../theme/Theme';
import { LyricParser } from '../services/LyricParser';

let Audio = null;
if (Platform.OS !== 'web') {
  try { Audio = require('expo-av').Audio; } catch {}
}

export function KaraokeView({ song, onClose }) {
  const parsed = useMemo(() => LyricParser.parse(song.lyrics), [song.lyrics]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentLine, setCurrentLine] = useState(0);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef(null);
  const startTimeRef = useRef(null);
  const pausedAtRef = useRef(0);
  const lineTimesRef = useRef([]);

  const totalDuration = useMemo(() => {
    const beat = 60.0 / song.tempo;
    let offset = 0;
    const times = [];
    for (const line of parsed) {
      times.push(offset);
      const bars = Math.max(1, Math.ceil(line.text.length / 24));
      offset += 4 * bars * beat;
    }
    lineTimesRef.current = times;
    return Math.max(offset, 1);
  }, [parsed, song.tempo]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const tick = () => {
    const elapsed = pausedAtRef.current + (Date.now() - startTimeRef.current) / 1000;
    const prog = Math.min(1, elapsed / totalDuration);
    setProgress(prog);
    let line = 0;
    for (let i = 0; i < lineTimesRef.current.length; i++) {
      if (elapsed >= lineTimesRef.current[i]) line = i;
    }
    setCurrentLine(line);
    if (elapsed >= totalDuration) {
      stopPlayback();
    }
  };

  const startPlayback = () => {
    startTimeRef.current = Date.now();
    timerRef.current = setInterval(tick, 100);
    setIsPlaying(true);
  };

  const stopPlayback = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsPlaying(false);
    setCurrentLine(0);
    setProgress(0);
    pausedAtRef.current = 0;
  };

  const pausePlayback = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    pausedAtRef.current += (Date.now() - startTimeRef.current) / 1000;
    setIsPlaying(false);
  };

  const togglePlay = () => {
    if (isPlaying) {
      pausePlayback();
    } else {
      startPlayback();
    }
  };

  return (
    <View style={s.container}>
      <View style={s.topBar}>
        <Text style={s.topTitle} numberOfLines={1}>{song.title}</Text>
        <TouchableOpacity onPress={onClose} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Text style={s.closeBtn}>✕</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={s.lyricScroll} contentContainerStyle={s.lyricContent}>
        {parsed.map((line, idx) => {
          const isActive = idx === currentLine;
          const isNear = Math.abs(idx - currentLine) <= 1;
          return (
            <Text
              key={line.id}
              style={[
                s.lyricLine,
                {
                  color: isActive
                    ? Theme.goldBright
                    : isNear
                    ? 'rgba(247,242,224,0.85)'
                    : 'rgba(247,242,224,0.4)',
                  fontWeight: isActive ? 'bold' : 'normal',
                },
              ]}
            >
              {line.text || ' '}
            </Text>
          );
        })}
      </ScrollView>

      <View style={s.progressSection}>
        <View style={s.progressBarBg}>
          <View style={[s.progressBarFill, { width: `${progress * 100}%` }]} />
        </View>
        <View style={s.progressInfo}>
          <Text style={s.progressText}>
            {currentLine + 1}/{Math.max(1, parsed.length)}
          </Text>
          <Text style={s.progressText}>{song.tempo} BPM</Text>
        </View>
      </View>

      <View style={s.controls}>
        <TouchableOpacity onPress={stopPlayback}>
          <Text style={s.stopBtn}>■</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={togglePlay}>
          <Text style={s.playBtn}>
            {isPlaying ? '⏸' : '▶'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onClose}>
          <Text style={s.stopBtn}>✕</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.violetDeep,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 48,
    paddingBottom: 12,
  },
  topTitle: {
    fontSize: 17,
    fontFamily: 'serif',
    fontWeight: '600',
    color: Theme.parchment,
    flex: 1,
  },
  closeBtn: {
    fontSize: 22,
    color: 'rgba(247,242,224,0.6)',
    marginLeft: 12,
  },
  lyricScroll: { flex: 1 },
  lyricContent: {
    paddingVertical: 24,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  lyricLine: {
    fontSize: 20,
    fontFamily: 'serif',
    textAlign: 'center',
    marginVertical: 6,
  },
  progressSection: {
    paddingHorizontal: 24,
    paddingBottom: 8,
  },
  progressBarBg: {
    height: 4,
    backgroundColor: 'rgba(247,242,224,0.2)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Theme.goldBright,
    borderRadius: 2,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  progressText: {
    fontSize: 12,
    color: 'rgba(247,242,224,0.7)',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 40,
    paddingBottom: 40,
    paddingTop: 16,
  },
  stopBtn: {
    fontSize: 36,
    color: 'rgba(247,242,224,0.75)',
  },
  playBtn: {
    fontSize: 56,
    color: Theme.goldBright,
  },
});
