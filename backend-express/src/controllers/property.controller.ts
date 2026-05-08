import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import logger from '../config/logger';
import { HTTP_STATUS, ERROR_MESSAGES } from '../constants';

const prisma = new PrismaClient();

/**
 * Property Controller
 * Handles property listings, search, and management
 */

/**
 * POST /api/v1/properties
 * Create new property listing (Landlord only)
 */
export async function createProperty(req: Request, res: Response) {
  try {
    const landlordId = (req as any).user?.id;
    const {
      title,
      description,
      address,
      latitude,
      longitude,
      bedrooms,
      bathrooms,
      area,
      price,
      propertyType,
      amenities,
    } = req.body;

    if (!landlordId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    const property = await prisma.property.create({
      data: {
        landlordId,
        title,
        description,
        address,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        bedrooms: parseInt(bedrooms),
        bathrooms: parseInt(bathrooms),
        area: parseFloat(area),
        price: parseFloat(price),
        propertyType,
        amenities: Array.isArray(amenities) ? amenities : [],
        images: [],
        status: 'AVAILABLE',
      },
    });

    logger.info(`Property created: ${property.id} by landlord ${landlordId}`);

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Property created successfully',
      data: property,
    });
  } catch (error: any) {
    logger.error('Create property error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * GET /api/v1/properties
 * List properties with filtering and pagination
 */
export async function getProperties(req: Request, res: Response) {
  try {
    const {
      landlordId,
      propertyType,
      minPrice,
      maxPrice,
      bedrooms,
      limit = 10,
      offset = 0,
      sort = 'createdAt',
    } = req.query;

    const where: any = { status: 'AVAILABLE' };

    if (landlordId) where.landlordId = landlordId;
    if (propertyType) where.propertyType = propertyType;
    if (bedrooms) where.bedrooms = parseInt(bedrooms as string);

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice as string);
      if (maxPrice) where.price.lte = parseFloat(maxPrice as string);
    }

    const [properties, total] = await Promise.all([
      prisma.property.findMany({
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
        orderBy: { createdAt: sort === 'price' ? undefined : 'desc' },
        take: Math.min(parseInt(limit as string) || 10, 50),
        skip: parseInt(offset as string) || 0,
      }),
      prisma.property.count({ where }),
    ]);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        properties,
        total,
        hasMore: parseInt(offset as string) + properties.length < total,
      },
    });
  } catch (error: any) {
    logger.error('Get properties error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * GET /api/v1/properties/:id
 * Get property details
 */
export async function getPropertyById(req: Request, res: Response) {
  try {
    const { id } = req.params;

    const property = await prisma.property.findUnique({
      where: { id },
      include: {
        landlord: {
          select: {
            id: true,
            username: true,
            trustScore: true,
            profile: true,
          },
        },
      },
    });

    if (!property) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: ERROR_MESSAGES.NOT_FOUND,
      });
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: property,
    });
  } catch (error: any) {
    logger.error('Get property error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * PUT /api/v1/properties/:id
 * Update property (Landlord only)
 */
export async function updateProperty(req: Request, res: Response) {
  try {
    const landlordId = (req as any).user?.id;
    const { id } = req.params;
    const { title, description, price, bedrooms, bathrooms, amenities, status } = req.body;

    if (!landlordId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    // Verify ownership
    const property = await prisma.property.findUnique({ where: { id } });

    if (!property || property.landlordId !== landlordId) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        error: 'You can only update your own properties',
      });
    }

    const updated = await prisma.property.update({
      where: { id },
      data: {
        title,
        description,
        price: price ? parseFloat(price) : undefined,
        bedrooms: bedrooms ? parseInt(bedrooms) : undefined,
        bathrooms: bathrooms ? parseInt(bathrooms) : undefined,
        amenities: amenities || undefined,
        status,
      },
    });

    logger.info(`Property updated: ${id}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Property updated successfully',
      data: updated,
    });
  } catch (error: any) {
    logger.error('Update property error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * DELETE /api/v1/properties/:id
 * Delete property (Landlord only)
 */
export async function deleteProperty(req: Request, res: Response) {
  try {
    const landlordId = (req as any).user?.id;
    const { id } = req.params;

    if (!landlordId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    // Verify ownership
    const property = await prisma.property.findUnique({ where: { id } });

    if (!property || property.landlordId !== landlordId) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        error: 'You can only delete your own properties',
      });
    }

    // Soft delete
    await prisma.property.update({
      where: { id },
      data: { status: 'DELETED' },
    });

    logger.info(`Property deleted: ${id}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Property deleted successfully',
    });
  } catch (error: any) {
    logger.error('Delete property error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * POST /api/v1/properties/:id/images
 * Upload property images
 */
export async function uploadPropertyImages(req: Request, res: Response) {
  try {
    const landlordId = (req as any).user?.id;
    const { id } = req.params;

    if (!landlordId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    if (!req.files || (req.files as any[]).length === 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: 'No files uploaded',
      });
    }

    // Verify ownership
    const property = await prisma.property.findUnique({ where: { id } });

    if (!property || property.landlordId !== landlordId) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        error: 'You can only upload images to your own properties',
      });
    }

    // TODO: Upload to Cloudinary/S3
    const imageUrls = (req.files as any[]).map(
      (file) => `/uploads/properties/${id}/${file.filename}`
    );

    const updated = await prisma.property.update({
      where: { id },
      data: {
        images: {
          push: imageUrls,
        },
      },
    });

    logger.info(`${imageUrls.length} images uploaded to property: ${id}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Images uploaded successfully',
      data: updated,
    });
  } catch (error: any) {
    logger.error('Upload property images error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * GET /api/v1/properties/search
 * Search properties by query
 */
export async function searchProperties(req: Request, res: Response) {
  try {
    const { query, location, minPrice, maxPrice, bedrooms, limit = 20, offset = 0 } = req.query;

    const where: any = { status: 'AVAILABLE' };

    if (query) {
      where.OR = [
        { title: { contains: query as string, mode: 'insensitive' } },
        { description: { contains: query as string, mode: 'insensitive' } },
      ];
    }

    if (location) {
      where.address = { contains: location as string, mode: 'insensitive' };
    }

    if (bedrooms) {
      where.bedrooms = parseInt(bedrooms as string);
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice as string);
      if (maxPrice) where.price.lte = parseFloat(maxPrice as string);
    }

    const properties = await prisma.property.findMany({
      where,
      include: {
        landlord: { select: { username: true, profile: true } },
      },
      take: Math.min(parseInt(limit as string) || 20, 100),
      skip: parseInt(offset as string) || 0,
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: properties,
    });
  } catch (error: any) {
    logger.error('Search properties error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

export default {
  createProperty,
  getProperties,
  getPropertyById,
  updateProperty,
  deleteProperty,
  uploadPropertyImages,
  searchProperties,
};
