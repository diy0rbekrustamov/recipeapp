import { Trash2, X } from "lucide-react";

const DeleteConfirmModal = ({
  isOpen,
  recipe,
  onClose,
  onConfirm,
  isDeleting = false,
}) => {
  if (!isOpen || !recipe) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3.5 sm:p-4 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity animate-fade-in"
        onClick={() => {
          if (!isDeleting) onClose();
        }}
      />

      {/* Dialog Box */}
      <div className="relative bg-white rounded-3xl p-5 sm:p-7 max-w-md w-full shadow-2xl border border-amber-100 z-10 animate-pop overflow-hidden my-auto">
        {/* Header icon and close */}
        <div className="flex items-start justify-between mb-4">
          <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shadow-xs">
            <Trash2 className="w-6 h-6 stroke-[2.2]" />
          </div>
          <button
            onClick={onClose}
            disabled={isDeleting}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
            title="Cancel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-3">
          <h3 className="font-serif text-xl font-bold text-slate-900 leading-snug">
            Delete Recipe?
          </h3>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Are you sure you want to permanently delete{" "}
            <strong className="text-slate-900 font-bold">
              &ldquo;{recipe.name}&rdquo;
            </strong>
            ? This action cannot be undone.
          </p>

          {/* Recipe Card Preview */}
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-amber-50/60 border border-amber-200/80 my-3">
            <div className="w-12 h-12 rounded-xl overflow-hidden bg-amber-200 flex-shrink-0">
              <img
                src={recipe.photo}
                alt={recipe.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-xs sm:text-sm font-bold text-slate-800 truncate">
                {recipe.name}
              </h4>
              <p className="text-[11px] text-slate-500 font-medium">
                {recipe.category || "Dinner"} •{" "}
                {recipe.cookTime || recipe.prepTime || "20 min"}
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors min-h-[44px]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(recipe.id)}
            disabled={isDeleting}
            className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 active:scale-95 text-white text-xs font-bold shadow-sm transition-all flex items-center gap-2 min-h-[44px]"
          >
            {isDeleting ? (
              <span>Deleting...</span>
            ) : (
              <>
                <Trash2 className="w-4 h-4" />
                <span>Yes, Delete</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmModal;
