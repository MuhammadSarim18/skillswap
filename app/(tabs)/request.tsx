import { useNavigation } from '@react-navigation/native';
import {
    collection,
    doc,
    getDocs,
    onSnapshot,
    query,
    updateDoc,
    where,
} from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import colors from '../../constants/colors';
import { auth, db } from '../firebase';

interface Request {
  id: string;
  senderId: string;
  receiverId: string;
  requestedSkill: string;
  offeredSkill: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: any;
  senderName?: string;
  receiverName?: string;
}

export default function RequestsScreen() {
  const navigation = useNavigation();
  const [sentRequests, setSentRequests] = useState<Request[]>([]);
  const [receivedRequests, setReceivedRequests] = useState<Request[]>([]);
  const [activeTab, setActiveTab] = useState<'received' | 'sent'>('received');

  useEffect(() => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    // Listen for received requests
    const receivedQuery = query(
      collection(db, 'requests'),
      where('receiverId', '==', currentUser.uid),
      where('status', '==', 'pending')
    );

    const unsubscribeReceived = onSnapshot(receivedQuery, async (snapshot) => {
      const requests: Request[] = [];
      for (const doc of snapshot.docs) {
        const requestData = doc.data();
        // Fetch sender name
        const senderDoc = await getDocs(query(collection(db, 'users'), where('id', '==', requestData.senderId)));
        let senderName = 'Unknown User';
        senderDoc.forEach((userDoc) => {
          senderName = userDoc.data().name;
        });
        
        requests.push({
          id: doc.id,
          ...requestData,
          senderName,
        } as Request);
      }
      setReceivedRequests(requests);
    });

    // Listen for sent requests
    const sentQuery = query(
      collection(db, 'requests'),
      where('senderId', '==', currentUser.uid)
    );

    const unsubscribeSent = onSnapshot(sentQuery, async (snapshot) => {
      const requests: Request[] = [];
      for (const doc of snapshot.docs) {
        const requestData = doc.data();
        // Fetch receiver name
        const receiverDoc = await getDocs(query(collection(db, 'users'), where('id', '==', requestData.receiverId)));
        let receiverName = 'Unknown User';
        receiverDoc.forEach((userDoc) => {
          receiverName = userDoc.data().name;
        });
        
        requests.push({
          id: doc.id,
          ...requestData,
          receiverName,
        } as Request);
      }
      setSentRequests(requests);
    });

    return () => {
      unsubscribeReceived();
      unsubscribeSent();
    };
  }, []);

  const handleAcceptRequest = async (requestId: string) => {
    try {
      await updateDoc(doc(db, 'requests', requestId), {
        status: 'accepted',
      });
      Alert.alert('Success', 'Request accepted! You can now chat with the user.');
    } catch (error) {
      Alert.alert('Error', 'Failed to accept request');
    }
  };

  const handleRejectRequest = async (requestId: string) => {
    Alert.alert(
      'Reject Request',
      'Are you sure you want to reject this request?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async () => {
            try {
              await updateDoc(doc(db, 'requests', requestId), {
                status: 'rejected',
              });
              Alert.alert('Request rejected');
            } catch (error) {
              Alert.alert('Error', 'Failed to reject request');
            }
          },
        },
      ]
    );
  };

  const RequestCard = ({ request, type }: { request: Request; type: 'sent' | 'received' }) => (
    <View style={styles.requestCard}>
      <View style={styles.cardHeader}>
        <View style={styles.avatarPlaceholder}>
          <Icon name="person" size={24} color={colors.white} />
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.userName}>
            {type === 'received' ? request.senderName : request.receiverName}
          </Text>
          <Text style={styles.requestStatus}>
            Status: {request.status}
          </Text>
        </View>
      </View>

      <View style={styles.skillsExchange}>
        <View style={styles.skillBox}>
          <Text style={styles.skillLabel}>They want to learn:</Text>
          <Text style={styles.skillValue}>{request.requestedSkill}</Text>
        </View>
        <Icon name="swap-horizontal" size={20} color={colors.primary} />
        <View style={styles.skillBox}>
          <Text style={styles.skillLabel}>They will teach:</Text>
          <Text style={styles.skillValue}>{request.offeredSkill}</Text>
        </View>
      </View>

      {type === 'received' && request.status === 'pending' && (
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionButton, styles.acceptButton]}
            onPress={() => handleAcceptRequest(request.id)}
          >
            <Icon name="checkmark" size={20} color={colors.white} />
            <Text style={styles.actionButtonText}>Accept</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.rejectButton]}
            onPress={() => handleRejectRequest(request.id)}
          >
            <Icon name="close" size={20} color={colors.white} />
            <Text style={styles.actionButtonText}>Reject</Text>
          </TouchableOpacity>
        </View>
      )}

      {type === 'sent' && request.status === 'pending' && (
        <View style={styles.pendingBadge}>
          <Icon name="time-outline" size={16} color={colors.warning} />
          <Text style={styles.pendingText}>Waiting for response...</Text>
        </View>
      )}

      {request.status === 'accepted' && (
        <View style={styles.acceptedBadge}>
          <Icon name="checkmark-circle" size={16} color={colors.success} />
          <Text style={styles.acceptedText}>Request Accepted! Start chatting!</Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Swap Requests</Text>
      </View>

      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'received' && styles.activeTab]}
          onPress={() => setActiveTab('received')}
        >
          <Text style={[styles.tabText, activeTab === 'received' && styles.activeTabText]}>
            Received ({receivedRequests.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'sent' && styles.activeTab]}
          onPress={() => setActiveTab('sent')}
        >
          <Text style={[styles.tabText, activeTab === 'sent' && styles.activeTabText]}>
            Sent ({sentRequests.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.requestsList}>
        {activeTab === 'received' && receivedRequests.length === 0 && (
          <View style={styles.emptyState}>
            <Icon name="chatbubbles-outline" size={60} color={colors.gray} />
            <Text style={styles.emptyText}>No pending requests</Text>
            <Text style={styles.emptySubtext}>
              When someone wants to swap skills, you'll see it here
            </Text>
          </View>
        )}

        {activeTab === 'sent' && sentRequests.length === 0 && (
          <View style={styles.emptyState}>
            <Icon name="send-outline" size={60} color={colors.gray} />
            <Text style={styles.emptyText}>No sent requests</Text>
            <Text style={styles.emptySubtext}>
              Go to Home screen and request a skill swap
            </Text>
          </View>
        )}

        {activeTab === 'received' &&
          receivedRequests.map((request) => (
            <RequestCard key={request.id} request={request} type="received" />
          ))}

        {activeTab === 'sent' &&
          sentRequests.map((request) => (
            <RequestCard key={request.id} request={request} type="sent" />
          ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderGray,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.black,
  },
  tabBar: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderGray,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: colors.primaryLight,
  },
  tabText: {
    fontSize: 16,
    color: colors.gray,
    fontWeight: '500',
  },
  activeTabText: {
    color: colors.white,
  },
  requestsList: {
    flex: 1,
    padding: 20,
  },
  requestCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.borderGray,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cardInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.black,
  },
  requestStatus: {
    fontSize: 12,
    color: colors.gray,
    marginTop: 2,
  },
  skillsExchange: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  skillBox: {
    flex: 1,
  },
  skillLabel: {
    fontSize: 12,
    color: colors.gray,
    marginBottom: 4,
  },
  skillValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.black,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  acceptButton: {
    backgroundColor: colors.success,
  },
  rejectButton: {
    backgroundColor: colors.error,
  },
  actionButtonText: {
    color: colors.white,
    fontWeight: '600',
  },
  pendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    backgroundColor: colors.lightGray,
    borderRadius: 8,
  },
  pendingText: {
    fontSize: 14,
    color: colors.warning,
  },
  acceptedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    backgroundColor: '#D1FAE5',
    borderRadius: 8,
  },
  acceptedText: {
    fontSize: 14,
    color: colors.success,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.gray,
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.gray,
    marginTop: 8,
    textAlign: 'center',
  },
});