import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useFamily } from '../context/FamilyContext';
import './RecipeSearchModal.css'; // Reuse modal styles

const UNIT_OPTIONS = [
  'g', 'kg', 'mg', 'mcg', 'oz', 'lb',
  'ml', 'l', 'fl oz', 'cup', 'tbsp', 'tsp', 'pt', 'qt', 'gal',
  'unit', 'piece', 'slice', 'clove', 'head', 'bunch', 'can', 'jar', 'package', 'bag', 'box'
];

const TYPE_OPTIONS = [
  'Breakfast', 'Lunch', 'Dinner', 'Snack', 'Dessert', 'Appetizer', 'Beverage', 'Other'
];

const INGREDIENT_TYPE_OPTIONS = [
  { value: 'solid', label: 'Solid' },
  { value: 'liquid', label: 'Liquid' },
  { value: 'other', label: 'Other' }
];

const CreateRecipeModal = ({ isOpen, onClose, onRecipeCreated }) => {
  const { token } = useAuth();
  const { currentFamily } = useFamily();
  const [name, setName] = useState('');
  const [type, setType] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [steps, setSteps] = useState(['']);
  const [ingredients, setIngredients] = useState([
    { ingredient: null, ingredientName: '', ingredientType: 'solid', amount: '', unit: 'g', isNew: false, searchResults: [], loading: false, showCreate: false }
  ]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setName('');
      setType('');
      setIsPublic(false);
      setSteps(['']);
      setIngredients([
        { ingredient: null, ingredientName: '', ingredientType: 'solid', amount: '', unit: 'g', isNew: false, searchResults: [], loading: false, showCreate: false }
      ]);
      setError('');
      setSubmitting(false);
    }
  }, [isOpen]);

  // Ingredient search handler
  const handleIngredientSearch = async (idx, search) => {
    setIngredients(prev => prev.map((ing, i) => i === idx ? { ...ing, loading: true, ingredientName: search, showCreate: false } : ing));
    try {
      const res = await fetch(`/api/ingredients?search=${encodeURIComponent(search)}&limit=10`);
      const data = await res.json();
      setIngredients(prev => prev.map((ing, i) =>
        i === idx ? { ...ing, searchResults: data.ingredients, loading: false, showCreate: search && !data.ingredients.some(ingr => ingr.name.toLowerCase() === search.toLowerCase()) } : ing
      ));
    } catch {
      setIngredients(prev => prev.map((ing, i) => i === idx ? { ...ing, searchResults: [], loading: false, showCreate: true } : ing));
    }
  };

  // Add/Remove step
  const addStep = () => setSteps([...steps, '']);
  const removeStep = idx => setSteps(steps.filter((_, i) => i !== idx));
  const updateStep = (idx, val) => setSteps(steps.map((s, i) => i === idx ? val : s));

  // Add/Remove ingredient
  const addIngredient = () => setIngredients([...ingredients, { ingredient: null, ingredientName: '', ingredientType: 'solid', amount: '', unit: 'g', isNew: false, searchResults: [], loading: false, showCreate: false }]);
  const removeIngredient = idx => setIngredients(ingredients.filter((_, i) => i !== idx));

  // Select ingredient from search
  const selectIngredient = (idx, ingr) => setIngredients(prev => prev.map((ing, i) => i === idx ? { ...ing, ingredient: ingr, ingredientName: ingr.name, isNew: false, showCreate: false } : ing));

  // Choose to create new ingredient
  const chooseCreateIngredient = idx => setIngredients(prev => prev.map((ing, i) => i === idx ? { ...ing, isNew: true, showCreate: false } : ing));
  const setIngredientType = (idx, val) => setIngredients(prev => prev.map((ing, i) => i === idx ? { ...ing, ingredientType: val } : ing));

  // Update ingredient fields
  const updateIngredientField = (idx, field, val) => setIngredients(prev => prev.map((ing, i) => i === idx ? { ...ing, [field]: val } : ing));

  // Submit handler with API integration
  const handleSubmit = async e => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      // 1. Create new ingredients if needed
      const updatedIngredients = await Promise.all(ingredients.map(async (ing) => {
        if (ing.isNew && ing.ingredientName) {
          // Create ingredient
          const res = await fetch('/api/ingredients', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(token ? { 'Authorization': `Bearer ${token}` } : {})
            },
            body: JSON.stringify({ name: ing.ingredientName, type: ing.ingredientType })
          });
          if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            throw new Error(errData.message || 'Failed to create ingredient');
          }
          const newIng = await res.json();
          return { ...ing, ingredient: newIng, isNew: false };
        }
        return ing;
      }));

      // 2. Prepare recipe payload
      const recipePayload = {
        name,
        type,
        isPublic,
        steps: steps.filter(s => s.trim()),
        ingredients: updatedIngredients.map(ing => ({
          ingredient: ing.ingredient?._id || ing.ingredient?._id || ing.ingredient, // fallback
          amount: Number(ing.amount),
          unit: ing.unit
        }))
      };
      console.log('Recipe payload:', recipePayload);

      // 3. Submit recipe
      const res = await fetch(`/api/families/${currentFamily._id}/recipes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        credentials: 'include',
        body: JSON.stringify(recipePayload)
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        console.error('Recipe creation error:', errData);
        throw new Error(errData.message || 'Failed to create recipe');
      }
      setSubmitting(false);
      onRecipeCreated && onRecipeCreated();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to create recipe');
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Create Recipe</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form className="modal-body" onSubmit={handleSubmit}>
          {error && <div className="error-message">{error}</div>}
          <label>
            Name
            <input type="text" value={name} onChange={e => setName(e.target.value)} required className="search-input" />
          </label>
          <label>
            Type
            <select value={type} onChange={e => setType(e.target.value)} required className="type-filter">
              <option value="">Select type</option>
              {TYPE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '1rem 0' }}>
            <input type="checkbox" checked={isPublic} onChange={e => setIsPublic(e.target.checked)} />
            Public Recipe
          </label>

          <div style={{ margin: '1.5rem 0 0.5rem 0', fontWeight: 500 }}>Steps</div>
          {steps.map((step, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: 8 }}>
              <input
                type="text"
                value={step}
                onChange={e => updateStep(idx, e.target.value)}
                required
                placeholder={`Step ${idx + 1}`}
                className="search-input"
                style={{ flex: 1 }}
              />
              {steps.length > 1 && (
                <button type="button" onClick={() => removeStep(idx)} style={{ fontSize: 18, color: '#dc2626', background: 'none', border: 'none', cursor: 'pointer' }}>🗑️</button>
              )}
            </div>
          ))}
          <button type="button" onClick={addStep} className="search-btn" style={{ marginBottom: 16 }}>Add Step</button>

          <div style={{ margin: '1.5rem 0 0.5rem 0', fontWeight: 500 }}>Ingredients</div>
          {ingredients.map((ing, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
              <div style={{ flex: 2, minWidth: 120 }}>
                <input
                  type="text"
                  value={ing.ingredientName}
                  onChange={e => {
                    updateIngredientField(idx, 'ingredientName', e.target.value);
                    handleIngredientSearch(idx, e.target.value);
                  }}
                  placeholder="Search or enter ingredient"
                  className="search-input"
                  style={{ width: '100%' }}
                  required
                  autoComplete="off"
                />
                {ing.loading && <div style={{ fontSize: 12 }}>Searching...</div>}
                {ing.searchResults.length > 0 && !ing.isNew && (
                  <div style={{ background: '#fff', border: '1px solid #eee', borderRadius: 4, marginTop: 2, zIndex: 10, position: 'absolute', width: '90%' }}>
                    {ing.searchResults.map(opt => (
                      <div key={opt._id} style={{ padding: 4, cursor: 'pointer' }} onClick={() => selectIngredient(idx, opt)}>{opt.name}</div>
                    ))}
                  </div>
                )}
                {ing.showCreate && !ing.isNew && (
                  <div style={{ background: '#fff', border: '1px solid #eee', borderRadius: 4, marginTop: 2, zIndex: 10, position: 'absolute', width: '90%' }}>
                    <div style={{ padding: 4, cursor: 'pointer', color: '#2563eb' }} onClick={() => chooseCreateIngredient(idx)}>
                      + Create "{ing.ingredientName}"
                    </div>
                  </div>
                )}
                {ing.isNew && (
                  <select value={ing.ingredientType} onChange={e => setIngredientType(idx, e.target.value)} className="type-filter" style={{ marginTop: 2 }}>
                    {INGREDIENT_TYPE_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                  </select>
                )}
              </div>
              <input
                type="number"
                value={ing.amount}
                onChange={e => updateIngredientField(idx, 'amount', e.target.value)}
                placeholder="Amount"
                className="search-input"
                style={{ width: 80 }}
                required
                min={0}
                step="any"
              />
              <select
                value={ing.unit}
                onChange={e => updateIngredientField(idx, 'unit', e.target.value)}
                className="type-filter"
                style={{ width: 90 }}
              >
                {UNIT_OPTIONS.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
              {ingredients.length > 1 && (
                <button type="button" onClick={() => removeIngredient(idx)} style={{ fontSize: 18, color: '#dc2626', background: 'none', border: 'none', cursor: 'pointer' }}>🗑️</button>
              )}
            </div>
          ))}
          <button type="button" onClick={addIngredient} className="search-btn" style={{ marginBottom: 16 }}>Add Ingredient</button>

          <button type="submit" className="search-btn" disabled={submitting} style={{ width: '100%', marginTop: 16 }}>
            {submitting ? 'Creating...' : 'Create Recipe'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateRecipeModal; 