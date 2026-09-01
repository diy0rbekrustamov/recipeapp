import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ChefHat,
  Clock,
  Flame,
  Users,
  Star,
  Printer,
  Edit3,
  Trash2,
  Check,
  Plus,
  Copy,
  Sparkles,
  Lightbulb,
  ArrowLeft,
  Timer,
} from "lucide-react";
import confetti from "canvas-confetti";
import { toast } from "react-toastify";
import KitchenTimer from "./KitchenTimer";
import { PRESET_PHOTOS } from "../firebase-config";

// Smart helper to scale ingredient quantities numerically
const scaleIngredientString = (ingredientStr, baseServings = 4, targetServings = 4) => {
  if (!ingredientStr || typeof ingredientStr !== "string") return "";
  if (baseServings === targetServings || baseServings <= 0) return ingredientStr;

  const ratio = targetServings / baseServings;

  return ingredientStr.replace(
    /^(\d+(?:[.,]\d+)?|\d+\/\d+|\d+\s+\d+\/\d+)/,
    (match) => {
      let numericValue = 0;
      if (match.includes("/")) {
        const parts = match.trim().split(" ");
        if (parts.length === 2) {
          const whole = parseFloat(parts[0]);
          const fracParts = parts[1].split("/");
          numericValue = whole + parseFloat(fracParts[0]) / parseFloat(fracParts[1]);
        } else {
          const fracParts = match.split("/");
          numericValue = parseFloat(fracParts[0]) / parseFloat(fracParts[1]);
        }
      } else {
        numericValue = parseFloat(match.replace(",", "."));
      }

      if (isNaN(numericValue) || numericValue <= 0) return match;

      const scaled = numericValue * ratio;
      if (Number.isInteger(scaled)) {
        return scaled.toString();
      }
      return scaled.toFixed(1).replace(/\.0$/, "");
    }
  );
};

const Content = ({
  recipes = [],
  saveRecipe = () => {},
  deleteRecipe = () => {},
  onRequestDeleteRecipe = () => {},
  onOpenEditModal = () => {},
}) => {
  const { id } = useParams();
  const navigate = useNavigate();

  const onDeleteAction = onRequestDeleteRecipe || deleteRecipe;
  const currentRecipe = recipes.find((r) => String(r.id) === String(id));

  const [currentServings, setCurrentServings] = useState(4);
  const [checkedIngredients, setCheckedIngredients] = useState({});
  const [completedSteps, setCompletedSteps] = useState({});
  const [isAddingIngredient, setIsAddingIngredient] = useState(false);
  const [newIngredientInput, setNewIngredientInput] = useState("");
  const [showTimer, setShowTimer] = useState(false);
  const [timerMinutes, setTimerMinutes] = useState(5);

  // Sync state when active recipe changes
  useEffect(() => {
    if (currentRecipe) {
      setCurrentServings(currentRecipe.servings || 4);
      setCheckedIngredients({});
      setCompletedSteps({});
      setShowTimer(false);
    }
  }, [id, currentRecipe]);

  const toggleIngredientCheck = (index) => {
    setCheckedIngredients((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const toggleStepComplete = (index) => {
    const nextStatus = !completedSteps[index];
    setCompletedSteps((prev) => ({
      ...prev,
      [index]: nextStatus,
    }));

    if (nextStatus) {
      const totalSteps = currentRecipe?.steps?.length || 0;
      const willBeCompletedCount =
        Object.values(completedSteps).filter(Boolean).length + 1;

      if (willBeCompletedCount === totalSteps && totalSteps > 0) {
        triggerCelebration();
      }
    }
  };

  const triggerCelebration = () => {
    try {
      confetti({
        particleCount: 100,
        spread: 75,
        origin: { y: 0.6 },
        colors: ["#d85f43", "#c59a63", "#10b981", "#3b82f6", "#ec4899"],
      });
      toast.success("Dish is ready! Bon appétit! 🍽️✨");
    } catch (e) {
      console.warn("Confetti error", e);
    }
  };

  const handleFavoriteToggle = () => {
    if (!currentRecipe) return;
    const nextStatus = !currentRecipe.favorite;
    saveRecipe({ ...currentRecipe, favorite: nextStatus });
    toast.info(nextStatus ? "Added to favorites! ⭐" : "Removed from favorites");
  };

  const handleDelete = () => {
    if (!currentRecipe) return;
    if (onDeleteAction) {
      onDeleteAction(currentRecipe);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopyIngredients = () => {
    if (!currentRecipe || !currentRecipe.ingredients) return;
    const text = currentRecipe.ingredients
      .map(
        (ing, i) =>
          `${i + 1}. ${scaleIngredientString(
            typeof ing === "string" ? ing : ing.name,
            currentRecipe.servings || 4,
            currentServings
          )}`
      )
      .join("\n");
    navigator.clipboard.writeText(
      `🛒 Ingredients: ${currentRecipe.name} (${currentServings} Servings):\n\n${text}`
    );
    toast.success("Ingredients copied to clipboard! 📋");
  };

  const handleAddIngredientSubmit = (e) => {
    e.preventDefault();
    if (!newIngredientInput.trim() || !currentRecipe) return;
    const currentList = Array.isArray(currentRecipe.ingredients)
      ? currentRecipe.ingredients
      : [];
    const updatedIngredients = [...currentList, newIngredientInput.trim()];
    saveRecipe({ ...currentRecipe, ingredients: updatedIngredients });
    setNewIngredientInput("");
    setIsAddingIngredient(false);
    toast.success("Ingredient added!");
  };

  const handleRemoveSingleIngredient = (indexToRemove) => {
    if (!currentRecipe) return;
    const currentList = Array.isArray(currentRecipe.ingredients)
      ? currentRecipe.ingredients
      : [];
    const updatedIngredients = currentList.filter(
      (_, idx) => idx !== indexToRemove
    );
    saveRecipe({ ...currentRecipe, ingredients: updatedIngredients });
    toast.info("Ingredient removed");
  };

  if (!currentRecipe) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 min-h-[70vh] text-center">
        <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-800 flex items-center justify-center mb-4">
          <ChefHat className="w-8 h-8" />
        </div>
        <h3 className="font-serif text-2xl font-bold text-slate-800 mb-2">
          Recipe Not Found
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 max-w-sm mb-6">
          This recipe might have been deleted or moved. Pick another recipe from your collection!
        </p>
        <button
          onClick={() => navigate("/")}
          className="px-6 py-2.5 rounded-xl bg-terracotta-500 text-white font-bold text-xs sm:text-sm shadow-xs hover:bg-terracotta-600 transition-all min-h-[44px]"
        >
          Return to Recipe Book
        </button>
      </div>
    );
  }

  const baseServings = currentRecipe.servings || 4;
  const ingredientsList = Array.isArray(currentRecipe.ingredients)
    ? currentRecipe.ingredients
    : [];
  const stepsList = Array.isArray(currentRecipe.steps) ? currentRecipe.steps : [];
  const totalSteps = stepsList.length;
  const completedStepsCount = Object.values(completedSteps).filter(Boolean).length;
  const stepsProgress =
    totalSteps > 0 ? Math.round((completedStepsCount / totalSteps) * 100) : 0;

  return (
    <div className="flex-1 pb-16 pt-2 sm:pt-4 px-3 sm:px-6 md:px-8 max-w-5xl mx-auto space-y-4 sm:space-y-6 animate-pop w-full overflow-x-hidden">
      {/* Top Navigation & Action Bar */}
      <div className="flex items-center justify-between no-print bg-white/95 backdrop-blur-md p-2 sm:p-3 rounded-2xl border border-amber-100 shadow-soft sticky top-14 md:top-3 z-20 gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="p-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-slate-700 transition-colors flex items-center gap-1 flex-shrink-0 min-h-[40px]"
            title="Back to Home"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-xs font-bold hidden sm:inline">Back</span>
          </button>

          <span className="font-serif text-xs sm:text-base font-bold text-slate-800 truncate">
            {currentRecipe.name}
          </span>
        </div>

        <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
          {/* Favorite Toggle */}
          <button
            onClick={handleFavoriteToggle}
            className={`p-2 sm:px-3 sm:py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 min-h-[40px] ${
              currentRecipe.favorite
                ? "bg-amber-100 text-amber-900 ring-1 ring-amber-400"
                : "bg-slate-50 text-slate-600 hover:bg-amber-50"
            }`}
            title="Toggle favorite"
          >
            <Star
              className={`w-4 h-4 ${
                currentRecipe.favorite
                  ? "text-amber-500 fill-current"
                  : "text-slate-400"
              }`}
            />
            <span className="hidden md:inline">
              {currentRecipe.favorite ? "Favorited" : "Favorite"}
            </span>
          </button>

          {/* Kitchen Timer Button */}
          <button
            onClick={() => setShowTimer(!showTimer)}
            className={`p-2 sm:px-3 sm:py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 min-h-[40px] ${
              showTimer
                ? "bg-terracotta-500 text-white shadow-xs"
                : "bg-slate-50 text-slate-600 hover:bg-amber-50"
            }`}
            title="Kitchen Timer"
          >
            <Timer className="w-4 h-4" />
            <span className="hidden sm:inline">Timer</span>
          </button>

          {/* Print Button */}
          <button
            onClick={handlePrint}
            className="p-2 sm:px-3 sm:py-2 rounded-xl bg-slate-50 text-slate-600 hover:bg-amber-50 hover:text-slate-800 text-xs font-bold transition-all flex items-center gap-1.5 min-h-[40px]"
            title="Print Recipe"
          >
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline">Print</span>
          </button>

          {/* Edit Recipe Button */}
          <button
            onClick={() => onOpenEditModal(currentRecipe)}
            className="p-2 sm:px-3 sm:py-2 rounded-xl bg-amber-100 text-amber-900 hover:bg-amber-200 text-xs font-bold transition-all flex items-center gap-1.5 min-h-[40px]"
            title="Edit Recipe"
          >
            <Edit3 className="w-4 h-4" />
            <span className="hidden sm:inline">Edit</span>
          </button>

          {/* Delete Button */}
          <button
            onClick={handleDelete}
            className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors min-h-[40px] flex items-center justify-center"
            title="Delete Recipe"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Floating/Inline Kitchen Timer */}
      {showTimer && (
        <KitchenTimer
          initialMinutes={timerMinutes}
          onClose={() => setShowTimer(false)}
          title={`Timer: ${currentRecipe.name}`}
        />
      )}

      {/* Hero Recipe Card */}
      <div className="bg-white rounded-3xl overflow-hidden border border-amber-100 shadow-soft recipe-card-print">
        {/* Cover Photo */}
        <div className="relative h-52 sm:h-80 md:h-96 w-full overflow-hidden bg-amber-100">
          <img
            src={currentRecipe.photo || PRESET_PHOTOS[0].url}
            alt={currentRecipe.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src = PRESET_PHOTOS[0].url;
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent flex flex-col justify-end p-4 sm:p-8 text-white">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-2 sm:mb-3">
              <span className="px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-terracotta-500 text-white text-[11px] sm:text-xs font-bold shadow-xs">
                {currentRecipe.category || "Dinner"}
              </span>
              <span className="px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-[11px] sm:text-xs font-semibold">
                {currentRecipe.difficulty || "Easy"}
              </span>
              {Array.isArray(currentRecipe.dietary) &&
                currentRecipe.dietary.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 sm:px-2.5 py-0.5 rounded-full bg-black/40 backdrop-blur-md text-amber-200 text-[10px] sm:text-xs font-medium"
                  >
                    {tag}
                  </span>
                ))}
            </div>

            <h1 className="font-serif text-xl sm:text-3xl md:text-5xl font-bold tracking-tight text-white leading-tight">
              {currentRecipe.name}
            </h1>
          </div>
        </div>

        {/* Recipe Meta Pill Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 p-4 sm:p-6 bg-gradient-to-r from-warm-50 via-amber-50/40 to-warm-50 border-b border-amber-100 text-slate-700">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center flex-shrink-0">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <div className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Prep Time
              </div>
              <div className="text-xs sm:text-sm font-bold text-slate-800">
                {currentRecipe.prepTime || "15 min"}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-orange-100 text-orange-700 flex items-center justify-center flex-shrink-0">
              <Flame className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <div className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Cook Time
              </div>
              <div className="text-xs sm:text-sm font-bold text-slate-800">
                {currentRecipe.cookTime || "20 min"}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
              <Users className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <div className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Servings
              </div>
              <div className="text-xs sm:text-sm font-bold text-slate-800">
                {currentServings} {currentServings === 1 ? "serving" : "servings"}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-amber-50 text-terracotta-600 flex items-center justify-center flex-shrink-0">
              <ChefHat className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <div className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Difficulty
              </div>
              <div className="text-xs sm:text-sm font-bold text-slate-800">
                {currentRecipe.difficulty || "Easy"}
              </div>
            </div>
          </div>
        </div>

        {/* Recipe Story / Description */}
        {currentRecipe.description && (
          <div className="p-4 sm:p-6 md:p-8 border-b border-amber-100/70 bg-white">
            <p className="text-xs sm:text-sm md:text-base text-slate-700 leading-relaxed italic font-serif">
              &ldquo;{currentRecipe.description}&rdquo;
            </p>
          </div>
        )}

        {/* Chef's Secret Tip */}
        {currentRecipe.tips && (
          <div className="mx-4 sm:mx-8 my-4 sm:my-6 p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50/60 border border-amber-200/80 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-200/80 text-amber-900 flex items-center justify-center flex-shrink-0 mt-0.5">
              <Lightbulb className="w-4 h-4" />
            </div>
            <div>
              <h5 className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-amber-900">
                Chef&apos;s Secret Tip
              </h5>
              <p className="text-xs sm:text-sm text-amber-950/90 mt-0.5 leading-relaxed">
                {currentRecipe.tips}
              </p>
            </div>
          </div>
        )}

        {/* Main Content Grid: Ingredients & Steps */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 p-4 sm:p-6 md:p-8">
          {/* LEFT: INGREDIENTS LIST */}
          <div className="lg:col-span-5 space-y-4 sm:space-y-5">
            <div className="flex items-center justify-between pb-2.5 sm:pb-3 border-b border-amber-200">
              <h3 className="font-serif text-lg sm:text-xl font-bold text-slate-800 flex items-center gap-2">
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-terracotta-500" />
                Ingredients
              </h3>

              {/* Servings Scaler */}
              <div className="flex items-center gap-1.5 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200 text-xs font-bold text-slate-700 no-print">
                <button
                  onClick={() => setCurrentServings(Math.max(1, currentServings - 1))}
                  className="w-6 h-6 rounded-lg bg-white shadow-xs hover:bg-amber-100 flex items-center justify-center text-slate-800 active:scale-90 transition-transform font-bold text-sm"
                  title="Decrease servings"
                >
                  -
                </button>
                <span className="px-1.5">{currentServings} serv</span>
                <button
                  onClick={() => setCurrentServings(currentServings + 1)}
                  className="w-6 h-6 rounded-lg bg-white shadow-xs hover:bg-amber-100 flex items-center justify-center text-slate-800 active:scale-90 transition-transform font-bold text-sm"
                  title="Increase servings"
                >
                  +
                </button>
              </div>
            </div>

            {/* Interactive Ingredients Checklist */}
            <div className="space-y-2">
              {ingredientsList.map((ingredient, idx) => {
                const text =
                  typeof ingredient === "string" ? ingredient : ingredient.name;
                const scaledText = scaleIngredientString(
                  text,
                  baseServings,
                  currentServings
                );
                const isChecked = checkedIngredients[idx];

                return (
                  <div
                    key={idx}
                    onClick={() => toggleIngredientCheck(idx)}
                    className={`group flex items-start justify-between gap-3 p-3 rounded-2xl border transition-all cursor-pointer select-none active:scale-[0.99] ${
                      isChecked
                        ? "bg-amber-50/50 border-amber-200/50 text-slate-400"
                        : "bg-warm-50/70 hover:bg-amber-50/80 border-amber-100 text-slate-800"
                    }`}
                  >
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div
                        className={`w-5 h-5 rounded-lg border mt-0.5 flex items-center justify-center transition-colors flex-shrink-0 ${
                          isChecked
                            ? "bg-emerald-500 border-emerald-500 text-white"
                            : "border-amber-300 bg-white group-hover:border-amber-400"
                        }`}
                      >
                        {isChecked && (
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        )}
                      </div>
                      <span
                        className={`text-xs sm:text-sm font-medium leading-tight ${
                          isChecked
                            ? "line-through text-slate-400"
                            : "text-slate-800"
                        }`}
                      >
                        {scaledText}
                      </span>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveSingleIngredient(idx);
                      }}
                      className="opacity-70 sm:opacity-0 sm:group-hover:opacity-100 p-1 text-slate-300 hover:text-red-500 rounded transition-all no-print"
                      title="Remove ingredient"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Quick Add Ingredient Input */}
            <div className="no-print pt-2">
              {isAddingIngredient ? (
                <form
                  onSubmit={handleAddIngredientSubmit}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    value={newIngredientInput}
                    onChange={(e) => setNewIngredientInput(e.target.value)}
                    placeholder="e.g. 1 tbsp extra virgin olive oil"
                    className="flex-1 px-3 py-2 text-xs rounded-xl border border-amber-200 bg-white focus:outline-hidden focus:ring-2 focus:ring-amber-500 min-h-[40px]"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="px-3 py-2 rounded-xl bg-terracotta-500 text-white text-xs font-bold hover:bg-terracotta-600 transition-colors min-h-[40px]"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddingIngredient(false)}
                    className="px-2 py-2 rounded-xl text-slate-500 text-xs font-medium hover:bg-slate-100 min-h-[40px]"
                  >
                    Cancel
                  </button>
                </form>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={() => setIsAddingIngredient(true)}
                    className="flex-1 py-2.5 rounded-xl border border-dashed border-amber-300 text-amber-800 hover:bg-amber-50/80 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors active:scale-95 min-h-[40px]"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Ingredient
                  </button>
                  <button
                    onClick={handleCopyIngredients}
                    className="px-3 py-2.5 rounded-xl bg-amber-100/70 hover:bg-amber-200 text-amber-900 text-xs font-bold flex items-center gap-1 transition-colors active:scale-95 min-h-[40px]"
                    title="Copy Ingredients List"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: STEP-BY-STEP INSTRUCTIONS */}
          <div className="lg:col-span-7 space-y-4 sm:space-y-6">
            <div className="flex items-center justify-between pb-2.5 sm:pb-3 border-b border-amber-200">
              <div>
                <h3 className="font-serif text-lg sm:text-xl font-bold text-slate-800 flex items-center gap-2">
                  <ChefHat className="w-4 h-4 sm:w-5 sm:h-5 text-terracotta-500" />
                  Cooking Steps
                </h3>
              </div>

              {/* Step Progress */}
              {totalSteps > 0 && (
                <div className="text-right">
                  <div className="text-xs font-bold text-slate-700">
                    {completedStepsCount} / {totalSteps} Steps
                  </div>
                  <div className="w-20 sm:w-24 bg-amber-100 h-1.5 rounded-full mt-1 overflow-hidden">
                    <div
                      className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                      style={{ width: `${stepsProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Steps List */}
            <div className="space-y-3 sm:space-y-4">
              {stepsList.map((step, idx) => {
                const isStepObject = typeof step === "object" && step !== null;
                const title = isStepObject ? step.title : `Step ${idx + 1}`;
                const instruction = isStepObject ? step.instruction : step;
                const stepTimer = isStepObject ? step.timerMinutes : 0;
                const isDone = completedSteps[idx];

                return (
                  <div
                    key={idx}
                    onClick={() => toggleStepComplete(idx)}
                    className={`p-4 sm:p-5 rounded-3xl border transition-all cursor-pointer active:scale-[0.99] ${
                      isDone
                        ? "bg-emerald-50/40 border-emerald-200/60"
                        : "bg-white hover:bg-amber-50/30 border-amber-100 shadow-xs"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2.5 sm:gap-3">
                        <div
                          className={`w-6 h-6 sm:w-7 sm:h-7 rounded-xl font-bold text-xs flex items-center justify-center transition-colors flex-shrink-0 ${
                            isDone
                              ? "bg-emerald-500 text-white"
                              : "bg-amber-100 text-amber-900"
                          }`}
                        >
                          {isDone ? (
                            <Check className="w-4 h-4 stroke-[3]" />
                          ) : (
                            idx + 1
                          )}
                        </div>
                        <h4
                          className={`font-serif text-sm sm:text-base font-bold ${
                            isDone
                              ? "text-emerald-900 line-through"
                              : "text-slate-800"
                          }`}
                        >
                          {title || `Step ${idx + 1}`}
                        </h4>
                      </div>

                      {/* Step Timer Trigger */}
                      {stepTimer > 0 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setTimerMinutes(stepTimer);
                            setShowTimer(true);
                            toast.info(
                              `Started ${stepTimer}-minute kitchen timer! ⏱️`
                            );
                          }}
                          className="no-print inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-100/80 hover:bg-amber-200 text-amber-900 text-xs font-bold transition-colors min-h-[32px]"
                        >
                          <Timer className="w-3.5 h-3.5" />
                          <span>{stepTimer}m Timer</span>
                        </button>
                      )}
                    </div>

                    <p
                      className={`text-xs sm:text-sm leading-relaxed pl-8 sm:pl-10 ${
                        isDone ? "text-slate-400" : "text-slate-700"
                      }`}
                    >
                      {instruction}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Finished Cooking Celebration Banner */}
            <div className="no-print p-4 sm:p-6 rounded-3xl bg-gradient-to-r from-amber-100 via-orange-100 to-amber-100 border border-amber-200 text-center space-y-2.5 sm:space-y-3">
              <h4 className="font-serif text-lg sm:text-xl font-bold text-amber-950">
                Did you finish cooking?
              </h4>
              <p className="text-xs text-amber-900/80 max-w-md mx-auto">
                Celebrate your delicious culinary achievement or share/print this recipe card with loved ones!
              </p>
              <div className="flex justify-center gap-2 sm:gap-3 pt-1">
                <button
                  onClick={triggerCelebration}
                  className="px-4 sm:px-5 py-2.5 rounded-2xl bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold text-xs shadow-md transition-all active:scale-95 flex items-center gap-1.5 min-h-[44px]"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>I Cooked This Today! 🎉</span>
                </button>
                <button
                  onClick={handlePrint}
                  className="px-3.5 sm:px-4 py-2.5 rounded-2xl bg-white hover:bg-amber-50 text-amber-900 font-bold text-xs border border-amber-200 transition-all flex items-center gap-1.5 min-h-[44px]"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Recipe</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Content;
