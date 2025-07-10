import React, { useState, useEffect } from 'react';
import { useFamily } from '../context/FamilyContext';
import './InventoryPage.css';

const InventoryPage = () => {
  const { currentFamily } = useFamily();
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (currentFamily) {
      fetchInventory();
    }
  }, [currentFamily]);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      // This would be replaced with actual API call
      // const response = await axios.get(`/api/families/${currentFamily._id}/inventory`);
      // setInventory(response.data);
      
      // Placeholder data for now
      setInventory([
        {
          _id: '1',
          name: 'Flour',
          amount: 2.5,
          unit: 'kg',
          category: 'Baking',
          expiryDate: '2024-03-15'
        },
        {
          _id: '2',
          name: 'Milk',
          amount: 1,
          unit: 'L',
          category: 'Dairy',
          expiryDate: '2024-01-20'
        },
        {
          _id: '3',
          name: 'Chicken Breast',
          amount: 500,
          unit: 'g',
          category: 'Meat',
          expiryDate: '2024-01-18'
        }
      ]);
    } catch (error) {
      setError('Failed to load inventory');
      console.error('Error fetching inventory:', error);
    } finally {
      setLoading(false);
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
        <button className="add-item-btn">+ Add Item</button>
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
            <button className="add-first-item-btn">Add Item</button>
          </div>
        ) : (
          inventory.map((item) => (
            <div key={item._id} className="inventory-card">
              <div className="item-header">
                <h3 className="item-name">{item.name}</h3>
                <span className="item-category">{item.category}</span>
              </div>
              
              <div className="item-details">
                <div className="item-amount">
                  {item.amount} {item.unit}
                </div>
                <div className="item-expiry">
                  Expires: {new Date(item.expiryDate).toLocaleDateString()}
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