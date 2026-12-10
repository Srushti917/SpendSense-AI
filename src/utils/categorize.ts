import { ExpenseCategory, IncomeCategory, TransactionType } from '../types';

const EXPENSE_RULES: Array<{ category: ExpenseCategory; keywords: string[] }> = [
  {
    category: 'Food & Dining',
    keywords: [
      'swiggy', 'zomato', 'uber eats', 'starbucks', 'coffee', 'cafe', 'restaurant',
      'dinner', 'lunch', 'breakfast', 'grocery', 'groceries', 'bigbasket', 'blinkit',
      'zepto', 'instamart', 'dmart', 'supermarket', 'bakery', 'pizza', 'burger',
      'biryani', 'tea', 'chai', 'food', 'dining', 'snack', 'meal',
    ],
  },
  {
    category: 'Housing & Rent',
    keywords: [
      'rent', 'lease', 'maintenance', 'society', 'apartment', 'flat', 'mortgage',
      'landlord', 'housing', 'brokerage', 'furniture', 'ikea', 'repair',
    ],
  },
  {
    category: 'Transport',
    keywords: [
      'uber', 'ola', 'rapido', 'metro', 'bus', 'train', 'irctc', 'auto', 'cab',
      'taxi', 'fuel', 'petrol', 'diesel', 'gas', 'parking', 'toll', 'fastag',
      'commute', 'bike', 'service center', 'car wash',
    ],
  },
  {
    category: 'Bills & Utilities',
    keywords: [
      'electricity', 'power', 'water', 'broadband', 'wifi', 'internet', 'airtel',
      'jio', 'vi', 'recharge', 'mobile', 'phone', 'bill', 'utility', 'cylinder',
      'lpg', 'piped gas', 'bescom', 'tata power', 'insurance', 'premium', 'emi',
    ],
  },
  {
    category: 'Entertainment',
    keywords: [
      'netflix', 'spotify', 'prime', 'hotstar', 'disney', 'youtube', 'apple music',
      'movie', 'cinema', 'pvr', 'inox', 'bookmyshow', 'concert', 'game', 'steam',
      'playstation', 'xbox', 'arcade', 'club', 'subscription',
    ],
  },
  {
    category: 'Shopping',
    keywords: [
      'amazon', 'flipkart', 'myntra', 'ajio', 'nykaa', 'zara', 'h&m', 'uniqlo',
      'mall', 'shoes', 'clothes', 'apparel', 'electronics', 'gadget', 'watch',
      'gift', 'shopping', 'apple store', 'croma',
    ],
  },
  {
    category: 'Health & Fitness',
    keywords: [
      'pharmacy', 'apollo', 'medplus', 'pharmeasy', '1mg', 'doctor', 'clinic',
      'hospital', 'dental', 'gym', 'cult.fit', 'cultfit', 'yoga', 'fitness',
      'protein', 'medicine', 'health', 'checkup', 'lab', 'therapy',
    ],
  },
  {
    category: 'Education',
    keywords: [
      'udemy', 'coursera', 'edx', 'book', 'books', 'kindle', 'tuition', 'course',
      'workshop', 'seminar', 'exam', 'certification', 'school', 'college', 'stationery',
    ],
  },
  {
    category: 'Travel',
    keywords: [
      'flight', 'indigo', 'air india', 'vistara', 'makemytrip', 'goibibo',
      'airbnb', 'hotel', 'oyo', 'resort', 'trip', 'vacation', 'luggage', 'visa',
    ],
  },
];

const INCOME_RULES: Array<{ category: IncomeCategory; keywords: string[] }> = [
  {
    category: 'Salary',
    keywords: ['salary', 'payroll', 'paycheck', 'stipend', 'wages', 'monthly pay'],
  },
  {
    category: 'Freelance',
    keywords: ['freelance', 'consulting', 'client', 'contract', 'project', 'invoice', 'upwork', 'fiverr'],
  },
  {
    category: 'Investments',
    keywords: ['dividend', 'interest', 'mutual fund', 'stock', 'fd', 'zerodha', 'groww', 'returns', 'capital gain'],
  },
  {
    category: 'Business',
    keywords: ['business', 'sales', 'revenue', 'store', 'shopify', 'payout'],
  },
  {
    category: 'Rental',
    keywords: ['rent received', 'tenant', 'rental', 'lease income'],
  },
  {
    category: 'Gift & Bonus',
    keywords: ['bonus', 'reward', 'cashback', 'refund', 'gift', 'reimbursement'],
  },
];

export function autoCategorizeDescription(
  description: string,
  type: TransactionType
): ExpenseCategory | IncomeCategory | null {
  const normalized = description.trim().toLowerCase();
  if (normalized.length < 2) return null;

  if (type === 'expense') {
    for (const rule of EXPENSE_RULES) {
      if (rule.keywords.some((kw) => normalized.includes(kw))) {
        return rule.category;
      }
    }
    return null;
  }

  for (const rule of INCOME_RULES) {
    if (rule.keywords.some((kw) => normalized.includes(kw))) {
      return rule.category;
    }
  }
  return null;
}
