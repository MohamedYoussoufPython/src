# Architecture Diagram

```mermaid
graph TD
    A[MainActivity] --> B[LoginScreen]
    B --> C[EmailField]
    B --> D[PasswordField]
    B --> E[ValidationUtils]
    B --> F[Login Button]
    C --> G[OutlinedTextField]
    D --> H[OutlinedTextField]
    D --> I[Visibility Toggle]
    B --> J[Material Theme]
    J --> K[Color]
    J --> L[Type]
    J --> M[Shape]
```

## Component Relationships

### MainActivity
- Entry point of the application
- Sets up the theme and composable content
- Handles login callback

### LoginScreen
- Main composable that orchestrates the login UI
- Manages state for email and password fields
- Handles validation and login logic

### EmailField
- Reusable composable for email input
- Uses Material's OutlinedTextField
- Includes email icon and proper keyboard options

### PasswordField
- Reusable composable for password input
- Includes visibility toggle functionality
- Uses Material's OutlinedTextField with visual transformation

### ValidationUtils
- Utility object for input validation
- Contains email and password validation functions
- Can be extended for additional validation rules

### Theme Components
- Color: Defines the application color palette
- Type: Defines typography styles
- Shape: Defines shape definitions for components