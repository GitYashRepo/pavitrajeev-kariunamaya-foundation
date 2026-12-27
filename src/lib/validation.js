import { z } from 'zod';

const optionalUrl = z
  .string()
  .trim()
  .optional()
  .default('')
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith('/')) return true;
      try {
        const u = new URL(val);
        return ['http:', 'https:'].includes(u.protocol);
      } catch {
        return false;
      }
    },
    { message: 'Please enter a valid http(s) URL or relative path.' }
  );

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

export const setupAdminSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(80),
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long.')
    .max(128),
  setupKey: z.string().trim().optional().default(''),
});

export const createUserSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  password: z.string().min(8).max(128),
  role: z.enum(['super_admin', 'admin', 'editor']).default('editor'),
});

export const enquirySchema = z.object({
  type: z.enum(['volunteer', 'contact', 'donation', 'rescue_request']),
  name: z.string().trim().min(2, 'Please enter your full name.').max(120),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .or(z.literal(''))
    .optional()
    .default(''),
  phone: z.string().trim().min(7, 'Please provide a valid phone number.').max(25),
  subject: z.string().trim().max(160).optional().default(''),
  message: z.string().trim().min(5, 'Please share a brief message or details.').max(4000),
  metadata: z.record(z.any()).optional().default({}),
});

export const enquiryUpdateSchema = z.object({
  status: z.enum(['new', 'in_review', 'contacted', 'resolved', 'archived']).optional(),
  adminNotes: z.string().trim().max(2000).optional(),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required.').max(60),
  slug: z.string().trim().optional().default(''),
  description: z.string().trim().max(300).optional().default(''),
  mediaTypeScope: z.enum(['all', 'image', 'video']).optional().default('all'),
  coverImageUrl: optionalUrl,
  order: z.coerce.number().int().min(0).max(999).optional().default(0),
  isActive: z.boolean().optional().default(true),
});

export const rescueStorySchema = z.object({
  dogName: z.string().trim().min(1, "Dog's name is required.").max(80),
  slug: z.string().trim().optional().default(''),
  rescueDate: z.string().optional().nullable(),
  location: z.string().trim().max(160).optional().default(''),
  medicalCondition: z.string().trim().min(2, 'Please describe the medical condition or situation.').max(240),
  status: z
    .enum(['Rescued', 'In Treatment', 'Recovering', 'Recovered', 'Adopted', 'In Sanctuary'])
    .default('In Treatment'),
  shortSummary: z.string().trim().max(400).optional().default(''),
  rescueDescription: z.string().trim().min(10, 'Please provide the rescue story.').max(8000),
  treatmentDetails: z.string().trim().max(6000).optional().default(''),
  recoveryJourney: z.string().trim().max(6000).optional().default(''),
  beforeImageUrl: optionalUrl,
  afterImageUrl: optionalUrl,
  photos: z
    .array(
      z.object({
        url: z.string().trim().min(1),
        caption: z.string().trim().max(240).optional().default(''),
        publicId: z.string().optional().default(''),
        storageProvider: z.string().optional().default('external'),
      })
    )
    .optional()
    .default([]),
  videos: z
    .array(
      z.object({
        url: z.string().trim().min(1),
        type: z.enum(['upload', 'youtube']).default('youtube'),
        title: z.string().trim().max(160).optional().default(''),
        thumbnailUrl: z.string().trim().optional().default(''),
      })
    )
    .optional()
    .default([]),
  isFeatured: z.boolean().optional().default(false),
  isPublished: z.boolean().optional().default(true),
  order: z.coerce.number().int().min(0).max(999).optional().default(0),
});

export const testimonialSchema = z.object({
  authorName: z.string().trim().min(2, 'Name is required.').max(100),
  role: z.string().trim().max(100).optional().default('Supporter'),
  location: z.string().trim().max(100).optional().default(''),
  quote: z.string().trim().min(10, 'Quote must be at least 10 characters.').max(1200),
  photoUrl: optionalUrl,
  isPublished: z.boolean().optional().default(true),
  order: z.coerce.number().int().min(0).max(999).optional().default(0),
});

export const workPillarSchema = z.object({
  title: z.string().trim().min(2).max(120),
  slug: z.string().trim().optional().default(''),
  shortDescription: z.string().trim().min(5).max(400),
  fullDescription: z.string().trim().max(4000).optional().default(''),
  iconKey: z.string().trim().max(40).optional().default('Heart'),
  imageUrl: optionalUrl,
  videoUrl: optionalUrl,
  videoType: z.enum(['none', 'upload', 'youtube']).optional().default('none'),
  highlights: z.array(z.string().trim().max(240)).optional().default([]),
  order: z.coerce.number().int().min(0).max(999).optional().default(0),
  isPublished: z.boolean().optional().default(true),
});

export const mediaMetaUpdateSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  description: z.string().trim().max(1000).optional(),
  altText: z.string().trim().max(240).optional(),
  category: z.string().trim().max(80).optional(),
  websiteSection: z.string().trim().max(80).optional(),
  workPillarSlug: z.string().trim().max(80).optional(),
  thumbnailUrl: optionalUrl,
  isPublished: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  order: z.coerce.number().int().min(0).max(999).optional(),
});

export const youtubeMediaSchema = z.object({
  title: z.string().trim().min(2, 'Video title is required.').max(160),
  description: z.string().trim().max(1200).optional().default(''),
  youtubeUrl: z.string().trim().min(5, 'Valid YouTube URL is required.'),
  thumbnailUrl: optionalUrl,
  category: z.string().trim().max(80).optional().default('rescue-operations'),
  websiteSection: z.string().trim().max(80).optional().default('video_gallery'),
  workPillarSlug: z.string().trim().max(80).optional().default(''),
  isPublished: z.boolean().optional().default(true),
  isFeatured: z.boolean().optional().default(false),
});
