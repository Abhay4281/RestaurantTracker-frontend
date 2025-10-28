import React, { useEffect, useState, useRef } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet, ScrollView, Image } from "react-native";
import { Checkbox } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from "expo-location";
import axios from "axios";
import MapView, { Marker,LatLng } from "react-native-maps";

interface Restaurant {
  name: string;
  latitude: number;
  longitude: number;
}

//user form screen
export default function UserForm() {
  const [name, setName] = useState<string>("");
  const [age, setAge] = useState<string>("");
  const [gender, setGender] = useState<string>(""); 
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const mapRef = useRef<MapView>(null);

 useEffect(() => {
  (async () => {
    //permission for location asked in the start
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Denied", "Location access is required.");
      return;
    }

    const loc = await Location.getCurrentPositionAsync({});
    setLocation(loc.coords);
    setLoading(false);

    // Auto-zoom to show all markers after fetching location
    // marking of visited restaurant in map is also done
    if (loc.coords && restaurants.length > 0) {

      //allCoords is array of coords used to show lat and long on screen
      const allCoords: LatLng[] = [
        //this line below tells users lat and long current location 
        { latitude: loc.coords.latitude, longitude: loc.coords.longitude },
        //converts each restaurant object into {latitude,longitutde} object
        ...restaurants.map((r) => ({ latitude: r.latitude, longitude: r.longitude })),
      ];

      mapRef.current?.fitToCoordinates(allCoords, {
        edgePadding: { top: 100, right: 100, bottom: 100, left: 100 },
        animated: true,
      });
    }
    })();
  }, [restaurants]); // depend on restaurants to re-fit when data updates

  const handleSubmit = async () => {
    if (!name || !age || !gender) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }

    if (!location) {
      Alert.alert("Error", "Location not detected yet");
      return;
    }

    //used ngrok here to make local backend service accessible from anywhere over internet
    //to run ngrok go in a new termnial write npx ngrok http 5000 
    try {
      const res = await axios.post(
        "https://plumbeous-storied-emilee.ngrok-free.dev/saveuser",
        {
          name,
          age,
          gender,
          latitude: location.latitude,
          longitude: location.longitude,
        }
      );

      //sets restaurant and gives a pop up thankyou for visiting nearby restaurants with the name of restaurant
      if (res.data.success) {
        setRestaurants(res.data.restaurants || []);
        Alert.alert(
          "Success",
          `Thank you for visiting nearby restaurants:\n${res.data.restaurants
            .map((r: Restaurant) => r.name)
            .join(", ")}`
        );
      } else {
        setRestaurants([]);
        Alert.alert("Info", res.data.message || "You are not near any registered restaurant.");
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Something went wrong.");
    }
  };

  return (
    <LinearGradient
      colors={['#e0f7fa', '#b2ebf2']}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>

        <Image
          source={{ uri: 'https://img.icons8.com/fluency/96/restaurant.png' }}
          style={styles.image}
        />

        <Text style={styles.heading}>User Form</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter Name"
          placeholderTextColor="#555"
          value={name}
          onChangeText={(text) => {
            const lettersOnly = text.replace(/[^a-zA-Z ]/g, "");
            setName(lettersOnly);
          }}
        />

        <TextInput
          style={styles.input}
          placeholder="Enter Age"
          placeholderTextColor="#555"
          value={age}
          keyboardType="numeric"
          onChangeText={(text) => {
            const numbersOnly = text.replace(/[^0-9]/g, "");
            setAge(numbersOnly);
          }}
        />

    
        <Text style={styles.label}>Select Gender</Text>
        <View style={styles.genderContainer}>
          {["Male", "Female"].map((g) => (
            <TouchableOpacity
              key={g}
              style={[
                styles.genderOption,
                gender === g && styles.genderSelected, 
              ]}
              onPress={() => setGender(g)}
            >
              <Checkbox
                status={gender === g ? "checked" : "unchecked"}
                onPress={() => setGender(g)}
                color="#4facfe"
              />
              <Text style={[styles.genderText, gender === g && styles.genderTextSelected]}>
                {g}
              </Text>
            </TouchableOpacity>
          ))}
        </View>


        {loading ? (
          <Text style={{ textAlign: "center", marginVertical: 20 }}>Fetching location...</Text>
        ) : (
          <>
          
            <View style={styles.locationBox}>
              <Text style={styles.locationText}>
                Latitude: {location?.latitude} {"\n"}
                Longitude: {location?.longitude}
                {/* latitude and longitude are readable only  */}
              </Text>
            </View>

            <MapView
              ref={mapRef}
              style={styles.map}
              initialRegion={{
                latitude: location!.latitude,
                longitude: location!.longitude,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
              }}
            >
             {/* gives location of user in map */}
              <Marker
                coordinate={{ latitude: location!.latitude, longitude: location!.longitude }}
                title="You are here"
                pinColor="#4facfe"
              />

              {/* gives location of restaurant in map  */}
              {restaurants.map((r, idx) => (
                <Marker
                  key={idx}
                  coordinate={{ latitude: r.latitude, longitude: r.longitude }}
                  title={r.name}
                  pinColor="red"
                />
              ))}
            </MapView>
          </>
        )}

        <TouchableOpacity
          style={styles.button}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={styles.buttonText}>Submit</Text>
        </TouchableOpacity>

      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    alignItems: 'center',
    padding: 20,
  },
  image: {
    width: 100,
    height: 100,
    marginBottom: 20,
  },
  heading: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#00796B',
  },
  input: {
    width: '100%',
    backgroundColor: '#fff',
    padding: 12,
    marginBottom: 12,
    borderRadius: 10,
    fontSize: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  label: {
    alignSelf: 'flex-start',
    marginBottom: 8,
    fontWeight: '600',
    color: '#00796B',
    fontSize: 16,
  },
  genderContainer: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  genderOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  genderText: {
    fontSize: 16,
    color: '#00796B',
  },
  genderSelected: {
  backgroundColor: "#b2ebf2",
  borderRadius: 10,
  paddingHorizontal: 10,
  },
  genderTextSelected: {
    fontWeight: "bold",
    color: "#00796B",
  },
  locationBox: {
    width: '100%',
    padding: 12,
    marginBottom: 15,
    borderRadius: 10,
    backgroundColor: '#ffffffcc',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  locationText: {
    fontSize: 16,
    color: '#004D40',
    textAlign: 'center',
  },
  map: {
    width: '100%',
    height: 300,
    marginBottom: 20,
    borderRadius: 10,
  },
  button: {
    backgroundColor: '#4facfe',
    paddingVertical: 15,
    paddingHorizontal: 35,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
    marginBottom: 30,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});
