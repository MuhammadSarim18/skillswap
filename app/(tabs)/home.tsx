import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { auth, db } from '../firebase';
// ...existing code...
import { collection, query, where, getDocs, addDoc, getDoc, doc } from 'firebase/firestore';
import colors from '../../constants/colors';
// ...existing code...
import SkillCard from '../../components/SkillCard';

const SKILLS_LIST = [
  'Shopify', 'Marketing', 'Frontend', 'Backend',
  'UI Design', 'Data Science', 'Mobile Dev', 'SEO',
  'Content Writing', 'Photography', 'Video Editing', 'Public Speaking'
];

export default function HomeScreen() {
  const [selectedSkill, setSelectedSkill] = useState('');
  const [matchingUsers, setMatchingUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const fetchCurrentUser = async () => {
    const user = auth.currentUser;
    if (user) {
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        setCurrentUser({ id: user.uid, ...userDoc.data() });
        
    }
    console.log("id:"+ user.uid);
    }
  };

  const findMatches = async (skill) => {
    setLoading(true);
    try {
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('offers', 'array-contains', skill));
      const querySnapshot = await getDocs(q);
      
      const matches = [];
      querySnapshot.forEach((doc) => {
        if (doc.id !== auth.currentUser?.uid) {
          matches.push({ id: doc.id, ...doc.data() });
        }
      });
      
      setMatchingUsers(matches);
    } catch (error) {
      console.error('Error finding matches:', error);
      Alert.alert('Error', 'Failed to find matches');
    } finally {
      setLoading(false);
    }
  };

  const handleSkillSelect = (skill) => {
    setSelectedSkill(skill);
    setShowDropdown(false);
    findMatches(skill);
  };

 const handleRequestSwap = async (receiverId: string, requestedSkill: string, offeredSkill: string) => {
  try {
    await addDoc(collection(db, 'requests'), {
      senderId: auth.currentUser?.uid,
      receiverId: receiverId,
      requestedSkill: requestedSkill,
      offeredSkill: offeredSkill,
      status: 'pending',
      createdAt: new Date(),
    });
    
    // Show success message
    Alert.alert(
      'Request Sent!',
      'The user will be notified of your request. Check the Requests tab for updates.',
      [{ text: 'OK' }]
    );
  } catch (error) {
    Alert.alert('Error', 'Failed to send request');
  }
};

  const findOfferForUser = (userOffers) => {
    if (!currentUser?.offers) return 'No matching offer';
    const commonSkill = currentUser.offers.find(offer => userOffers.includes(offer));
    return commonSkill || currentUser.offers[0] || 'Skill';
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, {currentUser?.name || 'User'}!</Text>
          <Text style={styles.subGreeting}>What do you want to learn today?</Text>
        </View>
        <Icon name="person-circle" size={40} color={colors.primary} />
      </View>

      <View style={styles.searchSection}>
        <Text style={styles.sectionTitle}>Learn a new skill</Text>
        
        <TouchableOpacity
          style={styles.dropdownButton}
          onPress={() => setShowDropdown(!showDropdown)}
        >
          <Text style={styles.dropdownText}>
            {selectedSkill || 'Select a skill to learn'}
          </Text>
          <Icon name="chevron-down" size={20} color={colors.gray} />
        </TouchableOpacity>

        {showDropdown && (
          <View style={styles.dropdownList}>
            <ScrollView style={styles.dropdownScroll}>
              {SKILLS_LIST.map((skill) => (
                <TouchableOpacity
                  key={skill}
                  style={styles.dropdownItem}
                  onPress={() => handleSkillSelect(skill)}
                >
                  <Text style={styles.dropdownItemText}>{skill}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}
      </View>

      {selectedSkill && (
        <View style={styles.resultsSection}>
          <Text style={styles.sectionTitle}>
            Found {matchingUsers.length} {matchingUsers.length === 1 ? 'person' : 'people'} who can teach {selectedSkill}
          </Text>
          
          {loading ? (
            <Text style={styles.loadingText}>Finding matches...</Text>
          ) : (
            <ScrollView showsVerticalScrollIndicator={false}>
              {matchingUsers.map((user) => (
                <SkillCard
                  key={user.id}
                  user={user}
                  requestedSkill={selectedSkill}
                  offeredSkill={findOfferForUser(user.offers)}
                  onRequestSwap={handleRequestSwap}
                />
              ))}
              {matchingUsers.length === 0 && (
                <View style={styles.emptyState}>
                  <Icon name="people-outline" size={50} color={colors.gray} />
                  <Text style={styles.emptyText}>No matches found</Text>
                  <Text style={styles.emptySubtext}>Try selecting a different skill</Text>
                </View>
              )}
            </ScrollView>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderGray,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.black,
  },
  subGreeting: {
    fontSize: 14,
    color: colors.gray,
    marginTop: 4,
  },
  searchSection: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderGray,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.black,
    marginBottom: 15,
  },
  dropdownButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: colors.white,
  },
  dropdownText: {
    fontSize: 16,
    color: colors.black,
  },
  dropdownList: {
    position: 'absolute',
    top: 110,
    left: 20,
    right: 20,
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderGray,
    maxHeight: 250,
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  dropdownScroll: {
    maxHeight: 250,
  },
  dropdownItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderGray,
  },
  dropdownItemText: {
    fontSize: 14,
    color: colors.black,
  },
  resultsSection: {
    flex: 1,
    padding: 20,
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
    color: colors.gray,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.gray,
    marginTop: 20,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.gray,
    marginTop: 8,
  },
});