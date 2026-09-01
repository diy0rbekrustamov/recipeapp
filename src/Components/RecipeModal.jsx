import { useState, useEffect } from "react";
import {
  X,
  Plus,
  Trash2,
  ChefHat,
  Clock,
  Flame,
  Users,
  Check,
  AlertCircle,
  Lightbulb,
  UploadCloud,
  CheckCircle2,
} from "lucide-react";
import { PRESET_PHOTOS, RECIPE_CATEGORIES, fileToBase64 } from "../firebase-config";
import { toast } from "react-toastify";

const DIFFICULTY_OPTIONS = ["Easy", "Medium", "Hard"];
const DIETARY_OPTIONS = [
  "Vegetarian",
  "Gluten-Free Friendly",
  "Quick & Easy",
  "Comfort Food",
  "Healthy",
  "Sweet",
  "Dairy-Free",
  "Weekend Brunch",
  "Low Carb",
];

const RecipeModal = ({
  isOpen,
  onClose,
  onSave,
  recipeToEdit = null,
}) => {
  const [activeTab, setActiveTab] = useState("basic"); // 'basic' | 'photo' | 'ingredients' | 'steps'

  // Form states
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Dinner");
  const [difficulty, setDifficulty] = useState("Easy");
  const [prepTime, setPrepTime] = useState("15 min");
  const [cookTime, setCookTime] = useState("20 min");
  const [servings, setServings] = useState(4);
  const [photo, setPhoto] = useState(PRESET_PHOTOS[0].url);
  const [tips, setTips] = useState("");
  const [dietary, setDietary] = useState([]);
  const [ingredients, setIngredients] = useState([""]);
  const [steps, setSteps] = useState([{ title: "", instruction: "", timerMinutes: 0 }]);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [photoTabMode, setPhotoTabMode] = useState("preset"); // 'preset' | 'upload' | 'url'

  useEffect(() => {
    if (recipeToEdit) {
      setName(recipeToEdit.name || "");
      setDescription(recipeToEdit.description || "");
      setCategory(recipeToEdit.category || "Dinner");
      setDifficulty(recipeToEdit.difficulty || "Easy");
      setPrepTime(recipeToEdit.prepTime || "15 min");
      setCookTime(recipeToEdit.cookTime || "20 min");
      setServings(recipeToEdit.servings || 4);
      setPhoto(recipeToEdit.photo || PRESET_PHOTOS[0].url);
      setTips(recipeToEdit.tips || "");
      setDietary(Array.isArray(recipeToEdit.dietary) ? recipeToEdit.dietary : []);

      // Normalize ingredients
      if (Array.isArray(recipeToEdit.ingredients) && recipeToEdit.ingredients.length > 0) {
        setIngredients(
          recipeToEdit.ingredients.map((ing) =>
            typeof ing === "string" ? ing : ing.name || ""
          )
        );
      } else {
        setIngredients([""]);
      }

      // Normalize steps
      if (Array.isArray(recipeToEdit.steps) && recipeToEdit.steps.length > 0) {
        setSteps(
          recipeToEdit.steps.map((st, i) => {
            if (typeof st === "string") {
              return { title: `Step ${i + 1}`, instruction: st, timerMinutes: 0 };
            }
            return {
              title: st.title || `Step ${i + 1}`,
              instruction: st.instruction || "",
              timerMinutes: Number(st.timerMinutes) || 0,
            };
          })
        );
      } else {
        setSteps([{ title: "Step 1", instruction: "", timerMinutes: 0 }]);
      }
    } else {
      // Reset defaults
      setName("");
      setDescription("");
      setCategory("Dinner");
      setDifficulty("Easy");
      setPrepTime("15 min");
      setCookTime("20 min");
      setServings(4);
      setPhoto(PRESET_PHOTOS[0].url);
      setTips("");
      setDietary([]);
      setIngredients([""]);
      setSteps([{ title: "Step 1", instruction: "", timerMinutes: 0 }]);
    }
    setActiveTab("basic");
    setValidationError("");
  }, [recipeToEdit, isOpen]);

  if (!isOpen) return null;

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file (JPEG/PNG/WebP)");
      return;
    }

    try {
      setIsUploadingPhoto(true);
      const base64 = await fileToBase64(file, 1200, 1200, 0.85);
      setPhoto(base64);
      toast.success("Photo uploaded successfully! 📸");
    } catch (err) {
      console.error("Photo processing error:", err);
      toast.error("Failed to process photo.");
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleToggleDietary = (item) => {
    if (dietary.includes(item)) {
      setDietary(dietary.filter((d) => d !== item));
    } else {
      setDietary([...dietary, item]);
    }
  };

  const handleAddIngredient = () => {
    setIngredients([...ingredients, ""]);
  };

  const handleIngredientChange = (index, value) => {
    const next = [...ingredients];
    next[index] = value;
    setIngredients(next);
  };

  const handleRemoveIngredient = (index) => {
    if (ingredients.length <= 1) {
      setIngredients([""]);
      return;
    }
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  const handleAddStep = () => {
    setSteps([
      ...steps,
      { title: `Step ${steps.length + 1}`, instruction: "", timerMinutes: 0 },
    ]);
  };

  const handleStepChange = (index, field, value) => {
    const next = [...steps];
    next[index] = { ...next[index], [field]: value };
    setSteps(next);
  };

  const handleRemoveStep = (index) => {
    if (steps.length <= 1) {
      setSteps([{ title: "Step 1", instruction: "", timerMinutes: 0 }]);
      return;
    }
    setSteps(steps.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setValidationError("");

    if (!name.trim()) {
      setValidationError("Please enter a recipe name.");
      setActiveTab("basic");
      return;
    }

    const cleanIngredients = ingredients
      .map((i) => i.trim())
      .filter((i) => i.length > 0);
    if (cleanIngredients.length === 0) {
      setValidationError("Please add at least one ingredient.");
      setActiveTab("ingredients");
      return;
    }

    const cleanSteps = steps
      .map((s, idx) => ({
        title: s.title?.trim() || `Step ${idx + 1}`,
        instruction: s.instruction?.trim() || "",
        timerMinutes: Number(s.timerMinutes) || 0,
      }))
      .filter((s) => s.instruction.length > 0);

    if (cleanSteps.length === 0) {
      setValidationError("Please enter instructions for at least one cooking step.");
      setActiveTab("steps");
      return;
    }

    const payload = {
      ...(recipeToEdit ? { id: recipeToEdit.id } : {}),
      name: name.trim(),
      description: description.trim(),
      category,
      difficulty,
      prepTime: prepTime.trim() || "15 min",
      cookTime: cookTime.trim() || "20 min",
      servings: Number(servings) || 4,
      photo: photo || PRESET_PHOTOS[0].url,
      tips: tips.trim(),
      dietary,
      ingredients: cleanIngredients,
      steps: cleanSteps,
      favorite: recipeToEdit ? recipeToEdit.favorite : false,
    };

    onSave(payload);
    onClose();
  };

  // Progress score
  const hasBasic = !!name.trim();
  const hasPhoto = !!photo;
  const hasIngredients = ingredients.some((i) => i.trim().length > 0);
  const hasSteps = steps.some((s) => s.instruction.trim().length > 0);
  const progressCount = [hasBasic, hasPhoto, hasIngredients, hasSteps].filter(
    Boolean
  ).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-amber-100 flex flex-col z-10 animate-pop my-auto max-h-[92vh] overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-amber-100/90 flex items-center justify-between bg-gradient-to-r from-warm-50 to-amber-50/50 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-terracotta-500 text-white flex items-center justify-center shadow-xs flex-shrink-0">
              <ChefHat className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="font-serif text-lg sm:text-xl font-bold text-slate-800 truncate">
                {recipeToEdit ? "Edit Recipe" : "Add a New Recipe"}
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-500 truncate">
                Fill in recipe details with photos and instructions
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-amber-100/60 transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
            title="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar Header */}
        <div className="px-4 sm:px-6 pt-3 pb-1 bg-amber-50/30 flex items-center justify-between text-xs font-bold text-amber-900 border-b border-amber-100/60 flex-shrink-0">
          <span>
            {progressCount === 4
              ? "All fields completed! (100%)"
              : `${progressCount} of 4 sections completed`}
          </span>
          <div className="w-28 sm:w-36 bg-amber-200/60 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${(progressCount / 4) * 100}%` }}
            />
          </div>
        </div>

        {/* Tab Navigation (Scrollable on small phones) */}
        <div className="flex border-b border-amber-100 bg-white px-2 sm:px-6 gap-1 sm:gap-2 overflow-x-auto flex-shrink-0 scrollbar-none no-scrollbar">
          {[
            { id: "basic", label: "1. Info", fullLabel: "1. Basic Info", done: hasBasic },
            { id: "photo", label: "2. Photo", fullLabel: "2. Photo", done: hasPhoto },
            {
              id: "ingredients",
              label: `3. Items (${ingredients.filter((i) => i.trim()).length})`,
              fullLabel: `3. Ingredients (${ingredients.filter((i) => i.trim()).length})`,
              done: hasIngredients,
            },
            {
              id: "steps",
              label: `4. Steps (${steps.filter((s) => s.instruction.trim()).length})`,
              fullLabel: `4. Steps (${steps.filter((s) => s.instruction.trim()).length})`,
              done: hasSteps,
            },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-3 px-2 sm:px-3 text-xs font-bold border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 min-h-[44px] ${
                  isActive
                    ? "border-terracotta-500 text-terracotta-700 bg-amber-50/40"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                {tab.done && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                )}
                <span className="sm:hidden">{tab.label}</span>
                <span className="hidden sm:inline">{tab.fullLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Validation Error Alert */}
        {validationError && (
          <div className="mx-4 sm:mx-6 mt-3 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2 animate-fade-in flex-shrink-0">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Modal Scrollable Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {/* TAB 1: BASIC INFO */}
          {activeTab === "basic" && (
            <div className="space-y-4 animate-fade-in">
              {/* Recipe Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Recipe Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Creamy Tuscan Garlic Chicken"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-slate-50 focus:bg-white text-sm focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400 font-medium min-h-[44px]"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Description / Story
                </label>
                <textarea
                  rows={2}
                  placeholder="A short note about the flavors, origins, or who loves this dish..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-amber-200 bg-slate-50 focus:bg-white text-xs focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-400 leading-relaxed"
                />
              </div>

              {/* Category & Difficulty */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-amber-200 bg-slate-50 focus:bg-white text-xs font-semibold focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 min-h-[44px]"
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
                    Difficulty Level
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {DIFFICULTY_OPTIONS.map((diff) => (
                      <button
                        type="button"
                        key={diff}
                        onClick={() => setDifficulty(diff)}
                        className={`py-2 text-xs font-bold rounded-xl border transition-all min-h-[44px] ${
                          difficulty === diff
                            ? "bg-amber-900 text-white border-amber-900 shadow-xs"
                            : "bg-slate-50 text-slate-600 border-amber-100 hover:bg-amber-50"
                        }`}
                      >
                        {diff}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Prep Time, Cook Time, Servings */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                <div>
                  <label className="block text-[11px] sm:text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-amber-600" /> Prep Time
                  </label>
                  <input
                    type="text"
                    placeholder="15 min"
                    value={prepTime}
                    onChange={(e) => setPrepTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-amber-200 bg-slate-50 text-xs font-medium min-h-[44px]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] sm:text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-orange-600" /> Cook Time
                  </label>
                  <input
                    type="text"
                    placeholder="20 min"
                    value={cookTime}
                    onChange={(e) => setCookTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-amber-200 bg-slate-50 text-xs font-medium min-h-[44px]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] sm:text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-emerald-600" /> Servings
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={servings}
                    onChange={(e) => setServings(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full px-3 py-2 rounded-xl border border-amber-200 bg-slate-50 text-xs font-bold min-h-[44px]"
                  />
                </div>
              </div>

              {/* Chef's Secret Tip */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-600" /> Chef&apos;s Secret Tip / Advice
                </label>
                <input
                  type="text"
                  placeholder="e.g. Always grate fresh parmesan rather than pre-shredded for silky melt!"
                  value={tips}
                  onChange={(e) => setTips(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-amber-50/30 text-xs font-medium min-h-[44px]"
                />
              </div>

              {/* Dietary Tags */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Dietary &amp; Lifestyle Tags
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {DIETARY_OPTIONS.map((tag) => {
                    const isSelected = dietary.includes(tag);
                    return (
                      <button
                        type="button"
                        key={tag}
                        onClick={() => handleToggleDietary(tag)}
                        className={`px-2.5 py-1 rounded-xl text-xs font-medium transition-all ${
                          isSelected
                            ? "bg-amber-100 text-amber-900 border border-amber-300 font-bold"
                            : "bg-slate-50 text-slate-600 hover:bg-amber-50 border border-slate-200"
                        }`}
                      >
                        {isSelected && "✓ "}
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PHOTO PICKER & UPLOAD */}
          {activeTab === "photo" && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-700">
                  Recipe Cover Photo <span className="text-red-500">*</span>
                </label>

                {/* Sub-modes */}
                <div className="flex p-0.5 bg-slate-100 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setPhotoTabMode("preset")}
                    className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-colors ${
                      photoTabMode === "preset"
                        ? "bg-white text-slate-800 shadow-xs"
                        : "text-slate-500"
                    }`}
                  >
                    Curated Presets
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhotoTabMode("upload")}
                    className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-colors ${
                      photoTabMode === "upload"
                        ? "bg-white text-slate-800 shadow-xs"
                        : "text-slate-500"
                    }`}
                  >
                    Upload Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhotoTabMode("url")}
                    className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-colors ${
                      photoTabMode === "url"
                        ? "bg-white text-slate-800 shadow-xs"
                        : "text-slate-500"
                    }`}
                  >
                    Image URL
                  </button>
                </div>
              </div>

              {/* Photo Preview Card */}
              <div className="relative h-44 sm:h-52 w-full rounded-2xl overflow-hidden bg-amber-100 border border-amber-200 shadow-inner">
                <img
                  src={photo || PRESET_PHOTOS[0].url}
                  alt="Selected Preview"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-xs text-white text-[10px] font-bold">
                  Active Cover Preview
                </div>
              </div>

              {/* Mode: Preset gallery */}
              {photoTabMode === "preset" && (
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-slate-500">
                    Choose from Curated Photos:
                  </span>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {PRESET_PHOTOS.map((preset, idx) => (
                      <div
                        key={idx}
                        onClick={() => setPhoto(preset.url)}
                        className={`relative h-16 rounded-xl overflow-hidden cursor-pointer border-2 transition-transform active:scale-95 ${
                          photo === preset.url
                            ? "border-terracotta-500 ring-2 ring-terracotta-500/30 scale-100"
                            : "border-transparent opacity-80 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={preset.url}
                          alt={preset.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-1">
                          <span className="text-[9px] text-white font-bold truncate">
                            {preset.name}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Mode: Upload Custom */}
              {photoTabMode === "upload" && (
                <div className="p-6 rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/40 text-center space-y-2">
                  <UploadCloud className="w-8 h-8 text-amber-700 mx-auto" />
                  <p className="text-xs font-bold text-slate-700">
                    Upload an Image from your Device
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Supports JPG, PNG, WebP (automatically compressed and saved)
                  </p>
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white text-xs font-bold cursor-pointer transition-colors shadow-xs">
                    <span>{isUploadingPhoto ? "Processing..." : "Select File"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                      disabled={isUploadingPhoto}
                    />
                  </label>
                </div>
              )}

              {/* Mode: Image URL */}
              {photoTabMode === "url" && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Direct Image URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={photo}
                    onChange={(e) => setPhoto(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-slate-50 text-xs font-medium min-h-[44px]"
                  />
                </div>
              )}
            </div>
          )}

          {/* TAB 3: INGREDIENTS */}
          {activeTab === "ingredients" && (
            <div className="space-y-3 animate-fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-700">
                    Ingredients List <span className="text-red-500">*</span>
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Enter full quantities (e.g. &ldquo;2 cups all-purpose flour&rdquo; or &ldquo;3 cloves garlic, minced&rdquo;)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddIngredient}
                  className="px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold flex items-center gap-1 transition-colors min-h-[36px]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Item</span>
                </button>
              </div>

              <div className="space-y-2">
                {ingredients.map((ing, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-6 text-center text-xs font-bold text-slate-400">
                      {idx + 1}.
                    </span>
                    <input
                      type="text"
                      placeholder="e.g. 2 cups heavy whipping cream"
                      value={ing}
                      onChange={(e) => handleIngredientChange(idx, e.target.value)}
                      className="flex-1 px-3.5 py-2 rounded-xl border border-amber-200 bg-slate-50 focus:bg-white text-xs font-medium focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 min-h-[42px]"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveIngredient(idx)}
                      className="p-2 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center"
                      title="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleAddIngredient}
                className="w-full py-2 rounded-xl border border-dashed border-amber-300 text-amber-800 hover:bg-amber-50/80 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors min-h-[40px]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add Another Ingredient</span>
              </button>
            </div>
          )}

          {/* TAB 4: COOKING STEPS */}
          {activeTab === "steps" && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-slate-700">
                    Step-by-Step Instructions <span className="text-red-500">*</span>
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Break down preparation into clear steps and add timer minutes
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddStep}
                  className="px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold flex items-center gap-1 transition-colors min-h-[36px]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Step</span>
                </button>
              </div>

              <div className="space-y-3">
                {steps.map((step, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-amber-200/80 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-1">
                        <div className="w-6 h-6 rounded-lg bg-amber-200 text-amber-900 font-bold text-xs flex items-center justify-center flex-shrink-0">
                          {idx + 1}
                        </div>
                        <input
                          type="text"
                          placeholder={`Step ${idx + 1} Title (e.g. Sauté Aromatics)`}
                          value={step.title}
                          onChange={(e) =>
                            handleStepChange(idx, "title", e.target.value)
                          }
                          className="flex-1 px-3 py-1.5 rounded-lg border border-amber-200 bg-white text-xs font-bold min-h-[36px]"
                        />
                      </div>

                      <div className="flex items-center gap-1.5">
                        <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-lg border border-amber-200 text-xs">
                          <Clock className="w-3 h-3 text-slate-400" />
                          <input
                            type="number"
                            min="0"
                            max="360"
                            placeholder="0"
                            value={step.timerMinutes || ""}
                            onChange={(e) =>
                              handleStepChange(
                                idx,
                                "timerMinutes",
                                Math.max(0, parseInt(e.target.value) || 0)
                              )
                            }
                            className="w-10 text-center font-bold text-xs bg-transparent focus:outline-hidden"
                          />
                          <span className="text-[10px] text-slate-400">min</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveStep(idx)}
                          className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                          title="Remove Step"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <textarea
                      rows={2}
                      placeholder="Describe what to do in this cooking step..."
                      value={step.instruction}
                      onChange={(e) =>
                        handleStepChange(idx, "instruction", e.target.value)
                      }
                      className="w-full px-3 py-2 rounded-xl border border-amber-200 bg-white text-xs focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 leading-relaxed"
                    />
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleAddStep}
                className="w-full py-2 rounded-xl border border-dashed border-amber-300 text-amber-800 hover:bg-amber-50/80 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors min-h-[40px]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add Next Step</span>
              </button>
            </div>
          )}
        </form>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 border-t border-amber-100 bg-gradient-to-r from-warm-50 to-amber-50/50 flex items-center justify-between flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 text-xs font-bold transition-colors min-h-[44px]"
          >
            Cancel
          </button>

          <div className="flex items-center gap-2">
            {activeTab !== "steps" ? (
              <button
                type="button"
                onClick={() => {
                  if (activeTab === "basic") setActiveTab("photo");
                  else if (activeTab === "photo") setActiveTab("ingredients");
                  else if (activeTab === "ingredients") setActiveTab("steps");
                }}
                className="px-4 py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold transition-colors min-h-[44px]"
              >
                Next Section →
              </button>
            ) : null}

            <button
              type="button"
              onClick={handleSubmit}
              className="px-5 py-2.5 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 active:scale-95 text-white text-xs font-bold shadow-md shadow-terracotta-600/25 transition-all flex items-center gap-1.5 min-h-[44px]"
            >
              <Check className="w-4 h-4" />
              <span>{recipeToEdit ? "Save Changes" : "Create Recipe"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecipeModal;
