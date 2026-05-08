import { PrismaClient } from '@prisma/client';
import logger from '../config/logger';
import { ERROR_MESSAGES, PROPERTY_TYPES } from '../constants';

const prisma = new PrismaClient();

/**
 * Property Service
 * Handles property creation, updates, deletion, and retrieval
 */

/**
 * Create a new property
 */
export async function createProperty(data: {
  landlordId: string;
  title: string;
  description: string;
  address: string;
  latitude: number;
  longitude: number;
  bedrooms: number;
  bathrooms: number;
  area: number;
  price: number;
  propertyType: string;
  amenities: string[];
  images?: string[];
}): Promise<{
  success: boolean;
  data?: any;
  error?: string;
}> {
  try {
    const property = await prisma.property.create({
      data: {
        landlordId: data.landlordId,
        title: data.title,
        description: data.description,
        address: data.address,
        latitude: data.latitude,
        longitude: data.longitude,
        bedrooms: data.bedrooms,
        bathrooms: data.bathrooms,
        area: data.area,
        price: data.price,
        propertyType: data.propertyType,
        amenities: data.amenities,
        images: data.images || [],
        status: 'AVAILABLE',
      },
    });

    logger.info(`Property created: ${property.id} by landlord ${data.landlordId}`);

    return { success: true, data: property };
  } catch (error: any) {
    logger.error('Create property error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Get property by ID
 */
export async function getPropertyById(propertyId: string): Promise<any> {
  try {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
      include: {
        landlord: {
          select: {
            id: true,
            username: true,
            email: true,
            profile: {
              select: { firstName: true, lastName: true, profileImage: true },
            },
          },
        },
      },
    });

    return property;
  } catch (error: any) {
    logger.error('Get property error:', error);
    return null;
  }
}

/**
 * Get all properties with filters
 */
export async function getProperties(filters?: {
  landlordId?: string;
  propertyType?: string;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  status?: string;
  limit?: number;
  offset?: number;
}): Promise<{
  success: boolean;
  data?: { properties: any[]; total: number };
  error?: string;
}> {
  try {
    const where: any = {};

    if (filters?.landlordId) where.landlordId = filters.landlordId;
    if (filters?.propertyType) where.propertyType = filters.propertyType;
    if (filters?.bedrooms) where.bedrooms = filters.bedrooms;
    if (filters?.status) where.status = filters.status;

    if (filters?.minPrice || filters?.maxPrice) {
      where.price = {};
      if (filters?.minPrice) where.price.gte = filters.minPrice;
      if (filters?.maxPrice) where.price.lte = filters.maxPrice;
    }

    const [properties, total] = await Promise.all([
      prisma.property.findMany({
        where,
        include: {
          landlord: {
            select: {
              id: true,
              username: true,
              profile: {
                select: { firstName: true, lastName: true },
              },
            },
          },
        },
        take: filters?.limit || 10,
        skip: filters?.offset || 0,
      }),
      prisma.property.count({ where }),
    ]);

    return { success: true, data: { properties, total } };
  } catch (error: any) {
    logger.error('Get properties error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Update property
 */
export async function updateProperty(
  propertyId: string,
  data: Partial<{
    title: string;
    description: string;
    price: number;
    bedrooms: number;
    bathrooms: number;
    amenities: string[];
    images: string[];
    status: string;
  }>
): Promise<{
  success: boolean;
  data?: any;
  error?: string;
}> {
  try {
    const property = await prisma.property.update({
      where: { id: propertyId },
      data,
    });

    logger.info(`Property updated: ${propertyId}`);

    return { success: true, data: property };
  } catch (error: any) {
    logger.error('Update property error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Delete property
 */
export async function deleteProperty(propertyId: string): Promise<{
  success: boolean;
  message?: string;
  error?: string;
}> {
  try {
    // Soft delete by marking as deleted
    await prisma.property.update({
      where: { id: propertyId },
      data: { status: 'DELETED' },
    });

    logger.info(`Property deleted: ${propertyId}`);

    return { success: true, message: 'Property deleted successfully' };
  } catch (error: any) {
    logger.error('Delete property error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Add property image
 */
export async function addPropertyImage(
  propertyId: string,
  imageUrl: string
): Promise<{
  success: boolean;
  data?: any;
  error?: string;
}> {
  try {
    const property = await prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) {
      return { success: false, error: ERROR_MESSAGES.NOT_FOUND };
    }

    const updatedImages = [...(property.images || []), imageUrl];

    const updated = await prisma.property.update({
      where: { id: propertyId },
      data: { images: updatedImages },
    });

    logger.info(`Image added to property: ${propertyId}`);

    return { success: true, data: updated };
  } catch (error: any) {
    logger.error('Add property image error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Search properties
 */
export async function searchProperties(query: {
  searchTerm?: string;
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  propertyType?: string;
  limit?: number;
  offset?: number;
}): Promise<{
  success: boolean;
  data?: any[];
  error?: string;
}> {
  try {
    const where: any = { status: 'AVAILABLE' };

    if (query.searchTerm) {
      where.OR = [
        { title: { contains: query.searchTerm, mode: 'insensitive' } },
        { description: { contains: query.searchTerm, mode: 'insensitive' } },
      ];
    }

    if (query.location) {
      where.address = { contains: query.location, mode: 'insensitive' };
    }

    if (query.propertyType) {
      where.propertyType = query.propertyType;
    }

    if (query.bedrooms) {
      where.bedrooms = query.bedrooms;
    }

    if (query.minPrice || query.maxPrice) {
      where.price = {};
      if (query.minPrice) where.price.gte = query.minPrice;
      if (query.maxPrice) where.price.lte = query.maxPrice;
    }

    const properties = await prisma.property.findMany({
      where,
      include: {
        landlord: {
          select: {
            id: true,
            username: true,
            profile: { select: { firstName: true, lastName: true } },
          },
        },
      },
      take: query.limit || 20,
      skip: query.offset || 0,
    });

    return { success: true, data: properties };
  } catch (error: any) {
    logger.error('Search properties error:', error);
    return { success: false, error: error.message };
  }
}

export default {
  createProperty,
  getPropertyById,
  getProperties,
  updateProperty,
  deleteProperty,
  addPropertyImage,
  searchProperties,
};
