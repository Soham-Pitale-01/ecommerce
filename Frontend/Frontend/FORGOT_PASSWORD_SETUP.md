# Forgot Password Feature Setup Guide

## Overview
This guide explains how to set up the forgot password feature in the e-commerce application.

## Backend Setup

### 1. Email Configuration
Update the `application.properties` file in the backend with your email credentials:

```properties
# Email configuration for password reset
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=your-email@gmail.com
spring.mail.password=your-app-password
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
```

### 2. Gmail App Password Setup
1. Enable 2-factor authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account settings
   - Security > 2-Step Verification > App passwords
   - Generate a new app password for "Mail"
   - Use this password in the `spring.mail.password` field

### 3. Database Changes
The User model has been updated with new fields:
- `resetToken`: Stores the password reset token
- `resetTokenExpiry`: Stores the token expiration time

The database will be automatically updated when you restart the application.

## Frontend Setup

### 1. New Routes
- `/auth` - Login page with "Forgot Password?" link
- `/reset-password` - Password reset page (accessed via email link)

### 2. Features
- **Forgot Password Form**: Users can enter their email to receive a reset link
- **Password Reset Page**: Users can set a new password using the token from the email
- **Email Integration**: Automatic email sending with reset links
- **Token Expiration**: Reset tokens expire after 1 hour
- **Security**: Tokens are cleared after successful password reset

## API Endpoints

### POST `/tricto/auth/forgot-password`
Request body:
```json
{
  "email": "user@example.com"
}
```

### POST `/tricto/auth/reset-password`
Request body:
```json
{
  "resetToken": "uuid-token-from-email",
  "newPassword": "new-password"
}
```

## Testing the Feature

1. Start the backend server
2. Start the frontend application
3. Go to `/auth` and click "Forgot Password?"
4. Enter a registered email address
5. Check your email for the reset link
6. Click the link to reset your password

## Security Features

- Reset tokens expire after 1 hour
- Tokens are single-use (cleared after password reset)
- Email addresses are not revealed if they don't exist
- Passwords must be at least 8 characters
- All communication is over HTTPS (in production)

## Troubleshooting

### Email Not Sending
1. Check your Gmail app password is correct
2. Ensure 2-factor authentication is enabled
3. Verify the email configuration in `application.properties`

### Reset Link Not Working
1. Check the token hasn't expired (1 hour limit)
2. Ensure the frontend URL in the email matches your setup
3. Verify the token format in the URL

### Database Issues
1. Restart the application to trigger database schema updates
2. Check the database logs for any migration errors 