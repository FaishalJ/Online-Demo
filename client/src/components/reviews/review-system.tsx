import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Star, ThumbsUp, MessageSquare, CheckCircle, User, Calendar, TrendingUp } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";

interface Review {
  id: string;
  productId: string;
  userId: string;
  rating: number;
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  helpfulCount: number;
  createdAt: string;
  user?: {
    firstName: string;
    lastName: string;
  };
  hasVoted?: boolean;
}

interface ReviewSystemProps {
  productId: string;
}

interface ReviewStats {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: { [key: number]: number };
}

export default function ReviewSystem({ productId }: ReviewSystemProps) {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newReview, setNewReview] = useState({
    rating: 5,
    title: '',
    comment: '',
  });

  // Fetch reviews
  const { data: reviews = [], isLoading: reviewsLoading } = useQuery<Review[]>({
    queryKey: ['/api/reviews', productId],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/products/${productId}/reviews`);
      return response;
    },
  });

  // Fetch review stats
  const { data: stats, isLoading: statsLoading } = useQuery<ReviewStats>({
    queryKey: ['/api/reviews/stats', productId],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/products/${productId}/reviews/stats`);
      return response;
    },
  });

  // Fetch AI analysis
  const { data: aiAnalysis } = useQuery<string>({
    queryKey: ['/api/reviews/analysis', productId],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/products/${productId}/reviews/analysis`);
      return response.analysis;
    },
    enabled: reviews.length > 0,
  });

  // Submit review mutation
  const submitReviewMutation = useMutation({
    mutationFn: async (reviewData: typeof newReview) => {
      return await apiRequest('POST', `/api/products/${productId}/reviews`, reviewData);
    },
    onSuccess: () => {
      toast({
        title: "Review Submitted",
        description: "Thank you for your feedback!",
      });
      setShowReviewForm(false);
      setNewReview({ rating: 5, title: '', comment: '' });
      queryClient.invalidateQueries({ queryKey: ['/api/reviews', productId] });
      queryClient.invalidateQueries({ queryKey: ['/api/reviews/stats', productId] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to submit review. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Helpful vote mutation
  const helpfulVoteMutation = useMutation({
    mutationFn: async (reviewId: string) => {
      return await apiRequest('POST', `/api/reviews/${reviewId}/helpful`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reviews', productId] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to vote. Please try again.",
        variant: "destructive",
      });
    },
  });

  const renderStars = (rating: number, size: 'sm' | 'md' | 'lg' = 'md') => {
    const sizeClasses = {
      sm: 'h-3 w-3',
      md: 'h-4 w-4',
      lg: 'h-5 w-5',
    };

    return (
      <div className="flex items-center gap-1">
        {Array.from({ length: 5 }, (_, i) => (
          <Star
            key={i}
            className={`${sizeClasses[size]} ${
              i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  const renderRatingInput = () => (
    <div className="flex items-center gap-2 mb-4">
      <span className="text-sm font-medium">Rating:</span>
      <div className="flex gap-1">
        {Array.from({ length: 5 }, (_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setNewReview({ ...newReview, rating: i + 1 })}
            className="p-1 hover:scale-110 transition-transform"
            data-testid={`button-rating-${i + 1}`}
          >
            <Star
              className={`h-6 w-6 ${
                i < newReview.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
              }`}
            />
          </button>
        ))}
      </div>
      <span className="text-sm text-gray-600">({newReview.rating} star{newReview.rating !== 1 ? 's' : ''})</span>
    </div>
  );

  if (reviewsLoading || statsLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Customer Reviews
              </CardTitle>
              <div className="flex items-center gap-2">
                <div className="h-4 w-20 bg-gray-200 rounded animate-pulse" />
                <div className="h-4 w-16 bg-gray-200 rounded animate-pulse" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Array(3).fill(0).map((_, i) => (
                <div key={i} className="h-24 bg-gray-100 rounded animate-pulse" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="review-system">
      {/* Review Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Customer Reviews
            </div>
            {isAuthenticated && !showReviewForm && (
              <Button 
                onClick={() => setShowReviewForm(true)}
                data-testid="button-write-review"
              >
                Write Review
              </Button>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Overall Rating */}
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-primary mb-2">{stats.averageRating.toFixed(1)}</div>
                {renderStars(Math.round(stats.averageRating), 'lg')}
                <div className="text-sm text-gray-600 mt-2">
                  Based on {stats.totalReviews} review{stats.totalReviews !== 1 ? 's' : ''}
                </div>
              </div>
              
              {/* Rating Distribution */}
              <div className="space-y-2">
                {[5, 4, 3, 2, 1].map(rating => {
                  const count = stats.ratingDistribution[rating] || 0;
                  const percentage = stats.totalReviews > 0 ? (count / stats.totalReviews) * 100 : 0;
                  
                  return (
                    <div key={rating} className="flex items-center gap-3 text-sm">
                      <div className="flex items-center gap-1 w-12">
                        <span>{rating}</span>
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      </div>
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full transition-all duration-300"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <div className="text-gray-600 w-8 text-right">{count}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* AI Analysis */}
          {aiAnalysis && (
            <div className="border-l-4 border-primary pl-4 bg-blue-50 p-4 rounded-r-lg">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                <span className="font-medium text-primary">AI Review Analysis</span>
                <Badge variant="secondary" className="text-xs">Powered by AI</Badge>
              </div>
              <div className="text-sm text-gray-700 whitespace-pre-line">{aiAnalysis}</div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Write Review Form */}
      {showReviewForm && (
        <Card>
          <CardHeader>
            <CardTitle>Write a Review</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => {
              e.preventDefault();
              submitReviewMutation.mutate(newReview);
            }} className="space-y-4">
              {renderRatingInput()}
              
              <div>
                <label htmlFor="review-title" className="block text-sm font-medium mb-2">
                  Review Title
                </label>
                <Input
                  id="review-title"
                  value={newReview.title}
                  onChange={(e) => setNewReview({ ...newReview, title: e.target.value })}
                  placeholder="Summarize your experience..."
                  required
                  data-testid="input-review-title"
                />
              </div>
              
              <div>
                <label htmlFor="review-comment" className="block text-sm font-medium mb-2">
                  Your Review
                </label>
                <Textarea
                  id="review-comment"
                  value={newReview.comment}
                  onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                  placeholder="Tell others about your experience with this product..."
                  rows={4}
                  required
                  data-testid="textarea-review-comment"
                />
              </div>
              
              <div className="flex gap-3">
                <Button 
                  type="submit" 
                  disabled={submitReviewMutation.isPending}
                  data-testid="button-submit-review"
                >
                  {submitReviewMutation.isPending ? "Submitting..." : "Submit Review"}
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowReviewForm(false)}
                  data-testid="button-cancel-review"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Reviews List */}
      <div className="space-y-4">
        {reviews.map((review) => (
          <Card key={review.id}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gray-100 rounded-full">
                    <User className="h-4 w-4 text-gray-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">
                        {review.user?.firstName || 'Anonymous'} {review.user?.lastName?.[0] || ''}
                      </span>
                      {review.isVerifiedPurchase && (
                        <Badge variant="secondary" className="text-xs">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Verified Purchase
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      {renderStars(review.rating, 'sm')}
                      <span className="text-xs text-gray-500">
                        <Calendar className="h-3 w-3 inline mr-1" />
                        {new Date(review.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              {review.title && (
                <h4 className="font-semibold mb-2" data-testid={`review-title-${review.id}`}>
                  {review.title}
                </h4>
              )}
              
              <p className="text-gray-700 mb-4 whitespace-pre-line" data-testid={`review-comment-${review.id}`}>
                {review.comment}
              </p>
              
              <div className="flex items-center justify-between">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => helpfulVoteMutation.mutate(review.id)}
                  disabled={!isAuthenticated || review.hasVoted || helpfulVoteMutation.isPending}
                  className="text-gray-600 hover:text-primary"
                  data-testid={`button-helpful-${review.id}`}
                >
                  <ThumbsUp className="h-4 w-4 mr-2" />
                  Helpful ({review.helpfulCount})
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        
        {reviews.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Reviews Yet</h3>
              <p className="text-gray-600 mb-4">
                Be the first to share your experience with this product.
              </p>
              {isAuthenticated && (
                <Button onClick={() => setShowReviewForm(true)} data-testid="button-first-review">
                  Write First Review
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}