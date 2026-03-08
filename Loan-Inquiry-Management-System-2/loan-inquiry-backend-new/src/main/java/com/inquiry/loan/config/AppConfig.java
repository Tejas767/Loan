package com.inquiry.loan.config;

import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.modelmapper.ModelMapper;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * APPLICATION CONFIGURATION
 * --------------------------
 * General app-level beans and configurations:
 * - ModelMapper: auto-maps Entity ↔ DTO fields
 * - OpenAPI (Swagger): adds JWT "Authorize" button in Swagger UI
 * - @EnableAsync: allows @Async methods (used for email sending)
 * - File serving: serves uploaded documents via URL
 */
@Configuration
@EnableAsync // Enables @Async annotation for background email sending
@SecurityScheme(name = "bearerAuth", type = SecuritySchemeType.HTTP, scheme = "bearer", bearerFormat = "JWT", description = "Enter your JWT token in the field below. Get it from /api/auth/login")
public class AppConfig implements WebMvcConfigurer {

    /**
     * ModelMapper automatically copies matching fields between objects.
     * Used to convert Entity ↔ DTO without writing field-by-field assignment code.
     */
    @Bean
    public ModelMapper modelMapper() {
        return new ModelMapper();
    }

    /**
     * Configures Swagger UI with project information.
     */
    @Bean
    public OpenAPI navkarFinanceOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Navkar Finance - Loan Inquiry API")
                        .description("REST API for the Navkar Finance Loan Inquiry Management System. " +
                                "Supports customer applications, admin management, document uploads, and more.")
                        .version("2.0.0")
                        .contact(new Contact()
                                .name("Navkar Finance Development Team")
                                .email("dev@navkarfinance.com")));
    }

    /**
     * Serves uploaded files (documents) as static resources via URL.
     * Example: GET /uploads/inquiry-5/pan_card_123.jpg
     * Maps to the file at: <project-root>/uploads/inquiry-5/pan_card_123.jpg
     */
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations("file:uploads/");
    }
}
