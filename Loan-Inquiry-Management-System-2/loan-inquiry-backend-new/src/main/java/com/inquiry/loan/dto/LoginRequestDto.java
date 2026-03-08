package com.inquiry.loan.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

/**
 * LOGIN REQUEST DTO
 * -----------------
 * Contains the credentials sent when a user logs in.
 * Can be either username or email along with a password.
 */
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class LoginRequestDto {

    // The user can log in with either their username or email
    @NotBlank(message = "Username or email is required")
    private String usernameOrEmail;

    @NotBlank(message = "Password is required")
    private String password;
}
