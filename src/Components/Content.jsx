import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import "bootstrap-icons/font/bootstrap-icons.css";
import { toast } from "react-toastify";
import img from "../assets/img2.png"; // Tasvirni import qilish

const Content = ({ saveRecipe, deleteRecipe, recipes }) => {
  useEffect(() => {
    const handleResize = () => {
      const button = document.getElementById("toggleButton");
      if (!button) return; // button topilmasa, funksiyani to‘xtatamiz

      if (window.innerWidth < 768) {
        button.removeAttribute("disabled");
        button.setAttribute("data-bs-toggle", "offcanvas");
        button.setAttribute("data-bs-target", "#offcanvasSidebar");
      } else {
        button.setAttribute("disabled", "true");
        button.removeAttribute("data-bs-toggle");
        button.removeAttribute("data-bs-target");
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize(); // Boshlang'ich holat uchun

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const { id } = useParams();
  const [currentRecipe, setCurrentRecipe] = useState(null);

  useEffect(() => {
    const foundRecipe = recipes.find((r) => r.id === id);
    setCurrentRecipe(foundRecipe);
  }, [id, recipes]);

  const [ingredients, setIngredients] = useState([]);
  const [newIngredient, setNewIngredient] = useState("");

  useEffect(() => {
    if (currentRecipe) {
      setIngredients(currentRecipe.ingredients || []);
    }
  }, [currentRecipe]);

  useEffect(() => {
    handleSave();
    console.log("Ingredients updated:");
  }, [ingredients]);

  const handleSave = () => {
    saveRecipe({ ...currentRecipe, ingredients });
  };

  const handleDelete = () => {
    deleteRecipe(currentRecipe.id);
    toast.success("Deleted");
  };

  const handleAddIngredient = () => {
    setIngredients([...ingredients, newIngredient]);
    setNewIngredient("");
  };

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-light bg-light">
        <div className="container-fluid d-flex justify-content-between">
          <div className="d-flex align-items-center">
            {/* Telefon uchun faqat ovqat nomi ko'rinadi va ustiga bosilganda sidebar ochiladi */}
            <button
              className="btn icon ms-2 d-md-none" // faqat kichik ekranlarda ko'rinsin
              type="button"
              data-bs-toggle="offcanvas"
              data-bs-target="#offcanvasSidebar"
              aria-controls="offcanvasSidebar"
            >
              {currentRecipe?.name || "Recipe"}
            </button>

            {/* Katta ekran uchun nomni alohida ko'rsatish */}
            <h4 className="d-none d-md-block ms-3">
              {currentRecipe?.name || "Recipe"}
            </h4>
          </div>

          <div className="d-flex">
            <button onClick={handleSave} className="btn btn-success me-2">
              Save
            </button>
            <button onClick={handleDelete} className="btn btn-danger">
              Delete
            </button>
          </div>
        </div>
      </nav>

      <div className="content" id="wood">
        <ol>
          {ingredients?.map((ingredient, index) => (
            <li key={index}>
              <input
                type="text"
                value={ingredient}
                onChange={(e) => {
                  const newIngredients = [...ingredients];
                  newIngredients[index] = e.target.value;
                  setIngredients(newIngredients);
                }}
                className="form-control mb-2"
              />
            </li>
          ))}
        </ol>
        <button
          className="my-3"
          type="button"
          id="addbutton"
          data-bs-toggle="modal"
          data-bs-target="#addIngredientModal"
        >
          Add Ingredient
        </button>

        <div className="modal fade" id="addIngredientModal" tabIndex="-1">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Add a New Ingredient</h5>
                <button
                  type="button"
                  className="btn-close"
                  data-bs-dismiss="modal"
                  aria-label="Close"
                ></button>
              </div>
              <div className="modal-body">
                <input
                  type="text"
                  value={newIngredient}
                  onChange={(e) => setNewIngredient(e.target.value)}
                  placeholder="Ingredient Name"
                  className="form-control"
                />
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  data-bs-dismiss="modal"
                >
                  Close
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleAddIngredient}
                  data-bs-dismiss="modal"
                >
                  Add Ingredient
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Content;
