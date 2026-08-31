// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  getFirestore,
  updateDoc,
} from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAq-yCxw6Q51Io3rjrAvw6VG2AaJOd6YvA",
  authDomain: "recipe-book-a6f43.firebaseapp.com",
  projectId: "recipe-book-a6f43",
  storageBucket: "recipe-book-a6f43.appspot.com",
  messagingSenderId: "699884777230",
  appId: "1:699884777230:web:7d236844baccd3d7b8715f",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const recipesCollection = collection(db, "book");

export const getRecipes = async () => {
  const snapshot = await getDocs(recipesCollection);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

export const addRecipe = async (name) => {
  await addDoc(recipesCollection, { name, ingredients: [] });
};

export const updateRecipe = async (id, data) => {
  const recipeDoc = doc(recipesCollection, id);
  await updateDoc(recipeDoc, data);
};

export const deleteRecipe = async (id) => {
  const recipeDoc = doc(recipesCollection, id);
  await deleteDoc(recipeDoc);
};
