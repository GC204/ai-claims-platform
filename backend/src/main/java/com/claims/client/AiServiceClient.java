package com.claims.client;

import com.claims.dto.AgentRunRequest;
import com.claims.dto.AgentRunResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.Map;
import java.util.UUID;

@Slf4j
@Component
public class AiServiceClient {

    private final RestTemplate restTemplate;
    private final String aiServiceUrl;

    public AiServiceClient(RestTemplateBuilder restTemplateBuilder, AiServiceProperties properties) {
        this.restTemplate = restTemplateBuilder.build();
        this.aiServiceUrl = properties.getUrl();
    }

    public AgentRunResponse startAgentRun(UUID claimId) {
        String url = aiServiceUrl + "/ai/run";
        AgentRunRequest request = AgentRunRequest.builder().claimId(claimId).build();
        log.info("Calling AI service to start agent run for claim: {}", claimId);
        return restTemplate.postForObject(url, request, AgentRunResponse.class);
    }

    public Map<String, Object> getAgentRunResult(UUID runId) {
        String url = UriComponentsBuilder.fromHttpUrl(aiServiceUrl + "/ai/run/{runId}/result")
                .buildAndExpand(runId).toUriString();
        log.info("Fetching agent run result for run: {}", runId);
        return restTemplate.getForObject(url, Map.class);
    }

    public Map<String, Object> getAgentRunStatus(UUID runId) {
        String url = UriComponentsBuilder.fromHttpUrl(aiServiceUrl + "/ai/run/{runId}/status")
                .buildAndExpand(runId).toUriString();
        return restTemplate.getForObject(url, Map.class);
    }
}