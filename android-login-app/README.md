# Android Login Screen with Jetpack Compose

A modern, minimalistic login screen implementation for Android using Jetpack Compose with Kotlin.

## Features

- Email and password fields with proper validation
- Password visibility toggle
- Responsive design that works on all screen sizes
- Accessible UI components
- Modular and reusable components
- Material Design components

## Components

### 1. LoginScreen
The main login screen composable that includes:
- Welcome text
- Email input field
- Password input field with visibility toggle
- Login button with validation

### 2. EmailField
A reusable email input component with:
- Email icon
- Proper keyboard type
- Error state handling

### 3. PasswordField
A reusable password input component with:
- Visibility toggle icon
- Password masking
- Proper keyboard type
- Error state handling

### 4. ValidationUtils
A utility object for input validation:
- Email format validation
- Password length validation
- Empty string validation

## Integration Guide

### 1. Add the files to your project

Copy the following files to your project:
```
ui/
├── LoginScreen.kt
├── EmailField.kt
├── PasswordField.kt
├── ValidationUtils.kt
└── theme/
    ├── Color.kt
    ├── Theme.kt
    ├── Type.kt
    └── Shape.kt
```

### 2. Add dependencies

Make sure you have the following dependencies in your `build.gradle` file:

```gradle
dependencies {
    implementation 'androidx.core:core-ktx:1.7.0'
    implementation 'androidx.lifecycle:lifecycle-runtime-ktx:2.4.0'
    implementation 'androidx.activity:activity-compose:1.4.0'
    implementation "androidx.compose.ui:ui:$compose_version"
    implementation "androidx.compose.material:material:$compose_version"
    implementation "androidx.compose.ui:ui-tooling-preview:$compose_version"
    implementation 'androidx.lifecycle:lifecycle-runtime-ktx:2.4.0'
    implementation 'androidx.activity:activity-compose:1.4.0'
}
```

### 3. Use the LoginScreen in your Activity

```kotlin
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            LoginAppTheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colors.background
                ) {
                    LoginScreen { email, password ->
                        // Handle login logic here
                        handleLogin(email, password)
                    }
                }
            }
        }
    }

    private fun handleLogin(email: String, password: String) {
        // Implement your login logic here
    }
}
```

## Customization

### Colors
Modify the colors in `ui/theme/Color.kt` to match your app's color scheme.

### Typography
Adjust the typography in `ui/theme/Type.kt` to match your app's font styles.

### Validation Rules
Modify the validation rules in `ValidationUtils.kt` to meet your requirements:
- Change minimum password length
- Add more complex email validation
- Add additional field validations

## Accessibility

The components follow Material Design accessibility guidelines:
- Proper content descriptions for icons
- Sufficient color contrast
- Appropriate touch targets
- Keyboard navigation support

## Responsive Design

The layout automatically adapts to different screen sizes:
- Proper padding on all screen sizes
- Flexible width components
- Centered content on larger screens
- Appropriate spacing between elements