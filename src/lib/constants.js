export const WEBSITE_SECTIONS = [
  { value: 'hero', label: 'Homepage Hero' },
  { value: 'about', label: 'About Section' },
  { value: 'work', label: 'Our Work Section' },
  { value: 'rescue_stories', label: 'Rescue Stories' },
  { value: 'medical_treatment', label: 'Medical Treatment & Surgeries' },
  { value: 'feeding_drives', label: 'Street Dog Feeding' },
  { value: 'video_gallery', label: 'Homepage & General Video Gallery' },
  { value: 'photo_gallery', label: 'Photo Gallery' },
  { value: 'social_showcase', label: 'Instagram-Style Showcase' },
  { value: 'general', label: 'General Library' },
];

export const RESCUE_STATUS_OPTIONS = [
  'Rescued',
  'In Treatment',
  'Recovering',
  'Recovered',
  'Adopted',
  'In Sanctuary',
];

export const ENQUIRY_TYPES = [
  { value: 'volunteer', label: 'Volunteer Registration' },
  { value: 'contact', label: 'Contact Enquiry' },
  { value: 'donation', label: 'Donation Enquiry' },
  { value: 'rescue_request', label: 'Animal Rescue Request' },
];

export const ENQUIRY_STATUSES = [
  { value: 'new', label: 'New' },
  { value: 'in_review', label: 'In Review' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'archived', label: 'Archived' },
];

export const DEFAULT_WORK_PILLARS = [
  {
    title: 'Emergency Animal Rescue',
    slug: 'emergency-rescue',
    shortDescription:
      'Responding with urgency and calm care to injured, distressed, or abandoned street dogs and animals needing immediate help.',
    fullDescription:
      'Our rescue volunteers respond to distress calls with safe handling equipment, first-aid supplies, and swift transport to veterinary care. Every rescue prioritizes minimizing fear and pain while stabilizing the animal for treatment.',
    iconKey: 'Ambulance',
    imageUrl: '/images/work-rescue.jpg',
    highlights: [
      'Rapid field response for accident and trauma cases',
      'Humane handling and safe transport protocols',
      'Coordination with local citizens and feeders',
    ],
    order: 1,
    isPublished: true,
  },
  {
    title: 'Medical Treatment & Surgeries',
    slug: 'medical-treatment',
    shortDescription:
      'Comprehensive veterinary diagnostics, wound management, life-saving surgeries, and post-operative recovery care.',
    fullDescription:
      'From fracture repairs and infection control to compassionate wound dressing and ongoing medication, our medical care program partners with qualified veterinarians to give every injured animal the best chance at a pain-free life.',
    iconKey: 'Stethoscope',
    imageUrl: '/images/work-vaccination.jpg',
    highlights: [
      'Diagnostics, wound care, and life-saving surgical intervention',
      'Dedicated post-operative monitoring and medication',
      'Transparent updates on critical recovery cases',
    ],
    order: 2,
    isPublished: true,
  },
  {
    title: 'Street Dog Feeding',
    slug: 'street-dog-feeding',
    shortDescription:
      'Regular, nutritious meal drives supporting hungry stray dogs with clean food and fresh drinking water across local communities.',
    fullDescription:
      'Consistent nutrition is the foundation of stray animal health and calmer neighborhoods. Our volunteers organize scheduled feeding routes, ensuring dogs receive balanced, hygienic meals and fresh water—especially during harsh summers and winters.',
    iconKey: 'Utensils',
    imageUrl: '/images/work-feeding.jpg',
    highlights: [
      'Scheduled neighborhood feeding routes',
      'Wholesome, fresh, animal-safe meals',
      'Clean drinking water bowls maintained in heatwaves',
    ],
    order: 3,
    isPublished: true,
  },
  {
    title: 'Vaccination & Healthcare',
    slug: 'vaccination-healthcare',
    shortDescription:
      'Preventive anti-rabies vaccination drives, deworming, tick care, and routine community health checks.',
    fullDescription:
      'Prevention saves lives for both animals and people. We conduct preventive vaccination camps, parasite control, and routine health screening to build healthier, safer community animal populations.',
    iconKey: 'Syringe',
    imageUrl: '/images/work-vaccination.jpg',
    highlights: [
      'Anti-rabies and preventive vaccination camps',
      'Deworming and skin/tick treatment drives',
      'Community health monitoring and follow-ups',
    ],
    order: 4,
    isPublished: true,
  },
  {
    title: 'Rehabilitation & Shelter',
    slug: 'rehabilitation-shelter',
    shortDescription:
      'A calm, restorative space where recovering, disabled, and vulnerable animals regain strength, trust, and dignity.',
    fullDescription:
      'Recovery extends beyond healing wounds. Our rehabilitation efforts nurture emotional trust, gentle mobility, clean resting spaces, and loving long-term care for animals who cannot safely return to the streets.',
    iconKey: 'Home',
    imageUrl: '/images/work-rehab.jpg',
    highlights: [
      'Clean, quiet recovery enclosures',
      'Emotional rehabilitation for fearful or traumatized dogs',
      'Safe release or sanctuary placement after full recovery',
    ],
    order: 5,
    isPublished: true,
  },
  {
    title: 'Animal Awareness Campaigns',
    slug: 'awareness-campaigns',
    shortDescription:
      'Educating communities, schools, and families about humane coexistence, adoption, and compassionate stray care.',
    fullDescription:
      'Lasting change begins with empathy. Through workshops, neighborhood conversations, and educational outreach, we empower citizens to coexist peacefully with stray animals, report emergencies responsibly, and encourage indie dog adoption.',
    iconKey: 'Megaphone',
    imageUrl: '/images/work-awareness.jpg',
    highlights: [
      'Community coexistence and dog-bite safety education',
      'School and youth compassion workshops',
      'Encouraging responsible adoption and sterilization awareness',
    ],
    order: 6,
    isPublished: true,
  },
];

export const DEFAULT_GALLERY_CATEGORIES = [
  { name: 'Rescue Operations', slug: 'rescue-operations', description: 'Field rescue missions and emergency care moments.', mediaTypeScope: 'all', order: 1 },
  { name: 'Medical Treatments', slug: 'medical-treatments', description: 'Veterinary checkups, surgeries, and recovery care.', mediaTypeScope: 'all', order: 2 },
  { name: 'Feeding Drives', slug: 'feeding-drives', description: 'Daily nutrition and clean water drives for street dogs.', mediaTypeScope: 'all', order: 3 },
  { name: 'Recovered Animals', slug: 'recovered-animals', description: 'Healthy, joyful dogs thriving after treatment.', mediaTypeScope: 'all', order: 4 },
  { name: 'Volunteers', slug: 'volunteers', description: 'The compassionate community powering every rescue.', mediaTypeScope: 'all', order: 5 },
  { name: 'Events & Campaigns', slug: 'events-campaigns', description: 'Awareness camps, vaccination drives, and outreach.', mediaTypeScope: 'all', order: 6 },
];

export const DEFAULT_IMPACT_STAT_SLOTS = [
  { key: 'animals_rescued', label: 'Animals Rescued', value: '', suffix: '+', description: 'Verified emergency rescues' },
  { key: 'dogs_treated', label: 'Dogs Treated', value: '', suffix: '+', description: 'Medical cases & surgeries' },
  { key: 'animals_fed', label: 'Animals Fed', value: '', suffix: '+', description: 'Nutritious meals served' },
  { key: 'successful_recoveries', label: 'Successful Recoveries', value: '', suffix: '+', description: 'Healed & returned to safety' },
  { key: 'active_volunteers', label: 'Active Volunteers', value: '', suffix: '+', description: 'Compassionate caretakers' },
];

export function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80);
}

export function safeUrl(url, fallback = '') {
  if (!url || typeof url !== 'string') return fallback;
  const trimmed = url.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (['http:', 'https:', 'mailto:', 'tel:'].includes(parsed.protocol)) {
      return trimmed;
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export function formatDate(dateVal) {
  if (!dateVal) return '';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(dateVal));
  } catch {
    return '';
  }
}

export function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / Math.pow(1024, idx)).toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}
