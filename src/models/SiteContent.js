import mongoose from 'mongoose';

const ImpactStatSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    value: { type: String, default: '', trim: true }, // Empty string when not yet verified/entered
    suffix: { type: String, default: '+', trim: true },
    description: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const DonationTierSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    amount: { type: String, default: '', trim: true },
    description: { type: String, default: '', trim: true },
    impactNote: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const SiteContentSchema = new mongoose.Schema(
  {
    singletonKey: { type: String, default: 'main', unique: true },
    organizationName: { type: String, default: 'Pavitra Jeev Karunamaya Foundation' },
    tagline: { type: String, default: 'Compassion in Action for Every Stray Life' },

    hero: {
      eyebrow: { type: String, default: 'Pavitra Jeev Karunamaya Foundation' },
      heading: { type: String, default: 'Every Life Deserves a Second Chance.' },
      description: {
        type: String,
        default:
          'We rescue, treat, feed, shelter, and protect stray dogs and vulnerable animals with dignity, veterinary care, and unwavering compassion.',
      },
      primaryCtaLabel: { type: String, default: 'Support Our Mission' },
      primaryCtaHref: { type: String, default: '/donate' },
      secondaryCtaLabel: { type: String, default: 'Explore Our Work' },
      secondaryCtaHref: { type: String, default: '/work' },
      mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
      mediaUrl: { type: String, default: '/images/mission-sanctuary.jpg' },
      mediaPublicId: { type: String, default: '' },
    },

    about: {
      eyebrow: { type: String, default: 'Who We Are' },
      heading: { type: String, default: 'Built on quiet courage, empathy, and everyday care.' },
      whoWeAre: {
        type: String,
        default:
          'Pavitra Jeev Karunamaya Foundation is a dedicated animal welfare organisation focused on rescuing injured street dogs, providing urgent medical care, offering daily nourishment, and nurturing peaceful coexistence between communities and animals.',
      },
      whyStarted: {
        type: String,
        default:
          'The foundation began from a simple refusal to look away when an injured stray needed help. Witnessing how many voiceless animals suffer silently on busy streets inspired a collective commitment to respond with compassion, accountability, and action.',
      },
      commitment: {
        type: String,
        default:
          'We are committed to transparent animal care, responsible veterinary treatment, humane handling, and treating every rescued life—no matter how small or forgotten—with genuine respect.',
      },
      approach: {
        type: String,
        default:
          'Our circle of care connects emergency field rescue, timely medical intervention, clean recovery shelter, nutritious feeding drives, preventive vaccination, and community awareness so healing lasts beyond one moment.',
      },
      imageUrl: { type: String, default: '/images/work-rescue.jpg' },
    },

    missionVision: {
      missionHeading: { type: String, default: 'Our Mission' },
      mission: {
        type: String,
        default:
          'To rescue distressed and injured stray animals, provide timely medical treatment and rehabilitation, ensure regular feeding and vaccination, and empower communities to coexist with kindness and responsibility.',
      },
      visionHeading: { type: String, default: 'Our Vision' },
      vision: {
        type: String,
        default:
          'A compassionate society where no stray animal is left in pain, hunger, or neglect—where every creature lives safely, treated as a valued part of our shared world.',
      },
      bannerImageUrl: { type: String, default: '/images/work-rehab.jpg' },
      values: {
        type: [
          {
            title: { type: String, trim: true },
            description: { type: String, trim: true },
          },
        ],
        default: [
          {
            title: 'Compassion First',
            description: 'Every rescue begins with gentle, fear-free handling and unwavering empathy.',
          },
          {
            title: 'Radical Transparency',
            description: 'Real cases, honest updates, and accountable care for every supporter contribution.',
          },
          {
            title: 'Veterinary Integrity',
            description: 'Evidence-based treatment, proper hygiene, and thorough post-recovery monitoring.',
          },
          {
            title: 'Community Partnership',
            description: 'Working alongside feeders, neighbors, and youth to build lasting kindness.',
          },
        ],
      },
    },

    impactStats: {
      type: [ImpactStatSchema],
      default: [
        { key: 'animals_rescued', label: 'Animals Rescued', value: '', suffix: '+', description: 'Verified emergency rescues' },
        { key: 'dogs_treated', label: 'Dogs Treated', value: '', suffix: '+', description: 'Medical cases & surgeries' },
        { key: 'animals_fed', label: 'Animals Fed', value: '', suffix: '+', description: 'Nutritious meals served' },
        { key: 'successful_recoveries', label: 'Successful Recoveries', value: '', suffix: '+', description: 'Healed & thriving safely' },
        { key: 'active_volunteers', label: 'Active Volunteers', value: '', suffix: '+', description: 'Dedicated caretakers' },
      ],
    },

    contact: {
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
      rescueHelpline: { type: String, default: '' },
      address: { type: String, default: '' },
      city: { type: String, default: '' },
      state: { type: String, default: '' },
      operatingHours: { type: String, default: 'Emergency rescue coordination as volunteers are available' },
      mapEmbedUrl: { type: String, default: '' },
    },

    socialLinks: {
      instagram: { type: String, default: '' },
      facebook: { type: String, default: '' },
      youtube: { type: String, default: '' },
      whatsapp: { type: String, default: '' },
    },

    donationInfo: {
      heading: { type: String, default: 'Help Us Heal, Feed & Protect More Lives' },
      description: {
        type: String,
        default:
          'Every contribution goes directly toward emergency rescues, veterinary medicines, surgeries, nutritious street dog meals, and safe recovery care. Please contact us or use the verified foundation payment details below once updated by the administrator.',
      },
      upiId: { type: String, default: '' },
      accountName: { type: String, default: 'Pavitra Jeev Karunamaya Foundation' },
      bankName: { type: String, default: '' },
      accountNumber: { type: String, default: '' },
      ifscCode: { type: String, default: '' },
      branch: { type: String, default: '' },
      qrImageUrl: { type: String, default: '' },
      taxNote: {
        type: String,
        default: 'Reach out to our team after contributing if you would like a receipt or update on your support.',
      },
      tiers: {
        type: [DonationTierSchema],
        default: [
          {
            title: 'Nourish Street Dogs',
            amount: '',
            description: 'Support fresh, nutritious meals and clean drinking water for hungry street dogs.',
            impactNote: 'Feeding Drives',
          },
          {
            title: 'Medical & First Aid',
            amount: '',
            description: 'Help cover essential wound dressings, antibiotics, deworming, and pain relief.',
            impactNote: 'Veterinary Care',
          },
          {
            title: 'Emergency Rescue & Surgery',
            amount: '',
            description: 'Stand beside critical accident or trauma cases requiring urgent hospitalization.',
            impactNote: 'Life-Saving Care',
          },
          {
            title: 'Sponsor a Recovering Dog',
            amount: '',
            description: 'Contribute toward ongoing shelter, rehabilitation, and follow-up checkups.',
            impactNote: 'Ongoing Recovery',
          },
        ],
      },
    },

    footer: {
      description: {
        type: String,
        default:
          'Pavitra Jeev Karunamaya Foundation is dedicated to rescuing, treating, feeding, sheltering, and protecting stray dogs and vulnerable animals with compassion and transparency.',
      },
      copyright: {
        type: String,
        default: '© 2026 Pavitra Jeev Karunamaya Foundation. All rights reserved.',
      },
      registrationNote: { type: String, default: '' },
      privacyPolicy: {
        type: String,
        default:
          'We respect the privacy of every supporter, volunteer, and visitor. Information submitted through our volunteer, contact, donation, or rescue request forms is used solely by Pavitra Jeev Karunamaya Foundation to coordinate animal welfare support and respond to your enquiry. We never sell or rent personal details to third parties. To request correction or removal of your submitted details, please reach out using our Contact page.',
      },
      termsConditions: {
        type: String,
        default:
          'By using this website, you agree to use its content and enquiry forms respectfully and accurately. Emergency rescue requests submitted online are coordinated as rapidly as volunteer and veterinary availability allows; for immediate danger, please also contact local veterinary emergency services. All photographs, stories, and materials shared by Pavitra Jeev Karunamaya Foundation are protected and may not be repurposed misleadingly without permission.',
      },
    },

    sectionVisibility: {
      about: { type: Boolean, default: true },
      impact: { type: Boolean, default: true },
      work: { type: Boolean, default: true },
      stories: { type: Boolean, default: true },
      videos: { type: Boolean, default: true },
      gallery: { type: Boolean, default: true },
      support: { type: Boolean, default: true },
      testimonials: { type: Boolean, default: true },
      social: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

export default mongoose.models.SiteContent || mongoose.model('SiteContent', SiteContentSchema);
