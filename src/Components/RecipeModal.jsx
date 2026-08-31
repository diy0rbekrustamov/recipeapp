import { useState, useEffect, useRef } from "react";
import {
  X,
  Upload,
  Image as ImageIcon,
  Plus,
  Trash2,
  Clock,
  Users,
  Sparkles,
  ChefHat,
  Tag,
  Lightbulb,
  Check,
  Flame,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { PRESET_PHOTOS, RECIPE_CATEGORIES, fileToBase64 } from "../firebase-config";
import { toast } from "react-toastify";

const DIETARY_OPTIONS = [
  "Vegetarian",
  "Vegan",
  "Gluten-Free",
  "Dairy-Free",
  "Nut-Free",
  "Low Carb",
  "Quick & Easy",
  "Comfort Food",
  "Baking",
  "Healthy",
  "Sweet",
  "Spicy",
];

const RecipeModal = ({ isOpen, onClose, onSave, recipeToEdit = null }) => {
  const [activeTab, setActiveTab] = useState("details"); // 'details' | 'photo' | 'ingredients' | 'steps'
  const [photoSourceType, setPhotoSourceType] = useState("preset"); // 'upload' | 'preset' | 'url'
  
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState(PRESET_PHOTOS[0].url);
  const [category, setCategory] = useState("Dinner");
  const [prepTime, setPrepTime] = useState("15 min");
  const [cookTime, setCookTime] = useState("20 min");
  const [servings, setServings] = useState(4);
  const [difficulty, setDifficulty] = useState("Easy");
  const [dietary, setDietary] = useState(["Comfort Food"]);
  const [ingredients, setIngredients] = useState(["2 cups all-purpose flour", "1 cup warm water", "1 tsp salt"]);
  const [steps, setSteps] = useState([
    { title: "Preparation", instruction: "Wash and prepare all fresh ingredients.", timerMinutes: 5 },
    { title: "Cooking", instruction: "Cook on medium heat until fragrant and golden brown.", timerMinutes: 15 },
  ]);
  const [tips, setTips] = useState("For best flavor, let the dish rest for 5 minutes before serving.");
  const [isUploading, setIsUploading] = useState(false);
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (recipeToEdit) {
      setName(recipeToEdit.name || "");
      setDescription(recipeToEdit.description || "");
      setPhoto(recipeToEdit.photo || PRESET_PHOTOS[0].url);
      setCategory(recipeToEdit.category || "Dinner");
      setPrepTime(recipeToEdit.prepTime || "15 min");
      setCookTime(recipeToEdit.cookTime || "20 min");
      setServings(recipeToEdit.servings || 4);
      setDifficulty(recipeToEdit.difficulty || "Easy");
      setDietary(recipeToEdit.dietary || []);
      setIngredients(
        Array.isArray(recipeToEdit.ingredients) && recipeToEdit.ingredients.length > 0
          ? recipeToEdit.ingredients.map(i => typeof i === "string" ? i : i.name || "")
          : [""]
      );
      setSteps(
        Array.isArray(recipeToEdit.steps) && recipeToEdit.steps.length > 0
          ? recipeToEdit.steps.map((s, idx) =>
              typeof s === "string"
                ? { title: `Step ${idx + 1}`, instruction: s, timerMinutes: 0 }
                : { title: s.title || `Step ${idx + 1}`, instruction: s.instruction || "", timerMinutes: s.timerMinutes || 0 }
            )
          : [{ title: "Step 1", instruction: "", timerMinutes: 5 }]
      );
      setTips(recipeToEdit.tips || "");
      setHasAttemptedSubmit(false);
    } else {
      // Fresh new recipe default values
      setName("");
      setDescription("");
      setPhoto(PRESET_PHOTOS[0].url);
      setCategory("Dinner");
      setPrepTime("15 min");
      setCookTime("20 min");
      setServings(4);
      setDifficulty("Easy");
      setDietary(["Quick & Easy", "Comfort Food"]);
      setIngredients(["", ""]);
      setSteps([
        { title: "Preparation", instruction: "", timerMinutes: 5 },
        { title: "Cooking", instruction: "", timerMinutes: 15 },
      ]);
      setTips("");
      setActiveTab("details");
      setHasAttemptedSubmit(false);
    }
  }, [recipeToEdit, isOpen]);

  if (!isOpen) return null;

  // Validation Rules
  const isNameValid = name.trim().length > 0;
  const isDescriptionValid = description.trim().length > 0;
  const isCategoryValid = category.trim().length > 0;
  const isDifficultyValid = difficulty.trim().length > 0;
  const isPrepTimeValid = prepTime.trim().length > 0;
  const isCookTimeValid = cookTime.trim().length > 0;
  const isServingsValid = Number(servings) > 0;
  const isTipsValid = tips.trim().length > 0;
  const isPhotoValid = photo && photo.trim().length > 0;

  // Ingredients: At least 1 ingredient AND every ingredient must not be blank
  const validIngredients = ingredients.filter((ing) => ing.trim().length > 0);
  const areAllIngredientsFilled = ingredients.length > 0 && ingredients.every((ing) => ing.trim().length > 0);
  const isIngredientsTabValid = validIngredients.length >= 1 && areAllIngredientsFilled;

  // Steps: At least 1 step AND every step must have valid instruction text
  const validSteps = steps.filter((st) => st.instruction && st.instruction.trim().length > 0);
  const areAllStepsFilled = steps.length > 0 && steps.every((st) => st.instruction && st.instruction.trim().length > 0);
  const isStepsTabValid = validSteps.length >= 1 && areAllStepsFilled;

  // Tab-level validation summary
  const isDetailsTabValid =
    isNameValid &&
    isDescriptionValid &&
    isCategoryValid &&
    isDifficultyValid &&
    isPrepTimeValid &&
    isCookTimeValid &&
    isServingsValid &&
    isTipsValid;

  const isPhotoTabValid = isPhotoValid;

  // Check overall completion
  const totalRequiredSections = [
    isNameValid,
    isDescriptionValid,
    isPrepTimeValid,
    isCookTimeValid,
    isServingsValid,
    isTipsValid,
    isPhotoValid,
    isIngredientsTabValid,
    isStepsTabValid,
  ];
  const completedSectionsCount = totalRequiredSections.filter(Boolean).length;
  const isFormFullyComplete =
    isDetailsTabValid &&
    isPhotoTabValid &&
    isIngredientsTabValid &&
    isStepsTabValid;

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload a valid image file (PNG, JPG, WebP)");
      return;
    }

    try {
      setIsUploading(true);
      const base64 = await fileToBase64(file, 1200, 1200, 0.85);
      setPhoto(base64);
      toast.success("Photo uploaded successfully! 📸");
    } catch (err) {
      console.error(err);
      toast.error("Failed to process photo.");
    } finally {
      setIsUploading(false);
    }
  };

  const toggleDietaryTag = (tag) => {
    if (dietary.includes(tag)) {
      setDietary(dietary.filter((t) => t !== tag));
    } else {
      setDietary([...dietary, tag]);
    }
  };

  const handleAddIngredient = () => {
    setIngredients([...ingredients, ""]);
  };

  const handleUpdateIngredient = (index, value) => {
    const next = [...ingredients];
    next[index] = value;
    setIngredients(next);
  };

  const handleRemoveIngredient = (index) => {
    if (ingredients.length <= 1) {
      toast.warning("Retseptda kamida 1 ta masalliq bo'lishi kerak / Recipe needs at least 1 ingredient");
      return;
    }
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  const handleAddStep = () => {
    setSteps([
      ...steps,
      {
        title: `Step ${steps.length + 1}`,
        instruction: "",
        timerMinutes: 5,
      },
    ]);
  };

  const handleUpdateStep = (index, field, value) => {
    const next = [...steps];
    next[index] = { ...next[index], [field]: value };
    setSteps(next);
  };

  const handleRemoveStep = (index) => {
    if (steps.length <= 1) {
      toast.warning("Retseptda kamida 1 ta qadam bo'lishi kerak / Recipe needs at least 1 cooking step");
      return;
    }
    setSteps(steps.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setHasAttemptedSubmit(true);

    if (!isFormFullyComplete) {
      // Find the first tab with an error and navigate to it automatically
      if (!isDetailsTabValid) {
        setActiveTab("details");
        if (!isNameValid) {
          toast.error("Retsept nomini kiriting! (Recipe title is required)");
        } else if (!isDescriptionValid) {
          toast.error("Retsept tavsifini yozing! (Description is required)");
        } else if (!isPrepTimeValid || !isCookTimeValid) {
          toast.error("Tayyorlash va pishirish vaqtini kiriting! (Times are required)");
        } else if (!isTipsValid) {
          toast.error("Pazanda sirini/maslahatini kiriting! (Chef tip is required)");
        } else {
          toast.error("Iltimos, hamma maydonlarni to'liq to'ldiring!");
        }
        return;
      }

      if (!isPhotoTabValid) {
        setActiveTab("photo");
        toast.error("Iltimos, retsept uchun rasm tanlang yoki yuklang! (Cover photo required)");
        return;
      }

      if (!isIngredientsTabValid) {
        setActiveTab("ingredients");
        if (ingredients.length === 0 || validIngredients.length === 0) {
          toast.error("Kamida 1 ta masalliq kiriting! (At least 1 ingredient required)");
        } else {
          toast.error("Barcha masalliq qatorlarini to'liq to'ldiring yoki ortiqchasini o'chiring!");
        }
        return;
      }

      if (!isStepsTabValid) {
        setActiveTab("steps");
        if (steps.length === 0 || validSteps.length === 0) {
          toast.error("Kamida 1 ta pishirish qadamini yozing! (At least 1 step required)");
        } else {
          toast.error("Barcha qadamlarning ko'rsatmalarini to'liq yozing!");
        }
        return;
      }
      return;
    }

    const cleanedIngredients = ingredients.map((ing) => ing.trim()).filter(Boolean);
    const cleanedSteps = steps
      .map((st, i) => ({
        title: st.title.trim() || `Step ${i + 1}`,
        instruction: st.instruction.trim(),
        timerMinutes: Number(st.timerMinutes) || 0,
      }))
      .filter((st) => st.instruction.length > 0);

    const recipeData = {
      ...(recipeToEdit ? { id: recipeToEdit.id } : {}),
      name: name.trim(),
      description: description.trim(),
      photo: photo || PRESET_PHOTOS[0].url,
      category,
      prepTime: prepTime.trim(),
      cookTime: cookTime.trim(),
      servings: Number(servings) || 4,
      difficulty,
      dietary,
      ingredients: cleanedIngredients,
      steps: cleanedSteps,
      tips: tips.trim(),
    };

    onSave(recipeData);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative bg-white sm:rounded-3xl shadow-2xl border border-amber-100 max-w-3xl w-full h-full sm:h-auto sm:max-h-[92vh] flex flex-col overflow-hidden animate-pop"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 sm:py-4 border-b border-amber-100 bg-gradient-to-r from-amber-50/90 via-warm-50 to-orange-50/70 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-terracotta-500 text-white flex items-center justify-center shadow-xs">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-lg sm:text-2xl font-bold text-slate-800 leading-tight">
                {recipeToEdit ? "Edit Recipe" : "Add a New Recipe"}
              </h3>
              <p className="text-[11px] sm:text-xs text-amber-800/90 font-medium">
                Hamma maydonlarni to&apos;liq to&apos;ldiring (Fill all fields)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-2 rounded-full hover:bg-white/80 transition-colors"
            title="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Progress Indicator */}
        <div className="px-5 sm:px-6 py-2 bg-amber-50/70 border-b border-amber-100 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            {isFormFullyComplete ? (
              <span className="flex items-center gap-1 text-emerald-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Hamma formalar to&apos;liq! (100%)
              </span>
            ) : (
              <span className="flex items-center gap-1 text-amber-900">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                {completedSectionsCount} / {totalRequiredSections.length} maydon to&apos;ldirildi
              </span>
            )}
          </div>
          <div className="w-28 sm:w-40 bg-amber-200/80 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                isFormFullyComplete ? "bg-emerald-500" : "bg-terracotta-500"
              }`}
              style={{
                width: `${Math.round((completedSectionsCount / totalRequiredSections.length) * 100)}%`,
              }}
            />
          </div>
        </div>

        {/* Tab navigation */}
        <div className="flex border-b border-amber-100/80 px-4 sm:px-6 bg-warm-50/70 overflow-x-auto no-scrollbar flex-shrink-0">
          {[
            { id: "details", label: "1. Basic Info", icon: ChefHat, isValid: isDetailsTabValid },
            { id: "photo", label: "2. Photo", icon: ImageIcon, isValid: isPhotoTabValid },
            { id: "ingredients", label: "3. Ingredients", icon: Sparkles, isValid: isIngredientsTabValid },
            { id: "steps", label: "4. Cooking Steps", icon: Clock, isValid: isStepsTabValid },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-3 px-3 sm:px-4 text-xs sm:text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
                  isActive
                    ? "border-terracotta-500 text-terracotta-600 bg-white shadow-xs"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.isValid ? (
                  <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" title="Complete" />
                ) : hasAttemptedSubmit ? (
                  <span className="w-2 h-2 rounded-full bg-red-500 inline-block" title="Requires completion" />
                ) : null}
              </button>
            );
          })}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* TAB 1: BASIC DETAILS */}
          {activeTab === "details" && (
            <div className="space-y-4 animate-pop">
              {/* Recipe Title */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-slate-800 mb-1 flex items-center justify-between">
                  <span>
                    Recipe Title (Nomi) <span className="text-red-500">*</span>
                  </span>
                  {hasAttemptedSubmit && !isNameValid && (
                    <span className="text-[11px] text-red-600 font-semibold flex items-center gap-0.5">
                      <AlertCircle className="w-3 h-3" /> Nom kiritilishi shart
                    </span>
                  )}
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Creamy Tuscan Garlic Chicken"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-slate-800 placeholder:text-slate-400 font-medium text-sm transition-colors ${
                    hasAttemptedSubmit && !isNameValid
                      ? "border-red-400 bg-red-50/30 focus:ring-red-400 focus:bg-white"
                      : "border-amber-200 bg-warm-50/40 focus:bg-white focus:ring-2 focus:ring-amber-500"
                  } focus:outline-none`}
                  required
                />
              </div>

              {/* Story / Description */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-slate-800 mb-1 flex items-center justify-between">
                  <span>
                    Description / Story (Tavsif) <span className="text-red-500">*</span>
                  </span>
                  {hasAttemptedSubmit && !isDescriptionValid && (
                    <span className="text-[11px] text-red-600 font-semibold flex items-center gap-0.5">
                      <AlertCircle className="w-3 h-3" /> Tavsif yozilishi shart
                    </span>
                  )}
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="A short appetizing story or what makes this recipe special..."
                  rows={2}
                  className={`w-full px-3.5 py-2 rounded-xl border text-slate-800 placeholder:text-slate-400 text-sm transition-colors ${
                    hasAttemptedSubmit && !isDescriptionValid
                      ? "border-red-400 bg-red-50/30 focus:ring-red-400 focus:bg-white"
                      : "border-amber-200 bg-warm-50/40 focus:bg-white focus:ring-2 focus:ring-amber-500"
                  } focus:outline-none`}
                  required
                />
              </div>

              {/* Category, Difficulty, Prep Time, Cook Time */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-amber-200 bg-warm-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-xs sm:text-sm font-semibold text-slate-800"
                  >
                    {RECIPE_CATEGORIES.filter((c) => c !== "All").map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Difficulty <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-amber-200 bg-warm-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-xs sm:text-sm font-semibold text-slate-800"
                  >
                    <option value="Easy">🌱 Easy</option>
                    <option value="Medium">⚡ Medium</option>
                    <option value="Chef Level">👨‍🍳 Chef Level</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-amber-600" /> Prep Time <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={prepTime}
                    onChange={(e) => setPrepTime(e.target.value)}
                    placeholder="15 min"
                    className={`w-full px-3 py-2 rounded-xl border text-xs sm:text-sm font-medium text-slate-800 ${
                      hasAttemptedSubmit && !isPrepTimeValid
                        ? "border-red-400 bg-red-50/30"
                        : "border-amber-200 bg-warm-50/50"
                    } focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500`}
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-terracotta-500" /> Cook Time <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={cookTime}
                    onChange={(e) => setCookTime(e.target.value)}
                    placeholder="25 min"
                    className={`w-full px-3 py-2 rounded-xl border text-xs sm:text-sm font-medium text-slate-800 ${
                      hasAttemptedSubmit && !isCookTimeValid
                        ? "border-red-400 bg-red-50/30"
                        : "border-amber-200 bg-warm-50/50"
                    } focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500`}
                    required
                  />
                </div>
              </div>

              {/* Servings & Chef's Tip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 pt-1">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-amber-700" /> Servings (Porsiyalar soni) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={servings}
                    onChange={(e) => setServings(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full px-3 py-2 rounded-xl border border-amber-200 bg-warm-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-xs sm:text-sm font-semibold text-slate-800"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-500" /> Chef&apos;s Secret Tip <span className="text-red-500">*</span>
                    </span>
                    {hasAttemptedSubmit && !isTipsValid && (
                      <span className="text-[10px] text-red-600 font-semibold">Maslahat kiritilishi shart</span>
                    )}
                  </label>
                  <input
                    type="text"
                    value={tips}
                    onChange={(e) => setTips(e.target.value)}
                    placeholder="e.g. Grate your own cheese for the smoothest melt!"
                    className={`w-full px-3 py-2 rounded-xl border text-xs sm:text-sm font-medium text-slate-800 ${
                      hasAttemptedSubmit && !isTipsValid
                        ? "border-red-400 bg-red-50/30"
                        : "border-amber-200 bg-warm-50/50"
                    } focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500`}
                    required
                  />
                </div>
              </div>

              {/* Dietary Tags */}
              <div className="pt-1">
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-amber-600" /> Dietary & Lifestyle Tags (Teglar)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {DIETARY_OPTIONS.map((tag) => {
                    const isSelected = dietary.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleDietaryTag(tag)}
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-all ${
                          isSelected
                            ? "bg-terracotta-500 text-white shadow-xs"
                            : "bg-amber-100/60 text-amber-900 hover:bg-amber-200/60"
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 inline mr-1" />}
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PHOTO UPLOAD & PRESETS */}
          {activeTab === "photo" && (
            <div className="space-y-4 animate-pop">
              <div className="flex gap-2 border-b border-amber-100 pb-3">
                <button
                  type="button"
                  onClick={() => setPhotoSourceType("preset")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    photoSourceType === "preset"
                      ? "bg-amber-900 text-white"
                      : "bg-amber-100/70 text-amber-900 hover:bg-amber-200"
                  }`}
                >
                  Cute Presets
                </button>
                <button
                  type="button"
                  onClick={() => setPhotoSourceType("upload")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    photoSourceType === "upload"
                      ? "bg-amber-900 text-white"
                      : "bg-amber-100/70 text-amber-900 hover:bg-amber-200"
                  }`}
                >
                  Upload Your Photo
                </button>
                <button
                  type="button"
                  onClick={() => setPhotoSourceType("url")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    photoSourceType === "url"
                      ? "bg-amber-900 text-white"
                      : "bg-amber-100/70 text-amber-900 hover:bg-amber-200"
                  }`}
                >
                  Image URL
                </button>
              </div>

              {/* Photo Preview Card */}
              <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-warm-50/70 border border-amber-100">
                <div className="relative w-36 h-36 rounded-2xl overflow-hidden shadow-md bg-amber-100 flex-shrink-0 group">
                  <img
                    src={photo || PRESET_PHOTOS[0].url}
                    alt="Recipe preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = PRESET_PHOTOS[0].url;
                    }}
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold">
                    Tanlangan rasm
                  </div>
                </div>
                <div className="space-y-1.5 text-center sm:text-left">
                  <h4 className="font-serif text-base sm:text-lg font-bold text-slate-800">
                    Recipe Cover Photo <span className="text-red-500">*</span>
                  </h4>
                  <p className="text-xs text-slate-600 max-w-sm">
                    A vibrant photo makes your recipe irresistible! Upload your own creation or pick from the gallery below.
                  </p>
                  {photoSourceType === "upload" && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white text-xs font-bold transition-all shadow-sm"
                    >
                      <Upload className="w-4 h-4" />
                      {isUploading ? "Processing..." : "Select Image from Phone/PC"}
                    </button>
                  )}
                </div>
              </div>

              {/* Upload view */}
              {photoSourceType === "upload" && (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-amber-300 hover:border-terracotta-400 rounded-3xl p-6 sm:p-8 text-center bg-amber-50/30 hover:bg-amber-50/60 cursor-pointer transition-all"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 mx-auto flex items-center justify-center mb-2">
                    <Upload className="w-6 h-6" />
                  </div>
                  <h5 className="font-bold text-slate-800 text-sm">
                    Click to upload or drag & drop photo
                  </h5>
                  <p className="text-xs text-slate-500 mt-1">
                    Supports JPG, PNG, WEBP from phone camera or gallery
                  </p>
                </div>
              )}

              {/* Preset Gallery */}
              {photoSourceType === "preset" && (
                <div>
                  <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
                    Choose from Curated Photos
                  </h5>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                    {PRESET_PHOTOS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => setPhoto(preset.url)}
                        className={`group relative rounded-2xl overflow-hidden border-2 transition-all aspect-square ${
                          photo === preset.url
                            ? "border-terracotta-500 ring-2 ring-terracotta-400 scale-105"
                            : "border-transparent hover:border-amber-300 hover:scale-102"
                        }`}
                      >
                        <img
                          src={preset.url}
                          alt={preset.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent flex items-end p-2">
                          <span className="text-[10px] sm:text-[11px] font-bold text-white leading-tight truncate">
                            {preset.name}
                          </span>
                        </div>
                        {photo === preset.url && (
                          <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-terracotta-500 text-white flex items-center justify-center">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* URL view */}
              {photoSourceType === "url" && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Direct Image URL <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="url"
                    value={photo}
                    onChange={(e) => setPhoto(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-4 py-2.5 rounded-xl border border-amber-200 bg-warm-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm font-medium text-slate-800"
                  />
                </div>
              )}
            </div>
          )}

          {/* TAB 3: INGREDIENTS */}
          {activeTab === "ingredients" && (
            <div className="space-y-4 animate-pop">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-serif text-base sm:text-lg font-bold text-slate-800">
                    Ingredients List (Masalliqlar) <span className="text-red-500">*</span>
                  </h4>
                  <p className="text-xs text-slate-500">
                    Har bir qatorni to&apos;liq yozing (e.g. &ldquo;2 cups all-purpose flour&rdquo;)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddIngredient}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold transition-colors"
                >
                  <Plus className="w-4 h-4" /> Add Item
                </button>
              </div>

              {hasAttemptedSubmit && !isIngredientsTabValid && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-500" />
                  <span>
                    Barcha masalliq qatorlari to&apos;ldirilishi shart. Bo&apos;sh qatorlarni to&apos;ldiring yoki o&apos;chirib tashlang.
                  </span>
                </div>
              )}

              <div className="space-y-2.5">
                {ingredients.map((ingredient, index) => {
                  const isItemBlank = hasAttemptedSubmit && ingredient.trim().length === 0;
                  return (
                    <div key={index} className="flex items-center gap-2">
                      <span className="w-6 text-center text-xs font-bold text-amber-800/70 flex-shrink-0">
                        {index + 1}.
                      </span>
                      <input
                        type="text"
                        value={ingredient}
                        onChange={(e) => handleUpdateIngredient(index, e.target.value)}
                        placeholder={`Ingredient ${index + 1} (e.g. 2 tbsp extra virgin olive oil)`}
                        className={`flex-1 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm text-slate-800 ${
                          isItemBlank
                            ? "border-red-400 bg-red-50/30 focus:ring-red-400"
                            : "border-amber-200 bg-warm-50/50 focus:bg-white focus:ring-2 focus:ring-amber-500"
                        } focus:outline-none`}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveIngredient(index)}
                        className="p-2 text-slate-400 hover:text-red-500 rounded-xl hover:bg-red-50 transition-colors flex-shrink-0"
                        title="Remove ingredient"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleAddIngredient}
                className="w-full py-2.5 rounded-2xl border-2 border-dashed border-amber-200 hover:border-amber-300 text-amber-800 text-xs font-bold flex items-center justify-center gap-2 hover:bg-amber-50/50 transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Another Ingredient (+ Masalliq)
              </button>
            </div>
          )}

          {/* TAB 4: STEP-BY-STEP INSTRUCTIONS */}
          {activeTab === "steps" && (
            <div className="space-y-4 animate-pop">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-serif text-base sm:text-lg font-bold text-slate-800">
                    Cooking Steps (Pishirish qadamlari) <span className="text-red-500">*</span>
                  </h4>
                  <p className="text-xs text-slate-500">
                    Barcha qadamlarning ko&apos;rsatmasini to&apos;liq yozing
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddStep}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold transition-colors"
                >
                  <Plus className="w-4 h-4" /> Add Step
                </button>
              </div>

              {hasAttemptedSubmit && !isStepsTabValid && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-500" />
                  <span>
                    Barcha qadamlarga ko&apos;rsatma yozilishi shart. Bo&apos;sh qadamlarni to&apos;ldiring yoki o&apos;chiring.
                  </span>
                </div>
              )}

              <div className="space-y-3 sm:space-y-4">
                {steps.map((step, index) => {
                  const isStepBlank = hasAttemptedSubmit && (!step.instruction || step.instruction.trim().length === 0);
                  return (
                    <div
                      key={index}
                      className={`p-3.5 sm:p-4 rounded-2xl border ${
                        isStepBlank ? "border-red-300 bg-red-50/20" : "border-amber-100 bg-warm-50/60"
                      } space-y-2.5 relative group`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <span className="w-6 h-6 rounded-full bg-terracotta-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                            {index + 1}
                          </span>
                          <input
                            type="text"
                            value={step.title || ""}
                            onChange={(e) => handleUpdateStep(index, "title", e.target.value)}
                            placeholder={`Step ${index + 1} Title (e.g. Sauté Aromatics)`}
                            className="font-bold text-xs sm:text-sm bg-transparent border-b border-transparent focus:border-amber-400 focus:outline-none px-1 text-slate-800 flex-1 truncate"
                          />
                        </div>

                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-xl border border-amber-200 text-xs font-medium text-slate-700">
                            <Clock className="w-3.5 h-3.5 text-amber-600" />
                            <input
                              type="number"
                              min="0"
                              max="180"
                              value={step.timerMinutes || 0}
                              onChange={(e) =>
                                handleUpdateStep(index, "timerMinutes", parseInt(e.target.value) || 0)
                              }
                              className="w-8 sm:w-10 bg-transparent text-center focus:outline-none font-bold"
                            />
                            <span>min</span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveStep(index)}
                            className="p-1 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                            title="Remove Step"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <textarea
                        value={step.instruction || ""}
                        onChange={(e) => handleUpdateStep(index, "instruction", e.target.value)}
                        placeholder="Describe what to do in this cooking step in detail..."
                        rows={2}
                        className={`w-full px-3 py-2 rounded-xl border text-xs sm:text-sm text-slate-800 ${
                          isStepBlank
                            ? "border-red-400 bg-white focus:ring-red-400"
                            : "border-amber-200 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                        }`}
                        required
                      />
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleAddStep}
                className="w-full py-2.5 rounded-2xl border-2 border-dashed border-amber-200 hover:border-amber-300 text-amber-800 text-xs font-bold flex items-center justify-center gap-2 hover:bg-amber-50/50 transition-colors"
              >
                <Plus className="w-4 h-4" /> Add Next Step (+ Qadam qo&apos;shish)
              </button>
            </div>
          )}

          {/* Sticky/Fixed Footer Actions */}
          <div className="flex items-center justify-between pt-3 border-t border-amber-100 flex-shrink-0">
            <div className="text-[11px] sm:text-xs text-slate-500 font-medium hidden sm:block">
              {activeTab === "details" && "Next: Select cover photo"}
              {activeTab === "photo" && "Next: Add ingredients"}
              {activeTab === "ingredients" && "Next: Write step instructions"}
              {activeTab === "steps" && (isFormFullyComplete ? "Ready to save!" : "Complete all fields")}
            </div>

            <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-slate-600 hover:text-slate-800 text-xs sm:text-sm font-semibold hover:bg-slate-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`flex-1 sm:flex-none px-5 sm:px-6 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 ${
                  isFormFullyComplete
                    ? "bg-gradient-to-r from-terracotta-500 to-terracotta-600 hover:from-terracotta-600 hover:to-terracotta-700 text-white hover:shadow-lg"
                    : "bg-amber-600 text-white hover:bg-amber-700"
                }`}
              >
                <ChefHat className="w-4 h-4" />
                {recipeToEdit ? "Save Changes" : "Create Recipe"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RecipeModal;

