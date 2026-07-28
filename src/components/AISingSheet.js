import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Theme } from '../theme/Theme';

let Audio = null;
if (Platform.OS !== 'web') {
  try { Audio = require('expo-av').Audio; } catch {}
}

function getEnv(key) {
  if (typeof process !== 'undefined' && process.env) return process.env[key] || '';
  return '';
}

const PROVIDERS = [
  { id: 'elevenlabs', label: 'ElevenLabs' },
  { id: 'google', label: 'Google Cloud' },
];

const ELEVENLABS_VOICES = [
  { id: '21m00Tcm4TlvDq8ikWAM', label: 'Rachel — сопрано' },
  { id: 'MF3mGyEYCl7XYWbV9V6O', label: 'Elli — меццо' },
  { id: 'TX3LPaxmHKxFdv7VOQHJ', label: 'Liam — тенор' },
  { id: 'pNInz6obpgDQGcFmaJgB', label: 'Adam — баритон' },
  { id: 'yoZ06aMxZJJ28mfd3POQ', label: 'Sam — бас' },
];

const GOOGLE_VOICES = [
  { id: 'ru-RU-Wavenet-A', label: 'Антон — тенор', gender: 'MALE' },
  { id: 'ru-RU-Wavenet-B', label: 'Мария — альт', gender: 'FEMALE' },
  { id: 'ru-RU-Wavenet-C', label: 'Марина — сопрано', gender: 'FEMALE' },
  { id: 'ru-RU-Wavenet-D', label: 'Дмитрий — баритон', gender: 'MALE' },
  { id: 'en-US-Wavenet-A', label: 'John — English tenor', gender: 'MALE' },
  { id: 'en-US-Wavenet-C', label: 'Anna — English soprano', gender: 'FEMALE' },
  { id: 'en-US-Wavenet-D', label: 'Mike — English bass', gender: 'MALE' },
  { id: 'en-US-Wavenet-F', label: 'Sara — English alto', gender: 'FEMALE' },
];

function cleanLyrics(raw) {
  return raw
    .split('\n')
    .map((l) => {
      let clean = '';
      let inChord = false;
      for (const ch of l) {
        if (ch === '[') inChord = true;
        else if (ch === ']') inChord = false;
        else if (!inChord) clean += ch;
      }
      return clean.trim();
    })
    .filter(Boolean);
}

async function synthesizeElevenLabs(text, voiceId, stability) {
  const apiKey = getEnv('EXPO_PUBLIC_ELEVENLABS_API_KEY');
  if (!apiKey) throw new Error('NO_KEY');

  const resp = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text,
      model_id: 'eleven_multilingual_v2',
      voice_settings: { stability, similarity_boost: 0.75, style: 0.3, use_speaker_boost: true },
    }),
  });

  if (!resp.ok) {
    let msg = '';
    try { const j = await resp.json(); msg = j.detail?.message || JSON.stringify(j); } catch { msg = await resp.text(); }
    throw new Error(`ElevenLabs ${resp.status}: ${msg.slice(0, 200)}`);
  }

  const blob = await resp.blob();
  return { blob, format: 'mp3' };
}

async function synthesizeGoogle(text, voiceId) {
  const apiKey = getEnv('EXPO_PUBLIC_GOOGLE_TTS_API_KEY');
  if (!apiKey) throw new Error('NO_KEY');

  const langCode = voiceId.startsWith('ru-') ? 'ru-RU' : 'en-US';

  const resp = await fetch(
    `https://texttospeech.googleapis.com/v1/text:synthesize?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        input: { text },
        voice: { languageCode: langCode, name: voiceId, ssmlGender: 'NEUTRAL' },
        audioConfig: { audioEncoding: 'MP3' },
      }),
    }
  );

  if (!resp.ok) {
    let msg = '';
    try { const j = await resp.json(); msg = j.error?.message || JSON.stringify(j); } catch { msg = await resp.text(); }
    throw new Error(`Google TTS ${resp.status}: ${msg.slice(0, 200)}`);
  }

  const json = await resp.json();
  const bytes = Uint8Array.from(atob(json.audioContent), (c) => c.charCodeAt(0));
  const blob = new Blob([bytes], { type: 'audio/mpeg' });
  return { blob, format: 'mp3' };
}

export function AISingSheet({ song, onClose }) {
  const [provider, setProvider] = useState('elevenlabs');
  const [voice, setVoice] = useState(ELEVENLABS_VOICES[0].id);
  const [stability, setStability] = useState(0.5);
  const [state, setState] = useState('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [audioUrl, setAudioUrl] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef(null);
  const soundRef = useRef(null);

  const voices = provider === 'elevenlabs' ? ELEVENLABS_VOICES : GOOGLE_VOICES;

  useEffect(() => {
    const vid = provider === 'elevenlabs' ? ELEVENLABS_VOICES[0].id : GOOGLE_VOICES[0].id;
    setVoice(vid);
  }, [provider]);

  useEffect(() => {
    return () => {
      if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
      if (soundRef.current) { soundRef.current.unloadAsync(); soundRef.current = null; }
    };
  }, []);

  const perform = async () => {
    const cleanLines = cleanLyrics(song.lyrics);
    if (cleanLines.length === 0) {
      setState('failed');
      setErrorMsg('Нет текста для исполнения.');
      return;
    }

    const text = cleanLines.join('. ');
    setState('requesting');

    try {
      let result;
      if (provider === 'elevenlabs') {
        result = await synthesizeElevenLabs(text, voice, stability);
      } else {
        result = await synthesizeGoogle(text, voice);
      }

      setState('downloading');

      if (Platform.OS === 'web') {
        const url = URL.createObjectURL(result.blob);
        setAudioUrl(url);
        setState('ready');
      } else {
        const reader = new FileReader();
        reader.onload = async () => {
          try {
            const base64 = reader.result.split(',')[1];
            const { sound } = await Audio.Sound.createAsync(
              { uri: `data:audio/mpeg;base64,${base64}` },
              { shouldPlay: false }
            );
            sound.setOnPlaybackStatusUpdate((status) => {
              if (status.isLoaded) {
                setPosition(status.positionMillis / 1000);
                setDuration(status.durationMillis / 1000);
                setIsPlaying(status.isPlaying);
              }
            });
            soundRef.current = sound;
            setAudioUrl(null);
            setState('ready');
          } catch (e) {
            setState('failed');
            setErrorMsg('Ошибка декодирования: ' + e.message);
          }
        };
        reader.readAsDataURL(result.blob);
      }
    } catch (err) {
      setState('failed');
      if (err.message === 'NO_KEY') {
        const envKey = provider === 'elevenlabs'
          ? 'EXPO_PUBLIC_ELEVENLABS_API_KEY'
          : 'EXPO_PUBLIC_GOOGLE_TTS_API_KEY';
        const helpUrl = provider === 'elevenlabs' ? 'elevenlabs.io' : 'console.cloud.google.com';
        setErrorMsg(
          `Не задан API-ключ ${provider === 'elevenlabs' ? 'ElevenLabs' : 'Google Cloud'}.\n\n` +
          `1. Получите ключ на ${helpUrl}\n` +
          `2. Создайте .env в корне проекта:\n` +
          `   ${envKey}=ваш_ключ`
        );
      } else {
        setErrorMsg(err.message || 'Неизвестная ошибка');
      }
    }
  };

  const togglePlay = async () => {
    if (Platform.OS === 'web') {
      if (!audioUrl) return;
      if (audioRef.current) {
        if (isPlaying) { audioRef.current.pause(); setIsPlaying(false); }
        else { audioRef.current.play(); setIsPlaying(true); }
      } else {
        const audio = new window.Audio(audioUrl);
        audio.ontimeupdate = () => { setPosition(audio.currentTime); setDuration(audio.duration || 0); };
        audio.onended = () => { setIsPlaying(false); setPosition(0); };
        audioRef.current = audio;
        audio.play();
        setIsPlaying(true);
      }
    } else {
      if (!soundRef.current) return;
      if (isPlaying) await soundRef.current.pauseAsync();
      else await soundRef.current.playAsync();
    }
  };

  const seek = async (delta) => {
    if (Platform.OS === 'web') {
      if (audioRef.current) audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime + delta);
    } else {
      if (soundRef.current) await soundRef.current.setPositionAsync(Math.max(0, (position + delta) * 1000));
    }
  };

  const formatTime = (t) => `${Math.floor(t / 60)}:${Math.floor(t % 60).toString().padStart(2, '0')}`;
  const busy = state === 'requesting' || state === 'downloading';

  return (
    <View style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={onClose}>
          <Text style={s.closeBtn}>Закрыть</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={s.scroll}>
        <View style={s.hero}>
          <Text style={s.heroIcon}>{"\u2728"}</Text>
          <Text style={s.heroTitle}>{song.title}</Text>
          <Text style={s.heroDesc}>TTS исполнит этот гимн для вас</Text>
        </View>

        <Text style={s.fieldLabel}>Провайдер</Text>
        <View style={s.providerRow}>
          {PROVIDERS.map((p) => (
            <TouchableOpacity
              key={p.id}
              style={[s.providerBtn, provider === p.id && s.providerBtnActive]}
              onPress={() => setProvider(p.id)}
              disabled={busy}
            >
              <Text style={[s.providerText, provider === p.id && s.providerTextActive]}>{p.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {provider === 'google' && (
          <View style={s.infoBox}>
            <Text style={s.infoText}>
              Google Cloud TTS: 1M символов/мес бесплатно.{'\n'}
              Включите API "Cloud Text-to-Speech" в Google Cloud Console.
            </Text>
          </View>
        )}
        {provider === 'elevenlabs' && (
          <View style={s.infoBox}>
            <Text style={s.infoText}>
              ElevenLabs: 10K символов/мес бесплатно.
            </Text>
          </View>
        )}

        <Text style={s.fieldLabel}>Голос</Text>
        <View style={s.voiceGrid}>
          {voices.map((v) => (
            <TouchableOpacity
              key={v.id}
              style={[s.voiceBtn, voice === v.id && s.voiceBtnActive]}
              onPress={() => setVoice(v.id)}
              disabled={busy}
            >
              <Text style={[s.voiceText, voice === v.id && s.voiceTextActive]}>{v.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {provider === 'elevenlabs' && (
          <>
            <Text style={s.fieldLabel}>Стабильность: {stability.toFixed(1)}</Text>
            <View style={s.speedRow}>
              {[0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].map((v) => (
                <TouchableOpacity
                  key={v}
                  style={[s.speedBtn, stability === v && s.speedBtnActive]}
                  onPress={() => setStability(v)}
                  disabled={busy}
                >
                  <Text style={[s.speedText, stability === v && s.speedTextActive]}>{v.toFixed(1)}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        <TouchableOpacity style={[s.performBtn, busy && s.performBtnDisabled]} onPress={perform} disabled={busy}>
          <Text style={s.performBtnText}>{"\u25B6"} Исполнить гимн</Text>
        </TouchableOpacity>

        {state === 'requesting' && (
          <View style={s.statusRow}>
            <ActivityIndicator color={Theme.violet} />
            <Text style={s.statusText}>Генерация голоса…</Text>
          </View>
        )}
        {state === 'downloading' && (
          <View style={s.statusRow}>
            <ActivityIndicator color={Theme.violet} />
            <Text style={s.statusText}>Обработка аудио…</Text>
          </View>
        )}
        {state === 'ready' && (
          <View style={s.statusRow}>
            <Text style={{ color: Theme.gold, fontSize: 16 }}>{"\u2713"}</Text>
            <Text style={[s.statusText, { fontWeight: '600', color: Theme.ink }]}>Готово к воспроизведению</Text>
          </View>
        )}
        {state === 'failed' && (
          <View style={s.statusError}>
            <Text style={{ color: Theme.burgundy, fontSize: 16 }}>{"\u26A0"}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[s.statusText, { fontWeight: '600', color: Theme.burgundy }]}>Не удалось исполнить</Text>
              <Text style={s.errorText}>{errorMsg}</Text>
            </View>
          </View>
        )}

        {state === 'ready' && (
          <View style={s.player}>
            <View style={s.timeRow}>
              <Text style={s.timeText}>{formatTime(position)}</Text>
              <Text style={s.timeText}>{formatTime(duration)}</Text>
            </View>
            <View style={s.progressBarBg}>
              <View style={[s.progressBarFill, { width: duration > 0 ? `${(position / duration) * 100}%` : '0%' }]} />
            </View>
            <View style={s.playerControls}>
              <TouchableOpacity onPress={() => seek(-5)}><Text style={s.seekBtn}>{"\u23EA"}</Text></TouchableOpacity>
              <TouchableOpacity onPress={togglePlay}>
                <Text style={s.playBtnIcon}>{isPlaying ? '\u23F8' : '\u25B6'}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => seek(5)}><Text style={s.seekBtn}>{"\u23E9"}</Text></TouchableOpacity>
            </View>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Theme.parchment },
  header: { flexDirection: 'row', justifyContent: 'flex-end', paddingHorizontal: 16, paddingTop: 48, paddingBottom: 8 },
  closeBtn: { fontSize: 16, color: Theme.violet, fontWeight: '600' },
  scroll: { padding: 20 },
  hero: { alignItems: 'center', marginBottom: 20 },
  heroIcon: { fontSize: 36, marginBottom: 6 },
  heroTitle: { fontSize: 18, fontFamily: 'serif', fontWeight: 'bold', color: Theme.ink, textAlign: 'center' },
  heroDesc: { fontSize: 14, color: '#888', marginTop: 4 },
  fieldLabel: { fontSize: 15, fontWeight: 'bold', color: Theme.ink, marginBottom: 8, marginTop: 4 },
  providerRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  providerBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, borderWidth: 1.5, borderColor: '#ddd', alignItems: 'center' },
  providerBtnActive: { backgroundColor: Theme.violet, borderColor: Theme.violet },
  providerText: { fontSize: 14, color: '#666', fontWeight: '600' },
  providerTextActive: { color: '#fff' },
  infoBox: { backgroundColor: Theme.gold + '18', borderRadius: 8, padding: 10, marginBottom: 12, borderWidth: 0.5, borderColor: Theme.gold + '44' },
  infoText: { fontSize: 12, color: '#666', lineHeight: 17 },
  voiceGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  voiceBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 100, borderWidth: 1, borderColor: '#ddd' },
  voiceBtnActive: { backgroundColor: Theme.violet, borderColor: Theme.violet },
  voiceText: { fontSize: 13, color: '#666' },
  voiceTextActive: { color: '#fff', fontWeight: '600' },
  speedRow: { flexDirection: 'row', gap: 6, marginBottom: 20, flexWrap: 'wrap' },
  speedBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: '#ddd' },
  speedBtnActive: { backgroundColor: Theme.violet, borderColor: Theme.violet },
  speedText: { fontSize: 13, color: '#666' },
  speedTextActive: { color: '#fff', fontWeight: '600' },
  performBtn: { backgroundColor: Theme.violet, paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginBottom: 16 },
  performBtnDisabled: { opacity: 0.6 },
  performBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  statusText: { fontSize: 14, color: '#888' },
  statusError: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 10 },
  errorText: { fontSize: 12, color: '#888', marginTop: 2, lineHeight: 18 },
  player: { marginTop: 8 },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  timeText: { fontSize: 12, color: '#888' },
  progressBarBg: { height: 4, backgroundColor: '#eee', borderRadius: 2, overflow: 'hidden', marginBottom: 16 },
  progressBarFill: { height: '100%', backgroundColor: Theme.violet, borderRadius: 2 },
  playerControls: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 30 },
  seekBtn: { fontSize: 28 },
  playBtnIcon: { fontSize: 48 },
});
