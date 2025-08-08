# Overview

This is a full-stack e-commerce application for HVAC (Heating, Ventilation, and Air Conditioning) equipment and parts. The application is built for professional contractors and facilities managers to browse, search, and purchase HVAC products. It features a React frontend with a modern UI built using shadcn/ui components, and an Express.js backend with PostgreSQL database integration using Drizzle ORM.

The application includes user authentication through Replit Auth, product catalog management, shopping cart functionality, and admin capabilities for managing products and categories. It's designed as a professional B2B platform with role-based access control.

## Recent Improvements (August 2025)

**Industry-Standard B2B Features Added:**

1. **Advanced Search & Filtering System**
   - Multi-criteria filters (price range, brand, category, efficiency ratings)
   - Real-time filter application with visual feedback
   - Active filter management with easy removal
   - Professional HVAC-specific filters (SEER ratings, AFUE efficiency)

2. **Product Comparison Tool**
   - Side-by-side comparison of up to 3 products
   - Detailed specifications and feature comparison
   - Price analysis and brand comparison summaries
   - Professional contractor-focused layout

3. **Bulk Ordering System**
   - Project-based bulk ordering with customer details
   - Quantity management with availability checking
   - Delivery scheduling and priority options
   - Professional quote generation workflow

4. **Wishlist & Collaboration Features**
   - Personal wishlist with priority levels and notes
   - Team sharing capabilities via email
   - Export functionality for project planning
   - Integration with cart and bulk ordering systems

5. **Enhanced Database Schema**
   - Added brand field to products for better categorization
   - Features array for product highlights
   - Wishlist and bulk order data structures
   - Backward-compatible migration handling

6. **Professional Analytics Dashboard**
   - Real-time business metrics with Chart.js integration
   - Sales trends, category breakdowns, and performance indicators
   - Revenue tracking, order analytics, and customer insights
   - Interactive charts with export capabilities

7. **Inventory Management System**
   - Real-time stock tracking with automatic reorder alerts
   - Product turnover analysis and performance metrics
   - Bulk inventory operations and import/export functionality
   - Comprehensive product lifecycle management

8. **Service Management Platform**
   - Complete service ticket lifecycle management
   - Technician scheduling and task assignment
   - Equipment tracking with warranty management
   - Customer service history and maintenance records

9. **Customer Relationship Management (CRM)**
   - Comprehensive customer profiles with service history
   - Tiered customer management (Bronze, Silver, Gold, Platinum)
   - Purchase history analytics and customer value tracking
   - Integrated communication and account management tools

10. **Professional Quote Generator**
    - Detailed project-based quote creation
    - Customer information management and project tracking
    - Line-item pricing with discounts and tax calculations
    - PDF generation and email delivery capabilities

11. **Enhanced Admin Dashboard**
    - Centralized management interface for all business operations
    - Role-based access control with admin-only features
    - Integrated navigation between all management modules
    - Professional B2B workflow optimization

12. **Email Notification System**
    - Comprehensive order confirmation and status update emails
    - Automated stock level alerts for inventory management
    - Bulk order processing notifications with project details
    - Welcome emails for new users and system notifications
    - Email preference management with granular control
    - Professional HTML email templates with responsive design
    - Console-based testing in development environment
    - SMTP integration ready for production deployment

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **UI Framework**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **Form Handling**: React Hook Form with Zod validation
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js for REST API endpoints
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Session Management**: Express sessions with PostgreSQL storage
- **Authentication**: Replit Auth with OpenID Connect
- **Validation**: Zod schemas shared between client and server
- **Error Handling**: Centralized error middleware with structured responses

## Database Design
- **Primary Database**: PostgreSQL with connection pooling via Neon
- **Schema Management**: Drizzle migrations with shared schema definitions
- **Key Tables**:
  - Users with role-based access (user/admin)
  - Products with categories, pricing, and inventory tracking
  - Shopping cart with user associations
  - Orders and order items for transaction history
  - Sessions for authentication state

## Authentication & Authorization
- **Provider**: Replit Auth using OpenID Connect
- **Session Storage**: PostgreSQL-backed sessions with connect-pg-simple
- **Role-Based Access**: User roles (user/admin) with protected routes
- **Security**: HTTP-only cookies, CSRF protection, secure session handling

## API Architecture
- **Pattern**: RESTful API with conventional HTTP methods
- **Structure**: Resource-based endpoints (/api/products, /api/cart, etc.)
- **Validation**: Request/response validation using shared Zod schemas
- **Error Handling**: Consistent error responses with appropriate HTTP status codes
- **Logging**: Request/response logging with performance metrics

## Development Architecture
- **Monorepo Structure**: Shared types and schemas between client/server
- **Hot Reloading**: Vite dev server with Express API proxy
- **TypeScript**: Strict type checking across the entire codebase
- **Path Aliases**: Configured for clean imports (@/, @shared/, etc.)

# External Dependencies

## Database Services
- **Neon PostgreSQL**: Serverless PostgreSQL database with connection pooling
- **Database Connection**: Uses @neondatabase/serverless with WebSocket support

## Authentication Services
- **Replit Auth**: OpenID Connect provider for user authentication
- **Session Storage**: PostgreSQL-backed session persistence

## UI Libraries
- **Radix UI**: Headless UI primitives for accessibility and functionality
- **Lucide React**: Icon library for consistent iconography
- **Tailwind CSS**: Utility-first CSS framework for styling

## Development Tools
- **Vite**: Build tool with hot module replacement and optimizations
- **TypeScript**: Static type checking and enhanced developer experience
- **ESBuild**: Fast JavaScript bundler for production builds

## Runtime Dependencies
- **Express.js**: Web application framework for API routes
- **Drizzle ORM**: Type-safe database queries and migrations
- **TanStack Query**: Server state management and caching
- **React Hook Form**: Form state management and validation
- **Zod**: Runtime type validation for data schemas