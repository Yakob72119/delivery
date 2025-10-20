# Backend API Specification for Nearby Delivery Assignment

## Overview
This document specifies the backend API endpoints required to support the nearby delivery assignment functionality implemented in the frontend.

## Required API Endpoints

### 1. Assign Order to Nearby Deliveries
**Endpoint:** `POST /api/payments/assign-order-to-nearby-deliveries/:payment_id`

**Description:** Assigns an approved order to nearby delivery people based on location and radius.

**URL Parameters:**
- `payment_id` (string): The ID of the payment/order to assign

**Request Body:**
```json
{
  "delivery_ids": ["delivery_id_1", "delivery_id_2", ...],
  "location": {
    "lat": 9.03,
    "lng": 38.74
  },
  "radius_km": 3
}
```

**Response (Success - 200):**
```json
{
  "message": "Order sent to nearby deliveries. Awaiting confirmation.",
  "payment": {
    "id": "payment_id",
    "customer_name": "John Doe",
    "total_price": 150.00,
    "payment_status": "Pending Delivery Confirmation",
    "delivery_ids": ["delivery_id_1", "delivery_id_2"]
  },
  "delivery_ids": ["delivery_id_1", "delivery_id_2"],
  "qr_code": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...",
  "nearby_deliveries": [
    {
      "id": "delivery_id_1",
      "name": "Delivery Person 1"
    },
    {
      "id": "delivery_id_2", 
      "name": "Delivery Person 2"
    }
  ]
}
```

**Response (Error - 400):**
```json
{
  "message": "delivery_ids (array) and location are required."
}
```

**Response (Error - 404):**
```json
{
  "message": "Payment not found."
}
```

**Response (Error - 500):**
```json
{
  "message": "Internal server error."
}
```

## Backend Implementation Requirements

### Database Models Required

#### Payment Model
```javascript
{
  id: String (Primary Key),
  customer_name: String,
  total_price: Number,
  payment_status: String, // 'Approved', 'Pending Delivery Confirmation', etc.
  delivery_ids: Array, // Array of delivery person IDs
  // ... other payment fields
}
```

#### Delivery Model
```javascript
{
  id: String (Primary Key),
  full_name: String,
  email: String,
  latitude: Number,
  longitude: Number,
  is_available: Boolean,
  // ... other delivery person fields
}
```

### Required Dependencies
- `geolib` or similar library for distance calculations
- `qrcode` library for QR code generation
- Database ORM (Sequelize, Mongoose, etc.)

### Core Logic Implementation

```javascript
export const assignOrderToNearbyDeliveries = async (req, res) => {
  const { payment_id } = req.params;
  let { delivery_ids, location } = req.body;

  // Backward compatibility for single delivery_id
  if (!delivery_ids && req.body.delivery_id) delivery_ids = [req.body.delivery_id];

  if (!Array.isArray(delivery_ids) || delivery_ids.length === 0 || !location) {
    console.error('[assignOrderToNearbyDeliveries] Missing delivery_ids or location', { delivery_ids, location });
    return res.status(400).json({ message: 'delivery_ids (array) and location are required.' });
  }

  try {
    const payment = await Payment.findByPk(payment_id);
    if (!payment) {
      console.error(`[assignOrderToNearbyDeliveries] Payment not found: ${payment_id}`);
      return res.status(404).json({ message: 'Payment not found.' });
    }

    if (payment.payment_status !== 'Approved') {
      console.warn(`[assignOrderToNearbyDeliveries] Payment not approved. Current status: ${payment.payment_status}`);
      return res.status(400).json({ message: 'Order must be approved before assigning.' });
    }

    // Find available delivery people within radius
    const allDeliveries = await Delivery.findAll({ where: { is_available: true } });

    const nearbyDeliveries = allDeliveries.filter(del => {
      if (!del.latitude || !del.longitude) return false;
      const distance = geolib.getDistance(
        { latitude: location.lat, longitude: location.lng },
        { latitude: del.latitude, longitude: del.longitude }
      );
      return distance <= MAX_RADIUS_KM * 1000;
    });

    if (nearbyDeliveries.length === 0) {
      console.info(`[assignOrderToNearbyDeliveries] No nearby delivery found for location:`, location);
      return res.status(404).json({ message: 'No nearby delivery found.' });
    }

    // Generate QR code for frontend (if needed)
    const qrData = JSON.stringify({
      payment_id: payment.id,
      customer_name: payment.customer_name,
      total_price: payment.total_price,
      delivery_ids,
    });
    const qrCode = await QRCode.toDataURL(qrData);

    // Assign delivery IDs to payment
    payment.delivery_ids = delivery_ids;
    payment.payment_status = 'Pending Delivery Confirmation';
    await payment.save();

    console.log(`[assignOrderToNearbyDeliveries] Order ${payment_id} assigned to deliveries:`, delivery_ids);
    console.log(`[assignOrderToNearbyDeliveries] Nearby deliveries:`, nearbyDeliveries.map(d => d.id));

    return res.status(200).json({
      message: 'Order sent to nearby deliveries. Awaiting confirmation.',
      payment,
      delivery_ids,
      qr_code: qrCode,
      nearby_deliveries: nearbyDeliveries.map(d => ({ id: d.id, name: d.name })),
    });
  } catch (error) {
    console.error('[assignOrderToNearbyDeliveries] Error:', {
      error: error.message,
      stack: error.stack,
      payment_id,
      delivery_ids,
      location
    });
    return res.status(500).json({ message: 'Internal server error.' });
  }
};
```

### Additional API Endpoints Needed

#### Get Orders
**Endpoint:** `GET /api/payments/orders`
**Description:** Returns all orders with their payment status

#### Get Delivery People
**Endpoint:** `GET /api/deliveryboy`
**Description:** Returns all delivery people with their location and availability status

## Environment Variables
- `MAX_RADIUS_KM`: Maximum radius in kilometers for delivery assignment (default: 10)

## Security Considerations
- Implement authentication and authorization
- Validate input data
- Sanitize location coordinates
- Rate limiting for API endpoints
- Log all assignment operations for audit purposes

## Testing
- Test with various radius values
- Test with invalid coordinates
- Test with unavailable delivery people
- Test with non-approved orders
- Test error handling scenarios 

# Backend Implementation Required

## Add to your shopperProductController.js:

```javascript
// Add this method to update product status (approve/decline)
export const updateProductStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate status
    const allowedStatuses = ['approved', 'declined', 'pending'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ 
        message: 'Invalid status. Allowed values: approved, declined, pending' 
      });
    }

    const product = await ShopperProduct.findByPk(id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    await product.update({ status });
    
    res.status(200).json({
      message: `Product ${status} successfully`,
      product
    });
  } catch (error) {
    console.error('Error updating product status:', error);
    res.status(500).json({ 
      message: 'Failed to update product status', 
      error: error.message 
    });
  }
};

// Add this method to get all pending products for admin review
export const getAllPendingProducts = async (req, res) => {
  try {
    const products = await ShopperProduct.findAll({
      where: { status: 'pending' },
      include: {
        model: Shopper,
        as: 'seller',
        attributes: ['id', 'full_name', 'email']
      },
      order: [['created_at', 'DESC']]
    });

    res.status(200).json(products);
  } catch (error) {
    console.error('Error fetching pending products:', error);
    res.status(500).json({ 
      message: 'Failed to fetch pending products',
      error: error.message 
    });
  }
};
```

## Add to your shopperProductRoutes.js:

```javascript
// Import the new functions
import {
  // ... existing imports
  updateProductStatus,
  getAllPendingProducts
} from '../controllers/shopperProductController.js';

// Add these routes before the /:id route
router.get('/pendings', getAllPendingProducts);
router.patch('/:id/status', updateProductStatus);
```

Make sure to restart your backend server after adding these endpoints. 