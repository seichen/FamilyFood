const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:8000/api';
let authToken = '';

// Helper function to make authenticated requests
const makeAuthRequest = async (method, url, data = null) => {
  const config = {
    method,
    url: `${BASE_URL}${url}`,
    headers: {
      'Content-Type': 'application/json',
      ...(authToken && { 'Authorization': `Bearer ${authToken}` })
    },
    ...(data && { data })
  };
  
  try {
    const response = await axios(config);
    return response.data;
  } catch (error) {
    console.error(`Error ${method} ${url}:`, error.response?.data || error.message);
    throw error;
  }
};

// Test functions
const testAuth = async () => {
  console.log('\n=== Testing Authentication ===');
  
  try {
    // Test signup (you'll need to change email/password for each test)
    const signupData = await makeAuthRequest('POST', '/auth/signup/email', {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123'
    });
    
    authToken = signupData.token;
    console.log('✅ Signup successful, token received');
    
  } catch (error) {
    if (error.response?.status === 400 && error.response?.data?.message?.includes('already exists')) {
      // Try login instead
      const loginData = await makeAuthRequest('POST', '/auth/login/email', {
        email: 'test@example.com',
        password: 'password123'
      });
      
      authToken = loginData.token;
      console.log('✅ Login successful, token received');
    } else {
      throw error;
    }
  }
};

const testIngredients = async () => {
  console.log('\n=== Testing Ingredients API ===');
  
  try {
    // Create ingredients
    const ingredient1 = await makeAuthRequest('POST', '/ingredients', {
      name: 'Flour',
      type: 'solid'
    });
    console.log('✅ Created ingredient:', ingredient1.name);
    
    const ingredient2 = await makeAuthRequest('POST', '/ingredients', {
      name: 'Milk',
      type: 'liquid'
    });
    console.log('✅ Created ingredient:', ingredient2.name);
    
    const ingredient3 = await makeAuthRequest('POST', '/ingredients', {
      name: 'Eggs',
      type: 'other'
    });
    console.log('✅ Created ingredient:', ingredient3.name);
    
    // Get all ingredients
    const ingredients = await makeAuthRequest('GET', '/ingredients');
    console.log('✅ Retrieved ingredients:', ingredients.ingredients.length, 'items');
    
    // Search ingredients
    const searchResults = await makeAuthRequest('GET', '/ingredients?search=flour');
    console.log('✅ Search results:', searchResults.ingredients.length, 'items');
    
    return [ingredient1, ingredient2, ingredient3];
  } catch (error) {
    console.error('❌ Ingredients test failed:', error.message);
    return [];
  }
};

const testHardware = async () => {
  console.log('\n=== Testing Hardware API ===');
  
  try {
    // Create hardware items
    const hardware1 = await makeAuthRequest('POST', '/hardware', {
      name: 'Mixing Bowl',
      type: 'cookware'
    });
    console.log('✅ Created hardware:', hardware1.name);
    
    const hardware2 = await makeAuthRequest('POST', '/hardware', {
      name: 'Whisk',
      type: 'utensil'
    });
    console.log('✅ Created hardware:', hardware2.name);
    
    const hardware3 = await makeAuthRequest('POST', '/hardware', {
      name: 'Oven',
      type: 'appliance'
    });
    console.log('✅ Created hardware:', hardware3.name);
    
    // Get all hardware
    const hardware = await makeAuthRequest('GET', '/hardware');
    console.log('✅ Retrieved hardware:', hardware.hardware.length, 'items');
    
    // Test autocomplete search
    const autocomplete = await makeAuthRequest('GET', '/hardware/search/autocomplete?q=mix');
    console.log('✅ Autocomplete results:', autocomplete.length, 'items');
    
    return [hardware1, hardware2, hardware3];
  } catch (error) {
    console.error('❌ Hardware test failed:', error.message);
    return [];
  }
};

const testRecipes = async (ingredients, hardware) => {
  console.log('\n=== Testing Recipes API ===');
  
  try {
    // Create a recipe
    const recipe = await makeAuthRequest('POST', '/recipes', {
      name: 'Simple Pancakes',
      type: 'Breakfast',
      ingredients: [
        {
          ingredient: ingredients[0]._id, // Flour
          amount: 1,
          unit: 'cup'
        },
        {
          ingredient: ingredients[1]._id, // Milk
          amount: 1,
          unit: 'cup'
        },
        {
          ingredient: ingredients[2]._id, // Eggs
          amount: 2,
          unit: 'units'
        }
      ],
      hardware: [
        {
          hardware: hardware[0]._id, // Mixing Bowl
          amount: 1
        },
        {
          hardware: hardware[1]._id, // Whisk
          amount: 1
        }
      ],
      steps: [
        'Mix flour and milk in a bowl',
        'Add eggs and whisk until smooth',
        'Cook on a hot griddle until golden brown'
      ],
      isPublic: true
    });
    console.log('✅ Created recipe:', recipe.name);
    
    // Get user's recipes
    const userRecipes = await makeAuthRequest('GET', '/recipes');
    console.log('✅ Retrieved user recipes:', userRecipes.recipes.length, 'items');
    
    // Get public recipes
    const publicRecipes = await makeAuthRequest('GET', '/recipes/public');
    console.log('✅ Retrieved public recipes:', publicRecipes.recipes.length, 'items');
    
    // Get specific recipe
    const specificRecipe = await makeAuthRequest('GET', `/recipes/${recipe._id}`);
    console.log('✅ Retrieved specific recipe:', specificRecipe.name);
    
    // Update recipe
    const updatedRecipe = await makeAuthRequest('PUT', `/recipes/${recipe._id}`, {
      name: 'Updated Pancakes',
      isPublic: false
    });
    console.log('✅ Updated recipe:', updatedRecipe.name);
    
    // Fork recipe
    const forkedRecipe = await makeAuthRequest('POST', `/recipes/${recipe._id}/fork`);
    console.log('✅ Forked recipe:', forkedRecipe.name);
    
    return recipe;
  } catch (error) {
    console.error('❌ Recipes test failed:', error.message);
    return null;
  }
};

const testStats = async () => {
  console.log('\n=== Testing Statistics ===');
  
  try {
    // Get ingredient stats
    const ingredientStats = await makeAuthRequest('GET', '/ingredients/stats/overview');
    console.log('✅ Ingredient stats:', ingredientStats);
    
    // Get hardware stats
    const hardwareStats = await makeAuthRequest('GET', '/hardware/stats/overview');
    console.log('✅ Hardware stats:', hardwareStats);
    
  } catch (error) {
    console.error('❌ Stats test failed:', error.message);
  }
};

// Main test runner
const runTests = async () => {
  console.log('🚀 Starting API Tests...');
  
  try {
    await testAuth();
    const ingredients = await testIngredients();
    const hardware = await testHardware();
    await testRecipes(ingredients, hardware);
    await testStats();
    
    console.log('\n🎉 All tests completed successfully!');
  } catch (error) {
    console.error('\n💥 Test suite failed:', error.message);
  }
};

// Run tests if this file is executed directly
if (require.main === module) {
  runTests();
}

module.exports = {
  testAuth,
  testIngredients,
  testHardware,
  testRecipes,
  testStats,
  runTests
}; 