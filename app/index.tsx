import React from 'react';
import { Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

// to run frontend make sure expo is installed 
// go to reactapp then do npx expo start 
// if user is not in the same network range do npx expo start --tunnel 
// by this you will get a qr code and anyone in the network range or outside the network range
// can access and run the application by scanning the code 

//welcome screen
export default function Home() {
  const router = useRouter();

  return (
    <LinearGradient
      colors={['#4facfe', '#00f2fe']}
      style={styles.container}
    >
     
      <Image
        source={{ uri: 'https://img.icons8.com/fluency/96/dining-room.png' }}
        style={styles.image}
      />

      <Text style={styles.heading}>
        Welcome to Restaurant Tracker 🍽️
      </Text>

      <Text style={styles.subHeading}>
        Track nearby restaurants and see which ones you visit!
      </Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push('/screens/UserForm')}
      >
        <Text style={styles.buttonText}>Open User Form</Text>
      </TouchableOpacity>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  image: {
    width: 100,
    height: 100,
    marginBottom: 30,
  },
  heading: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    marginBottom: 15,
  },
  subHeading: {
    fontSize: 16,
    color: '#e0f7fa',
    textAlign: 'center',
    marginBottom: 40,
  },
  button: {
    backgroundColor: '#fff',
    paddingVertical: 15,
    paddingHorizontal: 35,
    borderRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5, 
  },
  buttonText: {
    color: '#4facfe',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
