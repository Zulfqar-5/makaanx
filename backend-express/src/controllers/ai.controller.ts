import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import logger from '../config/logger';
import { HTTP_STATUS, ERROR_MESSAGES } from '../constants';

const prisma = new PrismaClient();

/**
 * AI Controller
 * Handles AI chat, recommendations, and intelligence features
 */

/**
 * POST /api/v1/ai/chat
 * Send message to AI assistant
 */
export async function sendAIMessage(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    const { message, conversationId } = req.body;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    if (!message) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        error: 'Message is required',
      });
    }

    // Get user for context
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });

    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: ERROR_MESSAGES.USER_NOT_FOUND,
      });
    }

    // Save to chat history
    const chatHistory = await prisma.aIChatHistory.create({
      data: {
        userId,
        userMessage: message,
        userRole: user.userType,
        aiResponse: 'Processing...', // TODO: Call OpenAI/Gemini API
        metadata: {
          userContext: {
            role: user.userType,
            trustScore: user.trustScore,
            isVerified: user.isVerified,
          },
        },
      },
    });

    // TODO: Call FastAPI AI service for actual response
    // For now, return mock response
    const mockResponse = generateMockAIResponse(user.userType, message);

    // Update with actual response
    await prisma.aIChatHistory.update({
      where: { id: chatHistory.id },
      data: { aiResponse: mockResponse },
    });

    logger.info(`AI chat: ${userId} - ${message}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        chatId: chatHistory.id,
        userMessage: message,
        aiResponse: mockResponse,
        timestamp: new Date(),
      },
    });
  } catch (error: any) {
    logger.error('Send AI message error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * GET /api/v1/ai/chat-history
 * Get AI chat history for user
 */
export async function getChatHistory(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    const { limit = 50, offset = 0 } = req.query;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    const [history, total] = await Promise.all([
      prisma.aIChatHistory.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: Math.min(parseInt(limit as string) || 50, 200),
        skip: parseInt(offset as string) || 0,
      }),
      prisma.aIChatHistory.count({ where: { userId } }),
    ]);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        history,
        total,
        hasMore: parseInt(offset as string) + history.length < total,
      },
    });
  } catch (error: any) {
    logger.error('Get chat history error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * DELETE /api/v1/ai/chat-history/:id
 * Delete chat history entry
 */
export async function deleteChatHistory(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    const { id } = req.params;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    const chatHistory = await prisma.aIChatHistory.findUnique({ where: { id } });

    if (!chatHistory || chatHistory.userId !== userId) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        error: 'You cannot delete this chat history',
      });
    }

    await prisma.aIChatHistory.delete({ where: { id } });

    logger.info(`Chat history deleted: ${id}`);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Chat history deleted',
    });
  } catch (error: any) {
    logger.error('Delete chat history error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * GET /api/v1/ai/recommendations
 * Get AI-powered recommendations
 */
export async function getRecommendations(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });

    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: ERROR_MESSAGES.USER_NOT_FOUND,
      });
    }

    // TODO: Call AI service for recommendations
    let recommendations: any[] = [];

    if (user.userType === 'TENANT') {
      // Get properties similar to user's preferences
      const recentBookings = await prisma.booking.findMany({
        where: { tenantId: userId },
        include: { property: true },
        take: 5,
      });

      if (recentBookings.length > 0) {
        const avgPrice =
          recentBookings.reduce((sum, b) => sum + b.property.price, 0) /
          recentBookings.length;

        recommendations = await prisma.property.findMany({
          where: {
            price: {
              gte: avgPrice * 0.8,
              lte: avgPrice * 1.2,
            },
          },
          take: 5,
        });
      }
    } else if (user.userType === 'LANDLORD') {
      // Get pricing suggestions and market trends
      const userProperties = await prisma.property.findMany({
        where: { landlordId: userId },
        take: 5,
      });

      recommendations = userProperties.map((p) => ({
        propertyId: p.id,
        suggestion: 'Consider updating listing to attract more bookings',
        currentPrice: p.price,
        suggestedPrice: p.price * 1.05,
      }));
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: recommendations,
    });
  } catch (error: any) {
    logger.error('Get recommendations error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * POST /api/v1/ai/insights
 * Get AI insights about properties/market
 */
export async function getInsights(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    const { type } = req.body;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: ERROR_MESSAGES.USER_NOT_FOUND,
      });
    }

    // TODO: Generate AI insights
    const insights: any = {
      type,
      content: 'AI insights would be generated here',
      timestamp: new Date(),
    };

    if (user.userType === 'LANDLORD' && type === 'PROPERTY_PERFORMANCE') {
      const properties = await prisma.property.findMany({
        where: { landlordId: userId },
        include: { _count: { select: { bookings: true } } },
      });

      insights.totalProperties = properties.length;
      insights.totalBookings = properties.reduce((sum, p) => sum + p._count.bookings, 0);
      insights.averageBookingsPerProperty =
        properties.length > 0
          ? insights.totalBookings / properties.length
          : 0;
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: insights,
    });
  } catch (error: any) {
    logger.error('Get insights error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * POST /api/v1/ai/verify-document
 * AI-powered document verification
 */
export async function verifyDocument(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    const { documentId } = req.body;

    if (!userId) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    const document = await prisma.verificationDocument.findUnique({
      where: { id: documentId },
    });

    if (!document || document.userId !== userId) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        error: 'Document not found',
      });
    }

    // TODO: Call AI verification service
    const verificationResult = {
      documentId,
      isAuthentic: Math.random() > 0.1, // Mock: 90% authentic
      confidence: Math.random() * 100,
      details: {
        fraudScore: Math.random() * 10,
        ocrConfidence: Math.random() * 100,
        faceMatchScore: Math.random() * 100,
      },
    };

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: verificationResult,
    });
  } catch (error: any) {
    logger.error('Verify document error:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: error.message,
    });
  }
}

/**
 * Helper function to generate mock AI responses
 */
function generateMockAIResponse(userRole: string, message: string): string {
  if (userRole === 'TENANT') {
    if (message.toLowerCase().includes('property')) {
      return "I can help you find the perfect property! What are you looking for - bedrooms, price range, or location preferences?";
    } else if (message.toLowerCase().includes('booking')) {
      return "To make a booking, you can browse properties on your dashboard and submit a booking request. The landlord will review and approve it.";
    }
    return "How can I assist you with your rental search today?";
  } else if (userRole === 'LANDLORD') {
    if (message.toLowerCase().includes('property')) {
      return "Let me help you with your property listing. Would you like to add a new property or update an existing one?";
    } else if (message.toLowerCase().includes('booking')) {
      return "You have several pending booking requests. I can help you manage approvals and pricing.";
    }
    return "Welcome to your landlord dashboard! How can I help you manage your properties?";
  }
  return "I'm here to help! What do you need assistance with?";
}

export default {
  sendAIMessage,
  getChatHistory,
  deleteChatHistory,
  getRecommendations,
  getInsights,
  verifyDocument,
};
