import { useState, useEffect } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";

import "react-toastify/dist/ReactToastify.css";
import confetti from "canvas-confetti";

import Root from "./routes/Root";
import Content from "./Components/Content";
import EmptyState from "./Components/EmptyState";
import RecipeModal from "./Components/RecipeModal";
import DeleteConfirmModal from "./Components/DeleteConfirmModal";

import {
  getRecipes,
  addRecipe as addRecipeToStorage,
  updateRecipe as updateRecipeInStorage,
  deleteRecipe as deleteRecipeFromStorage,
} from "./firebase-config";

function App() {
  const [recipes, setRecipes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [recipeToEdit, setRecipeToEdit] = useState(null);
  const [recipeToDelete, setRecipeToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch initial recipes
  useEffect(() => {
    const fetchAll = async () => {
      try {
        setIsLoading(true);
        const data = await getRecipes();
        setRecipes(data);
      } catch (err) {
        console.error("Failed to load recipes:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAll();
  }, []);

  const handleOpenAddModal = () => {
    setRecipeToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (recipe) => {
    setRecipeToEdit(recipe);
    setIsModalOpen(true);
  };

  const handleSaveRecipe = async (recipeData) => {
    try {
      if (recipeData.id) {
        // Edit existing
        await updateRecipeInStorage(recipeData.id, recipeData);
        setRecipes((prev) =>
          prev.map((r) => (r.id === recipeData.id ? { ...r, ...recipeData } : r))
        );
        toast.success(`"${recipeData.name}" updated successfully! ✨`);
      } else {
        // Create new
        const created = await addRecipeToStorage(recipeData);
        setRecipes((prev) => [created, ...prev.filter((r) => r.id !== created.id)]);
        toast.success(`"${created.name}" added to your recipe book! 👨‍🍳🎉`);
        
        try {
          confetti({
            particleCount: 60,
            spread: 60,
            origin: { y: 0.6 },
            colors: ["#d85f43", "#c59a63", "#10b981"],
          });
        } catch (e) {
          console.warn("Confetti error", e);
        }
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to save recipe.");
    }
  };

  const handleRequestDeleteRecipe = (recipeOrId) => {
    if (!recipeOrId) return;
    if (typeof recipeOrId === "object" && recipeOrId !== null) {
      setRecipeToDelete(recipeOrId);
    } else {
      const found = recipes.find((r) => String(r.id) === String(recipeOrId));
      if (found) {
        setRecipeToDelete(found);
      } else {
        setRecipeToDelete({ id: recipeOrId, name: "Tanlangan retsept" });
      }
    }
  };

  const handleConfirmDelete = async (id) => {
    try {
      setIsDeleting(true);
      await deleteRecipeFromStorage(id);
      setRecipes((prev) => prev.filter((r) => String(r.id) !== String(id)));
      toast.success("Retsept muvaffaqiyatli o'chirildi! 🗑️");
      setRecipeToDelete(null);

      // If user is currently viewing the deleted recipe, navigate to homepage
      if (window.location.pathname.includes(`/recipe/${id}`)) {
        window.history.pushState(null, "", "/");
        window.dispatchEvent(new PopStateEvent("popstate"));
      }
    } catch (err) {
      console.error("Delete error:", err);
      toast.error("Retseptni o'chirishda xatolik yuz berdi");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleFavorite = async (id) => {
    const recipe = recipes.find((r) => r.id === id);
    if (!recipe) return;
    const nextFavorite = !recipe.favorite;
    await updateRecipeInStorage(id, { favorite: nextFavorite });
    setRecipes((prev) =>
      prev.map((r) => (r.id === id ? { ...r, favorite: nextFavorite } : r))
    );
  };

  // Build router
  const router = createBrowserRouter([
    {
      path: "/",
      element: (
        <Root
          recipes={recipes}
          onOpenAddModal={handleOpenAddModal}
          handleDeleteRecipe={handleRequestDeleteRecipe}
          onRequestDeleteRecipe={handleRequestDeleteRecipe}
          onToggleFavorite={handleToggleFavorite}
        />
      ),
      children: [
        {
          index: true,
          element: (
            <EmptyState
              recipes={recipes}
              onOpenAddModal={handleOpenAddModal}
              onToggleFavorite={handleToggleFavorite}
              onRequestDeleteRecipe={handleRequestDeleteRecipe}
            />
          ),
        },
        {
          path: "recipe/:id",
          element: (
            <Content
              recipes={recipes}
              saveRecipe={handleSaveRecipe}
              deleteRecipe={handleRequestDeleteRecipe}
              onRequestDeleteRecipe={handleRequestDeleteRecipe}
              onOpenEditModal={handleOpenEditModal}
              onToggleFavorite={handleToggleFavorite}
            />
          ),
        },
      ],
    },
  ]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-warm-50 flex items-center justify-center">
        <div className="text-center space-y-3 animate-pulse">
          <div className="w-12 h-12 rounded-2xl bg-amber-200 text-amber-900 mx-auto flex items-center justify-center font-serif text-2xl font-bold">
            🍽️
          </div>
          <p className="text-sm font-bold text-amber-900 font-serif">
            Opening your Recipe Sanctuary...
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <RouterProvider router={router} />

      {/* Global Recipe Add/Edit Modal with Photo Upload */}
      <RecipeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveRecipe}
        recipeToEdit={recipeToEdit}
      />

      {/* Global In-App Delete Confirmation Dialog (Never blocked by iframe sandbox) */}
      <DeleteConfirmModal
        isOpen={!!recipeToDelete}
        recipe={recipeToDelete}
        onClose={() => setRecipeToDelete(null)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />

      {/* Toast Notifications */}
      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </>
  );
}

export default App;
