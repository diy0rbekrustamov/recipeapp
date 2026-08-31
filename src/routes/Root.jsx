import { useState } from "react";
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import Sidebar from "../Components/Sidebar";
import { ChefHat, Plus, Menu, BookOpen, Star, Search, UtensilsCrossed } from "lucide-react";

const Root = ({
  recipes = [],
  onOpenAddModal,
  handleDeleteRecipe,
  onRequestDeleteRecipe,
  onToggleFavorite,
}) => {
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const onDeleteHandler = onRequestDeleteRecipe || handleDeleteRecipe;
  const favoriteCount = recipes.filter((r) => r.favorite).length;

  return (
    <div className="min-h-screen bg-warm-50 flex flex-col md:flex-row antialiased selection:bg-amber-200 selection:text-amber-950">
      {/* Mobile Top App Bar (Visible on phones/tablets only) */}
      <header className="md:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-amber-200/80 px-4 py-2.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsMobileDrawerOpen(true)}
            className="p-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200/80 transition-colors flex items-center gap-1.5"
            title="Retseptlar ro'yxati"
          >
            <Menu className="w-5 h-5 text-slate-800" />
            <span className="text-xs font-bold text-slate-800 bg-amber-200 px-1.5 py-0.2 rounded-full">
              {recipes.length}
            </span>
          </button>

          <NavLink to="/" className="flex items-center gap-2 text-slate-800">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-terracotta-500 to-amber-500 text-white flex items-center justify-center shadow-xs">
              <ChefHat className="w-4 h-4" />
            </div>
            <span className="font-serif text-base font-bold text-slate-900 tracking-tight">
              Recipe Book
            </span>
          </NavLink>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={onOpenAddModal}
            className="px-3 py-1.5 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white text-xs font-bold shadow-xs transition-all active:scale-95 flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Add</span>
          </button>
        </div>
      </header>

      {/* Sidebar Navigation (Desktop & Mobile Drawer) */}
      <Sidebar
        recipes={recipes}
        onOpenAddModal={onOpenAddModal}
        handleDeleteRecipe={onDeleteHandler}
        onRequestDeleteRecipe={onDeleteHandler}
        onToggleFavorite={onToggleFavorite}
        isMobileDrawerOpen={isMobileDrawerOpen}
        setIsMobileDrawerOpen={setIsMobileDrawerOpen}
      />

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 flex flex-col pb-20 md:pb-0">
        <Outlet context={{ setIsMobileDrawerOpen, onOpenAddModal, onRequestDeleteRecipe: onDeleteHandler }} />
      </main>

      {/* Mobile Bottom Navigation Bar (Fixed for comfortable thumb use on phones) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-amber-200 px-2 py-1.5 shadow-lg flex items-center justify-around">
        {/* Home / Overview */}
        <button
          onClick={() => navigate("/")}
          className={`flex flex-col items-center py-1 px-3 rounded-xl transition-all ${
            location.pathname === "/"
              ? "text-terracotta-600 font-bold"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <BookOpen className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">Asosiy</span>
        </button>

        {/* Recipes Drawer Toggle */}
        <button
          onClick={() => setIsMobileDrawerOpen(true)}
          className={`flex flex-col items-center py-1 px-3 rounded-xl relative transition-all ${
            isMobileDrawerOpen
              ? "text-terracotta-600 font-bold"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <UtensilsCrossed className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">Retseptlar</span>
          {recipes.length > 0 && (
            <span className="absolute top-0.5 right-2 w-4 h-4 rounded-full bg-amber-500 text-white text-[9px] font-bold flex items-center justify-center">
              {recipes.length}
            </span>
          )}
        </button>

        {/* Center Prominent Add Button */}
        <button
          onClick={onOpenAddModal}
          className="flex flex-col items-center justify-center -mt-4 w-12 h-12 rounded-full bg-gradient-to-tr from-terracotta-500 to-amber-500 text-white shadow-md active:scale-95 transition-transform"
          title="Yangi retsept qo'shish"
        >
          <Plus className="w-6 h-6 stroke-[2.5]" />
        </button>

        {/* Search / Drawer */}
        <button
          onClick={() => setIsMobileDrawerOpen(true)}
          className="flex flex-col items-center py-1 px-3 rounded-xl text-slate-500 hover:text-slate-800 transition-all"
        >
          <Search className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">Qidiruv</span>
        </button>

        {/* Favorites shortcut */}
        <button
          onClick={() => {
            const fav = recipes.find((r) => r.favorite);
            if (fav) {
              navigate(`/recipe/${fav.id}`);
            } else {
              setIsMobileDrawerOpen(true);
            }
          }}
          className="flex flex-col items-center py-1 px-3 rounded-xl text-slate-500 hover:text-slate-800 transition-all"
        >
          <Star className="w-5 h-5 mb-0.5 text-amber-500" />
          <span className="text-[10px]">Sevimlilar ({favoriteCount})</span>
        </button>
      </nav>
    </div>
  );
};

export default Root;

