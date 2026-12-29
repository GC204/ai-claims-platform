package com.claims;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class AiClaimsBackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(AiClaimsBackendApplication.class, args);
    }
}