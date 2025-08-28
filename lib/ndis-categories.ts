export interface NDISSubcategory {
  id: string;
  name: string;
  description: string;
  examples: string[];
  typicalCosts?: string;
}

export interface NDISCategory {
  id: string;
  name: string;
  description: string;
  color: string;
  subcategories: NDISSubcategory[];
}

export const NDIS_CATEGORIES: NDISCategory[] = [
  {
    id: 'core-supports',
    name: 'Core Supports',
    description: 'Essential day-to-day supports that help you live independently and participate in your community',
    color: '#7b6ef6',
    subcategories: [
      {
        id: 'assistance-daily-life',
        name: 'Assistance with Daily Life',
        description: 'Personal care and household tasks to help you live independently',
        examples: [
          'Personal care (showering, dressing, grooming)',
          'Meal preparation and cooking',
          'Cleaning and household tasks',
          'Medication management',
          'Shopping assistance'
        ],
        typicalCosts: '$50-80/hour'
      },
      {
        id: 'transport',
        name: 'Transport',
        description: 'Getting to and from activities, appointments, and community participation',
        examples: [
          'Transport to medical appointments',
          'Getting to work or education',
          'Community activities and social events',
          'Specialist transport services',
          'Taxi vouchers or ride services'
        ],
        typicalCosts: '$0.85/km or $25-50/trip'
      },
      {
        id: 'consumables',
        name: 'Consumables',
        description: 'Items that are used up and need regular replacement',
        examples: [
          'Continence aids and supplies',
          'Low-cost assistive technology',
          'Nutrition supplements',
          'Wound care supplies',
          'Communication aids'
        ],
        typicalCosts: '$50-500/month'
      },
      {
        id: 'social-community-participation',
        name: 'Assistance with Social and Community Participation',
        description: 'Support to engage with your community and maintain relationships',
        examples: [
          'Community access support',
          'Social skills development',
          'Group activities and programs',
          'Recreation and leisure activities',
          'Cultural and religious activities'
        ],
        typicalCosts: '$50-80/hour'
      }
    ]
  },
  {
    id: 'capacity-building',
    name: 'Capacity Building Supports',
    description: 'Supports that help you build independence and skills for the future',
    color: '#4A148C',
    subcategories: [
      {
        id: 'support-coordination',
        name: 'Support Coordination',
        description: 'Help to understand and implement your NDIS plan',
        examples: [
          'Plan implementation support',
          'Connecting with service providers',
          'Building your support network',
          'Plan review preparation',
          'Crisis support coordination'
        ],
        typicalCosts: '$150-200/hour'
      },
      {
        id: 'improved-living-arrangements',
        name: 'Improved Living Arrangements',
        description: 'Support to find and maintain suitable housing',
        examples: [
          'Finding appropriate accommodation',
          'Tenancy support and education',
          'Household setup assistance',
          'Neighbor relations support',
          'Home safety assessments'
        ],
        typicalCosts: '$150-200/hour'
      },
      {
        id: 'increased-social-community',
        name: 'Increased Social and Community Participation',
        description: 'Building skills to participate more fully in community life',
        examples: [
          'Social skills training',
          'Community connection programs',
          'Volunteer work preparation',
          'Cultural competency development',
          'Peer support programs'
        ],
        typicalCosts: '$150-200/hour'
      },
      {
        id: 'finding-keeping-job',
        name: 'Finding and Keeping a Job',
        description: 'Employment-related support and skill development',
        examples: [
          'Job search assistance',
          'Interview preparation',
          'Workplace skills training',
          'Career counseling',
          'Supported employment services'
        ],
        typicalCosts: '$150-200/hour'
      },
      {
        id: 'improved-relationships',
        name: 'Improved Relationships',
        description: 'Building and maintaining personal relationships',
        examples: [
          'Communication skills training',
          'Relationship counseling',
          'Family therapy support',
          'Conflict resolution skills',
          'Social interaction coaching'
        ],
        typicalCosts: '$150-200/hour'
      },
      {
        id: 'improved-health-wellbeing',
        name: 'Improved Health and Wellbeing',
        description: 'Health-related therapies and wellness support',
        examples: [
          'Physiotherapy and exercise therapy',
          'Occupational therapy',
          'Speech therapy',
          'Psychology and counseling',
          'Dietitian services'
        ],
        typicalCosts: '$150-200/hour'
      },
      {
        id: 'improved-learning',
        name: 'Improved Learning',
        description: 'Educational support and skill development',
        examples: [
          'Tutoring and educational support',
          'Life skills training',
          'Literacy and numeracy programs',
          'Technology training',
          'Vocational education support'
        ],
        typicalCosts: '$150-200/hour'
      },
      {
        id: 'improved-life-choices',
        name: 'Improved Life Choices',
        description: 'Support to make informed decisions about your life',
        examples: [
          'Decision-making support',
          'Financial literacy training',
          'Legal advocacy support',
          'Rights education',
          'Self-advocacy training'
        ],
        typicalCosts: '$150-200/hour'
      },
      {
        id: 'improved-daily-living',
        name: 'Improved Daily Living Skills',
        description: 'Building independence in everyday activities',
        examples: [
          'Cooking and meal planning',
          'Personal hygiene training',
          'Money management skills',
          'Public transport training',
          'Home maintenance skills'
        ],
        typicalCosts: '$150-200/hour'
      }
    ]
  },
  {
    id: 'capital-supports',
    name: 'Capital Supports',
    description: 'Higher-cost items that provide long-term benefit',
    color: '#FFC107',
    subcategories: [
      {
        id: 'assistive-technology',
        name: 'Assistive Technology',
        description: 'Equipment and technology to support independence',
        examples: [
          'Mobility aids (wheelchairs, walking frames)',
          'Communication devices',
          'Computer access equipment',
          'Hearing aids and assistive listening',
          'Vision aids and magnifiers'
        ],
        typicalCosts: '$500-50,000+'
      },
      {
        id: 'home-modifications',
        name: 'Home Modifications',
        description: 'Changes to your home to improve accessibility and safety',
        examples: [
          'Ramps and handrails',
          'Bathroom modifications',
          'Kitchen accessibility improvements',
          'Door widening and threshold removal',
          'Lighting and safety modifications'
        ],
        typicalCosts: '$1,000-100,000+'
      }
    ]
  }
];

export const getCategoryById = (id: string): NDISCategory | undefined => {
  return NDIS_CATEGORIES.find(category => category.id === id);
};

export const getSubcategoryById = (categoryId: string, subcategoryId: string): NDISSubcategory | undefined => {
  const category = getCategoryById(categoryId);
  return category?.subcategories.find(sub => sub.id === subcategoryId);
};

export const getAllSubcategories = (): NDISSubcategory[] => {
  return NDIS_CATEGORIES.flatMap(category => category.subcategories);
};

export const getCategoryBySubcategoryName = (subcategoryName: string): NDISCategory | undefined => {
  return NDIS_CATEGORIES.find(category => 
    category.subcategories.some(sub => sub.name === subcategoryName)
  );
};