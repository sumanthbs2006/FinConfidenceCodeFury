/**
 * FinConfidence Rule-Based Spend Categorizer Service
 * Matches transaction descriptions against financial category patterns
 * and provides category color schemes for UI charts.
 */

export const CATEGORY_CONFIG = {
  Income: { label: 'Income & Salary', color: '#10B981', type: 'inflow' },
  Rent: { label: 'Housing & Rent', color: '#6366F1', type: 'outflow' },
  'Investment SIP': { label: 'Investment SIP', color: '#8B5CF6', type: 'outflow' },
  Groceries: { label: 'Groceries & Household', color: '#06B6D4', type: 'outflow' },
  Dining: { label: 'Dining & Food Delivery', color: '#F59E0B', type: 'outflow' },
  Utilities: { label: 'Bills & Utilities', color: '#3B82F6', type: 'outflow' },
  Entertainment: { label: 'Entertainment & OTT', color: '#EC4899', type: 'outflow' },
  Transport: { label: 'Fuel & Transport', color: '#14B8A6', type: 'outflow' },
  Shopping: { label: 'Shopping & Retail', color: '#F97316', type: 'outflow' },
  Healthcare: { label: 'Medical & Fitness', color: '#EF4444', type: 'outflow' },
  Other: { label: 'Other & Miscellaneous', color: '#64748B', type: 'outflow' },
};

const CATEGORY_RULES = [
  {
    category: 'Income',
    keywords: [
      'salary',
      'payroll',
      'credit',
      'dividend',
      'interest',
      'freelance',
      'stipend',
      'bonus',
      'refund',
      'upi received',
      'neft in',
      'imps in',
    ],
  },
  {
    category: 'Rent',
    keywords: [
      'rent',
      'landlord',
      'house',
      'apartment',
      'flat',
      'maintenance',
      'society',
      'nobroker',
      'nestaway',
    ],
  },
  {
    category: 'Investment SIP',
    keywords: [
      'sip',
      'mutual fund',
      'zerodha',
      'groww',
      'angel',
      'indmoney',
      'investment',
      'auto-debit',
      'autodebit',
      'mf debit',
      'uti',
      'parag parikh',
      'hdfc mf',
      'icici pru',
      'quant',
    ],
  },
  {
    category: 'Groceries',
    keywords: [
      'blinkit',
      'zepto',
      'instamart',
      'bigbasket',
      'dmart',
      'nature basket',
      'supermarket',
      'grocery',
      'groceries',
      'vegetable',
      'fruits',
      'milk',
      'country delight',
      'reliance fresh',
      'more retail',
    ],
  },
  {
    category: 'Dining',
    keywords: [
      'swiggy',
      'zomato',
      'restaurant',
      'cafe',
      'coffee',
      'starbucks',
      'mcdonald',
      'burger',
      'pizza',
      'dominos',
      'dineout',
      'bar',
      'pub',
      'eats',
      'bakery',
    ],
  },
  {
    category: 'Utilities',
    keywords: [
      'electricity',
      'broadband',
      'wifi',
      'airtel',
      'jio',
      'bescom',
      'tneb',
      'tatasky',
      'water',
      'gas',
      'cylinder',
      'billdesk',
      'recharge',
      'utility',
      'bbmp',
    ],
  },
  {
    category: 'Entertainment',
    keywords: [
      'netflix',
      'spotify',
      'amazon prime',
      'prime video',
      'hotstar',
      'disney',
      'bookmyshow',
      'pvr',
      'inox',
      'cinema',
      'movie',
      'gaming',
      'steam',
      'playstation',
      'youtube premium',
      'apple music',
    ],
  },
  {
    category: 'Transport',
    keywords: [
      'uber',
      'ola',
      'rapido',
      'petrol',
      'fuel',
      'diesel',
      'shell',
      'indian oil',
      'hpcl',
      'bpcl',
      'metro',
      'toll',
      'fastag',
      'irctc',
      'railway',
      'flight',
      'indigo',
      'cab',
      'auto',
    ],
  },
  {
    category: 'Shopping',
    keywords: [
      'amazon',
      'flipkart',
      'myntra',
      'zara',
      'h&m',
      'ajio',
      'nykaa',
      'uniqlo',
      'meesho',
      'retail',
      'apparel',
      'clothing',
      'electronics',
    ],
  },
  {
    category: 'Healthcare',
    keywords: [
      'apollo',
      'pharmacy',
      '1mg',
      'pharmeasy',
      'medplus',
      'hospital',
      'clinic',
      'doctor',
      'diagnostic',
      'lab',
      'cult',
      'cult.fit',
      'gym',
      'fitness',
    ],
  },
];

/**
 * Pure rule matcher: maps a transaction description to a category
 * @param {string} description
 * @param {number} amount
 * @returns {string} Category name
 */
export const categorizeTransaction = (description = '', amount = 0) => {
  if (!description || typeof description !== 'string') {
    return amount > 0 ? 'Income' : 'Other';
  }

  const cleanDesc = description.toLowerCase();

  // If positive amount and matches salary/income keywords
  if (amount > 0) {
    const incomeRule = CATEGORY_RULES.find((r) => r.category === 'Income');
    if (incomeRule && incomeRule.keywords.some((k) => cleanDesc.includes(k))) {
      return 'Income';
    }
    // Any other positive amount is categorized as Income unless specified
    return 'Income';
  }

  // Iterate rules in priority order
  for (const rule of CATEGORY_RULES) {
    if (rule.category === 'Income') continue; // Handled above for positive amounts
    for (const keyword of rule.keywords) {
      if (cleanDesc.includes(keyword)) {
        return rule.category;
      }
    }
  }

  return 'Other';
};
