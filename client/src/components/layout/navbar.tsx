import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { MobileSearch } from "@/components/layout/mobile-search";
import type { CartItemWithProduct } from "@/types";
import {
  Search,
  ShoppingCart,
  Menu,
  User,
  Settings,
  LogOut,
  Shield,
  Mail,
} from "lucide-react";

export default function Navbar() {
  const [location] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const { user, isAuthenticated, isLoading } = useAuth();

  const { data: cartItems = [] } = useQuery<CartItemWithProduct[]>({
    queryKey: ["/api/cart"],
    enabled: isAuthenticated,
    retry: false,
  });

  const cartItemsCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      window.location.href = `/products?search=${encodeURIComponent(searchTerm.trim())}`;
    }
  };

  const isActivePath = (path: string) => {
    if (path === "/" && location === "/") return true;
    if (path !== "/" && location.startsWith(path)) return true;
    return false;
  };

  const getUserInitials = () => {
    if (!user) return "U";
    if (user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user.email) {
      return user.email[0].toUpperCase();
    }
    return "U";
  };

  const getUserDisplayName = () => {
    if (!user) return "User";
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    if (user.firstName) {
      return user.firstName;
    }
    if (user.email) {
      return user.email.split("@")[0];
    }
    return "User";
  };

  return (
    <nav
      className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50"
      data-testid="navbar"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Desktop Navigation */}
          <div className="flex items-center space-x-8">
            <Link href="/" data-testid="link-home">
              <h1
                className="text-xl sm:text-2xl font-bold text-primary cursor-pointer"
                data-testid="logo"
              >
                <span className="hidden sm:inline">HVAC Pro Shop</span>
                <span className="sm:hidden">HVAC Pro</span>
              </h1>
            </Link>
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-6">
                <Link
                  href="/"
                  className={`px-3 py-2 text-sm font-medium transition-colors ${
                    isActivePath("/")
                      ? "text-primary border-b-2 border-primary"
                      : "text-gray-500 hover:text-primary"
                  }`}
                  data-testid="nav-home"
                >
                  Home
                </Link>
                <Link
                  href="/products"
                  className={`px-3 py-2 text-sm font-medium transition-colors ${
                    isActivePath("/products")
                      ? "text-primary border-b-2 border-primary"
                      : "text-gray-500 hover:text-primary"
                  }`}
                  data-testid="nav-products"
                >
                  Products
                </Link>
                <Link
                  href="/categories"
                  className="text-gray-500 hover:text-primary px-3 py-2 text-sm font-medium transition-colors"
                  data-testid="nav-categories"
                >
                  Categories
                </Link>
                <Link
                  href="/support"
                  className={`px-3 py-2 text-sm font-medium transition-colors ${
                    isActivePath("/support")
                      ? "text-primary border-b-2 border-primary"
                      : "text-gray-500 hover:text-primary"
                  }`}
                  data-testid="nav-support"
                >
                  Support
                </Link>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Search Bar - Desktop */}
            <form onSubmit={handleSearch} className="hidden md:block relative">
              <Input
                type="text"
                placeholder="Search HVAC products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-80 pl-10 pr-4 py-2"
                data-testid="input-search"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            </form>

            {/* Admin Quick Access - Prominent Button for Admins */}
            {isAuthenticated && user?.role === "admin" && (
              <Link href="/admin">
                <Button
                  variant="outline"
                  size="sm"
                  className="hidden md:flex items-center space-x-2 bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100 hover:border-orange-300"
                  data-testid="button-admin-quick"
                >
                  <Shield className="h-4 w-4" />
                  <span>Admin</span>
                </Button>
              </Link>
            )}

            {/* Cart */}
            {isAuthenticated && (
              <Link href="/cart">
                <Button
                  variant="ghost"
                  size="sm"
                  className="relative p-2"
                  data-testid="button-cart"
                >
                  <ShoppingCart className="h-5 w-5" />
                  {cartItemsCount > 0 && (
                    <Badge
                      variant="default"
                      className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs bg-accent hover:bg-accent/80"
                      data-testid="badge-cart-count"
                    >
                      {cartItemsCount}
                    </Badge>
                  )}
                </Button>
              </Link>
            )}

            {/* User Menu */}
            {isLoading ? (
              <div
                className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"
                data-testid="user-loading"
              />
            ) : isAuthenticated && user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="flex items-center space-x-2"
                    data-testid="button-user-menu"
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarImage
                        src={user.profileImageUrl ?? undefined}
                        alt={getUserDisplayName()}
                        data-testid="img-user-avatar"
                      />
                      <AvatarFallback data-testid="text-user-initials">
                        {getUserInitials()}
                      </AvatarFallback>
                    </Avatar>
                    <span
                      className="hidden md:block font-medium"
                      data-testid="text-user-name"
                    >
                      {getUserDisplayName()}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-56"
                  data-testid="dropdown-user-menu"
                >
                  <DropdownMenuItem asChild>
                    <div className="flex items-center space-x-2 p-2">
                      <User className="h-4 w-4" />
                      <div>
                        <p
                          className="text-sm font-medium"
                          data-testid="dropdown-user-name"
                        >
                          {getUserDisplayName()}
                        </p>
                        <p
                          className="text-xs text-gray-500"
                          data-testid="dropdown-user-email"
                        >
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link
                      href="/email-settings"
                      className="flex items-center space-x-2 cursor-pointer"
                      data-testid="dropdown-email-settings"
                    >
                      <Mail className="h-4 w-4" />
                      <span>Email Settings</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link
                      href="/profile"
                      className="flex items-center space-x-2 cursor-pointer"
                      data-testid="dropdown-profile"
                    >
                      <Settings className="h-4 w-4" />
                      <span>Profile Settings</span>
                    </Link>
                  </DropdownMenuItem>
                  {user.role === "admin" && (
                    <>
                      <DropdownMenuSeparator />
                      <div className="px-2 py-1">
                        <p className="text-xs font-semibold text-orange-600 uppercase tracking-wide">
                          Administrator
                        </p>
                      </div>
                      <DropdownMenuItem asChild>
                        <Link
                          href="/admin"
                          className="flex items-center space-x-2 cursor-pointer"
                          data-testid="dropdown-admin"
                        >
                          <Shield className="h-4 w-4 text-orange-600" />
                          <span>Admin Panel</span>
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <a
                      href="/api/logout"
                      className="flex items-center space-x-2 cursor-pointer text-red-600 focus:text-red-600"
                      data-testid="dropdown-logout"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </a>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link href="/auth">
                <Button data-testid="button-sign-in">Sign In</Button>
              </Link>
            )}

            {/* Mobile Menu */}
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="md:hidden"
                  data-testid="button-mobile-menu"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-80"
                data-testid="mobile-menu"
              >
                <div className="flex flex-col space-y-4 mt-6">
                  {/* Mobile Search */}
                  <form onSubmit={handleSearch} className="relative">
                    <Input
                      type="text"
                      placeholder="Search products..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 pr-4 py-2 w-full"
                      data-testid="input-search-mobile"
                    />
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  </form>

                  {/* Admin Quick Access - Mobile */}
                  {isAuthenticated && user?.role === "admin" && (
                    <>
                      <div className="py-2">
                        <p className="text-xs font-semibold text-orange-600 uppercase tracking-wide mb-2">
                          Administrator
                        </p>
                        <Link href="/admin" className="w-full">
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full flex items-center justify-start space-x-2 bg-orange-50 border-orange-200 text-orange-700"
                            data-testid="button-admin-panel-mobile"
                          >
                            <Shield className="h-4 w-4" />
                            <span>Admin Panel</span>
                          </Button>
                        </Link>
                      </div>
                      <div className="border-b border-gray-200 my-4" />
                    </>
                  )}

                  {/* Mobile Navigation */}
                  <div className="flex flex-col space-y-2">
                    <Link
                      href="/"
                      className={`px-3 py-2 text-sm font-medium rounded transition-colors ${
                        isActivePath("/")
                          ? "text-primary bg-primary/10"
                          : "text-gray-700 hover:text-primary hover:bg-gray-50"
                      }`}
                      data-testid="mobile-nav-home"
                    >
                      Home
                    </Link>
                    <Link
                      href="/products"
                      className={`px-3 py-2 text-sm font-medium rounded transition-colors ${
                        isActivePath("/products")
                          ? "text-primary bg-primary/10"
                          : "text-gray-700 hover:text-primary hover:bg-gray-50"
                      }`}
                      data-testid="mobile-nav-products"
                    >
                      Products
                    </Link>
                    <Link
                      href="/categories"
                      className={`px-3 py-2 text-sm font-medium rounded transition-colors ${
                        isActivePath("/categories")
                          ? "text-primary bg-primary/10"
                          : "text-gray-700 hover:text-primary hover:bg-gray-50"
                      }`}
                      data-testid="mobile-nav-categories"
                    >
                      Categories
                    </Link>
                    <Link
                      href="/support"
                      className={`px-3 py-2 text-sm font-medium rounded transition-colors ${
                        isActivePath("/support")
                          ? "text-primary bg-primary/10"
                          : "text-gray-700 hover:text-primary hover:bg-gray-50"
                      }`}
                      data-testid="mobile-nav-categories"
                    >
                      Support
                    </Link>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      {/* Mobile Search Overlay */}
      <MobileSearch
        isOpen={isMobileSearchOpen}
        onClose={() => setIsMobileSearchOpen(false)}
      />
    </nav>
  );
}
