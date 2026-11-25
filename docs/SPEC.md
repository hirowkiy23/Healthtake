# Healthtake — Healthy Food Delivery App Specification

## 1. Project Overview

Create a modern food delivery application called "Healthtake".

Healthtake is a food delivery platform inspired by GrabFood and GoFood, but with one major difference: the platform exclusively offers healthy and nutritious food.

The application focuses on students and people around Universitas Multimedia Nusantara (UMN), Gading Serpong, Indonesia.

The service area is approximately 1–2 kilometers from UMN.

The main purpose is to make healthy food more accessible, affordable, and convenient for university students.

This is NOT a fast-food delivery application.

## 2. Food Selection Policy

Only restaurants offering relatively healthy and nutritious food can join the platform.

Allowed food categories:
- Healthy Indonesian home-cooked meals.
- Warteg with balanced meal options.
- Grilled chicken and fish.
- Rice bowls with vegetables and protein.
- Fresh salads.
- Traditional Indonesian dishes prepared with natural ingredients and spices.
- Healthy soups.
- Fresh fruit and low-sugar beverages.
- Whole-food-based meals.

Not allowed:
- McDonald's, KFC, Burger King, and similar fast-food chains.
- Highly processed food.
- Meals primarily consisting of unhealthy fried food.
- Restaurants that mainly sell junk food.
- Food and beverages with excessive added sugar.

The platform should prioritize balanced nutrition, natural ingredients, fresh vegetables, protein, and affordable meals.

## 3. User Roles

The application must support three different user roles:

### A. CUSTOMER

Customers can:
- Register and log in.
- Browse nearby healthy restaurants.
- Search for restaurants and food.
- Filter food by category.
- View restaurant details.
- View food photos, prices, descriptions, and nutritional information when available.
- Add food to cart.
- Change quantities.
- Add order notes.
- Select delivery location.
- View delivery fees.
- Checkout and place orders.
- Select available payment methods.
- Track order status.
- View order history.
- Rate and review restaurants.
- View driver information after a driver accepts the order.

### B. RESTAURANT PARTNER

Restaurant partners have their own dashboard.

They can:
- Log in as restaurant partners.
- View incoming orders.
- Accept or reject orders.
- Update order preparation status.
- Mark orders as ready for pickup.
- Manage food menus.
- Add, edit, and delete food items.
- Update food prices.
- Upload food images.
- Set food availability.
- View order history and sales summaries.

### C. DRIVER

Drivers have their own dashboard.

They can:
- Log in as drivers.
- Set their availability to online or offline.
- Receive available delivery requests.
- Accept or reject delivery requests.
- View restaurant pickup locations.
- View customer delivery locations.
- Update delivery status.
- Mark food as picked up.
- Mark orders as delivered.
- View completed deliveries and earnings.

## 4. Main Application Pages

### Customer Application

1. Splash Screen
   - Healthtake logo.
   - Clean and modern branding.

2. Login and Registration
   - Email and password.
   - Account registration.
   - Role-based access.

3. Home Page
   - Greeting section.
   - Current delivery address.
   - Search bar.
   - Promotional banners.
   - Food categories.
   - Recommended healthy restaurants.
   - Popular healthy meals.
   - Nearby restaurants.

4. Restaurant Listing
   - Restaurant image.
   - Restaurant name.
   - Food category.
   - Estimated delivery time.
   - Distance from UMN.
   - Minimum order if applicable.

5. Restaurant Detail
   - Restaurant cover image.
   - Restaurant name.
   - Description.
   - Menu categories.
   - Food menu cards.
   - Prices.
   - Food availability.

6. Food Detail
   - Large food image.
   - Food name.
   - Description.
   - Price.
   - Nutritional information when available.
   - Quantity selector.
   - Add to cart button.

7. Shopping Cart
   - Selected food items.
   - Quantity controls.
   - Subtotal.
   - Delivery fee.
   - Total payment.

8. Checkout
   - Delivery address.
   - Order notes.
   - Payment method.
   - Order summary.
   - Place order button.

9. Order Tracking
   - Order status.
   - Restaurant preparation status.
   - Driver assignment.
   - Pickup status.
   - Delivery status.

10. Profile
    - Personal information.
    - Saved addresses.
    - Order history.
    - Account settings.

### Restaurant Dashboard

Create a separate interface for restaurant partners with:
- Dashboard overview.
- Incoming orders.
- Active orders.
- Menu management.
- Restaurant profile.
- Sales overview.

### Driver Dashboard

Create a separate interface for drivers with:
- Online/offline toggle.
- Incoming delivery requests.
- Active delivery.
- Pickup information.
- Customer delivery information.
- Delivery history.
- Earnings overview.

## 5. Order Workflow

Implement the following order workflow:

1. Customer selects food and checks out.
2. The order appears in the restaurant dashboard.
3. Restaurant accepts the order.
4. Restaurant starts preparing the food.
5. The system searches for an available driver.
6. An available driver receives a delivery request.
7. Driver accepts the request.
8. Driver goes to the restaurant.
9. Driver picks up the food.
10. Driver delivers the food to the customer.
11. Driver marks the order as completed.
12. Customer can submit a rating and review.

Order statuses:

- Pending
- Accepted
- Preparing
- Ready for Pickup
- Finding Driver
- Driver Assigned
- Picked Up
- On the Way
- Delivered
- Cancelled

## 6. Design Guidelines

Create a premium, modern, clean, and friendly user interface.

Visual identity:
- Primary color: Natural green.
- Secondary color: Cream / off-white.
- Accent color: Dark green.
- Background: Soft white.
- Text: Dark charcoal.

Design references:
- GrabFood.
- GoFood.
- Modern healthy food delivery applications.

UI requirements:
- Modern rounded cards.
- Clean typography.
- High-quality food photography.
- Clear navigation.
- Consistent spacing.
- Beautiful restaurant cards.
- Smooth interactions.
- Mobile-first responsive design.

Avoid overly complicated interfaces.

The application should feel like a real commercial food delivery platform, not a school project prototype.

## 7. Geographic Restrictions

The platform should focus exclusively on restaurants within approximately 1–2 km of Universitas Multimedia Nusantara (UMN), Gading Serpong.

Use UMN as the initial reference location.

Allow customers to select delivery locations within the supported service area.

Use sample restaurant data for now. Do not invent real restaurant partnerships or claim that sample restaurants are actual UMN partners.

## 8. Technical Requirements

Build the application with a scalable architecture.

Use:
- React.
- TypeScript.
- Tailwind CSS.
- Supabase for authentication and database if supported.

Implement:
- Role-based authentication.
- Customer, restaurant, and driver dashboards.
- Shared order database.
- Real-time order status updates.
- Shopping cart functionality.
- Responsive layouts.

For the initial prototype:
- Use realistic sample restaurant data.
- Use sample customer and driver accounts.
- Make all primary buttons functional.
- Simulate order processing if real payment and driver integrations are not available.
- Keep the architecture ready for future real integrations.

IMPORTANT:
Do not build only a landing page.
Build the actual application interface with working navigation, user roles, restaurant menus, shopping cart, checkout, and order workflow.

The final result should be a functional MVP prototype of Healthtake.
