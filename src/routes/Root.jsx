import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../Components/Sidebar";

const Root = ({ recipes, handleAddRecipe }) => {
  return (
    <div className="d-flex">
      <Sidebar recipes={recipes} handleAddRecipe={handleAddRecipe} />
      <div className="content flex-grow-1">
        <Outlet />
      </div>
    </div>
  );
};

export default Root;
