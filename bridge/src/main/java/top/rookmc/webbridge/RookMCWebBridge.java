package top.rookmc.webbridge;

import me.clip.placeholderapi.PlaceholderAPI;
import org.bukkit.Bukkit;
import org.bukkit.configuration.file.FileConfiguration;
import org.bukkit.entity.Player;
import org.bukkit.plugin.java.JavaPlugin;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

public final class RookMCWebBridge extends JavaPlugin {
    private HttpClient http;
    private String endpoint;
    private String token;
    private String placeholderTemplate;
    private List<String> ladders;
    private int syncSeconds;
    private boolean debug;

    @Override public void onEnable() {
        saveDefaultConfig();
        if (Bukkit.getPluginManager().getPlugin("PlaceholderAPI") == null) {
            getLogger().severe("PlaceholderAPI is required. Disabling RookMCWebBridge.");
            Bukkit.getPluginManager().disablePlugin(this);
            return;
        }
        loadSettings();
        http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(8)).build();
        Bukkit.getScheduler().runTaskTimer(this, this::collectAndSend, 100L, syncSeconds * 20L);
        getLogger().info("Enabled. Elo sync interval: " + syncSeconds + " seconds.");
    }

    private void loadSettings() {
        FileConfiguration c = getConfig();
        endpoint = c.getString("api-url", "").trim();
        token = c.getString("api-token", "").trim();
        placeholderTemplate = c.getString("elo-placeholder", "%zpp_elo_ladder_{ladder}%");
        ladders = c.getStringList("ladders");
        syncSeconds = Math.max(30, c.getInt("sync-interval-seconds", 60));
        debug = c.getBoolean("debug", false);
    }

    private void collectAndSend() {
        if (endpoint.isBlank() || token.isBlank()) {
            if (debug) getLogger().warning("Set api-url and api-token in config.yml before syncing.");
            return;
        }
        List<String> entries = new ArrayList<>();
        for (Player player : Bukkit.getOnlinePlayers()) {
            for (String ladder : ladders) {
                String placeholder = placeholderTemplate.replace("{ladder}", ladder);
                String raw = PlaceholderAPI.setPlaceholders(player, placeholder).replaceAll("(?i)&[0-9a-fk-or]", "").replaceAll("§[0-9a-fk-or]", "").trim();
                if (!raw.matches("[+-]?\\d[\\d,]*")) {
                    if (debug) getLogger().warning("Skipping non-numeric placeholder " + placeholder + " = " + raw);
                    continue;
                }
                String digits = raw.replace(",", "");
                try {
                    int elo = Integer.parseInt(digits);
                    String ladderId = ladder.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]", "");
                    entries.add("{\"uuid\":\"" + player.getUniqueId() + "\",\"name\":\"" + escape(player.getName()) + "\",\"ladder\":\"" + ladderId + "\",\"elo\":" + elo + "}");
                } catch (NumberFormatException ignored) { if (debug) getLogger().warning("Could not parse placeholder " + placeholder + " = " + raw); }
            }
        }
        if (entries.isEmpty()) return;
        String body = "{\"players\":[" + String.join(",", entries) + "]}";
        HttpRequest request = HttpRequest.newBuilder(URI.create(endpoint))
                .timeout(Duration.ofSeconds(15))
                .header("Authorization", "Bearer " + token)
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(body))
                .build();
        CompletableFuture.runAsync(() -> http.sendAsync(request, HttpResponse.BodyHandlers.ofString())
                .thenAccept(response -> {
                    if (response.statusCode() >= 200 && response.statusCode() < 300) {
                        if (debug) getLogger().info("Web stats sync ok (" + entries.size() + " entries).");
                    } else getLogger().warning("Stats API returned HTTP " + response.statusCode() + ". Check API token and endpoint.");
                }).exceptionally(error -> { getLogger().warning("Stats sync failed: " + error.getMessage()); return null; }));
    }

    private String escape(String s) { return s.replace("\\", "\\\\").replace("\"", "\\\""); }
}
