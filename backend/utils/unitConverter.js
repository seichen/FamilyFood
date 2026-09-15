// Unit conversion utilities for ingredient calculations
// All conversions are to the smallest unit for accurate calculations

const UNIT_CONVERSIONS = {
  // Weight conversions (grams as base unit)
  'g': 1,
  'kg': 1000,
  'mg': 0.001,
  'mcg': 0.000001,
  'oz': 28.3495,
  'lb': 453.592,
  
  // Volume conversions (milliliters as base unit)
  'ml': 1,
  'l': 1000,
  'fl oz': 29.5735,
  'cup': 236.588,
  'tbsp': 14.7868,
  'tsp': 4.92892,
  'pt': 473.176,
  'qt': 946.353,
  'gal': 3785.41,
  
  // Count units (no conversion needed)
  'unit': 1,
  'piece': 1,
  'slice': 1,
  'clove': 1,
  'head': 1,
  'bunch': 1,
  'can': 1,
  'jar': 1,
  'package': 1,
  'bag': 1,
  'box': 1
};

// Ingredient-specific density conversions (grams per cup)
// These are approximate values and can vary by brand/type
const INGREDIENT_DENSITIES = {
  // Flours
  'all-purpose flour': 120, // g per cup
  'bread flour': 127,
  'cake flour': 114,
  'whole wheat flour': 120,
  'almond flour': 96,
  'coconut flour': 112,
  'flour': 120, // default for generic flour
  
  // Sugars
  'granulated sugar': 200,
  'brown sugar': 220,
  'powdered sugar': 120,
  'sugar': 200, // default for generic sugar
  
  // Other common ingredients
  'butter': 227,
  'milk': 240,
  'water': 240,
  'oil': 216,
  'honey': 340,
  'maple syrup': 322,
  'cornstarch': 128,
  'baking powder': 192,
  'baking soda': 192,
  'salt': 292,
  'cocoa powder': 85,
  'chocolate chips': 170,
  'rolled oats': 80,
  'rice': 185,
  'pasta': 100,
  'breadcrumbs': 108,
  'grated cheese': 113,
  'chopped nuts': 120,
  'raisins': 165,
  'dried cranberries': 120
};

// Unit categories for determining if conversion is possible
const UNIT_CATEGORIES = {
  weight: ['g', 'kg', 'mg', 'mcg', 'oz', 'lb'],
  volume: ['ml', 'l', 'fl oz', 'cup', 'tbsp', 'tsp', 'pt', 'qt', 'gal'],
  count: ['unit', 'piece', 'slice', 'clove', 'head', 'bunch', 'can', 'jar', 'package', 'bag', 'box']
};

/**
 * Convert amount to base unit (grams for weight, ml for volume, count for count units)
 * @param {number} amount - The amount to convert
 * @param {string} unit - The unit to convert from
 * @returns {number} - Amount in base unit
 */
function convertToBaseUnit(amount, unit) {
  const normalizedUnit = unit.toLowerCase().trim();
  
  if (!UNIT_CONVERSIONS[normalizedUnit]) {
    console.warn(`Unknown unit: ${unit}, treating as count unit`);
    return amount; // Treat unknown units as count units
  }
  
  return amount * UNIT_CONVERSIONS[normalizedUnit];
}

/**
 * Convert from base unit to target unit
 * @param {number} baseAmount - Amount in base unit
 * @param {string} targetUnit - Unit to convert to
 * @returns {number} - Amount in target unit
 */
function convertFromBaseUnit(baseAmount, targetUnit) {
  const normalizedUnit = targetUnit.toLowerCase().trim();
  
  if (!UNIT_CONVERSIONS[normalizedUnit]) {
    console.warn(`Unknown unit: ${targetUnit}, treating as count unit`);
    return baseAmount; // Treat unknown units as count units
  }
  
  return baseAmount / UNIT_CONVERSIONS[normalizedUnit];
}

/**
 * Check if two units can be converted between each other
 * @param {string} unit1 - First unit
 * @param {string} unit2 - Second unit
 * @returns {boolean} - True if conversion is possible
 */
function canConvertUnits(unit1, unit2) {
  const normalizedUnit1 = unit1.toLowerCase().trim();
  const normalizedUnit2 = unit2.toLowerCase().trim();
  
  // If units are the same, conversion is always possible
  if (normalizedUnit1 === normalizedUnit2) {
    return true;
  }
  
  // Check if both units are in the same category
  for (const category of Object.values(UNIT_CATEGORIES)) {
    if (category.includes(normalizedUnit1) && category.includes(normalizedUnit2)) {
      return true;
    }
  }
  
  return false;
}

/**
 * Get the category of a unit
 * @param {string} unit - The unit to categorize
 * @returns {string} - Category name ('weight', 'volume', 'count', or 'unknown')
 */
function getUnitCategory(unit) {
  const normalizedUnit = unit.toLowerCase().trim();
  
  for (const [category, units] of Object.entries(UNIT_CATEGORIES)) {
    if (units.includes(normalizedUnit)) {
      return category;
    }
  }
  
  return 'unknown';
}

/**
 * Convert amount from one unit to another
 * @param {number} amount - Amount to convert
 * @param {string} fromUnit - Unit to convert from
 * @param {string} toUnit - Unit to convert to
 * @returns {number|null} - Converted amount or null if conversion not possible
 */
function convertUnit(amount, fromUnit, toUnit) {
  if (!canConvertUnits(fromUnit, toUnit)) {
    return null;
  }
  
  const baseAmount = convertToBaseUnit(amount, fromUnit);
  return convertFromBaseUnit(baseAmount, toUnit);
}

/**
 * Convert weight to volume or volume to weight using ingredient density
 * @param {number} amount - Amount to convert
 * @param {string} fromUnit - Unit to convert from
 * @param {string} toUnit - Unit to convert to
 * @param {string} ingredientName - Name of the ingredient for density lookup
 * @returns {number|null} - Converted amount or null if conversion not possible
 */
function convertWithDensity(amount, fromUnit, toUnit, ingredientName) {
  const normalizedName = ingredientName.toLowerCase().trim();
  
  // Check if we have density data for this ingredient
  const density = INGREDIENT_DENSITIES[normalizedName];
  if (!density) {
    console.warn(`No density data for ingredient: ${ingredientName}`);
    density = 80; // default density for spices and other non-solid/liquid ingredients
  }
  
  const fromCategory = getUnitCategory(fromUnit);
  const toCategory = getUnitCategory(toUnit);
  
  // If both units are in the same category, use standard conversion
  if (fromCategory === toCategory) {
    return convertUnit(amount, fromUnit, toUnit);
  }
  
  // Convert weight to volume (e.g., lb to cup)
  if (fromCategory === 'weight' && toCategory === 'volume') {
    const grams = convertToBaseUnit(amount, fromUnit);
    const cups = grams / density;
    return convertFromBaseUnit(cups * 236.588, toUnit); // Convert cups to target volume unit
  }
  
  // Convert volume to weight (e.g., cup to lb)
  if (fromCategory === 'volume' && toCategory === 'weight') {
    const ml = convertToBaseUnit(amount, fromUnit);
    const cups = ml / 236.588; // Convert ml to cups
    const grams = cups * density;
    return convertFromBaseUnit(grams, toUnit); // Convert grams to target weight unit
  }
  
  return null;
}

/**
 * Get the density of an ingredient in grams per cup
 * @param {string} ingredientName - Name of the ingredient
 * @returns {number|null} - Density in g/cup or null if not found
 */
function getIngredientDensity(ingredientName) {
  const normalizedName = ingredientName.toLowerCase().trim();
  return INGREDIENT_DENSITIES[normalizedName] || null;
}

/**
 * Convert weight to cups for a specific ingredient
 * @param {number} weightAmount - Weight amount
 * @param {string} weightUnit - Weight unit (g, kg, oz, lb)
 * @param {string} ingredientName - Name of the ingredient
 * @returns {number|null} - Amount in cups or null if conversion not possible
 */
function weightToCups(weightAmount, weightUnit, ingredientName) {
  return convertWithDensity(weightAmount, weightUnit, 'cup', ingredientName);
}

/**
 * Convert cups to weight for a specific ingredient
 * @param {number} cupAmount - Amount in cups
 * @param {string} weightUnit - Target weight unit (g, kg, oz, lb)
 * @param {string} ingredientName - Name of the ingredient
 * @returns {number|null} - Weight amount or null if conversion not possible
 */
function cupsToWeight(cupAmount, weightUnit, ingredientName) {
  return convertWithDensity(cupAmount, 'cup', weightUnit, ingredientName);
}

module.exports = {
  convertToBaseUnit,
  convertFromBaseUnit,
  canConvertUnits,
  getUnitCategory,
  convertUnit,
  convertWithDensity,
  getIngredientDensity,
  weightToCups,
  cupsToWeight,
  UNIT_CONVERSIONS,
  UNIT_CATEGORIES,
  INGREDIENT_DENSITIES
}; 