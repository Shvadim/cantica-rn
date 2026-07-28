import React from 'react';
import { Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { Theme } from '../theme/Theme';

export function TagChip({ tag, isSelected = false, onPress }) {
  const color = Theme.colorFor(tag);
  const content = (
    <Text
      style={[
        s.label,
        { color: isSelected ? '#fff' : color },
        isSelected && { fontWeight: '700' },
      ]}
    >
      {tag}
    </Text>
  );

  const wrappedIn = (
    <View
      style={[
        s.chip,
        {
          backgroundColor: isSelected ? color : color + '22',
          borderColor: isSelected ? color : color + '4d',
        },
      ]}
    >
      {content}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        {wrappedIn}
      </TouchableOpacity>
    );
  }
  return wrappedIn;
}

export function TagFilterRow({ tags, selected, onTap }) {
  return (
    <View style={s.row}>
      {tags.map((tag) => (
        <TagChip
          key={tag}
          tag={tag}
          isSelected={selected.has(tag)}
          onPress={() => onTap(tag)}
        />
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 100,
    borderWidth: 0.6,
    marginRight: 6,
    marginBottom: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingVertical: 6,
  },
});
