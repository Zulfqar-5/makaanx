import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import logger from '../config/logger';
import { HTTP_STATUS, ERROR_MESSAGES } from '../constants';

const prisma = new PrismaClient();

/**
 * Verification Controller
 * Handles CNIC/ID verification and document management
 */

/**
 * POST /api/v1/verification/upload
 * Upload verification document
 */
export async function uploadDocument(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    const { documentType } = req.body;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    if (!req.file) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: 'No file uploaded',
      });
    }

    if (!['CNIC', 'PASSPORT', 'DRIVER_LICENSE'].includes(documentType)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: 'Invalid document type',
      });
    }

    // TODO: Upload to Cloudinary/S3
    const documentUrl = `/uploads/verification/${userId}/${req.file.filename}`;

    const document = await prisma.verificationDocument.create({
      data: {
        userId,
        documentType,
        documentUrl,
        status: 'PENDING',
        ocrData: {},
        faceMatchScore: 0,
      },
    });

    logger.info(`Verification document uploaded: ${document.id}`);

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Document uploaded for verification',
      data: document,
    });
  } catch (error: any) {
    logger.error('Upload document error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * GET /api/v1/verification/documents
 * Get user verification documents
 */
export async function getDocuments(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    const documents = await prisma.verificationDocument.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: documents,
    });
  } catch (error: any) {
    logger.error('Get documents error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * GET /api/v1/verification/status
 * Get user verification status
 */
export async function getVerificationStatus(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    const documents = await prisma.verificationDocument.findMany({
      where: { userId },
    });

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { isVerified: true, trustScore: true },
    });

    const status = {
      isVerified: user?.isVerified || false,
      trustScore: user?.trustScore || 0,
      documents: documents.length,
      approved: documents.filter((d) => d.status === 'APPROVED').length,
      pending: documents.filter((d) => d.status === 'PENDING').length,
      rejected: documents.filter((d) => d.status === 'REJECTED').length,
      documents: documents,
    };

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: status,
    });
  } catch (error: any) {
    logger.error('Get verification status error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * POST /api/v1/verification/:documentId/ocr
 * Perform OCR on document (Admin)
 */
export async function performOCR(req: Request, res: Response) {
  try {
    const { documentId } = req.params;

    const document = await prisma.verificationDocument.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: 'Document not found',
      });
    }

    // TODO: Call Google Vision API for OCR
    const mockOCRData = {
      documentNumber: 'XXXXX-XXXXXXX-X',
      firstName: 'John',
      lastName: 'Doe',
      dateOfBirth: '1990-01-01',
      issueDate: '2020-01-01',
      expiryDate: '2030-01-01',
      confidence: 0.95,
    };

    const updated = await prisma.verificationDocument.update({
      where: { id: documentId },
      data: {
        ocrData: mockOCRData,
      },
    });

    logger.info(`OCR performed on document: ${documentId}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'OCR processing complete',
      data: updated,
    });
  } catch (error: any) {
    logger.error('OCR error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * POST /api/v1/verification/:documentId/face-verify
 * Perform face verification (Admin)
 */
export async function performFaceVerification(req: Request, res: Response) {
  try {
    const { documentId } = req.params;
    const { selfiePath } = req.body;

    const document = await prisma.verificationDocument.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: 'Document not found',
      });
    }

    // TODO: Call AWS Rekognition or similar for face matching
    const mockFaceMatchScore = Math.random() * 100;

    const updated = await prisma.verificationDocument.update({
      where: { id: documentId },
      data: {
        faceMatchScore: mockFaceMatchScore,
      },
    });

    logger.info(`Face verification performed on document: ${documentId}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Face verification complete',
      data: updated,
    });
  } catch (error: any) {
    logger.error('Face verification error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * PUT /api/v1/verification/:documentId/approve
 * Approve verification document (Admin only)
 */
export async function approveVerification(req: Request, res: Response) {
  try {
    const { documentId } = req.params;

    const document = await prisma.verificationDocument.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: 'Document not found',
      });
    }

    const updated = await prisma.verificationDocument.update({
      where: { id: documentId },
      data: {
        status: 'APPROVED',
        approvedAt: new Date(),
      },
    });

    // Update user verification status
    await prisma.user.update({
      where: { id: document.userId },
      data: {
        isVerified: true,
        trustScore: { increment: 10 },
      },
    });

    logger.info(`Document approved: ${documentId}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Document approved',
      data: updated,
    });
  } catch (error: any) {
    logger.error('Approve verification error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * PUT /api/v1/verification/:documentId/reject
 * Reject verification document (Admin only)
 */
export async function rejectVerification(req: Request, res: Response) {
  try {
    const { documentId } = req.params;
    const { rejectionReason } = req.body;

    const document = await prisma.verificationDocument.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: 'Document not found',
      });
    }

    const updated = await prisma.verificationDocument.update({
      where: { id: documentId },
      data: {
        status: 'REJECTED',
        rejectionReason,
        rejectedAt: new Date(),
      },
    });

    logger.info(`Document rejected: ${documentId}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Document rejected',
      data: updated,
    });
  } catch (error: any) {
    logger.error('Reject verification error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * GET /api/v1/verification/admin/pending
 * Get pending verifications (Admin only)
 */
export async function getPendingVerifications(req: Request, res: Response) {
  try {
    const { limit = 50, offset = 0 } = req.query;

    const [documents, total] = await Promise.all([
      prisma.verificationDocument.findMany({
        where: { status: 'PENDING' },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              username: true,
              profile: true,
            },
          },
        },
        orderBy: { createdAt: 'asc' },
        take: Math.min(parseInt(limit as string) || 50, 100),
        skip: parseInt(offset as string) || 0,
      }),
      prisma.verificationDocument.count({ where: { status: 'PENDING' } }),
    ]);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        documents,
        total,
        hasMore: parseInt(offset as string) + documents.length < total,
      },
    });
  } catch (error: any) {
    logger.error('Get pending verifications error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

export default {
  uploadDocument,
  getDocuments,
  getVerificationStatus,
  performOCR,
  performFaceVerification,
  approveVerification,
  rejectVerification,
  getPendingVerifications,
};
