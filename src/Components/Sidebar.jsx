import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

const Sidebar = ({ recipes, handleAddRecipe }) => {
  const [name, setName] = useState("");
  const navigate = useNavigate();

  const handleSubmit = () => {
    if (!name.trim()) return;
    handleAddRecipe(name.trim());
    setName("");
  };

  const handleDeleteRecipe = (id) => {
    // Add your delete logic here
    console.log("Delete recipe", id);
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex flex-col w-64 sidebar bg-white shadow-lg p-4">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">My Recipes</h2>

        <div className="flex space-x-2 mb-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Recipe Name"
            className="flex-grow px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
          <button
            onClick={handleSubmit}
            className="bg-sky-500 hover:bg-sky-600 text-white px-4 py-2 rounded-md"
          >
            <i className="bi bi-plus-lg"></i>
          </button>
        </div>

        <ul className="space-y-2 overflow-y-auto flex-grow">
          {recipes?.map((recipe) => (
            <li
              key={recipe.id}
              className="flex justify-between items-center bg-gray-50 px-3 py-2 rounded-md hover:bg-gray-100"
            >
              <NavLink
                to={`/recipe/${recipe.id}`}
                className="text-gray-800 font-medium w-full"
              >
                {recipe.name}
              </NavLink>
              <i
                className="bi bi-x-lg text-red-500 cursor-pointer hover:text-red-700 ml-2"
                onClick={() => handleDeleteRecipe(recipe.id)}
              ></i>
            </li>
          ))}
        </ul>
      </div>

      {/* Mobile Sidebar Button */}
      {/* <div className="md:hidden p-4 bg-white shadow">
        <button
          className="text-gray-700"
          data-bs-toggle="offcanvas"
          data-bs-target="#offcanvasSidebar"
        >
          <i className="bi bi-list text-2xl"></i>
        </button>
      </div> */}

      {/* Offcanvas Sidebar for Mobile */}
      <div
        className="offcanvas offcanvas-start"
        tabIndex="-1"
        id="offcanvasSidebar"
      >
        <div className="offcanvas-header border-b">
          <h5 className="offcanvas-title font-semibold">My Recipes</h5>
          <button
            type="button"
            className="btn-close"
            data-bs-dismiss="offcanvas"
            aria-label="Close"
          ></button>
        </div>

        <div className="offcanvas-body flex flex-col space-y-4">
          <div className="flex space-x-2">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Recipe Name"
              className="form-control"
            />
            <button
              onClick={handleSubmit}
              className="btn btn-primary"
              data-bs-dismiss="offcanvas"
            >
              Add
            </button>
          </div>

          <ul className="space-y-2">
            {recipes?.map((recipe) => (
              <li
                key={recipe.id}
                className="d-flex justify-between align-items-center border-bottom py-2"
                onClick={() => navigate(`/recipe/${recipe.id}`)}
              >
                <NavLink
                  to={`/recipe/${recipe.id}`}
                  className="text-decoration-none text-dark flex-grow"
                  data-bs-dismiss="offcanvas"
                >
                  {recipe.name}
                </NavLink>
                <i
                  className="bi bi-x-lg text-danger cursor-pointer"
                  onClick={() => handleDeleteRecipe(recipe.id)}
                ></i>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
