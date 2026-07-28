import { StyleSheet } from 'react-native';

const Theme = {
  parchment: '#f7f2e0',
  parchmentDeep: '#ede5d1',
  ink: '#241c2e',
  violet: '#52346b',
  violetDeep: '#38244d',
  gold: '#c7a34d',
  goldBright: '#e5c261',
  burgundy: '#802e38',
  tagColors: [
    '#8c4d73',
    '#cc994d',
    '#803340',
    '#4d7359',
    '#334d80',
    '#a6404d',
    '#735940',
  ],
  colorFor(tag) {
    let hash = 0;
    for (let i = 0; i < tag.length; i++) {
      hash = ((hash << 5) - hash + tag.charCodeAt(i)) | 0;
    }
    return Theme.tagColors[Math.abs(hash) % Theme.tagColors.length];
  },
  serif: { fontFamily: 'serif' },
  serifBold: { fontFamily: 'serif', fontWeight: 'bold' },
};

const styles = StyleSheet.create({
  parchmentBg: {
    flex: 1,
    backgroundColor: Theme.parchment,
  },
  parchmentDeepBg: {
    flex: 1,
    backgroundColor: Theme.parchmentDeep,
  },
  screenContainer: {
    flex: 1,
    backgroundColor: Theme.parchment,
  },
  card: {
    backgroundColor: 'rgba(247,242,224,0.7)',
    borderRadius: 16,
    borderWidth: 0.8,
    borderColor: 'rgba(199,163,77,0.3)',
    padding: 16,
  },
  cardFlat: {
    backgroundColor: 'rgba(247,242,224,0.6)',
    borderRadius: 12,
    borderWidth: 0.8,
    borderColor: 'rgba(199,163,77,0.35)',
    padding: 12,
  },
});

export { Theme, styles };
