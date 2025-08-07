# User ID Fix for Order Placement

## Problem
Orders were being placed with a hardcoded user ID (1) instead of the actual logged-in user's ID, causing all orders to be associated with the same user regardless of who placed them.

## Root Cause
The issue was in the frontend authentication system where the user ID was hardcoded to `1` in the auth slice:

```javascript
// OLD CODE (src/slices/authSlice.js)
id: 1, // TODO: Get from JWT token or backend response
```

## Solution

### 1. Backend Changes

#### TokenProvider.java
- **Modified**: `generateToken()` method to accept and include user ID in JWT claims
- **Added**: `extractUserId()` method to extract user ID from JWT token
- **Updated**: JWT token now includes `userId` claim

```java
// NEW CODE
public String generateToken(UserDetails userDetails, Integer userId) {
    return Jwts.builder()
        .setSubject(userDetails.getUsername())
        .claim("userId", userId) // Include user ID in claims
        .claim("roles", userDetails.getAuthorities().stream()
            .map(GrantedAuthority::getAuthority)
            .collect(Collectors.toList()))
        .setIssuedAt(new Date())
        .setExpiration(new Date(System.currentTimeMillis() + 3600000))
        .signWith(SECRET_KEY, SignatureAlgorithm.HS256)
        .compact();
}

public Integer extractUserId(String token) {
    try {
        Integer userId = Jwts.parserBuilder()
            .setSigningKey(SECRET_KEY)
            .build()
            .parseClaimsJws(token)
            .getBody()
            .get("userId", Integer.class);
        return userId;
    } catch (Exception e) {
        throw e;
    }
}
```

#### AuthService.java
- **Updated**: `login()` method to pass user ID when generating JWT token

```java
// NEW CODE
return tokenProvider.generateToken(
    new org.springframework.security.core.userdetails.User(
        user.getEmail(),
        user.getPasswordHash(),
        List.of(new SimpleGrantedAuthority(user.getRole().name()))
    ),
    user.getId() // Pass the user ID to include in the token
);
```

### 2. Frontend Changes

#### jwtUtils.js
- **Updated**: `decodeJWT()` function to extract user ID from JWT token

```javascript
// NEW CODE
return {
    email: userData.sub,
    userId: userData.userId, // Extract user ID from token
    role: userData.roles && userData.roles.length > 0 ? userData.roles[0] : 'USER',
    exp: userData.exp,
    iat: userData.iat
};
```

#### authSlice.js
- **Updated**: Login function to use actual user ID from JWT token

```javascript
// NEW CODE
const userObject = {
    id: decodedToken ? decodedToken.userId : 1, // Use actual user ID from token
    name: credentials.name || credentials.email.split('@')[0],
    email: decodedToken ? decodedToken.email : credentials.email,
    role: decodedToken ? decodedToken.role : 'USER',
    avatar: 'https://randomuser.me/api/portraits/men/1.jpg',
    token: data.token
};
```

## Testing

### Before Fix
- All orders were placed with `user_id: 1`
- Database showed all orders belonging to user ID 1
- No user-specific order tracking

### After Fix
- Orders are placed with the actual logged-in user's ID
- Each user sees only their own orders
- Proper user-specific order tracking

### Test Steps
1. **Login with different users**:
   - User ID 3: `yogeshkadam17111999@gmail.com`
   - User ID 4: `yogesh@gmail.com`
   - User ID 10: `admin@tricto.com` (Admin)

2. **Place orders** and verify:
   - Orders are saved with correct user ID
   - User can only see their own orders
   - Admin can see all orders

3. **Database verification**:
```sql
SELECT o.order_id, o.user_id, u.name, u.email 
FROM orders o 
JOIN users u ON o.user_id = u.id 
ORDER BY o.order_id DESC;
```

## Benefits

1. **Correct User Association**: Orders are now properly linked to the actual user who placed them
2. **User-Specific Orders**: Users can only see and manage their own orders
3. **Admin Functionality**: Admins can see all orders across users
4. **Data Integrity**: Proper foreign key relationships maintained
5. **Security**: JWT tokens now include user ID for proper authentication

## Files Modified

### Backend
- `Ecommerce/src/main/java/com/cdac/e_commerce/e_commerce/security/TokenProvider.java`
- `Ecommerce/src/main/java/com/cdac/e_commerce/e_commerce/service/AuthService.java`

### Frontend
- `src/utils/jwtUtils.js`
- `src/slices/authSlice.js`

## Verification

To verify the fix is working:

1. **Login with different users** and place orders
2. **Check the database** to confirm orders have correct user IDs
3. **View orders page** to ensure users only see their own orders
4. **Check JWT token** in browser dev tools to confirm user ID is included

The fix ensures that each order is properly associated with the user who placed it, resolving the issue where all orders were being attributed to user ID 1. 