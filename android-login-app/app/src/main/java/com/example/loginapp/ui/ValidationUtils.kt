package com.example.loginapp.ui

import android.util.Patterns

/**
 * Utility object for input validation
 */
object ValidationUtils {
    
    /**
     * Validates email format
     * @param email the email to validate
     * @return true if email is valid, false otherwise
     */
    fun isValidEmail(email: String): Boolean {
        return Patterns.EMAIL_ADDRESS.matcher(email).matches()
    }
    
    /**
     * Validates password length
     * @param password the password to validate
     * @param minLength minimum password length (default 6)
     * @return true if password is valid, false otherwise
     */
    fun isValidPassword(password: String, minLength: Int = 6): Boolean {
        return password.length >= minLength
    }
    
    /**
     * Validates that a string is not empty
     * @param value the string to validate
     * @return true if string is not empty, false otherwise
     */
    fun isNotEmpty(value: String): Boolean {
        return value.isNotBlank()
    }
}