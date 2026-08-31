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
  Sparkles,
  X,
} from "lucide-react";
import { RECIPE_CATEGORIES, PRESET_PHOTOS } from "../firebase-config";

const Sidebar = ({
  recipes = [],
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
          <Utensils className="w-8 h-8 text-amber-400 mx-auto mb-2" />
          <p className="text-xs font-bold text-slate-700">Hech qanday retsept topilmadi</p>
          <p className="text-[11px] text-slate-500 mt-1">
            {searchTerm || favoritesOnly
              ? "Qidiruv yoki kategoriya filtrini o'zgartirib ko'ring."
              : "Yangi retsept yaratish uchun '+ Add Recipe' tugmasini bosing!"}
          </p>
        </div>
      );
    }

    return (
      <ul className="space-y-2 pb-6">
        {filteredRecipes.map((recipe) => (
          <li key={recipe.id} className="relative group">
            <NavLink
              to={`/recipe/${recipe.id}`}
              onClick={() => {
                if (isMobile) setIsMobileDrawerOpen(false);
              }}
              className={({ isActive }) =>
                `flex items-center gap-3 p-2.5 rounded-2xl transition-all border ${
                  isActive
                    ? "bg-gradient-to-r from-amber-100 to-warm-100 border-amber-300 shadow-sm text-slate-900 font-bold scale-[1.01]"
                    : "bg-white/90 hover:bg-amber-50/90 border-amber-100/70 text-slate-700 hover:border-amber-200"
                }`
              }
            >
              {/* Thumbnail */}
              <div className="w-12 h-12 rounded-xl overflow-hidden bg-amber-100 flex-shrink-0 shadow-xs border border-amber-200/60">
                <img
                  src={recipe.photo || PRESET_PHOTOS[0].url}
                  alt={recipe.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    e.target.src = PRESET_PHOTOS[0].url;
                  }}
                />
              </div>

              {/* Recipe Info */}
              <div className="flex-1 min-w-0 pr-8">
                <h4 className="text-xs sm:text-sm font-bold text-slate-800 truncate leading-tight">
                  {recipe.name}
                </h4>
                <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500 font-medium">
                  <span className="bg-amber-100/90 text-amber-900 font-semibold px-2 py-0.5 rounded-full text-[10px]">
                    {recipe.category || "Dinner"}
                  </span>
                  {(recipe.prepTime || recipe.cookTime) && (
                    <span className="flex items-center gap-0.5">
                      <Clock className="w-3 h-3 text-amber-600" />
                      {recipe.cookTime || recipe.prepTime}
                    </span>
                  )}
                </div>
              </div>

              {/* Favorite Star */}
              {recipe.favorite && (
                <div className="absolute right-9 top-3.5 text-amber-500">
                  <Star className="w-3.5 h-3.5 fill-current" />
                </div>
              )}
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
              className="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-70 sm:opacity-0 sm:group-hover:opacity-100 p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all"
              title="Retseptni o'chirish"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </li>
        ))}
      </ul>
    );
  };

  const renderSidebarControls = () => (
    <div className="space-y-3">
      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-amber-700/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Retsept yoki masalliq qidirish..."
          className="w-full pl-9 pr-7 py-2 text-xs rounded-xl border border-amber-200 bg-amber-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 placeholder:text-slate-400 text-slate-800 font-medium"
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold p-1"
          >
            ✕
          </button>
        )}
      </div>

      {/* Filter Categories Horizontal */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {RECIPE_CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                isSelected
                  ? "bg-terracotta-500 text-white shadow-xs"
                  : "bg-amber-100/60 text-amber-900 hover:bg-amber-200/60"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Filter Favorites Only Toggle */}
      <div className="flex items-center justify-between pt-0.5">
        <button
          onClick={() => setFavoritesOnly(!favoritesOnly)}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold transition-colors ${
            favoritesOnly
              ? "bg-amber-200 text-amber-950 ring-1 ring-amber-400"
              : "text-slate-600 hover:bg-amber-50"
          }`}
        >
          <Star
            className={`w-3.5 h-3.5 ${
              favoritesOnly ? "text-amber-600 fill-current" : "text-slate-400"
            }`}
          />
          Favorites Only
        </button>

        <span className="text-[11px] font-bold text-amber-900/70">
          {filteredRecipes.length} {filteredRecipes.length === 1 ? "retsept" : "retseptlar"}
        </span>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden md:flex flex-col w-80 h-screen sticky top-0 bg-warm-50/95 border-r border-amber-100/90 p-5 shadow-soft z-20 flex-shrink-0">
        {/* Brand Header */}
        <div className="flex items-center justify-between mb-4">
          <NavLink to="/" className="flex items-center gap-2.5 text-slate-800 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-terracotta-500 to-amber-500 text-white flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-serif text-xl font-bold text-slate-900 leading-tight">
                Recipe Book
              </h1>
              <p className="text-[11px] text-amber-800/80 font-medium">
                Your Culinary Collection
              </p>
            </div>
          </NavLink>
        </div>

        {/* Add Recipe Button */}
        <button
          onClick={onOpenAddModal}
          className="w-full mb-4 py-2.5 px-4 rounded-2xl bg-gradient-to-r from-terracotta-500 to-terracotta-600 hover:from-terracotta-600 hover:to-terracotta-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm hover:shadow-md transition-all active:scale-98"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Recipe</span>
        </button>

        {/* Filters */}
        <div className="mb-3">{renderSidebarControls()}</div>

        {/* Recipe List */}
        <div className="flex-1 overflow-y-auto pr-1 mt-2">
          {renderRecipeList(false)}
        </div>

        {/* Footer info */}
        <div className="pt-3 border-t border-amber-200/50 flex items-center justify-between text-[11px] text-slate-500 font-medium">
          <span className="flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-600" />
            Ready to cook
          </span>
          <NavLink to="/" className="text-amber-800 hover:underline font-semibold">
            All Collections
          </NavLink>
        </div>
      </aside>

      {/* Pure-React Mobile Drawer (No bootstrap JS dependency) */}
      {isMobileDrawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex animate-fade-in">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileDrawerOpen(false)}
          />

          {/* Slide-out Panel */}
          <div className="relative w-4/5 max-w-xs bg-warm-50 h-full shadow-2xl flex flex-col p-4 z-10 border-r border-amber-200 animate-slide-right overflow-hidden">
            {/* Drawer Header */}
            <div className="flex items-center justify-between pb-3 border-b border-amber-200">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-terracotta-500 to-amber-500 text-white flex items-center justify-center shadow-xs">
                  <ChefHat className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="font-serif text-lg font-bold text-slate-900 leading-tight">
                    Recipe Book
                  </h5>
                  <span className="text-[10px] text-amber-800/80">Retseptlar to&apos;plami</span>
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
                className="w-full py-2.5 px-4 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>+ Yangi retsept qo&apos;shish</span>
              </button>
            </div>

            {/* Search and Filters */}
            <div className="py-2">{renderSidebarControls()}</div>

            {/* Recipe List */}
            <div className="flex-1 overflow-y-auto mt-2 pr-1">
              {renderRecipeList(true)}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;

