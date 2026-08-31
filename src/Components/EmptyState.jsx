import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChefHat,
  Plus,
  Sparkles,
  Clock,
  Star,
  BookOpen,
  Heart,
  UtensilsCrossed,
  Search,
  Trash2,
} from "lucide-react";
import { PRESET_PHOTOS, RECIPE_CATEGORIES } from "../firebase-config";

const EmptyState = ({ recipes = [], onOpenAddModal, onRequestDeleteRecipe }) => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const favoriteCount = recipes.filter((r) => r.favorite).length;

  const filteredRecipes = useMemo(() => {
    return recipes.filter((recipe) => {
      if (selectedCategory !== "All" && recipe.category !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = recipe.name?.toLowerCase().includes(q);
        const matchesDesc = recipe.description?.toLowerCase().includes(q);
        const matchesCat = recipe.category?.toLowerCase().includes(q);
        return matchesName || matchesDesc || matchesCat;
      }
      return true;
    });
  }, [recipes, selectedCategory, searchQuery]);

  return (
    <div className="flex-1 p-3 sm:p-6 md:p-10 max-w-6xl mx-auto space-y-6 sm:space-y-8 animate-pop">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-500 via-terracotta-500 to-amber-700 text-white p-5 sm:p-8 md:p-12 shadow-soft-lg">
        {/* Decorative background blurbs */}
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute top-0 right-1/4 w-32 h-32 bg-amber-300/20 rounded-full blur-xl pointer-events-none" />

        <div className="relative z-10 max-w-2xl space-y-3 sm:space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-amber-100 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Oshxona Retseptlar Kitobi</span>
          </div>

          <h2 className="font-serif text-2xl sm:text-4xl md:text-5xl font-bold leading-tight tracking-tight">
            Har bir taomni mehr bilan pishiring
          </h2>

          <p className="text-amber-100/90 text-xs sm:text-sm md:text-base leading-relaxed">
            Sevimli oilaviy taomlar, mazali shirinliklar va maxsus retseptlaringizni rasmlari bilan to&apos;plang va qulay tarzda boshqaring.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
            <button
              onClick={onOpenAddModal}
              className="px-5 sm:px-6 py-2.5 sm:py-3 rounded-2xl bg-white text-terracotta-700 hover:bg-amber-50 font-bold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center gap-2"
            >
              <Plus className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.5]" />
              <span>Yangi Retsept Qo&apos;shish</span>
            </button>

            {recipes.length > 0 && (
              <button
                onClick={() => navigate(`/recipe/${recipes[0].id}`)}
                className="px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white font-semibold text-xs sm:text-sm transition-all flex items-center gap-2"
              >
                <BookOpen className="w-4 h-4" />
                <span>{recipes[0].name}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Quick Stats bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-amber-100/80 shadow-soft flex items-center gap-3 sm:gap-4">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center flex-shrink-0">
            <UtensilsCrossed className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-bold text-slate-800 font-display">
              {recipes.length}
            </div>
            <div className="text-[11px] sm:text-xs text-slate-500 font-medium">Barcha Retseptlar</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-amber-100/80 shadow-soft flex items-center gap-3 sm:gap-4">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center flex-shrink-0">
            <Heart className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-bold text-slate-800 font-display">
              {favoriteCount}
            </div>
            <div className="text-[11px] sm:text-xs text-slate-500 font-medium">Sevimli Taomlar</div>
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1 bg-white rounded-2xl p-4 sm:p-5 border border-amber-100/80 shadow-soft flex items-center gap-3 sm:gap-4">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-amber-50 text-terracotta-600 flex items-center justify-center flex-shrink-0">
            <ChefHat className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-bold text-slate-800 font-display">
              100%
            </div>
            <div className="text-[11px] sm:text-xs text-slate-500 font-medium">Tayyorlashga tayyor</div>
          </div>
        </div>
      </div>

      {/* Featured Recipe Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-slate-800">
              Retseptlar To&apos;plami
            </h3>
            <p className="text-xs text-slate-500">
              Masalliqlar va qadam-baqadam pishirish jarayonini ko&apos;rish uchun retseptni tanlang
            </p>
          </div>

          {/* Quick Search */}
          <div className="relative min-w-[200px] sm:w-64">
            <Search className="w-4 h-4 text-amber-700/60 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Qidirish..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-amber-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          {RECIPE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? "bg-terracotta-500 text-white shadow-xs"
                  : "bg-white text-slate-600 hover:bg-amber-100/60 border border-amber-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filteredRecipes.map((recipe) => (
            <div
              key={recipe.id}
              onClick={() => navigate(`/recipe/${recipe.id}`)}
              className="group bg-white rounded-3xl overflow-hidden border border-amber-100/80 shadow-soft hover:shadow-soft-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer flex flex-col active:scale-[0.99]"
            >
              {/* Image Box */}
              <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-amber-100">
                <img
                  src={recipe.photo || PRESET_PHOTOS[0].url}
                  alt={recipe.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => {
                    e.target.src = PRESET_PHOTOS[0].url;
                  }}
                />
                <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-2.5 py-0.5 rounded-full text-xs font-bold text-amber-900 shadow-xs">
                  {recipe.category || "Dinner"}
                </div>
                <div className="absolute top-3 right-3 flex items-center gap-1.5">
                  {recipe.favorite && (
                    <div className="w-7 h-7 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-xs">
                      <Star className="w-3.5 h-3.5 fill-current" />
                    </div>
                  )}
                  {onRequestDeleteRecipe && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRequestDeleteRecipe(recipe);
                      }}
                      className="w-7 h-7 rounded-full bg-white/90 backdrop-blur-md text-slate-400 hover:text-red-600 hover:bg-white flex items-center justify-center shadow-xs transition-colors"
                      title="Retseptni o'chirish"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Body */}
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-2.5">
                <div>
                  <h4 className="font-serif text-base sm:text-lg font-bold text-slate-800 group-hover:text-terracotta-600 transition-colors leading-snug line-clamp-1">
                    {recipe.name}
                  </h4>
                  <p className="text-xs text-slate-600 line-clamp-2 mt-1 leading-relaxed">
                    {recipe.description || "To'liq masalliqlar va pishirish bosqichlarini ko'rish uchun bosing."}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-amber-100 text-xs text-slate-500 font-semibold">
                  <span className="flex items-center gap-1 text-amber-900">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    {recipe.cookTime || recipe.prepTime || "20 min"}
                  </span>
                  <span className="text-terracotta-600 font-bold group-hover:translate-x-1 transition-transform">
                    Ko&apos;rish →
                  </span>
                </div>
              </div>
            </div>
          ))}

          {/* Add Recipe Card */}
          <div
            onClick={onOpenAddModal}
            className="border-2 border-dashed border-amber-300 hover:border-terracotta-400 bg-amber-50/40 hover:bg-amber-50/80 rounded-3xl p-6 sm:p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 min-h-[220px] sm:min-h-[260px] group active:scale-[0.98]"
          >
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white text-terracotta-600 shadow-xs flex items-center justify-center mb-2.5 group-hover:scale-110 transition-transform">
              <Plus className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>
            <h4 className="font-serif text-base sm:text-lg font-bold text-slate-800 group-hover:text-terracotta-600 transition-colors">
              Yangi Retsept Qo&apos;shish
            </h4>
            <p className="text-xs text-slate-500 max-w-xs mt-1">
              Surat yuklang, maxsus masalliqlarni kiriting va o&apos;z pazandalik to&apos;plamingizni boyiting.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmptyState;

