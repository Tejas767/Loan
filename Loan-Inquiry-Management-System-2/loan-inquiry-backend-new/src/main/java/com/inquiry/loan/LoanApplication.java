package com.inquiry.loan;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.ExternalDocumentation;
import io.swagger.v3.oas.annotations.info.Info;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@OpenAPIDefinition(info = @Info(title = "Loan Finance System", version = "1.0", description = "API documentation for the Loan Finance System."), externalDocs = @ExternalDocumentation(description = "GitHub Repository", url = "https://github.com/VaradM-17/Loan-Inquiry-System.git"))
public class LoanApplication {

    public static void main(String[] args) {
        java.util.Collections.singletonMap("server.port", "8081");
        SpringApplication app = new SpringApplication(LoanApplication.class);
        app.setDefaultProperties(java.util.Collections.singletonMap("server.port", "8081"));
        app.run(args);
        System.out.println("Application Started on port 8081...");
    }
}
