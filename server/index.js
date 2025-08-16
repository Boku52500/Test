import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { eq, desc, like, and, or } from 'drizzle-orm';
import * as schema from '../src/db/schema.ts';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.API_PORT || 3001;

// Initialize database connection
const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is required');
}

const sql = neon(DATABASE_URL);
const db = drizzle(sql, { schema });
const { products, users, user_addresses } = schema;

// JWT secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this-in-production';

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));

// Add request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  if (req.method === 'POST' || req.method === 'PUT') {
    console.log('Request body:', JSON.stringify(req.body, null, 2));
  }
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Authentication endpoints
// Register new user
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, displayName, firstName, lastName } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Check if user already exists
    const existingUser = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existingUser.length > 0) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Create user
    const result = await db
      .insert(users)
      .values({
        email,
        password_hash: passwordHash,
        display_name: displayName || email.split('@')[0],
        first_name: firstName || null,
        last_name: lastName || null,
        is_admin: false,
        created_at: new Date(),
        updated_at: new Date(),
      })
      .returning();

    const user = result[0];

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user.id, 
        email: user.email, 
        isAdmin: user.is_admin 
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user.id,
        email: user.email,
        displayName: user.display_name,
        firstName: user.first_name,
        lastName: user.last_name,
        isAdmin: user.is_admin,
        createdAt: user.created_at,
      },
      token,
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Failed to register user' });
  }
});

// Login user
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const result = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (result.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result[0];

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: user.id, 
        email: user.email, 
        isAdmin: user.is_admin 
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        displayName: user.display_name,
        firstName: user.first_name,
        lastName: user.last_name,
        isAdmin: user.is_admin,
        createdAt: user.created_at,
      },
      token,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Failed to authenticate user' });
  }
});

// Get current user profile
app.get('/api/auth/profile', authenticateToken, async (req, res) => {
  try {
    const result = await db
      .select({
        id: users.id,
        email: users.email,
        display_name: users.display_name,
        first_name: users.first_name,
        last_name: users.last_name,
        is_admin: users.is_admin,
        created_at: users.created_at,
      })
      .from(users)
      .where(eq(users.id, req.user.id))
      .limit(1);

    if (result.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result[0];
    res.json({
      id: user.id,
      email: user.email,
      displayName: user.display_name,
      firstName: user.first_name,
      lastName: user.last_name,
      isAdmin: user.is_admin,
      createdAt: user.created_at,
    });
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// User addresses endpoints
// Get user addresses
app.get('/api/auth/addresses', authenticateToken, async (req, res) => {
  try {
    const addresses = await db
      .select()
      .from(user_addresses)
      .where(eq(user_addresses.user_id, req.user.id))
      .orderBy(desc(user_addresses.is_default), desc(user_addresses.created_at));

    // Map database field names to frontend expected field names
    const mappedAddresses = addresses.map(addr => ({
      id: addr.id,
      type: addr.type,
      firstName: addr.first_name,
      lastName: addr.last_name,
      addressLine1: addr.address_line_1,
      addressLine2: addr.address_line_2,
      city: addr.city,
      state: addr.state,
      postalCode: addr.postal_code,
      country: addr.country,
      isDefault: addr.is_default,
      createdAt: addr.created_at,
      updatedAt: addr.updated_at
    }));

    console.log('Raw addresses from database:', addresses);
    console.log('Returning mapped addresses:', mappedAddresses);
    res.json(mappedAddresses);
  } catch (error) {
    console.error('Error fetching addresses:', error);
    res.status(500).json({ error: 'Failed to fetch addresses' });
  }
});

// Add user address
app.post('/api/auth/addresses', authenticateToken, async (req, res) => {
  try {
    console.log('Server received address data:', req.body);
    
    const {
      type,
      firstName,
      lastName,
      addressLine1,
      addressLine2,
      city,
      state,
      postalCode,
      country,
      isDefault
    } = req.body;
    
    console.log('Destructured fields:', {
      type, firstName, lastName, addressLine1, addressLine2, 
      city, state, postalCode, country, isDefault
    });

    // Validate required fields based on country
    const requiredFields = [type, firstName, lastName, addressLine1, city, country];
    
    // Only require state and postalCode for United States
    if (country === 'United States') {
      requiredFields.push(state, postalCode);
    }
    
    if (requiredFields.some(field => !field)) {
      return res.status(400).json({ error: 'Missing required address fields' });
    }

    // If this is being set as default, unset other defaults
    if (isDefault) {
      await db
        .update(user_addresses)
        .set({ is_default: false, updated_at: new Date() })
        .where(and(
          eq(user_addresses.user_id, req.user.id),
          eq(user_addresses.type, type)
        ));
    }

    const result = await db
      .insert(user_addresses)
      .values({
        user_id: req.user.id,
        type,
        first_name: firstName,
        last_name: lastName,
        address_line_1: addressLine1,
        address_line_2: addressLine2 || null,
        city,
        state: state || null,
        postal_code: postalCode || null,
        country,
        is_default: isDefault || false,
        created_at: new Date(),
        updated_at: new Date(),
      })
      .returning({ id: user_addresses.id });

    res.status(201).json({
      id: result[0].id,
      message: 'Address added successfully'
    });
  } catch (error) {
    console.error('Error adding address:', error);
    res.status(500).json({ error: 'Failed to add address' });
  }
});

// Update user address
app.put('/api/auth/addresses/:id', authenticateToken, async (req, res) => {
  try {
    console.log('Server received address UPDATE data:', req.body);
    
    const { id } = req.params;
    const {
      type,
      firstName,
      lastName,
      addressLine1,
      addressLine2,
      city,
      state,
      postalCode,
      country,
      isDefault
    } = req.body;
    
    console.log('UPDATE - Destructured fields:', {
      type, firstName, lastName, addressLine1, addressLine2, 
      city, state, postalCode, country, isDefault
    });

    // If this is being set as default, unset other defaults
    if (isDefault) {
      await db
        .update(user_addresses)
        .set({ is_default: false, updated_at: new Date() })
        .where(and(
          eq(user_addresses.user_id, req.user.id),
          eq(user_addresses.type, type)
        ));
    }

    const updateData = {
      type,
      first_name: firstName,
      last_name: lastName,
      address_line_1: addressLine1,
      address_line_2: addressLine2 || null,
      city,
      state: state || null,
      postal_code: postalCode || null,
      country,
      is_default: isDefault || false,
      updated_at: new Date(),
    };
    
    console.log('UPDATE - Data being saved to database:', updateData);
    
    const result = await db
      .update(user_addresses)
      .set(updateData)
      .where(and(
        eq(user_addresses.id, id),
        eq(user_addresses.user_id, req.user.id)
      ))
      .returning();

    console.log('UPDATE - Database result after save:', result);

    if (result.length === 0) {
      return res.status(404).json({ error: 'Address not found' });
    }

    res.json({ message: 'Address updated successfully' });
  } catch (error) {
    console.error('Error updating address:', error);
    res.status(500).json({ error: 'Failed to update address' });
  }
});

// Delete user address
app.delete('/api/auth/addresses/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db
      .delete(user_addresses)
      .where(and(
        eq(user_addresses.id, id),
        eq(user_addresses.user_id, req.user.id)
      ))
      .returning({ id: user_addresses.id });

    if (result.length === 0) {
      return res.status(404).json({ error: 'Address not found' });
    }

    res.json({ message: 'Address deleted successfully' });
  } catch (error) {
    console.error('Error deleting address:', error);
    res.status(500).json({ error: 'Failed to delete address' });
  }
});

// Get all products
app.get('/api/products', async (req, res) => {
  try {
    const result = await db
      .select()
      .from(products)
      .where(eq(products.is_active, true))
      .orderBy(desc(products.created_at));
    
    console.log('Fetched products - first product product_details:', result[0]?.product_details);
    
    res.json(result);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// Get product by ID
app.get('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db
      .select()
      .from(products)
      .where(and(eq(products.id, id), eq(products.is_active, true)))
      .limit(1);
    
    if (result.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json(result[0]);
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// Add new product
app.post('/api/products', async (req, res) => {
  try {
    const productData = req.body;
    
    console.log('Server received product data:', productData);
    console.log('Product details field:', productData.product_details);
    
    // Validate required fields
    if (!productData.name || !productData.price || !productData.category) {
      return res.status(400).json({ error: 'Missing required fields: name, price, category' });
    }

    // Explicitly handle product_details field
    const insertData = {
      name: productData.name,
      description: productData.description || null,
      product_details: productData.product_details || null,
      price: productData.price,
      images: productData.images || [],
      colors: productData.colors || [],
      sizes: productData.sizes || [],
      category: productData.category,
      is_active: true,
      created_at: new Date(),
      updated_at: new Date(),
    };
    
    console.log('Insert data being sent to DB:', insertData);
    console.log('Product details specifically:', insertData.product_details);
    
    const result = await db
      .insert(products)
      .values(insertData)
      .returning({ id: products.id });
    
    res.status(201).json({ id: result[0].id, message: 'Product created successfully' });
  } catch (error) {
    console.error('Error adding product:', error);
    res.status(500).json({ error: 'Failed to add product' });
  }
});

// Update product
app.put('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const productData = req.body;
    
    console.log('Server received product update data:', productData);
    console.log('Product details field for update:', productData.product_details);
    
    // Explicitly handle product_details field for update
    const updateData = {
      name: productData.name,
      description: productData.description || null,
      product_details: productData.product_details || null,
      price: productData.price,
      images: productData.images || [],
      colors: productData.colors || [],
      sizes: productData.sizes || [],
      category: productData.category,
      updated_at: new Date(),
    };
    
    console.log('Update data being sent to DB:', updateData);
    console.log('Product details specifically for update:', updateData.product_details);
    
    const result = await db
      .update(products)
      .set(updateData)
      .where(eq(products.id, id))
      .returning({ id: products.id });
    
    if (result.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json({ message: 'Product updated successfully' });
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ error: 'Failed to update product' });
  }
});

// Delete product (soft delete)
app.delete('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await db
      .update(products)
      .set({
        is_active: false,
        updated_at: new Date(),
      })
      .where(eq(products.id, id))
      .returning({ id: products.id });
    
    if (result.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

// Search products
app.get('/api/products/search/:searchTerm', async (req, res) => {
  try {
    const { searchTerm } = req.params;
    
    const result = await db
      .select()
      .from(products)
      .where(
        and(
          eq(products.is_active, true),
          or(
            like(products.name, `%${searchTerm}%`),
            like(products.description, `%${searchTerm}%`),
            like(products.category, `%${searchTerm}%`)
          )
        )
      )
      .orderBy(desc(products.created_at));
    
    res.json(result);
  } catch (error) {
    console.error('Error searching products:', error);
    res.status(500).json({ error: 'Failed to search products' });
  }
});

// Get products by category
app.get('/api/products/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    
    const result = await db
      .select()
      .from(products)
      .where(
        and(
          eq(products.is_active, true),
          eq(products.category, category)
        )
      )
      .orderBy(desc(products.created_at));
    
    res.json(result);
  } catch (error) {
    console.error('Error fetching products by category:', error);
    res.status(500).json({ error: 'Failed to fetch products by category' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`API endpoints available at http://localhost:${PORT}/api/products`);
});
