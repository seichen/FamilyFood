import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useFamily } from '../context/FamilyContext';
import './AddIngredientModal.css';

const UNIT_OPTIONS = [
  'g', 'kg', 'mg', 'mcg', 'oz', 'lb',
  'ml', 'l', 'fl oz', 'cup', 'tbsp', 'tsp', 'pt', 'qt', 'gal',
  'unit', 'piece', 'slice', 'clove', 'head', 'bunch', 'can', 'jar', 'package', 'bag', 'box'
];

const TYPE_OPTIONS = [
  { value: 'solid', label: 'Solid' },
  { value: 'liquid', label: 'Liquid' },
  { value: 'other', label: 'Other' }
];

const AddIngredientModal = ({ isOpen, onClose, onIngredientAdded }) => {
  const { token } = useAuth();
  const { currentFamily } = useFamily();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  
  // Form state
  const [selectedIngredient, setSelectedIngredient] = useState(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [newIngredientName, setNewIngredientName] = useState('');
  const [newIngredientType, setNewIngredientType] = useState('solid');
  const [amount, setAmount] = useState('');
  const [unit, setUnit] = useState('g');

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setSearchTerm('');
      setSearchResults([]);
      setSelectedIngredient(null);
      setIsCreatingNew(false);
      setNewIngredientName('');
      setNewIngredientType('solid');
      setAmount('');
      setUnit('g');
      setError('');
      setSubmitting(false);
    }
  }, [isOpen]);

  // Search ingredients
  const handleSearch = async (search) => {
    if (!search.trim()) {
      setSearchResults([]);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/ingredients?search=${encodeURIComponent(search)}&limit=10`);
      if (!response.ok) throw new Error('Failed to search ingredients');
      const data = await response.json();
      setSearchResults(data.ingredients || []);
    } catch (error) {
      setError('Failed to search ingredients');
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle search input change
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    if (value.trim()) {
      handleSearch(value);
    } else {
      setSearchResults([]);
    }
  };

  // Select an existing ingredient
  const handleSelectIngredient = (ingredient) => {
    setSelectedIngredient(ingredient);
    setIsCreatingNew(false);
    setSearchTerm(ingredient.name);
    setSearchResults([]);
  };

  // Choose to create new ingredient
  const handleCreateNew = () => {
    setIsCreatingNew(true);
    setSelectedIngredient(null);
    setSearchResults([]);
  };

  // Submit the form
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!amount || !unit) {
      setError('Please enter amount and unit');
      return;
    }

    if (!selectedIngredient && !isCreatingNew) {
      setError('Please select an ingredient or create a new one');
      return;
    }

    if (isCreatingNew && !newIngredientName.trim()) {
      setError('Please enter a name for the new ingredient');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      let ingredientToAdd = selectedIngredient;

      // Create new ingredient if needed
      if (isCreatingNew) {
        const createResponse = await fetch('/api/ingredients', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          },
          body: JSON.stringify({
            name: newIngredientName.trim(),
            type: newIngredientType
          })
        });

        if (!createResponse.ok) {
          const errorData = await createResponse.json().catch(() => ({}));
          throw new Error(errorData.message || 'Failed to create ingredient');
        }

        ingredientToAdd = await createResponse.json();
      }

      // Add ingredient to family inventory
      const addResponse = await fetch(`/api/families/${currentFamily._id}/ingredients`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        credentials: 'include',
        body: JSON.stringify({
          ingredient: ingredientToAdd._id,
          amount: parseFloat(amount),
          unit: unit
        })
      });

      if (!addResponse.ok) {
        const errorData = await addResponse.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to add ingredient to inventory');
      }

      onIngredientAdded();
      onClose();
    } catch (error) {
      setError(error.message || 'Failed to add ingredient');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay add-ingredient-modal" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add Ingredient to Inventory</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <form className="modal-body" onSubmit={handleSubmit}>
          {error && <div className="error-message">{error}</div>}

          {/* Search Section */}
          <div className="search-section">
            <label>
              Search Ingredients
              <input
                type="text"
                placeholder="Search for existing ingredients..."
                value={searchTerm}
                onChange={handleSearchChange}
                className="search-input"
                disabled={isCreatingNew}
              />
            </label>

            {loading && (
              <div className="loading-state">
                <div className="loading-spinner"></div>
                <span>Searching...</span>
              </div>
            )}

            {/* Search Results */}
            {searchResults.length > 0 && !isCreatingNew && (
              <div className="search-results">
                <h4>Found Ingredients:</h4>
                <div className="ingredients-list">
                  {searchResults.map((ingredient) => (
                    <div
                      key={ingredient._id}
                      className={`ingredient-item ${selectedIngredient?._id === ingredient._id ? 'selected' : ''}`}
                      onClick={() => handleSelectIngredient(ingredient)}
                    >
                      <span className="ingredient-name">{ingredient.name}</span>
                      <span className="ingredient-type">{ingredient.type}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Create New Option */}
            {searchTerm && !isCreatingNew && (
              <div className="create-new-option">
                <button
                  type="button"
                  className="create-new-btn"
                  onClick={handleCreateNew}
                >
                  + Create new ingredient: "{searchTerm}"
                </button>
              </div>
            )}
          </div>

          {/* Create New Ingredient Form */}
          {isCreatingNew && (
            <div className="create-new-section">
              <h4>Create New Ingredient</h4>
              <div className="form-row">
                <label>
                  Name
                  <input
                    type="text"
                    value={newIngredientName}
                    onChange={(e) => setNewIngredientName(e.target.value)}
                    placeholder="Ingredient name"
                    className="form-input"
                    required
                  />
                </label>
                <label>
                  Type
                  <select
                    value={newIngredientType}
                    onChange={(e) => setNewIngredientType(e.target.value)}
                    className="form-select"
                  >
                    {TYPE_OPTIONS.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          )}

          {/* Selected Ingredient Display */}
          {selectedIngredient && !isCreatingNew && (
            <div className="selected-ingredient">
              <h4>Selected Ingredient:</h4>
              <div className="ingredient-display">
                <span className="ingredient-name">{selectedIngredient.name}</span>
                <span className="ingredient-type">{selectedIngredient.type}</span>
              </div>
            </div>
          )}

          {/* Amount and Unit */}
          <div className="amount-section">
            <h4>Quantity</h4>
            <div className="form-row">
              <label>
                Amount
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0"
                  step="0.01"
                  min="0"
                  className="form-input"
                  required
                />
              </label>
              <label>
                Unit
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="form-select"
                >
                  {UNIT_OPTIONS.map(unitOption => (
                    <option key={unitOption} value={unitOption}>
                      {unitOption}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="modal-actions">
            <button
              type="button"
              className="cancel-btn"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="submit-btn"
              disabled={submitting || (!selectedIngredient && !isCreatingNew)}
            >
              {submitting ? 'Adding...' : 'Add to Inventory'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddIngredientModal; 