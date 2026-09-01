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
import AuthPage from "./Components/AuthPage";

import {
  subscribeToAuth,
  logoutUser,
  fetchUserRecipes,
  subscribeToUserRecipes,
  addRecipeForUser,
  updateRecipeForUser,
  deleteRecipeForUser,
  toggleFavoriteForUser,
  seedUserStarterRecipes,
} from "./firebase-config";

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [recipes, setRecipes] = useState([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [recipeToEdit, setRecipeToEdit] = useState(null);
  const [recipeToDelete, setRecipeToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = subscribeToAuth(async (user) => {
      setCurrentUser(user);
      setAuthChecked(true);

      if (user) {
        try {
          // Initial fetch & seed if needed
          const initialList = await fetchUserRecipes(user.uid, user);
          setRecipes(initialList);
        } catch (err) {
          console.error("Recipe load error:", err);
        }
      } else {
        setRecipes([]);
      }
    });

    return () => unsubscribe();
  }, []);

  // Real-time sync for current user's recipes
  useEffect(() => {
    if (!currentUser?.uid) return;

    const unsubscribe = subscribeToUserRecipes(
      currentUser.uid,
      (userRecipes) => {
        if (Array.isArray(userRecipes)) {
          // If completely empty on fresh sign up, seed starter recipes
          if (userRecipes.length === 0) {
            seedUserStarterRecipes(currentUser).then((seeded) => {
              if (seeded && seeded.length > 0) {
                setRecipes(seeded);
              }
            });
          } else {
            setRecipes(userRecipes);
          }
        }
      },
      (error) => {
        console.warn("Firestore subscription error:", error);
      }
    );

    return () => unsubscribe();
  }, [currentUser]);

  const handleLogout = async () => {
    try {
      await logoutUser();
      toast.info("Signed out successfully 👋");
    } catch (err) {
      console.error("Logout error:", err);
      toast.error("Error signing out");
    }
  };

  const handleOpenAddModal = () => {
    setRecipeToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (recipe) => {
    setRecipeToEdit(recipe);
    setIsModalOpen(true);
  };

  const handleSaveRecipe = async (recipeData) => {
    if (!currentUser) {
      toast.error("Please sign in to save recipes.");
      return;
    }

    try {
      if (recipeData.id) {
        // Edit existing
        await updateRecipeForUser(recipeData.id, recipeData, currentUser);
        setRecipes((prev) =>
          prev.map((r) => (r.id === recipeData.id ? { ...r, ...recipeData } : r))
        );
        toast.success(`"${recipeData.name}" updated! ✨`);
      } else {
        // Create new
        const created = await addRecipeForUser(recipeData, currentUser);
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
      console.error("Recipe save error:", err);
      toast.error("Error saving recipe.");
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
        setRecipeToDelete({ id: recipeOrId, name: "Selected Recipe" });
      }
    }
  };

  const handleConfirmDelete = async (id) => {
    try {
      setIsDeleting(true);
      await deleteRecipeForUser(id, currentUser);
      setRecipes((prev) => prev.filter((r) => String(r.id) !== String(id)));
      toast.success("Recipe deleted successfully! 🗑️");
      setRecipeToDelete(null);

      // If viewing the deleted recipe, navigate back home
      if (window.location.pathname.includes(`/recipe/${id}`)) {
        window.history.pushState(null, "", "/");
        window.dispatchEvent(new PopStateEvent("popstate"));
      }
    } catch (err) {
      console.error("Delete error:", err);
      toast.error("Error deleting recipe");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleFavorite = async (id) => {
    const recipe = recipes.find((r) => r.id === id);
    if (!recipe) return;
    const nextFavorite = !recipe.favorite;
    await toggleFavoriteForUser(id, recipe.favorite, currentUser);
    setRecipes((prev) =>
      prev.map((r) => (r.id === id ? { ...r, favorite: nextFavorite } : r))
    );
  };

  // Auth Loading splash screen
  if (!authChecked) {
    return (
      <div className="min-h-screen bg-warm-50 flex items-center justify-center">
        <div className="text-center space-y-3 animate-pulse">
          <div className="w-12 h-12 rounded-2xl bg-amber-200 text-amber-900 mx-auto flex items-center justify-center font-serif text-2xl font-bold">
            🍽️
          </div>
          <p className="text-sm font-bold text-amber-900 font-serif">
            Loading your Recipe Book...
          </p>
        </div>
      </div>
    );
  }

  // If user is not authenticated, show Auth Page
  if (!currentUser) {
    return (
      <>
        <AuthPage onAuthSuccess={(user) => setCurrentUser(user)} />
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

  // Build router for authenticated user
  const router = createBrowserRouter([
    {
      path: "/",
      element: (
        <Root
          recipes={recipes}
          currentUser={currentUser}
          onLogout={handleLogout}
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

  return (
    <>
      <RouterProvider router={router} />

      {/* Global Recipe Add/Edit Modal */}
      <RecipeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveRecipe}
        recipeToEdit={recipeToEdit}
      />

      {/* Global In-App Delete Confirmation Dialog */}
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
