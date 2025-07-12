import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useFamily } from '../context/FamilyContext';
import './RecipeSearchModal.css';

const RecipeSearchModal = ({ isOpen, onClose, onRecipeAdded, title = "Search Recipes" }) => {
  const { token } = useAuth();
  const { currentFamily } = useFamily();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (isOpen) {
      fetchRecipes();
    }
  }, [isOpen, currentPage, selectedType]);

  const fetchRecipes = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Fetch both public recipes and family recipes
      const [publicRecipesResponse, familyRecipesResponse] = await Promise.all([
        fetchPublicRecipes(),
        fetchFamilyRecipes()
      ]);
      
      // Combine and deduplicate recipes
      const allRecipes = [...publicRecipesResponse, ...familyRecipesResponse];
      const uniqueRecipes = allRecipes.filter((recipe, index, self) => 
        index === self.findIndex(r => r._id === recipe._id)
      );
      
      setRecipes(uniqueRecipes);
      setTotalPages(1); // Since we're combining results, we'll handle pagination differently
    } catch (error) {
      setError('Failed to load recipes');
      console.error('Error fetching recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPublicRecipes = async () => {
    try {
      const params = new URLSearchParams({
        page: currentPage,
        limit: 20
      });
      
      if (selectedType) {
        params.append('type', selectedType);
      }

      const response = await fetch(`/api/recipes/public?${params}`, {
        credentials: 'include',
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      });
      
      if (!response.ok) throw new Error('Failed to fetch public recipes');
      
      const data = await response.json();
      return data.recipes || [];
    } catch (error) {
      console.error('Error fetching public recipes:', error);
      return [];
    }
  };

  const fetchFamilyRecipes = async () => {
    try {
      if (!currentFamily) return [];

      const response = await fetch(`/api/families/${currentFamily._id}/recipes`, {
        credentials: 'include',
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      });
      
      if (!response.ok) throw new Error('Failed to fetch family recipes');
      
      const familyRecipes = await response.json();
      
      // Filter by type if selected
      if (selectedType) {
        return familyRecipes.filter(recipe => recipe.type === selectedType);
      }
      
      return familyRecipes;
    } catch (error) {
      console.error('Error fetching family recipes:', error);
      return [];
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchRecipes();
  };

  const handleAddRecipe = async (recipeId) => {
    try {
      // If onRecipeAdded is provided, use it (for calendar slots)
      if (onRecipeAdded) {
        onRecipeAdded(recipeId);
        return;
      }

      // Otherwise, add to family (default behavior)
      const response = await fetch(`/api/families/${currentFamily._id}/recipes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        credentials: 'include',
        body: JSON.stringify({ recipeId })
      });
      
      if (!response.ok) throw new Error('Failed to add recipe');
      
      onClose();
    } catch (error) {
      setError('Failed to add recipe to family');
      console.error('Error adding recipe:', error);
    }
  };

  const filteredRecipes = recipes.filter(recipe =>
    recipe.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    recipe.creatorId?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <form className="search-form" onSubmit={handleSearch}>
            <div className="search-inputs">
              <input
                type="text"
                placeholder="Search recipes by name or creator..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="type-filter"
              >
                <option value="">All Types</option>
                <option value="Breakfast">Breakfast</option>
                <option value="Lunch">Lunch</option>
                <option value="Dinner">Dinner</option>
                <option value="Snack">Snack</option>
                <option value="Dessert">Dessert</option>
                <option value="Appetizer">Appetizer</option>
                <option value="Beverage">Beverage</option>
                <option value="Other">Other</option>
              </select>
              <button type="submit" className="search-btn">Search</button>
            </div>
          </form>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {loading ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Loading recipes...</p>
            </div>
          ) : (
            <>
              <div className="recipes-grid">
                {filteredRecipes.length === 0 ? (
                  <div className="no-results">
                    <div className="no-results-icon">🔍</div>
                    <h3>No recipes found</h3>
                    <p>Try adjusting your search terms or filters</p>
                  </div>
                ) : (
                  filteredRecipes.map((recipe) => (
                    <div key={recipe._id} className="recipe-card">
                      <div className="recipe-header">
                        <h3 className="recipe-name">{recipe.name}</h3>
                        <span className="recipe-type">{recipe.type}</span>
                      </div>
                      
                      <div className="recipe-creator">
                        by {recipe.creatorId?.name || 'Unknown'}
                        {recipe.isPublic && <span className="public-badge">Public</span>}
                      </div>
                      
                      <div className="recipe-ingredients">
                        <h4>Ingredients:</h4>
                        <ul>
                          {recipe.ingredients && recipe.ingredients.slice(0, 3).map((ingredient, index) => (
                            <li key={index}>
                              {ingredient.ingredient?.name || ingredient.ingredient || ingredient}
                            </li>
                          ))}
                          {recipe.ingredients && recipe.ingredients.length > 3 && (
                            <li>+{recipe.ingredients.length - 3} more</li>
                          )}
                        </ul>
                      </div>
                      
                      <div className="recipe-actions">
                        <button 
                          className="add-recipe-btn"
                          onClick={() => handleAddRecipe(recipe._id)}
                        >
                          {onRecipeAdded ? 'Select Recipe' : 'Add to Family'}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {totalPages > 1 && (
                <div className="pagination">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    className="pagination-btn"
                  >
                    Previous
                  </button>
                  <span className="page-info">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                    className="pagination-btn"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecipeSearchModal; 