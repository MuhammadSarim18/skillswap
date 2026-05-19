import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';  // ← Add this import
import Icon from 'react-native-vector-icons/Ionicons';
import colors from '../constants/colors';

export default function SplashScreen() {  // ← Remove the props parameter
  const navigation = useNavigation();  // ← Use the hook instead

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <View style={styles.logoCircle}>
          <Icon name="swap-horizontal" size={60} color={colors.white} />
        </View>
        <Text style={styles.appName}>SkillSwap</Text>
        <Text style={styles.subtitle}>Swap Skills, Learn Together</Text>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('login')}
      >
        <Text style={styles.buttonText}>Get Started</Text>
        <Icon name="arrow-forward" size={20} color={colors.white} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
    justifyContent: 'space-between',
    paddingBottom: 50,
  },
  logoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  appName: {
    fontSize: 42,
    fontWeight: 'bold',
    color: colors.black,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: colors.gray,
  },
  button: {
    backgroundColor: colors.primary,
    marginHorizontal: 30,
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  buttonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '600',
  },
});