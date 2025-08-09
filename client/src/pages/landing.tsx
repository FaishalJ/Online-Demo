import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Download, ArrowRight } from "lucide-react";
import { downloadCatalog } from "@/lib/downloadUtils";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { ShoppingCart, Wrench, Settings, Award } from "lucide-react";
import { Link } from "wouter";

export default function Landing() {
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
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 px-4 sm:px-0">
              <Link href="/auth">
                <Button 
                  size="lg" 
                  className="bg-accent hover:bg-yellow-600 text-white font-semibold w-full sm:w-auto px-6 sm:px-8 py-3 text-base sm:text-lg"
                  data-testid="button-login"
                >
                  Sign In to Browse Products
                </Button>
              </Link>
              <Button 
                onClick={downloadCatalog}
                variant="outline" 
                size="lg" 
                className="group border-2 border-white bg-white/10 text-white hover:bg-white hover:text-gray-900 font-semibold w-full sm:w-auto px-6 sm:px-8 py-3 text-base sm:text-lg transition-all duration-200 hover:shadow-lg backdrop-blur-sm"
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
            <Card className="group cursor-pointer hover:shadow-lg transition-shadow" data-testid="category-hvac-units">
              <CardContent className="p-0">
                <div className="bg-gray-100 rounded-t-xl overflow-hidden aspect-square">
                  <img 
                    src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=400" 
                    alt="HVAC Units" 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    data-testid="img-hvac-units"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2" data-testid="text-category-name">
                    HVAC Units
                  </h3>
                  <p className="text-gray-600 text-sm" data-testid="text-category-description">
                    Complete heating and cooling systems
                  </p>
                </div>
              </CardContent>
            </Card>
            
            <Card className="group cursor-pointer hover:shadow-lg transition-shadow" data-testid="category-parts">
              <CardContent className="p-0">
                <div className="bg-gray-100 rounded-t-xl overflow-hidden aspect-square">
                  <img 
                    src="https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=400" 
                    alt="Parts & Components" 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    data-testid="img-parts"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2" data-testid="text-category-name">
                    Parts & Components
                  </h3>
                  <p className="text-gray-600 text-sm" data-testid="text-category-description">
                    Filters, coils, compressors, and more
                  </p>
                </div>
              </CardContent>
            </Card>
            
            <Card className="group cursor-pointer hover:shadow-lg transition-shadow" data-testid="category-tools">
              <CardContent className="p-0">
                <div className="bg-gray-100 rounded-t-xl overflow-hidden aspect-square">
                  <img 
                    src="https://images.unsplash.com/photo-1572981779307-38b8cabb2407?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=400" 
                    alt="Tools & Equipment" 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    data-testid="img-tools"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2" data-testid="text-category-name">
                    Tools & Equipment
                  </h3>
                  <p className="text-gray-600 text-sm" data-testid="text-category-description">
                    Professional-grade HVAC tools
                  </p>
                </div>
              </CardContent>
            </Card>
            
            <Card className="group cursor-pointer hover:shadow-lg transition-shadow" data-testid="category-accessories">
              <CardContent className="p-0">
                <div className="bg-gray-100 rounded-t-xl overflow-hidden aspect-square">
                  <img 
                    src="https://pixabay.com/get/gbce0e4f08af6470752bc61e6abfd3e2aa66870c8201aa5ca9d1ec30173cb954dd813a1548082457a8f8171632fe68c4076baf898f33519dc8039ffe11ae0e8ff_1280.jpg" 
                    alt="Accessories" 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    data-testid="img-accessories"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2" data-testid="text-category-name">
                    Accessories
                  </h3>
                  <p className="text-gray-600 text-sm" data-testid="text-category-description">
                    Controls, sensors, and accessories
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4" data-testid="features-title">
              Why Choose HVAC Pro Shop?
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center" data-testid="feature-shipping">
              <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <ShoppingCart className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2" data-testid="text-feature-title">
                Fast Shipping
              </h3>
              <p className="text-gray-600 text-sm" data-testid="text-feature-description">
                Free shipping on orders over $500
              </p>
            </div>
            
            <div className="text-center" data-testid="feature-quality">
              <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2" data-testid="text-feature-title">
                Quality Guaranteed
              </h3>
              <p className="text-gray-600 text-sm" data-testid="text-feature-description">
                Manufacturer backed warranties
              </p>
            </div>
            
            <div className="text-center" data-testid="feature-support">
              <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Wrench className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2" data-testid="text-feature-title">
                Expert Support
              </h3>
              <p className="text-gray-600 text-sm" data-testid="text-feature-description">
                Technical assistance from HVAC pros
              </p>
            </div>
            
            <div className="text-center" data-testid="feature-parts">
              <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Settings className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2" data-testid="text-feature-title">
                Genuine Parts
              </h3>
              <p className="text-gray-600 text-sm" data-testid="text-feature-description">
                OEM and aftermarket parts available
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
