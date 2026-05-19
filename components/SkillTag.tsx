import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import colors from '../constants/colors';

interface SkillTagProps {
  skill: string;
  selected?: boolean;
  onPress?: (skill: string) => void;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export default function SkillTag({ skill, selected = false, onPress, style, textStyle }: SkillTagProps) {
  return (
    <TouchableOpacity
      style={[
        styles.tag,
        selected && styles.tagSelected,
        style,
      ]}
      onPress={() => onPress?.(skill)}
    >
      <Text
        style={[
          styles.tagText,
          selected && styles.tagTextSelected,
          textStyle,
        ]}
      >
        {skill}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  tag: {
    backgroundColor: colors.lightGray,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.borderGray,
  },
  tagSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  tagText: {
    fontSize: 14,
    color: colors.gray,
  },
  tagTextSelected: {
    color: colors.white,
  },
});