package com.example.loginapp.ui

import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Email
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType

/**
 * Reusable email field component
 * @param value current email value
 * @param onValueChange callback when email value changes
 * @param label label for the text field
 * @param isError whether to show error state
 * @param modifier modifier for the composable
 */
@Composable
fun EmailField(
    value: String,
    onValueChange: (String) -> Unit,
    label: String = "Email",
    isError: Boolean = false,
    modifier: Modifier = Modifier
) {
    OutlinedTextField(
        value = value,
        onValueChange = onValueChange,
        label = { Text(label) },
        leadingIcon = { Icon(Icons.Filled.Email, contentDescription = "Email") },
        isError = isError,
        keyboardOptions = KeyboardOptions(
            keyboardType = KeyboardType.Email,
            imeAction = ImeAction.Next
        ),
        modifier = modifier
    )
}