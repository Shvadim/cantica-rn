import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { Theme } from '../theme/Theme';

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const LINE_SPACING = 10;

function parseNote(noteStr) {
  let name = noteStr;
  let octave = 4;
  const match = noteStr.match(/([A-G][#b]?)(\d)$/);
  if (match) {
    name = match[1];
    octave = parseInt(match[2], 10);
  }
  const flatToSharp = { Db: 'C#', Eb: 'D#', Gb: 'F#', Ab: 'G#', Bb: 'A#' };
  name = flatToSharp[name] || name;
  const idx = NOTE_NAMES.indexOf(name);
  if (idx < 0) return 69;
  return idx + octave * 12;
}

function diatonicIndex(midi) {
  const pitchClass = Math.round(midi) % 12;
  const octave = Math.floor(Math.round(midi) / 12);
  const diatonicPC = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6][pitchClass];
  return octave * 7 + diatonicPC;
}

function notePosition(noteStr, staffTop) {
  const midi = parseNote(noteStr);
  const diatonic = diatonicIndex(midi);
  const e4Diatonic = diatonicIndex(64);
  const steps = diatonic - e4Diatonic;
  const y = staffTop + 4 * LINE_SPACING - steps * (LINE_SPACING / 2);
  const ledger = y > staffTop + 5 * LINE_SPACING + LINE_SPACING / 2;
  return { y, ledger };
}

let Svg, Line, Ellipse, SvgText;
try {
  const svgModule = require('react-native-svg');
  Svg = svgModule.Svg;
  Line = svgModule.Line;
  Ellipse = svgModule.Ellipse;
  SvgText = svgModule.Text;
} catch {}

function SVGStaff({ melody, chordLabels, activeIndex, topInset, staffHeight, svgWidth }) {
  const startX = 40;
  const availableWidth = svgWidth - startX - 12;
  const step = Math.max(28, Math.min(38, availableWidth / Math.max(1, melody.length - 1)));
  const totalHeight = topInset + staffHeight + 20;

  return (
    <View style={[s.container, { height: totalHeight, width: '100%' }]}>
      <Svg width="100%" height={totalHeight} viewBox={`0 0 ${svgWidth} ${totalHeight}`}>
        {Array.from({ length: 5 }).map((_, i) => {
          const y = topInset + i * LINE_SPACING;
          return <Line key={i} x1={8} y1={y} x2={svgWidth - 10} y2={y} stroke={Theme.ink + 'a6'} strokeWidth={0.8} />;
        })}
        <SvgText x={22} y={topInset + staffHeight / 2 + 14} fontSize={40} fill={Theme.violet}>𝄞</SvgText>
        <Line x1={svgWidth - 10} y1={topInset} x2={svgWidth - 10} y2={topInset + staffHeight} stroke={Theme.ink + 'a6'} strokeWidth={1} />
        {melody.map((note, idx) => {
          const x = startX + idx * step;
          const { y, ledger } = notePosition(note, topInset);
          const isActive = idx === activeIndex;
          const noteColor = isActive ? Theme.burgundy : Theme.ink;
          return (
            <React.Fragment key={idx}>
              {ledger && <Line x1={x - 9} y1={topInset + 5 * LINE_SPACING} x2={x + 9} y2={topInset + 5 * LINE_SPACING} stroke={noteColor + 'a6'} strokeWidth={0.8} />}
              <Ellipse cx={x} cy={y} rx={5.5} ry={4} fill={noteColor} transform={`rotate(-20 ${x} ${y})`} />
              <Line x1={x + 5} y1={y} x2={x + 5} y2={y - 26} stroke={noteColor} strokeWidth={1.2} />
              {idx < chordLabels.length && chordLabels[idx] ? (
                <SvgText x={x - 4} y={12} fontSize={10} fontWeight="bold" fill={Theme.violet}>{chordLabels[idx]}</SvgText>
              ) : null}
            </React.Fragment>
          );
        })}
      </Svg>
    </View>
  );
}

function PlainStaff({ melody, chordLabels, activeIndex, topInset, staffHeight }) {
  const totalHeight = topInset + staffHeight + 40;
  return (
    <View style={[s.container, { height: totalHeight, width: '100%', padding: 12 }]}>
      <Text style={{ fontSize: 28, color: Theme.violet, marginBottom: 4 }}>𝄞</Text>
      {melody.map((note, idx) => {
        const isActive = idx === activeIndex;
        return (
          <View key={idx} style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 1 }}>
            {idx < chordLabels.length && chordLabels[idx] ? (
              <Text style={{ fontSize: 11, fontWeight: 'bold', color: Theme.violet, width: 30 }}>{chordLabels[idx]}</Text>
            ) : (
              <View style={{ width: 30 }} />
            )}
            <View style={{
              width: 10, height: 8, borderRadius: 5,
              backgroundColor: isActive ? Theme.burgundy : Theme.ink,
              marginRight: 6,
            }} />
            <Text style={{ fontSize: 13, color: isActive ? Theme.burgundy : Theme.ink, fontFamily: 'serif' }}>{note}</Text>
          </View>
        );
      })}
    </View>
  );
}

export function StaffView({ melody, chordLabels = [], activeIndex = null }) {
  const topInset = 28;
  const staffHeight = LINE_SPACING * 4;
  const svgWidth = 340;

  if (Svg && Platform.OS !== 'web') {
    return <SVGStaff melody={melody} chordLabels={chordLabels} activeIndex={activeIndex} topInset={topInset} staffHeight={staffHeight} svgWidth={svgWidth} />;
  }
  return <PlainStaff melody={melody} chordLabels={chordLabels} activeIndex={activeIndex} topInset={topInset} staffHeight={staffHeight} />;
}

const s = StyleSheet.create({
  container: {
    borderRadius: 12,
    backgroundColor: 'rgba(247,242,224,0.6)',
    borderWidth: 0.8,
    borderColor: 'rgba(199,163,77,0.35)',
    overflow: 'hidden',
  },
});
