# User-Specific Order Filtering Feature

## Overview
This feature ensures that users can only view their own orders in the frontend, providing proper data isolation and security.

## Problem
Previously, the backend `getAllOrder()` endpoint was returning ALL orders from the database, regardless of which user was logged in. This meant that any authenticated user could see orders placed by other users.

## Solution
The solution involves filtering orders by the current user's ID extracted from the JWT token.

## Backend Changes

### 1. JWT Authentication Filter (`JwtAuthenticationFilter.java`)
**File:** `Ecommerce/src/main/java/com/cdac/e_commerce/e_commerce/security/JwtAuthenticationFilter.java`

**Changes:**
- Added user ID extraction from JWT token using `tokenProvider.extractUserId(token)`
- Store user ID in request attributes for easy access in controllers
- This allows controllers to access the current user's ID without re-parsing the JWT token

**Key Code:**
```java
// Extract user ID from JWT token
Integer userId = tokenProvider.extractUserId(token);

// Store user ID in request attributes for easy access in controllers
request.setAttribute("userId", userId);
```

### 2. Order Controller (`OrderController.java`)
**File:** `Ecommerce/src/main/java/com/cdac/e_commerce/e_commerce/controller/OrderController.java`

**Changes:**
- Modified `getAllOrder()` method to accept `HttpServletRequest` parameter
- Extract current user ID from request attributes (set by JWT filter)
- Filter orders by current user ID before returning them
- Added fallback mechanism to extract user ID from JWT token if not in request attributes

**Key Code:**
```java
@GetMapping("getAllOrder")
public List<OrderDto> getAllOrder(HttpServletRequest request){
    // Get current user ID from request attributes (set by JWT filter)
    Integer currentUserId = (Integer) request.getAttribute("userId");
    
    if (currentUserId == null) {
        // Fallback: try to get from authentication context
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()) {
            try {
                // Extract user ID from JWT token
                String authHeader = request.getHeader("Authorization");
                if (authHeader != null && authHeader.startsWith("Bearer ")) {
                    String token = authHeader.substring(7);
                    currentUserId = tokenProvider.extractUserId(token);
                }
            } catch (Exception e) {
                System.err.println("Error extracting user ID from token: " + e.getMessage());
            }
        }
    }
    
    if (currentUserId == null) {
        // Return empty list if no user ID found
        return List.of();
    }
    
    // Filter orders by current user
    List<Orders> userOrders = allOrders.stream()
        .filter(order -> order.getUser_id().equals(currentUserId))
        .collect(Collectors.toList());
}
```

## Frontend Changes

### Order Slice (`orderSlice.js`)
**File:** `src/slices/orderSlice.js`

**Current Implementation:**
The frontend already properly handles user authentication and sends the JWT token with requests. The `fetchUserOrders` function:

1. Extracts the authentication token from Redux state or localStorage
2. Sends the token in the Authorization header
3. The backend now filters orders by the user ID extracted from this token

**Key Code:**
```javascript
export const fetchUserOrders = createAsyncThunk('order/fetchUserOrders', async (_, { getState }) => {
  try {
    // Get authentication token from auth state
    const authState = getState().auth;
    let token = null;
    
    if (authState && authState.profile) {
      token = authState.profile.token;
    }

    // If no token in state, try localStorage
    if (!token) {
      const savedAuth = localStorage.getItem('authState');
      if (savedAuth) {
        try {
          const parsedAuth = JSON.parse(savedAuth);
          if (parsedAuth.profile) {
            token = parsedAuth.profile.token;
          }
        } catch (error) {
          console.log('Error parsing auth state:', error);
        }
      }
    }

    if (!token) {
      throw new Error('No authentication token available');
    }

    const headers = {
      'Authorization': `Bearer ${token}`
    };

    const response = await fetch('http://localhost:8085/tricto/orders/getAllOrder', {
      headers,
    });
    
    // ... rest of the function
  } catch (error) {
    console.error('Failed to fetch user orders:', error);
    throw error;
  }
});
```

## Security Benefits

1. **Data Isolation:** Users can only see their own orders
2. **Privacy Protection:** Prevents unauthorized access to other users' order data
3. **JWT-Based Security:** User identification is based on cryptographically signed JWT tokens
4. **Fallback Mechanisms:** Multiple ways to extract user ID ensure reliability

## Testing Steps

1. **Login with Different Users:**
   - Login with user A and place some orders
   - Login with user B and place some orders
   - Verify each user only sees their own orders

2. **Check Order History:**
   - Navigate to the orders page
   - Verify only current user's orders are displayed
   - Check that order details are correct for the logged-in user

3. **Token Validation:**
   - Test with expired tokens
   - Test with invalid tokens
   - Verify proper error handling

## Error Handling

- **No User ID Found:** Returns empty order list
- **Invalid Token:** Returns authentication error
- **Token Expired:** Returns authentication error
- **Database Errors:** Returns empty list with error logging

## Future Improvements

1. **Database-Level Filtering:** Move filtering to the database layer for better performance
2. **Caching:** Implement caching for frequently accessed user orders
3. **Pagination:** Add pagination for users with many orders
4. **Real-time Updates:** Implement WebSocket for real-time order updates

## Files Modified

1. `Ecommerce/src/main/java/com/cdac/e_commerce/e_commerce/security/JwtAuthenticationFilter.java`
2. `Ecommerce/src/main/java/com/cdac/e_commerce/e_commerce/controller/OrderController.java`

## Dependencies

- Spring Security for authentication
- JWT token provider for user identification
- Jackson for JSON processing
- Spring Web for HTTP request handling

This implementation ensures that users can only access their own order data, providing proper security and data isolation in the e-commerce application. 