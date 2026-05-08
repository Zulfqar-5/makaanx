import { PrismaClient } from '@prisma/client';
import logger from '../config/logger';
import { ERROR_MESSAGES, VERIFICATION_STATUSES, VERIFICATION_TYPES } from '../constants';

const prisma = new PrismaClient();

/**
 * Verification Service
 * Handles document verification, OCR, face detection, etc.
 */

/**
 * Upload verification document
 */
export async function uploadVerificationDocument(data: {
  userId: string;
  documentType: string;
  fileUrl: string;
  fileData?: any;
}): Promise<{
  success: boolean;
  data?: any;
  error?: string;
}> {
  try {
    const document = await prisma.verificationDocument.create({
      data: {
        userId: data.userId,
        documentType: data.documentType,
        fileUrl: data.fileUrl,
        status: 'PENDING',
        uploadedAt: new Date(),
      },
    });

    logger.info(`Verification document uploaded: ${document.id} for user ${data.userId}`);

    return { success: true, data: document };
  } catch (error: any) {
    logger.error('Upload verification document error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Get user's verification documents
 */
export async function getUserVerificationDocuments(userId: string): Promise<{
  success: boolean;
  data?: any[];
  error?: string;
}> {
  try {
    const documents = await prisma.verificationDocument.findMany({
      where: { userId },
      orderBy: { uploadedAt: 'desc' },
    });

    return { success: true, data: documents };
  } catch (error: any) {
    logger.error('Get verification documents error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Process OCR on document
 * Extracts text and data from CNIC image
 */
export async function processOCR(data: {
  documentId: string;
  imageUrl: string;
  ocrData?: any;
}): Promise<{
  success: boolean;
  data?: any;
  error?: string;
}> {
  try {
    // TODO: Integrate with Google Vision API, AWS Textract, or Tesseract
    // For now, return placeholder
    const document = await prisma.verificationDocument.findUnique({
      where: { id: data.documentId },
    });

    if (!document) {
      return { success: false, error: ERROR_MESSAGES.NOT_FOUND };
    }

    // Example OCR data structure
    const ocrExtractedData = data.ocrData || {
      cnicNumber: 'XXXXX-XXXXXXX-X',
      name: 'User Name',
      dateOfBirth: '1990-01-01',
      expiryDate: '2030-01-01',
      issueDate: '2020-01-01',
      confidence: 0.95,
    };

    const updated = await prisma.verificationDocument.update({
      where: { id: data.documentId },
      data: {
        ocrData: ocrExtractedData,
        ocrProcessedAt: new Date(),
      },
    });

    logger.info(`OCR processed for document: ${data.documentId}`);

    return { success: true, data: updated };
  } catch (error: any) {
    logger.error('Process OCR error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Perform face verification
 * Compares selfie with CNIC face
 */
export async function performFaceVerification(data: {
  cnicDocumentId: string;
  selfieDocumentId: string;
}): Promise<{
  success: boolean;
  data?: { matchScore: number; isMatched: boolean };
  error?: string;
}> {
  try {
    const cnicDoc = await prisma.verificationDocument.findUnique({
      where: { id: data.cnicDocumentId },
    });

    const selfieDoc = await prisma.verificationDocument.findUnique({
      where: { id: data.selfieDocumentId },
    });

    if (!cnicDoc || !selfieDoc) {
      return { success: false, error: ERROR_MESSAGES.NOT_FOUND };
    }

    // TODO: Integrate with AWS Rekognition, Azure Face API, or similar
    // For now, return placeholder match score
    const matchScore = 0.95; // 95% confidence
    const isMatched = matchScore > 0.85;

    // Update selfie document with verification result
    await prisma.verificationDocument.update({
      where: { id: data.selfieDocumentId },
      data: {
        faceMatchScore: matchScore,
        faceMatchResult: isMatched,
        faceVerifiedAt: new Date(),
        status: isMatched ? 'PENDING' : 'REJECTED',
      },
    });

    logger.info(
      `Face verification completed: ${data.selfieDocumentId} - Match: ${isMatched}`
    );

    return { success: true, data: { matchScore, isMatched } };
  } catch (error: any) {
    logger.error('Face verification error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Approve verification by admin
 */
export async function approveVerification(
  documentId: string,
  adminId: string,
  notes?: string
): Promise<{
  success: boolean;
  data?: any;
  error?: string;
}> {
  try {
    const document = await prisma.verificationDocument.update({
      where: { id: documentId },
      data: {
        status: 'APPROVED',
        verifiedAt: new Date(),
        verifiedBy: adminId,
        verificationNotes: notes,
      },
    });

    // Update user verification status if all documents are approved
    const userDocuments = await prisma.verificationDocument.findMany({
      where: { userId: document.userId },
    });

    const allApproved = userDocuments.every((doc) => doc.status === 'APPROVED');

    if (allApproved) {
      await prisma.user.update({
        where: { id: document.userId },
        data: { isVerified: true },
      });

      logger.info(`User verified: ${document.userId}`);
    }

    logger.info(`Verification approved: ${documentId}`);

    return { success: true, data: document };
  } catch (error: any) {
    logger.error('Approve verification error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Reject verification by admin
 */
export async function rejectVerification(
  documentId: string,
  adminId: string,
  reason: string
): Promise<{
  success: boolean;
  data?: any;
  error?: string;
}> {
  try {
    const document = await prisma.verificationDocument.update({
      where: { id: documentId },
      data: {
        status: 'REJECTED',
        verifiedAt: new Date(),
        verifiedBy: adminId,
        verificationNotes: reason,
      },
    });

    logger.info(`Verification rejected: ${documentId} - Reason: ${reason}`);

    return { success: true, data: document };
  } catch (error: any) {
    logger.error('Reject verification error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Get pending verifications (for admin)
 */
export async function getPendingVerifications(filters?: {
  limit?: number;
  offset?: number;
}): Promise<{
  success: boolean;
  data?: { documents: any[]; total: number };
  error?: string;
}> {
  try {
    const [documents, total] = await Promise.all([
      prisma.verificationDocument.findMany({
        where: { status: 'PENDING' },
        include: { user: { include: { profile: true } } },
        take: filters?.limit || 20,
        skip: filters?.offset || 0,
        orderBy: { uploadedAt: 'asc' },
      }),
      prisma.verificationDocument.count({ where: { status: 'PENDING' } }),
    ]);

    return { success: true, data: { documents, total } };
  } catch (error: any) {
    logger.error('Get pending verifications error:', error);
    return { success: false, error: error.message };
  }
}

/**
 * Create audit log for verification action
 */
export async function createVerificationAuditLog(data: {
  userId: string;
  action: string;
  documentId?: string;
  changes?: any;
}): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId: data.userId,
        action: data.action,
        resourceType: 'VERIFICATION',
        resourceId: data.documentId,
        changes: data.changes,
        timestamp: new Date(),
      },
    });
  } catch (error: any) {
    logger.error('Create audit log error:', error);
  }
}

export default {
  uploadVerificationDocument,
  getUserVerificationDocuments,
  processOCR,
  performFaceVerification,
  approveVerification,
  rejectVerification,
  getPendingVerifications,
  createVerificationAuditLog,
};
