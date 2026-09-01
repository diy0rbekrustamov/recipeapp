import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ChefHat,
  Plus,
  Sparkles,
  Clock,
  Star,
  Users,
  Search,
  BookOpen,
  ArrowRight,
  Trash2,
} from "lucide-react";
import { PRESET_PHOTOS, RECIPE_CATEGORIES } from "../firebase-config";

const EmptyState = ({
  recipes = [],
  onOpenAddModal = () => {},
  onToggleFavorite = () => {},
  onRequestDeleteRecipe = () => {},
}) => {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  const favoriteCount = recipes.filter((r) => r.favorite).length;
  const featuredRecipe = recipes.find((r) => r.favorite) || recipes[0];

  const filteredRecipes = recipes.filter((r) => {
    if (activeCategory !== "All" && r.category !== activeCategory) {
      return false;
    }
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchName = r.name?.toLowerCase().includes(q);
      const matchDesc = r.description?.toLowerCase().includes(q);
      const matchCategory = r.category?.toLowerCase().includes(q);
      const matchIng = Array.isArray(r.ingredients)
        ? r.ingredients.some((ing) =>
            (typeof ing === "string" ? ing : ing.name || "").toLowerCase().includes(q)
          )
        : false;
      return matchName || matchDesc || matchCategory || matchIng;
    }
    return true;
  });

  return (
    <div className="flex-1 p-3.5 sm:p-6 md:p-8 max-w-6xl mx-auto space-y-6 sm:space-y-8 animate-pop w-full overflow-x-hidden">
      {/* Hero Welcome Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-amber-900 via-stone-900 to-amber-950 text-white p-5 sm:p-8 md:p-10 shadow-xl border border-amber-800/40">
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-orange-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 max-w-2xl space-y-3 sm:space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-bold backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Kitchen Recipe Book</span>
          </div>

          <h2 className="font-serif text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight text-amber-50 leading-tight">
            Cook every dish with love &amp; passion.
          </h2>

          <p className="text-xs sm:text-sm md:text-base text-amber-100/80 leading-relaxed font-normal">
            Organize your favorite family meals, artisan bakes, and secret recipes with vibrant photos, ingredient checklists, and step-by-step guides.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-2">
            <button
              onClick={onOpenAddModal}
              className="px-4 sm:px-6 py-2.5 sm:py-3 rounded-2xl bg-terracotta-500 hover:bg-terracotta-600 active:scale-95 text-white font-bold text-xs sm:text-sm shadow-lg shadow-terracotta-600/30 transition-all flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Recipe</span>
            </button>

            {featuredRecipe && (
              <Link
                to={`/recipe/${featuredRecipe.id}`}
                className="px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 text-amber-100 font-bold text-xs sm:text-sm border border-white/20 backdrop-blur-xs transition-all flex items-center gap-2"
              >
                <BookOpen className="w-4 h-4" />
                <span className="truncate max-w-[140px] sm:max-w-none">
                  Open {featuredRecipe.name}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>

        {/* Quick Stats Pill */}
        <div className="mt-6 pt-5 border-t border-white/10 grid grid-cols-3 gap-2 sm:gap-4 text-center sm:text-left sm:flex sm:items-center sm:gap-8">
          <div>
            <div className="text-lg sm:text-2xl font-bold font-serif text-amber-300">
              {recipes.length}
            </div>
            <div className="text-[10px] sm:text-xs text-amber-200/70 font-medium">
              Total Recipes
            </div>
          </div>
          <div>
            <div className="text-lg sm:text-2xl font-bold font-serif text-amber-300">
              {favoriteCount}
            </div>
            <div className="text-[10px] sm:text-xs text-amber-200/70 font-medium">
              Favorites
            </div>
          </div>
          <div>
            <div className="text-lg sm:text-2xl font-bold font-serif text-amber-300">
              100%
            </div>
            <div className="text-[10px] sm:text-xs text-amber-200/70 font-medium">
              Ready to Cook
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Explore Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-slate-800 flex items-center gap-2">
              <ChefHat className="w-5 h-5 text-terracotta-500" />
              Recipe Collection
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Select any recipe to view ingredients, measurements, and cooking instructions
            </p>
          </div>

          {/* Search bar */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search recipes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-amber-200/80 rounded-xl text-xs placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400 transition-all shadow-xs"
            />
          </div>
        </div>

        {/* Category Pill Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none no-scrollbar">
          {RECIPE_CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  isSelected
                    ? "bg-amber-900 text-white shadow-xs"
                    : "bg-white text-slate-600 hover:bg-amber-50 border border-amber-100"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Recipe Cards Grid */}
        {filteredRecipes.length === 0 ? (
          <div className="text-center py-12 px-4 bg-white rounded-3xl border border-dashed border-amber-200">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto mb-3">
              <BookOpen className="w-6 h-6" />
            </div>
            <h4 className="font-serif text-lg font-bold text-slate-800">
              No recipes found
            </h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-4">
              {searchTerm || activeCategory !== "All"
                ? "No recipes matched your search or category filter. Try clearing filters or creating a new recipe!"
                : "Your recipe book is currently empty. Start building your delicious collection now!"}
            </p>
            <button
              onClick={onOpenAddModal}
              className="px-5 py-2.5 rounded-xl bg-terracotta-500 text-white text-xs font-bold hover:bg-terracotta-600 transition-colors shadow-xs inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Create First Recipe</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredRecipes.map((recipe) => (
              <div
                key={recipe.id}
                className="group relative bg-white rounded-3xl overflow-hidden border border-amber-100/90 shadow-soft hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                {/* Photo Thumbnail */}
                <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-amber-100">
                  <img
                    src={recipe.photo || PRESET_PHOTOS[0].url}
                    alt={recipe.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      e.target.src = PRESET_PHOTOS[0].url;
                    }}
                  />

                  {/* Category & Difficulty Badges */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-terracotta-500 text-white text-[11px] font-bold shadow-xs">
                      {recipe.category || "Dinner"}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-black/40 backdrop-blur-md text-white text-[10px] font-semibold">
                      {recipe.difficulty || "Easy"}
                    </span>
                  </div>

                  {/* Favorite Toggle Button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onToggleFavorite(recipe.id);
                    }}
                    className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all ${
                      recipe.favorite
                        ? "bg-amber-500 text-white shadow-xs"
                        : "bg-white/80 hover:bg-white text-slate-600"
                    }`}
                    title={recipe.favorite ? "Favorited" : "Add to favorites"}
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${
                        recipe.favorite ? "fill-current" : ""
                      }`}
                    />
                  </button>

                  {/* Quick Delete button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onRequestDeleteRecipe(recipe);
                    }}
                    className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-black/40 hover:bg-red-600 text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all"
                    title="Delete recipe"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Card Body */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="font-serif text-base sm:text-lg font-bold text-slate-800 group-hover:text-terracotta-600 transition-colors line-clamp-1">
                      {recipe.name}
                    </h4>

                    {recipe.description && (
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                        {recipe.description}
                      </p>
                    )}
                  </div>

                  {/* Meta Details & Link */}
                  <div className="pt-3 mt-3 border-t border-amber-100/70 flex items-center justify-between text-xs text-slate-500">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1 font-medium">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        {recipe.cookTime || recipe.prepTime || "20 min"}
                      </span>
                      <span className="flex items-center gap-1 font-medium">
                        <Users className="w-3.5 h-3.5 text-amber-600" />
                        {recipe.servings || 4} serv
                      </span>
                    </div>

                    <Link
                      to={`/recipe/${recipe.id}`}
                      className="text-xs font-bold text-terracotta-600 hover:text-terracotta-700 flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform"
                    >
                      <span>View</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}

            {/* Quick Add Card Placeholder */}
            <div
              onClick={onOpenAddModal}
              className="bg-amber-50/40 hover:bg-amber-50 rounded-3xl border-2 border-dashed border-amber-200 hover:border-amber-300 p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 group min-h-[260px]"
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-900 group-hover:scale-110 flex items-center justify-center mb-3 transition-transform shadow-xs">
                <Plus className="w-6 h-6" />
              </div>
              <h4 className="font-serif text-base font-bold text-slate-800 group-hover:text-terracotta-600">
                Add a New Recipe
              </h4>
              <p className="text-xs text-slate-500 max-w-xs mt-1">
                Upload photos, specify ingredients, and expand your cookbook collection.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmptyState;
