import React, { useState, useEffect } from 'react';
import { useFamily } from '../context/FamilyContext';
import { useAuth } from '../context/AuthContext';
import RecipeSearchModal from './RecipeSearchModal';
import CreateRecipeModal from './CreateRecipeModal';
import './RecipesPage.css';

const RecipesPage = () => {
  const { currentFamily } = useFamily();
  const { token } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  useEffect(() => {
    if (currentFamily) {
      fetchRecipes();
    }
  }, [currentFamily]);

  const fetchRecipes = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch(`/api/families/${currentFamily._id}/recipes`, {
        credentials: 'include',
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error('Failed to fetch recipes');
      const data = await response.json();
      setRecipes(data);
    } catch (error) {
      setError('Failed to load recipes');
      console.error('Error fetching recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRecipeAdded = () => {
    fetchRecipes();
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
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button 
            className="add-recipe-btn"
            onClick={() => setIsModalOpen(true)}
          >
            Add Recipe
          </button>
          <button
            className="add-recipe-btn"
            style={{ background: 'var(--color-primary-dark)' }}
            onClick={() => setIsCreateModalOpen(true)}
          >
            Create Recipe
          </button>
        </div>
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
          </div>
        ) : (
          recipes.map((recipe) => (
            <div key={recipe._id} className="recipe-card">
              <div className="recipe-header">
                <h3 className="recipe-name">{recipe.name}</h3>
                <span className="recipe-type">{recipe.type}</span>
              </div>
              
              <div className="recipe-creator">
                Created by {recipe.creatorId?.name || 'Unknown'}
              </div>
              
              <div className="recipe-ingredients">
                <h4>Ingredients:</h4>
                <ul>
                  {recipe.ingredients && recipe.ingredients.slice(0, 3).map((ingredient, index) => (
                    <li key={index}>{ingredient.ingredient?.name || ingredient.ingredient || ingredient}</li>
                  ))}
                  {recipe.ingredients && recipe.ingredients.length > 3 && (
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

      <RecipeSearchModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onRecipeAdded={handleRecipeAdded}
        title="Search Public Recipes"
      />
      <CreateRecipeModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onRecipeCreated={handleRecipeAdded}
      />
    </div>
  );
};

export default RecipesPage; 