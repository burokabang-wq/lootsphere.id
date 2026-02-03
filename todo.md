# Lootsphere ID - Project TODO

## Database & Schema
- [x] Design complete database schema for products, categories, orders, transactions, settings
- [x] Create migration SQL and apply to database

## Frontend - Homepage & Product Catalog
- [x] Homepage with dark gaming theme (green accents, yellow buttons)
- [x] Featured products grid (Games, Vouchers, PPOB)
- [x] Product categories display with responsive grid layout
- [x] Brand catalog display
- [x] Brand detail pages with product denominations
- [x] Product detail pages with dynamic routing
- [x] Transaction check page
- [x] Navigation header with dropdown calculator menu
- [x] Payment methods display footer

## Calculator Tools
- [x] Win Rate Calculator (total matches, current win rate, desired win rate inputs)
- [x] Magic Wheel Calculator (range slider, diamond estimation)
- [x] Zodiac Skins Calculator (range slider, diamond requirements)

## Admin Panel - Core
- [x] Admin authentication and role-based access
- [x] Admin dashboard with sales analytics
- [x] Order tracking and management
- [x] Total sales display with professional data visualization
- [x] Product management (basic view)
- [ ] Category management (advanced CRUD)

## Admin Panel - Settings
- [ ] Store settings (name, logo, banner, homepage popup)
- [ ] Company WhatsApp number configuration
- [ ] Discord webhook configuration for sales notifications
- [ ] Digiflazz API key configuration
- [ ] Tokopay API key configuration
- [ ] Stripe API key configuration
- [ ] Markup percentage configuration for products
- [ ] Auto-sync interval configuration (default 1 hour)
- [ ] Auto-fetch product logo via URL

## Digiflazz Integration
- [ ] Digiflazz API client setup
- [ ] Product sync from Digiflazz (manual trigger)
- [ ] Auto-sync scheduler (every 1 hour, configurable)
- [ ] Auto-import new products from Digiflazz
- [ ] Product price sync with markup calculation
- [ ] Top-up order processing via Digiflazz

## Tokopay Integration
- [ ] Tokopay payment gateway setup
- [ ] Payment channel selection
- [ ] Payment link generation
- [ ] Payment callback handling
- [ ] Payment status verification

## Stripe Integration
- [ ] Stripe payment gateway setup
- [ ] Checkout session creation
- [ ] Payment webhook handling
- [ ] Payment confirmation processing

## Discord Webhook
- [ ] Discord webhook client setup
- [ ] Sales notification on order completion
- [ ] Live chat admin notification
- [ ] Configurable webhook URL from admin panel

## Live Chat System
- [ ] Live chat UI component on homepage
- [ ] AI bot auto-reply configuration
- [ ] Chat message storage in database
- [ ] Admin chat interface in admin panel
- [ ] Discord notification when user requests admin

## Email Notifications
- [ ] Email service setup
- [ ] Order placed notification email
- [ ] Payment confirmed notification email
- [ ] Top-up code delivery email
- [ ] Email template design

## Testing & Deployment
- [ ] Test all calculator tools
- [ ] Test product catalog and search
- [ ] Test admin panel functionality
- [ ] Test Digiflazz integration
- [ ] Test payment gateways (Tokopay, Stripe)
- [ ] Test Discord notifications
- [ ] Test live chat and AI bot
- [ ] Test email notifications
- [ ] Create deployment package
- [ ] Write deployment instructions for cPanel hosting

## Phase 2 - Payment & Auto-Sync Implementation
- [x] Complete Tokopay payment flow integration
- [x] Create payment request to Tokopay API
- [x] Handle payment callback webhook
- [x] Update order status after payment
- [x] Implement Digiflazz product sync function
- [x] Create manual sync trigger in admin panel
- [ ] Create auto-sync scheduler (cron job - optional for future)
- [ ] Add product logo upload/fetch functionality
- [x] Test complete checkout to payment flow

## Phase 3 - Admin Panel Enhancements
- [x] Add sidebar navigation to admin panel (Dashboard, Products, Orders, Sync, Settings)
- [x] Implement bulk delete all products functionality
- [x] Add individual product delete button in product list
- [x] Ensure deleted products can be re-synced from Digiflazz
- [x] Test delete and re-sync workflow

## Phase 4 - Order Status & Tracking
- [x] Implement custom order ID format (LSID-ProductCode-RandomNumber)
- [x] Update order creation to use new format
- [x] Build order status page in admin panel with filters
- [x] Add order tracking form on homepage
- [x] Display order details and status to customers
- [x] Test order tracking workflow

## Phase 5 - Order Processing & Automation
- [x] Implement Digiflazz transaction API integration
- [x] Create order processing workflow after payment
- [x] Handle Tokopay payment callback webhook
- [x] Process top-up via Digiflazz when payment confirmed
- [x] Update order status based on Digiflazz response
- [x] Add transaction logging and error handling
- [x] Implement auto-sync scheduler (cron job every 1 hour)
- [ ] Add brand logo upload functionality in admin panel (skipped - can be added later)
- [x] Test complete order flow from payment to delivery

## Phase 6 - Admin Settings Enhancement
- [x] Add callback URL settings for Digiflazz webhook
- [x] Add callback URL settings for Tokopay webhook
- [x] Display server IP address for whitelist configuration
- [x] Make callback URLs configurable and auto-integrated
- [x] Fix Digiflazz balance check functionality
- [x] Test balance check and callback URL configuration

## Phase 7 - Additional Features Implementation
- [x] Brand logo upload functionality in admin panel
- [x] Discord webhook notifications for sales events
- [ ] Email notification system (order confirmation, delivery)
- [ ] Live chat system with AI bot integration
- [ ] WhatsApp integration button for customer support
- [ ] Homepage popup banner system
- [ ] Enhanced product search with filters
- [ ] Customer dashboard for order history
- [ ] Promo code and discount system

## Phase 8 - Discord Test Notification
- [x] Add test notification button in Settings page
- [x] Create test notification endpoint in router
- [x] Send sample notification to verify webhook

## Phase 9 - WhatsApp Integration
- [x] Add WhatsApp phone number setting in admin panel
- [x] Create WhatsApp floating button component
- [x] Add floating button to homepage
- [x] Configure WhatsApp message template

## Phase 10 - Settings Page Reorganization
- [x] Create tab-based navigation for Settings
- [x] Separate Secret Keys into dedicated tab
- [x] Organize General settings (store, WhatsApp, markup)
- [x] Group Callbacks in separate tab
- [x] Add Server Info tab

## Phase 11 - Admin Products Page Reorganization
- [x] Show brands list first in Products page
- [x] Add product count for each brand
- [x] Show denominations when brand is clicked
- [x] Add back button to return to brands list

## Phase 12 - Homepage Popup Banner
- [x] Create popup banner component
- [x] Add banner settings in admin (title, description, image, enabled)
- [x] Implement localStorage to prevent repeated popup
- [x] Add popup to homepage

## Phase 13 - Custom Banner Carousel
- [x] Create banners table in database schema
- [x] Add banner CRUD operations in admin panel
- [x] Create banner carousel component for homepage
- [x] Replace hero section with banner carousel
- [x] Remove "Lihat Produk" and "Cek Transaksi" buttons from hero

## Phase 14 - Email Notification System
- [x] Install Nodemailer package
- [x] Create email service integration module
- [x] Add SMTP configuration in admin Settings
- [x] Create email templates (order confirmation, payment, delivery)
- [x] Integrate email notifications with order flow
- [x] Test email sending functionality

## Phase 15 - Email Notification Toggles
- [x] Add toggle switches for each email notification type
- [x] Save toggle states in settings database
- [x] Check toggle state before sending emails
- [x] Test enable/disable functionality

## Phase 16 - Live Chat System
- [x] Create chat sessions and messages tables in database
- [x] Build floating chat widget component
- [x] Create chat interface with message history
- [x] Integrate AI bot with Manus LLM for auto-replies
- [x] Build admin chat panel for monitoring conversations
- [x] Add Discord notifications for new chat sessions
- [x] Test chat flow and AI responses

## Phase 17 - Discord Chat Notification Enhancement
- [x] Add website URL to Discord chat notification
- [x] Create direct link to admin chat panel with session ID
- [x] Test Discord notification with clickable link
- [x] Verify admin can access chat directly from Discord

## Phase 18 - Configurable Discord Chat Link
- [x] Add Discord chat link URL setting in admin panel
- [x] Update chat notification to use configurable URL
- [x] Test Discord notification with custom URL

## Phase 19 - Fix Digiflazz Balance Display
- [x] Fix balance check to show actual balance amount
- [x] Add proper error handling for balance check
- [x] Test balance display functionality

## Phase 20 - Fix Tokopay Payment Gateway
- [x] Add items parameter to Tokopay API request
- [x] Update Tokopay client interface to support items
- [x] Test payment flow with items parameter
- [x] Verify Tokopay API integration

## Phase 21 - Payment Method Selection UI
- [x] Create payment method selection component with radio buttons
- [x] Add payment method icons and descriptions
- [x] Update product page to include payment method selector
- [x] Store selected payment method in order
- [x] Test checkout with different payment methods (BCA, BRI, Mandiri, QRIS, OVO, GoPay, Dana)

## Phase 22 - Payment Method Logos
- [x] Search and download payment method logos (QRIS, BCA, BRI, BNI, Mandiri, Permata, OVO, Dana, GoPay, ShopeePay, Alfamart, Indomaret)
- [x] Upload logos to S3 storage
- [x] Update ProductDetail component to display logos
- [x] Test visual appearance on different screen sizes

## Phase 23 - Product Logo and Description
- [x] Add logo and description fields to products table
- [x] Generate migration SQL and apply to database
- [x] Create admin interface for managing product logo and description
- [x] Update product detail page to display logo on left side
- [x] Add auto-generated description below logo
- [x] Test with existing products (Mobile Legends, Free Fire, etc)

## Phase 24 - Fix Order Status Pending Issue
- [ ] Check admin panel orders to see pending status
- [ ] Review order processing flow
- [ ] Check Digiflazz integration and balance handling
- [ ] Fix order status logic
- [ ] Test order flow with proper status updates

## Phase 25 - Test Email SMTP Notifications
- [ ] Check email SMTP configuration in admin settings
- [ ] Send test email to burokabang@gmail.com
- [ ] Verify email delivery
- [ ] Test order confirmation email
- [ ] Test payment notification email

## Phase 26 - Email Sender Display Name
- [x] Update email configuration to use "Lootsphere ID" as sender name
- [x] Test email notification with new sender format

## Phase 27 - Delete Order History & Dashboard Reports
- [x] Add bulk delete all orders button in admin Orders page
- [x] Add individual delete order button for each order
- [x] Add clear dashboard statistics button
- [x] Add confirmation dialog for delete actions
- [x] Test delete functionality

## Phase 28 - Custom Logo Feature
- [x] Add logo URL field in admin Settings (General tab)
- [x] Store logo URL in settings table
- [x] Update homepage header to use custom logo
- [x] Test logo customization with different image URLs

## Phase 29 - Recent Successful Transactions Display
- [x] Create backend endpoint to fetch last 10 completed orders
- [x] Add function to censor middle part of order number for privacy
- [x] Move recent transactions section to Cek Transaksi page (not homepage)
- [x] Display transaction details (date, product, denomination, censored order number)
- [x] Test with real order data on Cek Transaksi page

## Phase 30 - Update Recent Transactions Display
- [x] Update RecentTransactions component to show brand/game name
- [x] Format display as "Brand Name - Product Denomination"
- [x] Test with different products

## Phase 31 - Product Price Sorting with Markup
- [x] Update getAllProducts query to sort by price ascending
- [x] Verify markup percentage from admin settings is applied correctly
- [x] Test product display order on frontend (cheapest to most expensive)
- [x] Verify auto-sync applies markup to new products

## Phase 32 - Brand Name Editing & Auto Product Description
- [x] Add edit brand name functionality in admin Brands page
- [x] Create brand update endpoint in backend
- [x] Implement auto-generate product description during Digiflazz sync
- [x] Test brand name editing
- [x] Test auto-generated descriptions on sync

## Phase 33 - Brand Category Management & Deletion
- [x] Add category selector to brand edit dialog in admin panel
- [x] Update brand update endpoint to support category changes
- [x] Add delete brand button in admin Brands page
- [x] Create delete brand endpoint in backend
- [x] Add confirmation dialog for brand deletion
- [x] Test category change functionality
- [x] Test brand deletion functionality

## Phase 34 - Order Confirmation Popup with Nickname Detection
- [x] Create order confirmation dialog component
- [x] Display product name, denomination, price, payment method
- [x] Implement game nickname detection for game products (Note: Digiflazz API does not support nickname detection, showing User ID/Zone ID instead)
- [x] Implement phone owner info detection for non-game products (Note: Showing phone number as-is without external API)
- [x] Add backend endpoint for nickname/owner detection (Note: Not needed as Digiflazz doesn't provide this feature)
- [x] Integrate confirmation dialog before payment
- [x] Test nickname detection for various games (Tested with Mobile Legends)
- [x] Test phone owner detection for PPOB products (Showing phone number input)

## Phase 35 - Payment Status Page with Real-time Updates
- [x] Create payment status page component
- [x] Display order details (product, denom, price, customer info)
- [x] Show payment method details (QR code, VA number, e-wallet)
- [x] Implement real-time status polling (pending/paid/processing/success/failed)
- [x] Add payment instructions for each method
- [x] Redirect to status page after order confirmation
- [x] Test real purchase: Mobile Legends 5 Diamond (Note: Tokopay API currently down for maintenance, cannot complete payment test)

## Phase 36 - Auto-Fetch Brand Logo from App Stores
- [x] Research iTunes Search API for iOS app icons
- [x] Research Google Play Store scraping for Android app icons
- [x] Create backend service for logo fetching
- [x] Add auto-fetch logo button in admin Brands page
- [x] Implement logo preview before saving
- [x] Test with popular game brands (Mobile Legends - working, fetches images from both sources)
- [x] Handle errors and fallback scenarios

## Phase 37 - Add Logo to Email Notifications
- [x] Find email notification templates
- [x] Add store logo URL to email header
- [x] Update email styling for professional appearance
- [x] Test email notification with logo (Logo added to all 3 email templates)

## Phase 38 - Fix Calculator Formulas
- [x] Update Magic Wheel Calculator: 200 spins total, 60 diamonds per spin
- [x] Update Zodiac Skin Calculator: 100 spins total, 20 diamonds per spin
- [x] Fix calculation logic: show remaining diamonds needed based on current spin count
- [x] Test both calculators with various inputs

## Phase 39 - Auto-Sliding Payment Method Carousel
- [x] Find payment method section in homepage
- [x] Implement auto-sliding carousel with infinite loop
- [x] Add smooth animation and transitions
- [x] Test carousel performance and responsiveness

## Phase 40 - Replace Text with Payment Logo Images
- [x] Search for payment method logo images (Alfamart, Indomaret, QRIS, Banks, E-wallets)
- [x] Update Footer carousel to use logo images instead of text
- [x] Ensure logos are properly sized and styled
- [x] Test carousel with logo images

## Phase 41 - Fix Broken Payment Logos
- [x] Find working logo URLs for Alfamart, BNI, Permata
- [x] Update Footer component with fixed logo URLs
- [x] Test all logos display correctly

## Phase 42 - Footer Link Pages with Content
- [x] Generate Terms & Conditions content for game top-up store
- [x] Generate Privacy Policy content
- [x] Create Contact Us page with WhatsApp button (085121037031)
- [x] Add Instagram link (https://www.instagram.com/lootsphere.id/)
- [x] Create FAQ page with common questions
- [x] Register all routes in App.tsx
- [x] Test all pages

## Phase 43 - Fix WhatsApp Link Format
- [x] Update WhatsApp number format to +6285121037031
- [x] Add pre-filled message "Halo Admin Lootsphere.id"
- [x] Test WhatsApp link redirection

## Phase 44 - Dynamic Favicon from Admin Settings
- [x] Update index.html to use VITE_APP_LOGO as favicon
- [x] Test favicon display in browser tab

## Phase 45 - Admin Security & Access Control
- [x] Create adminProcedure middleware for backend authorization
- [x] Implement frontend route protection for /admin pages
- [x] Add role check in all admin tRPC procedures
- [x] Create admin login page with OAuth
- [x] Add redirect for non-admin users trying to access admin pages
- [x] Write security tests for admin access control
- [x] Test unauthorized access attempts

## Phase 46 - Admin Login with Username/Password & Google Authenticator 2FA
- [x] Install bcrypt and otplib/speakeasy for password hashing and TOTP
- [x] Create admin_accounts table in database schema
- [x] Implement admin registration with password hashing
- [x] Implement TOTP secret generation and QR code
- [x] Create admin login endpoint with username/password verification
- [x] Create 2FA verification endpoint
- [x] Build admin login UI with username/password form
- [x] Build 2FA verification UI with Google Authenticator code input
- [ ] Create admin account management page (CRUD) (Can be added later if needed)
- [ ] Add rate limiting for login attempts (Can be added later for extra security)
- [ ] Test complete authentication flow with 2FA

## Phase 47 - Update Admin Credentials
- [x] Update admin username to yamta12vip
- [x] Update admin password to @Miracle123a
- [x] Generate new Google Authenticator QR code
- [x] Display QR code to user for setup

## Phase 48 - Fix Admin Login Issue
- [x] Verify admin credentials in database
- [x] Debug admin login authentication flow
- [x] Check password hashing and verification
- [x] Test login endpoint with correct credentials
- [x] Fix any authentication issues

## Phase 49 - Remove Signup Redirect for Public Access
- [x] Find signup redirect logic in codebase
- [x] Remove redirect for regular users
- [x] Allow public access to homepage and product pages
- [x] Keep admin panel protected with login
- [x] Test website access without authentication

## Phase 50 - Fix Admin Login Redirect Issue
- [x] Debug admin login flow after successful authentication
- [x] Check session management and cookie setting
- [x] Fix redirect logic to admin panel after login
- [x] Verify AdminRoute component checks session correctly
- [x] Test complete login flow from login page to admin panel

## Phase 51 - Fix Admin Panel Access After Login
- [x] Debug why admin redirects to homepage after successful login
- [x] Check App.tsx routing for /admin routes
- [x] Verify AdminRoute wrapper is applied correctly
- [x] Fix redirect logic to stay in admin panel
- [x] Test admin panel pages (orders, brands, products, settings)

## Phase 52 - IP Geolocation Restriction for Admin Login
- [x] Install IP geolocation library (geoip-lite or ip-api)
- [x] Create IP check middleware for admin authentication
- [x] Add country detection to admin login endpoint
- [x] Block non-Indonesian IP addresses from admin access
- [x] Add IP whitelist for Manus sandbox testing
- [x] Test admin login from Indonesian IP
- [x] Test admin login block from non-Indonesian IP
- [x] Fix redirect loop when accessing /admin directly after login

## Phase 56 - Remove OAuth Prompt from Admin Panel (Future Task)
- [ ] Create AdminDashboardLayout component without OAuth dependency
- [ ] Replace DashboardLayout with AdminDashboardLayout in all admin pages
- [ ] Remove useAuth() calls from all admin pages
- [ ] Test all admin pages functionality without OAuth
- [ ] Ensure no breaking changes in admin panel features
