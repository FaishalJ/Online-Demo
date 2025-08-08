import OpenAI from "openai";
import { db } from "./db";
import { products, categories, userSearchHistory, productViews, productReviews } from "@shared/schema";
import { eq, desc, and, sql, inArray } from "drizzle-orm";
import type { Product, Category, User } from "@shared/schema";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface AIRecommendation {
  product: Product;
  score: number;
  reason: string;
  category: string;
}

export interface AISearchSuggestion {
  query: string;
  category?: string;
  confidence: number;
}

export interface AIChatResponse {
  message: string;
  productRecommendations?: Product[];
  suggestedActions?: Array<{
    action: string;
    label: string;
    data?: any;
  }>;
}

class AIService {
  // Product Recommendation Engine
  async getPersonalizedRecommendations(userId: string, limit: number = 10): Promise<AIRecommendation[]> {
    try {
      // Get user's search history
      const searchHistory = await db.select()
        .from(userSearchHistory)
        .where(eq(userSearchHistory.userId, userId))
        .orderBy(desc(userSearchHistory.createdAt))
        .limit(50);

      // Get user's product views
      const viewHistory = await db.select({
        productId: productViews.productId,
        viewCount: sql<number>`count(*)`,
        totalDuration: sql<number>`sum(${productViews.viewDuration})`,
      })
        .from(productViews)
        .where(eq(productViews.userId, userId))
        .groupBy(productViews.productId)
        .orderBy(desc(sql`count(*)`))
        .limit(20);

      // Get all products with their categories
      const allProducts = await db.select({
        product: products,
        category: categories,
      })
        .from(products)
        .leftJoin(categories, eq(products.categoryId, categories.id))
        .where(eq(products.isActive, true));

      // Create user profile for AI analysis
      const userProfile = {
        searchQueries: searchHistory.map(h => h.searchQuery),
        viewedProducts: viewHistory.map(v => v.productId),
        preferredCategories: Array.from(new Set(searchHistory.map(h => h.categoryId).filter(Boolean))),
      };

      const prompt = `As an HVAC equipment expert, analyze this user's behavior and recommend products:

User Profile:
- Recent searches: ${userProfile.searchQueries.slice(0, 10).join(', ')}
- Viewed products: ${viewHistory.length} unique products
- Preferred categories: ${userProfile.preferredCategories.length} categories

Available Products: ${JSON.stringify(allProducts.slice(0, 20).map(p => ({
        id: p.product.id,
        name: p.product.name,
        category: p.category?.name,
        price: p.product.price,
        description: p.product.description,
        features: p.product.features,
      })))}

Please recommend the top ${limit} products for this user and provide reasoning. Format as JSON:
{
  "recommendations": [
    {
      "productId": "id",
      "score": 0.95,
      "reason": "Perfect match because...",
      "category": "category_name"
    }
  ]
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        max_tokens: 2000,
      });

      const aiResponse = JSON.parse(response.choices[0].message.content || '{"recommendations":[]}');
      const recommendations: AIRecommendation[] = [];

      for (const rec of aiResponse.recommendations) {
        const product = allProducts.find(p => p.product.id === rec.productId)?.product;
        if (product) {
          recommendations.push({
            product,
            score: rec.score,
            reason: rec.reason,
            category: rec.category,
          });
        }
      }

      return recommendations;
    } catch (error) {
      console.error('AI recommendation error:', error);
      return this.getFallbackRecommendations(userId, limit);
    }
  }

  // Fallback recommendations using rule-based system
  private async getFallbackRecommendations(userId: string, limit: number): Promise<AIRecommendation[]> {
    const popularProducts = await db.select()
      .from(products)
      .where(eq(products.isActive, true))
      .orderBy(desc(products.createdAt))
      .limit(limit);

    return popularProducts.map(product => ({
      product,
      score: 0.7,
      reason: "Popular product in HVAC category",
      category: "General",
    }));
  }

  // Smart Search Suggestions
  async getSearchSuggestions(query: string): Promise<AISearchSuggestion[]> {
    try {
      const allCategories = await db.select().from(categories);
      const recentSearches = await db.select()
        .from(userSearchHistory)
        .orderBy(desc(userSearchHistory.createdAt))
        .limit(100);

      const prompt = `As an HVAC search expert, suggest improved search queries for: "${query}"

Available categories: ${allCategories.map(c => c.name).join(', ')}
Recent popular searches: ${recentSearches.slice(0, 20).map(s => s.searchQuery).join(', ')}

Provide 5 search suggestions that would help find HVAC products. Format as JSON:
{
  "suggestions": [
    {
      "query": "improved search term",
      "category": "category_name_or_null",
      "confidence": 0.9
    }
  ]
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        max_tokens: 1000,
      });

      const aiResponse = JSON.parse(response.choices[0].message.content || '{"suggestions":[]}');
      return aiResponse.suggestions || [];
    } catch (error) {
      console.error('AI search suggestion error:', error);
      return [
        { query: query, confidence: 0.5 },
        { query: `${query} HVAC`, confidence: 0.6 },
        { query: `professional ${query}`, confidence: 0.5 },
      ];
    }
  }

  // Product Comparison Analysis
  async compareProducts(productIds: string[]): Promise<string> {
    try {
      const compareProducts = await db.select()
        .from(products)
        .where(inArray(products.id, productIds));

      if (compareProducts.length < 2) {
        return "Please select at least 2 products to compare.";
      }

      const prompt = `As an HVAC expert, compare these products and provide professional analysis:

${compareProducts.map(p => `
Product: ${p.name}
Price: $${p.price}
Brand: ${p.brand || 'Generic'}
Features: ${JSON.stringify(p.features)}
Specifications: ${JSON.stringify(p.specifications)}
Description: ${p.description}
`).join('\n---\n')}

Provide a detailed comparison highlighting:
1. Key differences in performance and features
2. Value for money analysis
3. Best use cases for each product
4. Professional recommendation

Format as a clear, readable comparison analysis.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 2000,
      });

      return response.choices[0].message.content || "Unable to compare products at this time.";
    } catch (error) {
      console.error('AI comparison error:', error);
      return "Unable to compare products due to technical error.";
    }
  }

  // AI Chat Assistant
  async getChatResponse(message: string, context: any = {}): Promise<AIChatResponse> {
    try {
      const systemPrompt = `You are HVACPro Assistant, an expert AI helper for HVAC contractors and professionals. You help with:
- Product recommendations and technical specifications
- Installation guidance and troubleshooting
- Energy efficiency advice
- Product comparisons and selection
- Industry best practices

Keep responses professional, concise, and technically accurate. Always prioritize safety and code compliance.

Available context: ${JSON.stringify(context)}`;

      // Get recent products for potential recommendations
      const recentProducts = await db.select()
        .from(products)
        .where(eq(products.isActive, true))
        .orderBy(desc(products.createdAt))
        .limit(10);

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message }
        ],
        max_tokens: 1000,
      });

      const aiMessage = response.choices[0].message.content || "I'm here to help with HVAC questions!";

      // Analyze if we should recommend products
      const shouldRecommendProducts = message.toLowerCase().includes('recommend') || 
                                    message.toLowerCase().includes('suggest') ||
                                    message.toLowerCase().includes('best') ||
                                    message.toLowerCase().includes('need');

      let productRecommendations: Product[] = [];
      if (shouldRecommendProducts && context.userId) {
        const recommendations = await this.getPersonalizedRecommendations(context.userId, 3);
        productRecommendations = recommendations.map(r => r.product);
      }

      // Generate suggested actions based on message
      const suggestedActions = [];
      if (message.toLowerCase().includes('compare')) {
        suggestedActions.push({
          action: 'compare',
          label: 'Open Product Comparison',
          data: { type: 'comparison' }
        });
      }
      if (message.toLowerCase().includes('search') || message.toLowerCase().includes('find')) {
        suggestedActions.push({
          action: 'search',
          label: 'Advanced Search',
          data: { type: 'search' }
        });
      }

      return {
        message: aiMessage,
        productRecommendations: productRecommendations.length > 0 ? productRecommendations : undefined,
        suggestedActions: suggestedActions.length > 0 ? suggestedActions : undefined,
      };
    } catch (error) {
      console.error('AI chat error:', error);
      return {
        message: "I'm experiencing technical difficulties. Please try asking your question again, or contact our support team for immediate assistance."
      };
    }
  }

  // Review Analysis and Insights
  async analyzeProductReviews(productId: string): Promise<string> {
    try {
      const reviews = await db.select()
        .from(productReviews)
        .where(eq(productReviews.productId, productId))
        .orderBy(desc(productReviews.createdAt))
        .limit(50);

      if (reviews.length === 0) {
        return "No reviews available for analysis.";
      }

      const reviewTexts = reviews.map(r => `${r.rating}/5 - ${r.title} - ${r.comment}`).join('\n');

      const prompt = `Analyze these HVAC product reviews and provide insights:

${reviewTexts}

Provide:
1. Overall sentiment analysis
2. Common praise points
3. Common complaints or issues
4. Recommendations for potential buyers
5. Summary rating explanation

Keep it professional and helpful for HVAC contractors.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 1500,
      });

      return response.choices[0].message.content || "Unable to analyze reviews at this time.";
    } catch (error) {
      console.error('Review analysis error:', error);
      return "Review analysis temporarily unavailable.";
    }
  }
}

export const aiService = new AIService();