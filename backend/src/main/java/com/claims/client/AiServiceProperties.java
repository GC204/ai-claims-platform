package com.claims.client;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "ai.service")
@Data
public class AiServiceProperties {

    private String url = "http://localhost:8000";
}