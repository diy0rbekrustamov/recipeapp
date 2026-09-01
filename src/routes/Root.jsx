import { useState } from "react";
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  Menu,
  Plus,
  ChefHat,
  Home,
  BookOpen,
  Star,
  LogOut,
  Search,
} from "lucide-react";
import Sidebar from "../Components/Sidebar";

const Root = ({
  recipes = [],
  currentUser = null,
  onLogout = () => {},
  onOpenAddModal = () => {},
  handleDeleteRecipe = () => {},
  onRequestDeleteRecipe = () => {},
}) => {
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const favoriteCount = recipes.filter((r) => r.favorite).length;

  return (
    <div className="min-h-screen bg-warm-50/50 flex flex-col md:flex-row text-slate-800 antialiased font-sans selection:bg-amber-200 selection:text-amber-950 max-w-full overflow-x-hidden">
      {/* Mobile Top App Bar */}
      <header className="md:hidden flex items-center justify-between px-3.5 py-2.5 bg-white/95 backdrop-blur-md border-b border-amber-100 sticky top-0 z-30 shadow-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsMobileDrawerOpen(true)}
            className="p-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-slate-700 transition-colors flex items-center justify-center min-w-[40px] min-h-[40px]"
            aria-label="Open navigation drawer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <NavLink to="/" className="flex items-center gap-1.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-terracotta-500 to-amber-500 text-white flex items-center justify-center shadow-xs">
              <ChefHat className="w-4 h-4" />
            </div>
            <span className="font-serif text-base font-bold text-slate-900">
              Recipe Book
            </span>
          </NavLink>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenAddModal}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 active:scale-95 text-white font-bold text-xs shadow-xs transition-transform min-h-[38px]"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors min-w-[38px] min-h-[38px] flex items-center justify-center"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Sidebar Component (Desktop persistent + Mobile slide-out drawer) */}
      <Sidebar
        recipes={recipes}
        currentUser={currentUser}
        onLogout={onLogout}
        onOpenAddModal={onOpenAddModal}
        handleDeleteRecipe={handleDeleteRecipe}
        onRequestDeleteRecipe={onRequestDeleteRecipe}
        isMobileDrawerOpen={isMobileDrawerOpen}
        setIsMobileDrawerOpen={setIsMobileDrawerOpen}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 pb-20 md:pb-8 overflow-y-auto max-w-full">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-amber-100 py-1.5 px-3 flex items-center justify-around z-30 shadow-lg">
        <button
          onClick={() => navigate("/")}
          className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl transition-colors min-w-[56px] min-h-[44px] justify-center ${
            location.pathname === "/"
              ? "text-terracotta-600 font-bold"
              : "text-slate-500 hover:text-slate-800"
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px]">Home</span>
        </button>

        <button
          onClick={() => setIsMobileDrawerOpen(true)}
          className="flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl text-slate-500 hover:text-slate-800 transition-colors min-w-[56px] min-h-[44px] justify-center"
        >
          <BookOpen className="w-5 h-5" />
          <span className="text-[10px]">Recipes ({recipes.length})</span>
        </button>

        <button
          onClick={() => setIsMobileDrawerOpen(true)}
          className="flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl text-slate-500 hover:text-slate-800 transition-colors min-w-[56px] min-h-[44px] justify-center"
        >
          <Search className="w-5 h-5" />
          <span className="text-[10px]">Search</span>
        </button>

        <button
          onClick={() => {
            setIsMobileDrawerOpen(true);
          }}
          className="flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl text-slate-500 hover:text-slate-800 transition-colors min-w-[56px] min-h-[44px] justify-center"
        >
          <Star className="w-5 h-5 text-amber-500" />
          <span className="text-[10px]">Favorites ({favoriteCount})</span>
        </button>
      </nav>
    </div>
  );
};

export default Root;
