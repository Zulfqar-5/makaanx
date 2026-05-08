import Joi from 'joi';

// Auth validators
export const authValidators = {
  signup: Joi.object({
    email: Joi.string().email().required().messages({
      'string.email': 'Invalid email format',
      'any.required': 'Email is required',
    }),
    username: Joi.string().alphanum().min(3).max(30).required().messages({
      'string.alphanum': 'Username must contain only letters and numbers',
      'string.min': 'Username must be at least 3 characters',
      'any.required': 'Username is required',
    }),
    password: Joi.string()
      .min(8)
      .pattern(/[A-Z]/, 'uppercase')
      .pattern(/[0-9]/, 'digit')
      .pattern(/[@$!%*?&]/, 'special character')
      .required()
      .messages({
        'string.min': 'Password must be at least 8 characters',
        'string.pattern.name': 'Password must contain at least one {#name}',
      }),
    confirmPassword: Joi.string().valid(Joi.ref('password')).required().messages({
      'any.only': 'Passwords do not match',
    }),
    firstName: Joi.string().min(2).max(50).required(),
    lastName: Joi.string().min(2).max(50).required(),
    phoneNumber: Joi.string().required(),
    userType: Joi.string().valid('TENANT', 'LANDLORD').required(),
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
    rememberMe: Joi.boolean().optional(),
  }),

  forgotPassword: Joi.object({
    email: Joi.string().email().required(),
  }),

  resetPassword: Joi.object({
    resetToken: Joi.string().required(),
    newPassword: Joi.string()
      .min(8)
      .pattern(/[A-Z]/)
      .pattern(/[0-9]/)
      .required(),
  }),

  changePassword: Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: Joi.string()
      .min(8)
      .pattern(/[A-Z]/)
      .pattern(/[0-9]/)
      .required(),
  }),

  verifyEmail: Joi.object({
    otp: Joi.string().length(6).required(),
  }),

  emailVerification: Joi.object({
    email: Joi.string().email().required(),
    code: Joi.string().length(6).required(),
  }),

  phoneVerification: Joi.object({
    phoneNumber: Joi.string().required(),
    code: Joi.string().length(6).required(),
  }),
};

// User profile validators
export const userValidators = {
  updateProfile: Joi.object({
    firstName: Joi.string().min(2).max(50),
    lastName: Joi.string().min(2).max(50),
    phoneNumber: Joi.string().pattern(/^(\+92|0)[0-9]{10}$/),
    bio: Joi.string().max(500),
    timezone: Joi.string(),
    city: Joi.string(),
    province: Joi.string(),
    country: Joi.string(),
    preferredLanguage: Joi.string().valid('en', 'ur'),
    marketingEmails: Joi.boolean(),
    notificationsSMS: Joi.boolean(),
    notificationsEmail: Joi.boolean(),
  }),

  updateLandlordProfile: Joi.object({
    businessName: Joi.string().min(2).max(100),
    taxId: Joi.string(),
    bankAccountVerified: Joi.boolean(),
  }).unknown(true),
};

// Property validators
export const propertyValidators = {
  createProperty: Joi.object({
    title: Joi.string().min(5).max(200).required(),
    description: Joi.string().max(2000),
    address: Joi.string().required(),
    latitude: Joi.number().required(),
    longitude: Joi.number().required(),
    bedrooms: Joi.number().min(1).required(),
    bathrooms: Joi.number().min(1).required(),
    area: Joi.number().min(1).required(),
    price: Joi.number().min(0).required(),
    propertyType: Joi.string().valid('APARTMENT', 'HOUSE', 'STUDIO', 'SHARED_ROOM').required(),
    amenities: Joi.array().items(Joi.string()),
  }).unknown(true),

  updateProperty: Joi.object({
    title: Joi.string().min(5).max(200),
    description: Joi.string().max(2000),
    price: Joi.number().min(0),
    bedrooms: Joi.number().min(1),
    bathrooms: Joi.number().min(1),
    amenities: Joi.array().items(Joi.string()),
    status: Joi.string().valid('AVAILABLE', 'BOOKED', 'DELETED'),
  }).unknown(true),

  create: Joi.object({
    title: Joi.string().min(5).max(200).required(),
    description: Joi.string().max(2000),
    type: Joi.string().valid('APARTMENT', 'HOUSE', 'STUDIO', 'SHARED_ROOM', 'OTHER').required(),
    addressLine1: Joi.string().required(),
    addressLine2: Joi.string(),
    city: Joi.string().required(),
    province: Joi.string().required(),
    postalCode: Joi.string().required(),
    latitude: Joi.number().required(),
    longitude: Joi.number().required(),
    bedrooms: Joi.number().min(0).required(),
    bathrooms: Joi.number().min(0).required(),
    totalArea: Joi.number().min(0).required(),
    furnished: Joi.boolean(),
    monthlyRent: Joi.number().min(0).required(),
    depositAmount: Joi.number().min(0),
    securityDeposit: Joi.number().min(0),
    amenities: Joi.array().items(Joi.string()),
    utilities: Joi.array().items(Joi.string()),
    availableFrom: Joi.date(),
  }),

  update: Joi.object({
    title: Joi.string().min(5).max(200),
    description: Joi.string().max(2000),
    monthlyRent: Joi.number().min(0),
    isAvailable: Joi.boolean(),
    amenities: Joi.array().items(Joi.string()),
    utilities: Joi.array().items(Joi.string()),
  }).unknown(true),

  search: Joi.object({
    city: Joi.string(),
    type: Joi.string(),
    minRent: Joi.number().min(0),
    maxRent: Joi.number().min(0),
    bedrooms: Joi.number().min(0),
    furnished: Joi.boolean(),
    page: Joi.number().min(1),
    limit: Joi.number().min(1).max(100),
  }),
};

// Booking validators
export const bookingValidators = {
  createBooking: Joi.object({
    propertyId: Joi.string().required(),
    checkInDate: Joi.date().greater('now').required(),
    checkOutDate: Joi.date().greater(Joi.ref('checkInDate')).required(),
    message: Joi.string().max(500),
  }),

  create: Joi.object({
    propertyId: Joi.string().required(),
    checkInDate: Joi.date().greater('now').required(),
    checkOutDate: Joi.date().greater(Joi.ref('checkInDate')),
  }),

  approve: Joi.object({
    bookingId: Joi.string().required(),
  }),

  rejectBooking: Joi.object({
    reason: Joi.string().max(500),
  }),

  reject: Joi.object({
    bookingId: Joi.string().required(),
    reason: Joi.string().max(500),
  }),
};

// Verification validators
export const verificationValidators = {
  uploadDocument: Joi.object({
    documentType: Joi.string().valid('CNIC', 'PASSPORT', 'DRIVER_LICENSE').required(),
    // Files are handled separately in middleware
  }),

  uploadCNIC: Joi.object({
    cnicNumber: Joi.string()
      .pattern(/^[0-9]{5}-[0-9]{7}-[0-9]{1}$/)
      .required(),
  }),

  rejectVerification: Joi.object({
    rejectionReason: Joi.string().max(500).required(),
  }),
};

// Message validators
export const messageValidators = {
  sendMessage: Joi.object({
    recipientId: Joi.string().required(),
    content: Joi.string().max(5000).required(),
    attachments: Joi.array().items(Joi.string()),
  }),

  send: Joi.object({
    recipientId: Joi.string().required(),
    content: Joi.string().max(5000).required(),
    type: Joi.string().valid('TEXT', 'IMAGE', 'FILE', 'LOCATION').default('TEXT'),
  }),
};

// AI validators
export const aiValidators = {
  sendMessage: Joi.object({
    message: Joi.string().max(5000).required(),
    conversationId: Joi.string(),
  }),

  getInsights: Joi.object({
    type: Joi.string().valid('PROPERTY_PERFORMANCE', 'MARKET_TRENDS', 'PRICING_ADVICE').required(),
  }),

  verifyDocument: Joi.object({
    documentId: Joi.string().required(),
  }),
};

// Pagination and filters
export const commonValidators = {
  pagination: Joi.object({
    page: Joi.number().min(1).default(1),
    limit: Joi.number().min(1).max(100).default(10),
    sortBy: Joi.string(),
    sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
  }),

  filters: Joi.object().unknown(true),
};

export default {
  authValidators,
  userValidators,
  propertyValidators,
  bookingValidators,
  verificationValidators,
  messageValidators,
  aiValidators,
  commonValidators,
};
