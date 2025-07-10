import React, { useState, useEffect } from 'react';
import { useFamily } from '../context/FamilyContext';
import { useAuth } from '../context/AuthContext';
import './InventoryPage.css';

const InventoryPage = () => {
  const { currentFamily } = useFamily();
  const { token } = useAuth();
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newIngredient, setNewIngredient] = useState({ ingredient: '', amount: '', unit: '' });
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (currentFamily) {
      fetchInventory();
    }
  }, [currentFamily]);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch(`/api/families/${currentFamily._id}/ingredients`, {
        credentials: 'include',
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      });
      if (!response.ok) throw new Error('Failed to fetch ingredients');
      const data = await response.json();
      setInventory(data);
    } catch (error) {
      setError('Failed to load inventory');
      console.error('Error fetching inventory:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddIngredient = async (e) => {
    e.preventDefault();
    if (!newIngredient.ingredient || !newIngredient.amount || !newIngredient.unit) return;
    setAdding(true);
    try {
      const response = await fetch(`/api/families/${currentFamily._id}/ingredients`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        credentials: 'include',
        body: JSON.stringify(newIngredient)
      });
      if (!response.ok) throw new Error('Failed to add ingredient');
      setNewIngredient({ ingredient: '', amount: '', unit: '' });
      fetchInventory();
    } catch (error) {
      setError('Failed to add ingredient');
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="inventory-loading">
        <div className="loading-spinner"></div>
        <p>Loading inventory...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="inventory-error">
        <p>{error}</p>
        <button onClick={fetchInventory}>Try Again</button>
      </div>
    );
  }

  return (
    <div className="inventory-page">
      <div className="inventory-header">
        <h1>Inventory</h1>
        <form className="add-item-form" onSubmit={handleAddIngredient}>
          <input
            type="text"
            placeholder="Ingredient ID"
            value={newIngredient.ingredient}
            onChange={e => setNewIngredient({ ...newIngredient, ingredient: e.target.value })}
            disabled={adding}
          />
          <input
            type="number"
            placeholder="Amount"
            value={newIngredient.amount}
            onChange={e => setNewIngredient({ ...newIngredient, amount: e.target.value })}
            disabled={adding}
          />
          <input
            type="text"
            placeholder="Unit"
            value={newIngredient.unit}
            onChange={e => setNewIngredient({ ...newIngredient, unit: e.target.value })}
            disabled={adding}
          />
          <button type="submit" disabled={adding || !newIngredient.ingredient || !newIngredient.amount || !newIngredient.unit}>Add Ingredient</button>
        </form>
      </div>

      <div className="inventory-filters">
        <select className="filter-select">
          <option value="">All Categories</option>
          <option value="Baking">Baking</option>
          <option value="Dairy">Dairy</option>
          <option value="Meat">Meat</option>
          <option value="Vegetables">Vegetables</option>
          <option value="Fruits">Fruits</option>
          <option value="Pantry">Pantry</option>
        </select>
        
        <input
          type="text"
          placeholder="Search items..."
          className="search-input"
        />
      </div>

      <div className="inventory-grid">
        {inventory.length === 0 ? (
          <div className="no-inventory">
            <div className="no-inventory-icon">📦</div>
            <h3>No items in inventory</h3>
            <p>Start by adding items to your pantry!</p>
          </div>
        ) : (
          inventory.map((item) => (
            <div key={item._id} className="inventory-card">
              <div className="item-header">
                <h3 className="item-name">{item.ingredient?.name || item.name}</h3>
                <span className="item-category">{item.ingredient?.type || item.category}</span>
              </div>
              
              <div className="item-details">
                <div className="item-amount">
                  {item.amount} {item.unit}
                </div>
              </div>
              
              <div className="item-actions">
                <button className="edit-item-btn">Edit</button>
                <button className="use-item-btn">Use</button>
                <button className="remove-item-btn">Remove</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default InventoryPage; 