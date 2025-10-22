import AsyncStorage from '@react-native-async-storage/async-storage'; // Import AsyncStorage to persist data locally
import { StatusBar } from 'expo-status-bar'; // Import StatusBar component from Expo
import React, { useEffect, useState } from 'react'; // Import React, useState (state management) and useEffect (lifecycle hook)
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Button,
  ScrollView,
} from 'react-native'; // Import core React Native components
import { Picker } from '@react-native-picker/picker'; // Import Picker for dropdown selection

// ------------------
// Type Definitions
// -------------        -----
type FoodItem = { // Define TypeScript type for a menu item
  name: string; // Name of the food
  description: string; // Description of the food
  category: 'main' | 'starters' | 'desserts'; // Category of food
  price: number; // Price of food item
};
export default function App() { // Main App component
  // ------------------
  // State
  // ------------------

  const [menuItems, setMenuItems] = useState<FoodItem[]>([]); // Array to store all menu items

  const [name, setName] = useState(''); // State for food name input
  const [description, setDescription] = useState(''); // State for food description input
  const [category, setCategory] = useState<'main' | 'starters' | 'desserts'>('main'); // State for category selection
  const [price, setPrice] = useState(''); // State for price input (as string to allow typing)

  // ------------------
  // Load menu from AsyncStorage when app starts
  // ------------------
  useEffect(() => { // useEffect runs when component mounts

    const loadMenu = async () => { // Async function to fetch menu items
      try {
        const jsonValue = await AsyncStorage.getItem('menu'); // Retrieve 'menu' from AsyncStorage
        if (jsonValue != null) { // Check if data exists
          setMenuItems(JSON.parse(jsonValue)); // Parse JSON string back into array and update state
        }
      } catch (e) { 
        console.error('Error loading menu', e); // Log any errors that occur
      }
    };

    loadMenu(); // Call the function to load menu on mount
  }, []); // Empty dependency array ensures this runs only once

  // ------------------
  // Save menu to AsyncStorage
  // ------------------
  const saveMenu = async (items: FoodItem[]) => { // Function to save menu array
    try {
      const jsonValue = JSON.stringify(items); // Convert array to JSON string
      await AsyncStorage.setItem('menu', jsonValue); // Store JSON string in AsyncStorage
    } catch (e) {
      console.error('Error saving menu', e); // Log error if saving fails
    }
  };

  // ------------------
  // Add Item (Chef Side)
  // ------------------
  const addItem = () => { // Function to add a new menu item

    if (!name || !description || !price) { // Validate all fields are filled
      alert('Please fill in all fields'); // Alert user if any field is empty
      return; // Exit function if validation fails
    }

    const newItem: FoodItem = { // Create a new FoodItem object
      name, // Assign name from input state
      description, // Assign description from input state
      category, // Assign category from picker state
      price: parseFloat(price), // Convert price from string to number
    };

    const updateMenu = [...menuItems, newItem]; // Add new item to existing menu array
    setMenuItems(updateMenu); // Update state with new array
    saveMenu(updateMenu); // Persist new array to AsyncStorage

    // Reset form fields after adding
    setName(''); // Clear name input
    setDescription(''); // Clear description input
    setCategory('main'); // Reset category to default
    setPrice(''); // Clear price input
  };

  // ------------------
  // Remove Item (Chef Side)
  // ------------------
  const removeItem = (index: number) => { // Function to remove a menu item by index
    const updatedMenu = menuItems.filter((_, i) => i !== index); // Create a new array excluding the item at index
    setMenuItems(updatedMenu); // Update state
    saveMenu(updatedMenu); // Persist updated array to AsyncStorage
  };

  // ------------------
  // Group Items (User Side)
  // ------------------
  const mains = menuItems.filter((item) => item.category === 'main'); // Filter menu items by 'main' category
  const starters = menuItems.filter((item) => item.category === 'starters'); // Filter menu items by 'starters' category
  const desserts = menuItems.filter((item) => item.category === 'desserts'); // Filter menu items by 'desserts' category

  

  // ------------------
  // UI
  // ------------------
  return (
    <ScrollView contentContainerStyle={styles.container}> {/* Scrollable container */}
      <StatusBar style="auto" /> {/* Default status bar */}

      {/* Chef Section */}
      <View style={styles.section}> {/* Section container */}
        <Text style={styles.heading}>👨‍🍳 Chef Section</Text> {/* Heading */}

        <TextInput
          style={styles.input} // Style for input
          placeholder="Food Name" // Placeholder text
          value={name} // Bind state
          onChangeText={setName} // Update state on text change
        />

        <TextInput
          style={styles.input} // Style for input
          placeholder="Description" // Placeholder text
          value={description} // Bind state
          onChangeText={setDescription} // Update state
        />

        <TextInput
          style={styles.input} // Style for input
          placeholder="Price" // Placeholder text
          keyboardType="numeric" // Numeric keyboard for price
          value={price} // Bind state
          onChangeText={setPrice} // Update state
        />

        <Text style={styles.label}>Select Category:</Text> {/* Label for picker */}
        <Picker
          selectedValue={category} // Bind picker value to state
          style={styles.input} // Style picker
          onValueChange={(value) =>
            setCategory(value as 'main' | 'starters' | 'desserts') // Update state on selection
          }
        >
          <Picker.Item label="Main" value="main" /> {/* Picker options */}
          <Picker.Item label="Starters" value="starters" />
          <Picker.Item label="Desserts" value="desserts" />
        </Picker>

        <Button title="Add Item" onPress={addItem} /> {/* Button to add item */}

        <Text style={[styles.subHeading, { marginTop: 20 }]}>Manage Menu Items</Text> {/* Subheading */}
        {menuItems.length === 0 && <Text>No items yet.</Text>} {/* Show if no items */}
        {menuItems.map((item, index) => ( // Map menu items for display
          <View
            key={index} // Unique key for each item
            style={{
              flexDirection: 'row', // Arrange text and button horizontally
              justifyContent: 'space-between', // Space between text and button
              alignItems: 'center', // Vertically center
              marginVertical: 5, // Vertical margin
            }}
          >
            <Text>
              {item.name} - ${item.price} ({item.category}) {/* Display item details */}
            </Text>
            <Button title="Remove" onPress={() => removeItem(index)} /> {/* Remove button */}
          </View>
        ))}
      </View>

      {/* User Section */}
      <View style={styles.section}> {/* Section container */}
        <Text style={styles.heading}>🍴 User Menu</Text> {/* Heading */}

        <Text style={styles.subHeading}>Mains</Text>
        {mains.length === 0 && <Text>No main dishes yet.</Text>} {/* Show if no mains */}
        {mains.map((item, index) => (
          <Text key={index}>
            {item.name} - ${item.price} ({item.description}) {/* Display main dish */}
          </Text>
        ))}

        <Text style={styles.subHeading}>Starters</Text>
        {starters.length === 0 && <Text>No starters yet.</Text>} {/* Show if no starters */}
        {starters.map((item, index) => (
          <Text key={index}>
            {item.name} - ${item.price} ({item.description}) {/* Display starter */}
          </Text>
        ))}

        <Text style={styles.subHeading}>Desserts</Text>
        {desserts.length === 0 && <Text>No desserts yet.</Text>} {/* Show if no desserts */}
        {desserts.map((item, index) => (
          <Text key={index}>
            {item.name} - ${item.price} ({item.description}) {/* Display dessert */}
          </Text>
        ))}
      </View>
    </ScrollView>
  );
}

// ------------------
// Styles
// ------------------
const styles = StyleSheet.create({
  container: {
    flexGrow: 1, // Allow content to grow and scroll
    backgroundColor: '#a13e4eff', // Background color
    alignItems: 'stretch', // Stretch children horizontally
    justifyContent: 'flex-start', // Start from top
    padding: 20, // Outer padding
  },
  section: {
    marginBottom: 30, // Space between sections
    backgroundColor: '#ffffffff', // Section background
    padding: 15, // Inner padding
    borderWidth: 1, // Border width
    borderColor: '#ddd', // Border color
    borderRadius: 10, // Rounded corners
  },
  heading: {
    fontSize: 20, // Font size
    fontWeight: 'bold', // Bold text
    marginBottom: 15, // Space below heading
  },
  subHeading: {
    fontSize: 16, // Smaller font size
    marginTop: 10, // Top margin
    fontWeight: '600', // Semi-bold
  },
  input: {
    borderWidth: 1, // Input border
    borderColor: '#aaa', // Border color
    padding: 8, // Padding inside input
    marginBottom: 10, // Margin below input
    borderRadius: 5, // Rounded corners
  },
  label: {
    marginBottom: 5, // Margin below label
    fontWeight: '500', // Medium weight
  },
});
