import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import colors from '../constants/colors';

interface User {
  id: string;
  name: string;
  email: string;
  bio: string;
  offers: string[];
  image?: string;
}

interface SkillCardProps {
  user: User;
  requestedSkill: string;
  offeredSkill: string;
  onRequestSwap: (receiverId: string, requestedSkill: string, offeredSkill: string) => void;
  style?: ViewStyle;
}

export default function SkillCard({ user, requestedSkill, offeredSkill, onRequestSwap, style }: SkillCardProps) {
  return (
    <View style={[styles.card, style]}>
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatarPlaceholder}>
            <Icon name="person" size={30} color={colors.white} />
          </View>
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{user.name}</Text>
          <View style={styles.skillsContainer}>
            {user.offers.slice(0, 2).map((skill, index) => (
              <View key={index} style={styles.skillBadge}>
                <Text style={styles.skillBadgeText}>{skill}</Text>
              </View>
            ))}
            {user.offers.length > 2 && (
              <Text style={styles.moreSkills}>+{user.offers.length - 2}</Text>
            )}
          </View>
        </View>
      </View>

      <View style={styles.exchangeContainer}>
        <View style={styles.exchangeCard}>
          <Text style={styles.exchangeLabel}>You Get</Text>
          <View style={styles.exchangeValue}>
            <Icon name="arrow-down" size={16} color={colors.success} />
            <Text style={styles.exchangeText}>{requestedSkill}</Text>
          </View>
        </View>

        <Icon name="swap-horizontal" size={24} color={colors.primary} />

        <View style={styles.exchangeCard}>
          <Text style={styles.exchangeLabel}>You Give</Text>
          <View style={styles.exchangeValue}>
            <Icon name="arrow-up" size={16} color={colors.primary} />
            <Text style={styles.exchangeText}>{offeredSkill}</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity
        style={styles.requestButton}
        onPress={() => onRequestSwap(user.id, requestedSkill, offeredSkill)}
      >
        <Text style={styles.requestButtonText}>Request Swap</Text>
        <Icon name="send-outline" size={18} color={colors.white} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: colors.borderGray,
  },
  header: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  avatarContainer: {
    marginRight: 12,
  },
  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.black,
    marginBottom: 6,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  skillBadge: {
    backgroundColor: colors.lightGray,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  skillBadgeText: {
    fontSize: 12,
    color: colors.gray,
  },
  moreSkills: {
    fontSize: 12,
    color: colors.gray,
    alignSelf: 'center',
  },
  exchangeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  exchangeCard: {
    flex: 1,
    backgroundColor: colors.lightGray,
    borderRadius: 12,
    padding: 12,
  },
  exchangeLabel: {
    fontSize: 12,
    color: colors.gray,
    marginBottom: 6,
  },
  exchangeValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  exchangeText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.black,
  },
  requestButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  requestButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
});