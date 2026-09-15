import React, { useState, useEffect } from 'react';
import { useFamily } from '../context/FamilyContext';
import { useAuth } from '../context/AuthContext';
import AddIngredientModal from './AddIngredientModal';
import './InventoryPage.css';

const InventoryPage = () => {
  const { currentFamily } = useFamily();
  const { token } = useAuth();
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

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

  const handleIngredientAdded = () => {
    fetchInventory();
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
        <button 
          className="add-item-btn"
          onClick={() => setIsModalOpen(true)}
        >
          + Add Ingredient
        </button>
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

      <AddIngredientModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onIngredientAdded={handleIngredientAdded}
      />
    </div>
  );
};

export default InventoryPage; 