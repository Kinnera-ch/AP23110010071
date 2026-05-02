/**
 * Frontend logging middleware — sends structured logs to the evaluation service.
 * @param {string} stack - e.g. "frontend"
 * @param {string} level - e.g. "info", "debug", "error"
 * @param {string} packageName - e.g. "component", "api", "state"
 * @param {string} message - log message
 * @param {string} token - Bearer token for Authorization
 */
async function Log(stack, level, packageName, message, token) {
    const url = "http://20.207.122.201/evaluation-service/logs";
    const authToken = String(token == null ? "" : token).trim();
    const payload = {
        stack,
        level,
        package: packageName,
        message
    };

    try {
        const res = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + authToken
            },
            body: JSON.stringify(payload)
        });

        let serverHint = "";
        try {
            const t = await res.text();
            if (t) serverHint = t.slice(0, 200);
        } catch (_) {
            /* ignore */
        }

        // Evaluation API may return 200 OK or 201 Created for successful log ingestion.
        if (res.status === 200 || res.status === 201) {
            console.log("Log sent:", message, "| POST evaluation-service/logs → HTTP", res.status);
        } else {
            console.warn(
                "Log rejected:",
                message,
                "| HTTP",
                res.status,
                serverHint ? "| Response: " + serverHint : "",
                "| Check payload (ASCII message, allowed level/package) or JWT."
            );
        }
    } catch (err) {
        console.error("Log failed (network/CORS):", message, err && err.message ? err.message : err);
    }
}
