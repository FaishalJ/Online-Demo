import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import ProductCard from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { Product, Category } from "@/types";
import { ArrowRight, Download, MessageCircle } from "lucide-react";
import { useState } from "react";
import { downloadCatalog } from "@/lib/downloadUtils";
import AIChatbot from "@/components/ai/ai-chatbot";

export default function Home() {
  const { data: categories, isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: featuredProducts, isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const [isChatbotOpen, setIsChatbotOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-primary to-blue-700 text-white">
        <div className="absolute inset-0 bg-black bg-opacity-40"></div>
        <div 
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1621905251189-08b45d6a269e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=600')",
            backgroundSize: "cover",
            backgroundPosition: "center"
          }} 
          className="absolute inset-0"
        ></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="hero-title">
              Professional HVAC Equipment & Parts
            </h1>
            <p className="text-xl mb-8 text-gray-200" data-testid="hero-description">
              Trusted by contractors and facilities managers nationwide. Find everything you need for commercial and residential HVAC systems.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/products">
                <Button 
                  size="lg" 
                  className="bg-accent hover:bg-yellow-600 text-white font-semibold"
                  data-testid="button-browse-products"
                >
                  Browse Products
                </Button>
              </Link>
              <Button 
                onClick={downloadCatalog}
                variant="outline" 
                size="lg" 
                className="group border-2 border-white bg-white/10 text-white hover:bg-white hover:text-gray-900 font-semibold transition-all duration-200 hover:shadow-lg backdrop-blur-sm px-6 py-3"
                data-testid="button-catalog"
              >
                <Download className="mr-2 h-5 w-5" />
                Download Catalog
                <ArrowRight className="ml-2 h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4" data-testid="categories-title">
              Shop by Category
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto" data-testid="categories-description">
              From complete HVAC systems to specialized parts and tools, we have everything you need for your projects.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {categoriesLoading ? (
              Array(4).fill(0).map((_, i) => (
                <Card key={i} className="group cursor-pointer" data-testid={`skeleton-category-${i}`}>
                  <CardContent className="p-0">
                    <Skeleton className="aspect-square rounded-t-xl" />
                    <div className="p-6">
                      <Skeleton className="h-6 w-full mb-2" />
                      <Skeleton className="h-4 w-3/4" />
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : categories?.length === 0 ? (
              <div className="col-span-full text-center py-12" data-testid="no-categories">
                <p className="text-gray-500">No categories available</p>
              </div>
            ) : (
              categories?.slice(0, 4).map((category) => (
                <Link key={category.id} href={`/products?category=${category.id}`}>
                  <Card className="group cursor-pointer hover:shadow-lg transition-shadow" data-testid={`category-${category.slug}`}>
                    <CardContent className="p-0">
                      <div className="bg-gray-100 rounded-t-xl overflow-hidden aspect-square">
                        <img 
                          src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=400" 
                          alt={category.name} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          data-testid={`img-category-${category.slug}`}
                        />
                      </div>
                      <div className="p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2" data-testid="text-category-name">
                          {category.name}
                        </h3>
                        <p className="text-gray-600 text-sm" data-testid="text-category-description">
                          {category.description}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-gray-50" id="products">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4" data-testid="featured-products-title">
                Featured Products
              </h2>
              <p className="text-gray-600" data-testid="featured-products-description">
                Popular and highly-rated HVAC equipment
              </p>
            </div>
            <Link href="/products">
              <Button variant="ghost" className="text-primary hover:text-blue-700 font-semibold" data-testid="button-view-all">
                View All Products <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {productsLoading ? (
              Array(4).fill(0).map((_, i) => (
                <Card key={i} className="overflow-hidden" data-testid={`skeleton-product-${i}`}>
                  <Skeleton className="aspect-square" />
                  <CardContent className="p-6">
                    <Skeleton className="h-4 w-1/2 mb-2" />
                    <Skeleton className="h-6 w-full mb-2" />
                    <Skeleton className="h-4 w-full mb-4" />
                    <div className="flex items-center justify-between">
                      <Skeleton className="h-8 w-20" />
                      <Skeleton className="h-10 w-24" />
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : featuredProducts?.length === 0 ? (
              <div className="col-span-full text-center py-12" data-testid="no-products">
                <p className="text-gray-500">No products available</p>
              </div>
            ) : (
              featuredProducts?.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))
            )}
          </div>
        </div>
      </section>

      <Footer />

      {/* AI Chatbot - Floating Button and Interface */}
      {!isChatbotOpen && (
        <Button
          onClick={() => setIsChatbotOpen(true)}
          className="fixed bottom-6 right-6 rounded-full w-14 h-14 shadow-lg bg-blue-600 hover:bg-blue-700 z-50"
          data-testid="button-ai-chat"
        >
          <MessageCircle className="h-6 w-6 text-white" />
        </Button>
      )}

      {/* AI Chatbot Interface */}
      {isChatbotOpen && (
        <div className="fixed bottom-6 right-6 z-50">
          <AIChatbot 
            isOpen={isChatbotOpen}
            onToggle={() => setIsChatbotOpen(!isChatbotOpen)}
            initialMessage="Hi! I'm looking for HVAC equipment recommendations for my project."
          />
        </div>
      )}
    </div>
  );
}
