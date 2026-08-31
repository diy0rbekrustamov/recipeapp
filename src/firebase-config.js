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

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAq-yCxw6Q51Io3rjrAvw6VG2AaJOd6YvA",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "recipe-book-a6f43.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "recipe-book-a6f43",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "recipe-book-a6f43.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "699884777230",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:699884777230:web:7d236844baccd3d7b8715f",
};

export const PRESET_PHOTOS = [
  {
    name: "Golden Pasta",
    category: "Dinner",
    url: "https://images.unsplash.com/photo-1621996346565-e3d5d628169e?auto=format&fit=crop&w=1000&q=80",
  },
  {
    name: "Berry Pancakes",
    category: "Breakfast",
    url: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=1000&q=80",
  },
  {
    name: "Avocado Salad",
    category: "Salads",
    url: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1000&q=80",
  },
  {
    name: "Cozy Ramen Bowl",
    category: "Dinner",
    url: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=1000&q=80",
  },
  {
    name: "Artisan Pizza",
    category: "Dinner",
    url: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1000&q=80",
  },
  {
    name: "Fresh Strawberry Galette",
    category: "Baking",
    url: "https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=1000&q=80",
  },
  {
    name: "Smoothie Bowl",
    category: "Breakfast",
    url: "https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?auto=format&fit=crop&w=1000&q=80",
  },
  {
    name: "Garlic Butter Steak",
    category: "Dinner",
    url: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1000&q=80",
  },
  {
    name: "Matcha Latte",
    category: "Drinks",
    url: "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=1000&q=80",
  },
  {
    name: "Warm Chocolate Chip Cookies",
    category: "Dessert",
    url: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=1000&q=80",
  },
];

export const RECIPE_CATEGORIES = [
  "All",
  "Breakfast",
  "Lunch",
  "Dinner",
  "Dessert",
  "Baking",
  "Salads",
  "Snacks",
  "Drinks",
];

export const DEFAULT_RECIPES = [
  {
    id: "tuscan-creamy-chicken",
    name: "Creamy Tuscan Garlic Chicken",
    description: "Tender pan-seared chicken breasts simmered in a luscious garlic, sun-dried tomato, and spinach cream sauce. Pure comfort food magic!",
    photo: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=1000&q=80",
    category: "Dinner",
    prepTime: "15 min",
    cookTime: "20 min",
    servings: 4,
    difficulty: "Easy",
    dietary: ["Quick & Easy", "Gluten-Free Friendly", "Comfort Food"],
    favorite: true,
    ingredients: [
      "2 large chicken breasts, sliced horizontally into cutlets",
      "2 tbsp extra virgin olive oil",
      "3 cloves garlic, minced",
      "1 cup heavy whipping cream",
      "1/2 cup chicken bone broth",
      "1/2 cup sun-dried tomatoes, drained and sliced",
      "2 cups fresh baby spinach leaves",
      "1/2 cup freshly grated Parmigiano-Reggiano",
      "1 tsp Italian herb seasoning",
      "Sea salt and freshly cracked black pepper to taste"
    ],
    steps: [
      {
        title: "Season & Sear",
        instruction: "Pat chicken cutlets dry with paper towels. Season both sides generously with salt, black pepper, and Italian herbs. Heat olive oil in a large skillet over medium-high heat. Sear chicken for 4–5 minutes per side until golden brown and cooked through (165°F). Transfer to a warm plate.",
        timerMinutes: 10
      },
      {
        title: "Sauté Aromatics",
        instruction: "In the same pan over medium heat, add minced garlic and sliced sun-dried tomatoes. Sauté gently for 1 minute until wonderfully fragrant.",
        timerMinutes: 1
      },
      {
        title: "Build the Cream Sauce",
        instruction: "Pour in the chicken broth and heavy cream, scraping up the flavorful browned bits from the pan bottom. Bring to a gentle simmer for 3 minutes until slightly thickened.",
        timerMinutes: 3
      },
      {
        title: "Melt Cheese & Wilt Greens",
        instruction: "Stir in grated parmesan cheese until silky smooth. Add fresh baby spinach and stir gently until just wilted (about 2 minutes).",
        timerMinutes: 2
      },
      {
        title: "Combine & Serve",
        instruction: "Nestle the seared chicken back into the bubbly sauce. Spoon the velvety sauce over top and garnish with extra parmesan and fresh basil. Serve with warm rustic bread or pasta!",
        timerMinutes: 2
      }
    ],
    tips: "For the silkiest sauce, use freshly grated parmesan block rather than pre-shredded cheese. Add a pinch of red pepper flakes for subtle warmth.",
    createdAt: Date.now() - 86400000 * 3
  },
  {
    id: "classic-fluffy-pancakes",
    name: "Classic Fluffy Cloud Pancakes",
    description: "Incredible golden, pillow-soft homemade buttermilk pancakes with a hint of vanilla and sweet maple syrup.",
    photo: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=1000&q=80",
    category: "Breakfast",
    prepTime: "10 min",
    cookTime: "15 min",
    servings: 3,
    difficulty: "Easy",
    dietary: ["Vegetarian", "Sweet", "Weekend Brunch"],
    favorite: true,
    ingredients: [
      "2 cups all-purpose flour",
      "2 tbsp organic cane sugar",
      "2 tsp baking powder",
      "1/2 tsp baking soda",
      "1/2 tsp fine sea salt",
      "1 3/4 cups buttermilk (or whole milk + 1 tbsp lemon juice)",
      "2 large eggs, separated",
      "3 tbsp unsalted butter, melted and cooled",
      "1 tsp pure vanilla bean extract",
      "1 cup fresh blueberries (optional)",
      "Pure maple syrup & salted butter for serving"
    ],
    steps: [
      {
        title: "Whisk Dry Ingredients",
        instruction: "In a large bowl, whisk together the flour, sugar, baking powder, baking soda, and salt until light and aerated.",
        timerMinutes: 2
      },
      {
        title: "Mix Wet Batter",
        instruction: "In a separate bowl, whisk together buttermilk, egg yolks, melted butter, and vanilla extract. In a small cup, beat the egg whites until soft peaks form (the secret to ultra-fluffy clouds!).",
        timerMinutes: 3
      },
      {
        title: "Fold Gently",
        instruction: "Pour the wet mixture into dry ingredients. Stir just until barely combined (small lumps are good!). Gently fold in whipped egg whites. Let batter rest for 5 minutes.",
        timerMinutes: 5
      },
      {
        title: "Griddle to Perfection",
        instruction: "Heat a cast-iron skillet or griddle over medium-low heat with a dab of butter. Pour 1/3 cup batter per pancake. Cook until bubbles form and pop on the surface (2–3 mins). Flip gently and cook 1–2 mins until golden.",
        timerMinutes: 5
      },
      {
        title: "Stack & Enjoy",
        instruction: "Stack high on a warm plate, top with a generous pat of salted butter, fresh berries, and warm maple syrup!",
        timerMinutes: 1
      }
    ],
    tips: "Do not overmix the batter! Lumps create steam pockets that make pancakes extraordinarily tall and fluffy.",
    createdAt: Date.now() - 86400000 * 2
  },
  {
    id: "avocado-mediterranean-salad",
    name: "Sun-Drenched Avocado Greek Salad",
    description: "Crisp cucumbers, juicy cherry tomatoes, creamy avocado cubes, and tangy feta tossed in oregano lemon vinaigrette.",
    photo: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1000&q=80",
    category: "Salads",
    prepTime: "12 min",
    cookTime: "0 min",
    servings: 2,
    difficulty: "Easy",
    dietary: ["Vegetarian", "Gluten-Free", "Healthy", "No-Cook"],
    favorite: false,
    ingredients: [
      "2 ripe Hass avocados, peeled and diced",
      "1 1/2 cups sweet cherry tomatoes, halved",
      "2 Persian or English cucumbers, sliced into half-moons",
      "1/3 cup Kalamata olives, pitted and halved",
      "1/4 red onion, thinly sliced into crescents",
      "1/2 cup Greek sheep's milk feta cheese, crumbled",
      "3 tbsp extra virgin olive oil",
      "1 1/2 tbsp fresh lemon juice",
      "1 tsp dried Greek oregano",
      "Flaky sea salt and fresh black pepper"
    ],
    steps: [
      {
        title: "Prep Fresh Produce",
        instruction: "Wash and slice cherry tomatoes, cucumbers, and red onion. Dice the ripe avocados right before dressing to keep them vibrant.",
        timerMinutes: 5
      },
      {
        title: "Whisk Dressing",
        instruction: "In a small glass jar, vigorously shake extra virgin olive oil, fresh lemon juice, dried oregano, flaky sea salt, and black pepper.",
        timerMinutes: 2
      },
      {
        title: "Toss & Garnish",
        instruction: "Combine tomatoes, cucumbers, onion, olives, and diced avocado in a wide shallow bowl. Drizzle vinaigrette over top. Gently toss, crumble rich feta over, and sprinkle extra oregano.",
        timerMinutes: 3
      }
    ],
    tips: "Soak thinly sliced red onions in ice water for 5 minutes to mellow their bite while keeping them wonderfully crunchy!",
    createdAt: Date.now() - 86400000 * 1
  },
  {
    id: "artisan-shoyu-ramen",
    name: "Cozy Tokyo Shoyu Ramen",
    description: "Deep aromatic umami broth with springy noodles, soft-boiled ajitsuke egg, crispy scallions, and toasted nori.",
    photo: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=1000&q=80",
    category: "Dinner",
    prepTime: "20 min",
    cookTime: "25 min",
    servings: 2,
    difficulty: "Medium",
    dietary: ["Comfort Food", "Japanese Classic"],
    favorite: true,
    ingredients: [
      "2 packs fresh artisan ramen noodles",
      "4 cups high-quality chicken broth or dashi",
      "3 tbsp Japanese dark soy sauce (Shoyu)",
      "1 tbsp mirin",
      "1 tbsp toasted sesame oil",
      "1 inch ginger piece, sliced",
      "2 cloves garlic, crushed",
      "2 ramen eggs (ajitsuke tamago), halved",
      "1 cup baby bok choy or spinach",
      "2 green onions, finely chopped",
      "4 sheets toasted nori seaweed",
      "Toasted white sesame seeds & chili oil"
    ],
    steps: [
      {
        title: "Infuse the Shoyu Broth",
        instruction: "In a medium saucepan, combine chicken broth, soy sauce, mirin, sesame oil, ginger slices, and crushed garlic. Bring to a gentle simmer for 15 minutes to infuse all rich flavors.",
        timerMinutes: 15
      },
      {
        title: "Cook Greens & Noodles",
        instruction: "Bring a separate pot of water to a rolling boil. Blanch the baby bok choy for 60 seconds, remove with tongs. Cook ramen noodles according to package instructions (approx. 2 mins for al dente). Drain thoroughly.",
        timerMinutes: 4
      },
      {
        title: "Assemble the Ramen Bowls",
        instruction: "Divide hot broth into two deep ceramic ramen bowls. Swirl in the cooked noodles. Arrange the halved eggs, bok choy, scallions, nori sheets, and a drizzle of chili oil on top.",
        timerMinutes: 3
      }
    ],
    tips: "Boil eggs for exactly 6 minutes and 15 seconds, then shock in an ice bath for that signature jammy yolk center.",
    createdAt: Date.now() - 86400000 * 4
  },
  {
    id: "rustic-berry-galette",
    name: "Rustic Wild Berry & Honey Galette",
    description: "Flaky, buttery free-form pastry filled with sweet juicy strawberries, wild blackberries, and a hint of lemon zest.",
    photo: "https://images.unsplash.com/photo-1519869325930-281384150729?auto=format&fit=crop&w=1000&q=80",
    category: "Baking",
    prepTime: "25 min",
    cookTime: "35 min",
    servings: 6,
    difficulty: "Medium",
    dietary: ["Vegetarian", "Dessert", "Baking"],
    favorite: false,
    ingredients: [
      "1 1/4 cups unbleached all-purpose flour",
      "1 tbsp sugar + 1/2 tsp sea salt",
      "1/2 cup (1 stick) cold unsalted butter, cubed",
      "4–5 tbsp ice cold water",
      "3 cups fresh mixed berries (strawberries, blueberries, blackberries)",
      "1/4 cup golden brown sugar",
      "1 1/2 tbsp cornstarch",
      "Zest of 1 organic lemon",
      "1 egg beaten with 1 tbsp water (for egg wash)",
      "Coarse turbinado sugar for sparkling crust"
    ],
    steps: [
      {
        title: "Make Flaky Pastry Crust",
        instruction: "Pulse flour, sugar, salt, and cold butter cubes until pea-sized crumbs form. Drizzle ice water 1 tbsp at a time until dough just holds together. Form into a disk, wrap in plastic, and chill for 30 minutes.",
        timerMinutes: 30
      },
      {
        title: "Toss Juicy Berry Filling",
        instruction: "In a bowl, gently toss mixed berries with brown sugar, cornstarch, and fresh lemon zest until glossy.",
        timerMinutes: 5
      },
      {
        title: "Roll & Shape Galette",
        instruction: "Roll pastry on parchment paper into a 12-inch rustic circle. Mound berry filling in center, leaving a 2-inch border. Fold pastry edges up and over the fruit, pleating naturally.",
        timerMinutes: 10
      },
      {
        title: "Bake to Golden Splendor",
        instruction: "Brush crust with egg wash and sprinkle generously with coarse sugar. Bake at 400°F (200°C) for 32–35 minutes until bubbly and deep golden brown. Serve warm with vanilla ice cream!",
        timerMinutes: 35
      }
    ],
    tips: "Galettes are wonderfully forgiving! The more rustic and organic the pleats look, the more charming your finished bake.",
    createdAt: Date.now() - 86400000 * 5
  }
];

const LOCAL_STORAGE_KEY = "recipe_book_local_recipes_v2";

export const getLocalRecipes = () => {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(DEFAULT_RECIPES));
      return DEFAULT_RECIPES;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(DEFAULT_RECIPES));
      return DEFAULT_RECIPES;
    }
    return parsed;
  } catch {
    return DEFAULT_RECIPES;
  }
};

export const saveLocalRecipes = (recipes) => {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(recipes));
  } catch (err) {
    console.warn("Could not save to localStorage", err);
  }
};

// Initialize Firebase safely
let db = null;
let recipesCollection = null;

try {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
  recipesCollection = collection(db, "book");
} catch (err) {
  console.warn("Firebase initialization skipped or failed:", err);
}

export const getRecipes = async () => {
  if (recipesCollection) {
    try {
      const snapshot = await getDocs(recipesCollection);
      const docs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      if (docs.length > 0) {
        saveLocalRecipes(docs);
        return docs;
      }
    } catch (error) {
      console.warn("Firestore fetch error, falling back to local storage:", error.message);
    }
  }
  return getLocalRecipes();
};

export const addRecipe = async (recipeData) => {
  let docId = null;
  
  // Format standardized recipe object
  const newRecipe = {
    id: `recipe-${Date.now()}`,
    name: typeof recipeData === "string" ? recipeData : (recipeData.name || "Untitled Recipe"),
    description: recipeData.description || "",
    photo: recipeData.photo || PRESET_PHOTOS[0].url,
    category: recipeData.category || "Dinner",
    prepTime: recipeData.prepTime || "15 min",
    cookTime: recipeData.cookTime || "20 min",
    servings: recipeData.servings || 4,
    difficulty: recipeData.difficulty || "Easy",
    dietary: recipeData.dietary || [],
    favorite: Boolean(recipeData.favorite),
    ingredients: Array.isArray(recipeData.ingredients) ? recipeData.ingredients : [],
    steps: Array.isArray(recipeData.steps) ? recipeData.steps : [],
    tips: recipeData.tips || "",
    createdAt: Date.now(),
  };

  if (recipesCollection) {
    try {
      const payload = { ...newRecipe };
      delete payload.id;
      const docRef = await addDoc(recipesCollection, payload);
      docId = docRef.id;
      newRecipe.id = docId;
    } catch (error) {
      console.warn("Firestore add error, saving locally:", error.message);
    }
  }

  const current = getLocalRecipes();
  const updatedList = [newRecipe, ...current.filter((r) => r.id !== newRecipe.id)];
  saveLocalRecipes(updatedList);
  return newRecipe;
};

export const updateRecipe = async (id, data) => {
  if (recipesCollection && typeof id === "string" && !id.startsWith("recipe-") && !id.startsWith("local-")) {
    try {
      const recipeDoc = doc(recipesCollection, id);
      await updateDoc(recipeDoc, data);
    } catch (error) {
      console.warn("Firestore update error, saving locally:", error.message);
    }
  }

  const current = getLocalRecipes();
  const updated = current.map((r) => (r.id === id ? { ...r, ...data } : r));
  saveLocalRecipes(updated);
  return updated;
};

export const deleteRecipe = async (id) => {
  const targetIdStr = String(id);
  if (recipesCollection && typeof id === "string" && !id.startsWith("recipe-") && !id.startsWith("local-")) {
    try {
      const recipeDoc = doc(recipesCollection, id);
      await deleteDoc(recipeDoc);
    } catch (error) {
      console.warn("Firestore delete error, deleting locally:", error.message);
    }
  }

  const current = getLocalRecipes();
  const filtered = current.filter((r) => String(r.id) !== targetIdStr);
  saveLocalRecipes(filtered);
  return filtered;
};

/**
 * Utility helper to convert user file to compressed Base64 Data URL
 */
export const fileToBase64 = (file, maxWidth = 1200, maxHeight = 1200, quality = 0.82) => {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error("No file provided"));
      return;
    }
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => resolve(event.target.result);
    };
    reader.onerror = (error) => reject(error);
  });
};

