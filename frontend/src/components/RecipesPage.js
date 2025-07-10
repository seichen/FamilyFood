import React, { useState, useEffect } from 'react';
import { useFamily } from '../context/FamilyContext';
import './RecipesPage.css';

const RecipesPage = () => {
  const { currentFamily } = useFamily();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (currentFamily) {
      fetchRecipes();
    }
  }, [currentFamily]);

  const fetchRecipes = async () => {
    try {
      setLoading(true);
      // This would be replaced with actual API call
      // const response = await axios.get(`/api/families/${currentFamily._id}/recipes`);
      // setRecipes(response.data);
      
      // Placeholder data for now
      setRecipes([
        {
          _id: '1',
          name: 'Spaghetti Carbonara',
          type: 'Dinner',
          creatorName: 'Mom',
          ingredients: ['Pasta', 'Eggs', 'Bacon', 'Parmesan'],
          steps: ['Boil pasta', 'Cook bacon', 'Mix with eggs']
        },
        {
          _id: '2',
          name: 'Chocolate Chip Cookies',
          type: 'Dessert',
          creatorName: 'Dad',
          ingredients: ['Flour', 'Butter', 'Chocolate chips', 'Sugar'],
          steps: ['Mix ingredients', 'Bake at 350°F', 'Let cool']
        }
      ]);
    } catch (error) {
      setError('Failed to load recipes');
      console.error('Error fetching recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="recipes-loading">
        <div className="loading-spinner"></div>
        <p>Loading recipes...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="recipes-error">
        <p>{error}</p>
        <button onClick={fetchRecipes}>Try Again</button>
      </div>
    );
  }

  return (
    <div className="recipes-page">
      <div className="recipes-header">
        <h1>Recipes</h1>
        <button className="add-recipe-btn">+ Add Recipe</button>
      </div>

      <div className="recipes-filters">
        <select className="filter-select">
          <option value="">All Types</option>
          <option value="Breakfast">Breakfast</option>
          <option value="Lunch">Lunch</option>
          <option value="Dinner">Dinner</option>
          <option value="Snack">Snack</option>
          <option value="Dessert">Dessert</option>
        </select>
        
        <input
          type="text"
          placeholder="Search recipes..."
          className="search-input"
        />
      </div>

      <div className="recipes-grid">
        {recipes.length === 0 ? (
          <div className="no-recipes">
            <div className="no-recipes-icon">🍳</div>
            <h3>No recipes yet</h3>
            <p>Start by adding your first recipe!</p>
            <button className="add-first-recipe-btn">Add Recipe</button>
          </div>
        ) : (
          recipes.map((recipe) => (
            <div key={recipe._id} className="recipe-card">
              <div className="recipe-header">
                <h3 className="recipe-name">{recipe.name}</h3>
                <span className="recipe-type">{recipe.type}</span>
              </div>
              
              <div className="recipe-creator">
                Created by {recipe.creatorName}
              </div>
              
              <div className="recipe-ingredients">
                <h4>Ingredients:</h4>
                <ul>
                  {recipe.ingredients.slice(0, 3).map((ingredient, index) => (
                    <li key={index}>{ingredient}</li>
                  ))}
                  {recipe.ingredients.length > 3 && (
                    <li>+{recipe.ingredients.length - 3} more</li>
                  )}
                </ul>
              </div>
              
              <div className="recipe-actions">
                <button className="view-recipe-btn">View Recipe</button>
                <button className="edit-recipe-btn">Edit</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default RecipesPage; 