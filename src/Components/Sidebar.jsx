import { useState, useMemo } from "react";
import { NavLink } from "react-router-dom";
import {
  ChefHat,
  Plus,
  Search,
  Star,
  Trash2,
  Utensils,
  Clock,
  LogOut,
  User as UserIcon,
  X,
} from "lucide-react";
import { RECIPE_CATEGORIES, PRESET_PHOTOS } from "../firebase-config";

const Sidebar = ({
  recipes = [],
  currentUser = null,
  onLogout = () => {},
  onOpenAddModal,
  handleDeleteRecipe,
  onRequestDeleteRecipe,
  isMobileDrawerOpen = false,
  setIsMobileDrawerOpen = () => {},
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const onDeleteClick = onRequestDeleteRecipe || handleDeleteRecipe;
  const userDisplayName =
    currentUser?.displayName || currentUser?.email?.split("@")[0] || "Chef";

  const filteredRecipes = useMemo(() => {
    return recipes.filter((recipe) => {
      // Category filter
      if (selectedCategory !== "All" && recipe.category !== selectedCategory) {
        return false;
      }
      // Favorites filter
      if (favoritesOnly && !recipe.favorite) {
        return false;
      }
      // Search term filter
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matchesName = recipe.name?.toLowerCase().includes(query);
        const matchesDesc = recipe.description?.toLowerCase().includes(query);
        const matchesCategory = recipe.category?.toLowerCase().includes(query);
        const matchesIngredients = Array.isArray(recipe.ingredients)
          ? recipe.ingredients.some((ing) =>
              (typeof ing === "string" ? ing : ing.name || "").toLowerCase().includes(query)
            )
          : false;
        return matchesName || matchesDesc || matchesCategory || matchesIngredients;
      }
      return true;
    });
  }, [recipes, selectedCategory, favoritesOnly, searchTerm]);

  const renderRecipeList = (isMobile = false) => {
    if (filteredRecipes.length === 0) {
      return (
        <div className="text-center py-8 px-4 bg-amber-50/60 rounded-2xl border border-dashed border-amber-200 mt-2">
          <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mx-auto mb-2">
            <Utensils className="w-5 h-5 opacity-70" />
          </div>
          <p className="text-xs font-bold text-slate-700">
            {searchTerm || selectedCategory !== "All" || favoritesOnly
              ? "No recipes matched your filter"
              : "You don't have any recipes yet"}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            {searchTerm || selectedCategory !== "All"
              ? "Try clearing your search or filters"
              : "Click the button below to add your first recipe"}
          </p>
          <button
            onClick={() => {
              if (isMobile) setIsMobileDrawerOpen(false);
              onOpenAddModal();
            }}
            className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white text-xs font-bold shadow-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Recipe</span>
          </button>
        </div>
      );
    }

    return (
      <ul className="space-y-1.5">
        {filteredRecipes.map((recipe) => (
          <li key={recipe.id} className="relative group">
            <NavLink
              to={`/recipe/${recipe.id}`}
              onClick={() => {
                if (isMobile) setIsMobileDrawerOpen(false);
              }}
              className={({ isActive }) =>
                `flex items-center gap-3 p-2 rounded-2xl transition-all duration-200 border ${
                  isActive
                    ? "bg-white border-amber-300/90 shadow-xs ring-2 ring-terracotta-500/20"
                    : "bg-transparent border-transparent hover:bg-amber-100/50 text-slate-700"
                }`
              }
            >
              {/* Recipe Thumbnail */}
              <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-amber-200 flex-shrink-0 shadow-xs">
                <img
                  src={recipe.photo || PRESET_PHOTOS[0].url}
                  alt={recipe.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    e.target.src = PRESET_PHOTOS[0].url;
                  }}
                />
                {recipe.favorite && (
                  <div className="absolute top-0.5 right-0.5 bg-amber-500/90 rounded-full p-0.5 text-white">
                    <Star className="w-2.5 h-2.5 fill-current" />
                  </div>
                )}
              </div>

              {/* Recipe Info */}
              <div className="flex-1 min-w-0 pr-6">
                <div className="flex items-center gap-1">
                  <h4 className="text-xs font-bold text-slate-800 truncate leading-tight group-hover:text-terracotta-700 transition-colors">
                    {recipe.name}
                  </h4>
                </div>
                <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500">
                  <span className="truncate">{recipe.category || "Dinner"}</span>
                  <span>•</span>
                  <span className="flex items-center gap-0.5 whitespace-nowrap">
                    <Clock className="w-3 h-3 text-slate-400" />
                    {recipe.cookTime || recipe.prepTime || "20 min"}
                  </span>
                </div>
              </div>
            </NavLink>

            {/* Quick delete button */}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (onDeleteClick) {
                  onDeleteClick(recipe);
                }
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all"
              title="Delete recipe"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </li>
        ))}
      </ul>
    );
  };

  const renderSidebarControls = () => (
    <div className="space-y-2.5">
      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        <input
          type="text"
          placeholder="Search recipes or ingredients..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-8 py-2 bg-white/80 border border-amber-200/80 rounded-xl text-xs placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400 transition-all"
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Category Pills (Horizontal scrolling) */}
      <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-none no-scrollbar">
        {RECIPE_CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all ${
                isSelected
                  ? "bg-amber-900 text-white shadow-xs"
                  : "bg-white/70 text-slate-600 hover:bg-amber-100/70 border border-amber-200/50"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Filter Stats & Favorite toggle */}
      <div className="flex items-center justify-between pt-1">
        <button
          onClick={() => setFavoritesOnly(!favoritesOnly)}
          className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-bold transition-all ${
            favoritesOnly
              ? "bg-amber-100 text-amber-900 border border-amber-300"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <Star
            className={`w-3.5 h-3.5 ${
              favoritesOnly ? "text-amber-600 fill-current" : "text-slate-400"
            }`}
          />
          Favorites only
        </button>

        <span className="text-[11px] font-bold text-amber-900/70">
          {filteredRecipes.length} {filteredRecipes.length === 1 ? "recipe" : "recipes"}
        </span>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:flex flex-col w-80 h-screen sticky top-0 bg-warm-50/95 border-r border-amber-100/90 p-5 shadow-soft z-20 flex-shrink-0">
        {/* Brand Header */}
        <div className="flex items-center justify-between mb-3">
          <NavLink to="/" className="flex items-center gap-2.5 text-slate-800 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-terracotta-500 to-amber-500 text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-serif text-xl font-bold text-slate-900 leading-tight">
                Recipe Book
              </h1>
              <p className="text-[11px] text-amber-800/80 font-medium">
                Personal Recipe Sanctuary
              </p>
            </div>
          </NavLink>
        </div>

        {/* User Profile Card */}
        <div className="flex items-center justify-between p-2.5 mb-3 rounded-2xl bg-white border border-amber-200/70 shadow-xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-600 to-orange-500 text-white font-bold text-xs flex items-center justify-center flex-shrink-0 shadow-xs">
              {currentUser?.photoURL ? (
                <img
                  src={currentUser.photoURL}
                  alt={userDisplayName}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                userDisplayName.charAt(0).toUpperCase()
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-900 truncate">
                {userDisplayName}
              </p>
              <p className="text-[10px] text-slate-500 truncate">
                {currentUser?.email || "Chef Account"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="p-1.5 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        {/* Add Recipe Button */}
        <button
          onClick={onOpenAddModal}
          className="w-full mb-3 py-2.5 px-4 rounded-2xl bg-gradient-to-r from-terracotta-500 to-terracotta-600 hover:from-terracotta-600 hover:to-terracotta-700 active:scale-98 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Recipe</span>
        </button>

        {/* Filters */}
        <div className="mb-2">{renderSidebarControls()}</div>

        {/* Recipe List */}
        <div className="flex-1 overflow-y-auto pr-1 mt-2">
          {renderRecipeList(false)}
        </div>

        {/* Footer info */}
        <div className="pt-3 border-t border-amber-200/50 flex items-center justify-between text-[11px] text-slate-500 font-medium">
          <span className="flex items-center gap-1">
            <UserIcon className="w-3 h-3 text-amber-600" />
            Your Private Cookbook
          </span>
          <button
            onClick={onLogout}
            className="text-red-600 hover:underline font-semibold"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Pure-React Mobile Drawer */}
      {isMobileDrawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex animate-fade-in">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileDrawerOpen(false)}
          />

          {/* Slide-out Panel */}
          <div className="relative w-[85%] max-w-xs bg-warm-50 h-full shadow-2xl flex flex-col p-4 z-10 border-r border-amber-200 animate-slide-right overflow-hidden">
            {/* Drawer Header */}
            <div className="flex items-center justify-between pb-3 border-b border-amber-200">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-terracotta-500 to-amber-500 text-white flex items-center justify-center shadow-xs">
                  <ChefHat className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="font-serif text-base font-bold text-slate-900 leading-tight">
                    Recipe Book
                  </h5>
                  <span className="text-[10px] text-amber-800/80">{userDisplayName}</span>
                </div>
              </div>
              <button
                onClick={() => setIsMobileDrawerOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-amber-100/60 transition-colors"
                title="Close drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Add Button in Drawer */}
            <div className="pt-3 pb-2">
              <button
                onClick={() => {
                  setIsMobileDrawerOpen(false);
                  onOpenAddModal();
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-colors min-h-[44px]"
              >
                <Plus className="w-4 h-4" />
                <span>+ Add New Recipe</span>
              </button>
            </div>

            {/* Search and Filters */}
            <div className="py-2">{renderSidebarControls()}</div>

            {/* Recipe List */}
            <div className="flex-1 overflow-y-auto mt-2 pr-1">
              {renderRecipeList(true)}
            </div>

            {/* Logout button in Mobile Drawer */}
            <div className="pt-3 border-t border-amber-200 flex items-center justify-between text-xs">
              <span className="text-slate-600 font-medium truncate max-w-[150px]">
                {currentUser?.email}
              </span>
              <button
                type="button"
                onClick={() => {
                  setIsMobileDrawerOpen(false);
                  onLogout();
                }}
                className="text-red-600 font-bold flex items-center gap-1 min-h-[36px] px-2 py-1 rounded-lg hover:bg-red-50"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
