// Seed script to add sample HVAC data
import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "../shared/schema.ts";

neonConfig.webSocketConstructor = ws;

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle({ client: pool, schema });

const categories = [
  {
    name: "Air Conditioners",
    slug: "air-conditioners",
    description: "Commercial and residential air conditioning units"
  },
  {
    name: "Heat Pumps",
    slug: "heat-pumps", 
    description: "Energy-efficient heating and cooling systems"
  },
  {
    name: "Furnaces",
    slug: "furnaces",
    description: "High-efficiency gas and electric furnaces"
  },
  {
    name: "Ductwork",
    slug: "ductwork",
    description: "HVAC ductwork and ventilation components"
  },
  {
    name: "Controls & Thermostats",
    slug: "controls-thermostats",
    description: "Smart controls and programmable thermostats"
  }
];

const products = [
  {
    name: "Carrier 5-Ton Commercial AC Unit",
    description: "High-efficiency commercial air conditioning unit with 16 SEER rating. Perfect for office buildings and retail spaces.",
    sku: "CAR-AC-5T-001",
    price: "4299.99",
    stockQuantity: 15,
    imageUrl: "https://images.unsplash.com/photo-1581092162384-8987c1d64718?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600",
    specifications: {
      "cooling_capacity": "5 Tons",
      "efficiency": "16 SEER",
      "power": "208-230V",
      "refrigerant": "R-410A",
      "warranty": "10 Years"
    },
    isActive: true
  },
  {
    name: "Trane Heat Pump 3-Ton Residential",
    description: "Energy-efficient heat pump system for residential use. Provides both heating and cooling with excellent energy savings.",
    sku: "TRA-HP-3T-002", 
    price: "3599.99",
    stockQuantity: 8,
    imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600",
    specifications: {
      "capacity": "3 Tons",
      "efficiency": "18 SEER / 9.5 HSPF",
      "power": "208-230V",
      "refrigerant": "R-410A",
      "warranty": "12 Years"
    },
    isActive: true
  },
  {
    name: "Goodman Gas Furnace 80K BTU",
    description: "Reliable gas furnace with 80% AFUE efficiency. Suitable for medium to large homes.",
    sku: "GOD-FUR-80K-003",
    price: "1899.99", 
    stockQuantity: 12,
    imageUrl: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600",
    specifications: {
      "capacity": "80,000 BTU",
      "efficiency": "80% AFUE",
      "fuel": "Natural Gas",
      "ignition": "Hot Surface",
      "warranty": "20 Years"
    },
    isActive: true
  },
  {
    name: "Flexible Insulated Ductwork 12\"",
    description: "High-quality flexible insulated ductwork for residential and light commercial applications.",
    sku: "DUCT-FLEX-12-004",
    price: "89.99",
    stockQuantity: 50,
    imageUrl: "https://images.unsplash.com/photo-1504297050568-910d24c426d3?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600",
    specifications: {
      "diameter": "12 inches",
      "length": "25 feet",
      "insulation": "R6",
      "material": "Metalized polyester",
      "temperature_rating": "-20°F to +200°F"
    },
    isActive: true
  },
  {
    name: "Honeywell Smart Thermostat WiFi",
    description: "Smart WiFi-enabled thermostat with mobile app control and energy saving features.",
    sku: "HON-THERM-WIFI-005",
    price: "249.99",
    stockQuantity: 25,
    imageUrl: "https://images.unsplash.com/photo-1545259741-2ea3ebf61fa4?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600", 
    specifications: {
      "display": "Color Touchscreen",
      "connectivity": "WiFi 802.11n",
      "compatibility": "Most HVAC systems",
      "features": "Geofencing, scheduling, remote access",
      "warranty": "5 Years"
    },
    isActive: true
  },
  {
    name: "Rheem Electric Heat Pump 4-Ton",
    description: "High-efficiency electric heat pump with variable speed compressor for optimal comfort and energy savings.",
    sku: "RHE-HP-4T-006",
    price: "4199.99",
    stockQuantity: 6,
    imageUrl: "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=600",
    specifications: {
      "capacity": "4 Tons", 
      "efficiency": "19 SEER / 10 HSPF",
      "compressor": "Variable Speed",
      "power": "208-230V",
      "warranty": "10 Years"
    },
    isActive: true
  }
];

async function seedData() {
  console.log("Starting data seeding...");
  
  try {
    // Insert categories
    console.log("Inserting categories...");
    const insertedCategories = await db.insert(schema.categories).values(categories).returning();
    console.log(`Inserted ${insertedCategories.length} categories`);
    
    // Insert products with category references
    console.log("Inserting products...");
    const productsWithCategories = products.map((product, index) => ({
      ...product,
      categoryId: insertedCategories[index % insertedCategories.length].id
    }));
    
    const insertedProducts = await db.insert(schema.products).values(productsWithCategories).returning();
    console.log(`Inserted ${insertedProducts.length} products`);
    
    console.log("Data seeding completed successfully!");
    
  } catch (error) {
    console.error("Error seeding data:", error);
  } finally {
    await pool.end();
  }
}

seedData();