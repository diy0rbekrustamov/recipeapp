import React, { useEffect, useState } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Container } from "react-bootstrap";
import Sidebar from "./Components/Sidebar";
import Content from "./Components/Content";
import Modal from "./Components/Modal";
import { useLocation, useParams } from "react-router-dom";

import {
  getRecipes,
  addRecipe,
  updateRecipe,
  deleteRecipe,
} from "./firebase-config";
import "./App.css";
import Root from "./routes/Root";
import "react-toastify/dist/ReactToastify.css";

const App = () => {
  const [recipes, setRecipes] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const { id } = useParams();
  useEffect(() => {
    const button = document.getElementById("toggleButton");
    const offcanvasElement = document.getElementById("offcanvasSidebar");

    const isMobile = window.innerWidth < 768;
    const isHome = !id; // useParams dan olingan id yo‘q bo‘lsa, ya'ni / sahifada bo‘lsa

    if (button && isMobile) {
      button.removeAttribute("disabled");
      button.setAttribute("data-bs-toggle", "offcanvas");
      button.setAttribute("data-bs-target", "#offcanvasSidebar");
    }

    // Faqat mobilda va root sahifada offcanvasni avtomatik ochish
    if (isMobile && isHome && offcanvasElement) {
      const bsOffcanvas = new window.bootstrap.Offcanvas(offcanvasElement);
      bsOffcanvas.show();
    }
  }, []);

  useEffect(() => {
    const fetchRecipes = async () => {
      try {
        const fetchedRecipes = await getRecipes();
        setRecipes(fetchedRecipes);
      } catch (error) {
        console.error(error.message);
      }
    };
    fetchRecipes();
  }, []);

  const handleAddRecipe = async (name) => {
    try {
      await addRecipe(name);
      const fetchedRecipes = await getRecipes();
      setRecipes(fetchedRecipes);
    } catch (error) {
      console.error(error.message);
    }
  };

  const handleSaveRecipe = async (recipe) => {
    try {
      if (!recipe.id) {
        throw new Error("Recipe ID is required for saving.");
      }

      await updateRecipe(recipe.id, recipe);
      const fetchedRecipes = await getRecipes();
      setRecipes(fetchedRecipes);
      setSelectedRecipe(recipe);
    } catch (error) {
      console.error(error.message);
    }
  };

  const handleDeleteRecipe = async (recipeId) => {
    try {
      await deleteRecipe(recipeId);
      const fetchedRecipes = await getRecipes();
      setRecipes(fetchedRecipes);
      setSelectedRecipe(null);
    } catch (error) {
      console.error("Error saving recipe:", error.message);
    }
  };

  const router = createBrowserRouter([
    {
      path: "/",
      element: <Root handleAddRecipe={handleAddRecipe} recipes={recipes} />,
      children: [
        {
          index: true, // bu `/` ni bildiradi
          element: (
            <>
              <div class="flex-grow bg-gray-100 p-6">
                <div class="mt-8 text-center text-gray-500">
                  <h2 class="text-2xl font-semibold text-gray-700 mb-4">
                    Select a Recipe
                  </h2>
                  <p>Choose a recipe from the sidebar or create a new one</p>
                </div>
              </div>
            </>
          ), // bu komponent "Select a Recipe" ni ko‘rsatadi
        },
        {
          path: "/recipe/:id",
          element: (
            <Content
              recipes={recipes}
              selectedRecipe={selectedRecipe}
              saveRecipe={handleSaveRecipe}
              deleteRecipe={handleDeleteRecipe}
            />
          ),
        },
        // {
        //   path: "/add-recipe",
        //   element: <Modal addRecipe={handleAddRecipe} />,
        // },
      ],
    },
  ]);

  return (
    <>
      <RouterProvider router={router} />
    </>
  );
};

export default App;
