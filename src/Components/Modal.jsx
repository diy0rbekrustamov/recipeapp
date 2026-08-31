import React, { useState } from "react";

const Modal = ({ addRecipe }) => {
  const [name, setName] = useState("");

  const handleSubmit = () => {
    addRecipe(name);
  };

  return (
    <div class="modal" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              <h2>Add a New Recipe</h2>
            </h5>
            <button
              type="button"
              class="btn-close"
              data-bs-dismiss="modal"
              aria-label="Close"
            ></button>
          </div>
          <div class="modal-body">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Recipe Name"
            />{" "}
          </div>
          <div class="modal-footer">
            <button
              type="button"
              class="btn btn-secondary"
              data-bs-dismiss="modal"
            >
              Close
            </button>
            <button onClick={handleSubmit}>Add Recipe</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Modal;
