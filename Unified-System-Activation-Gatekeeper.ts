// Unified-System-Activation-Gatekeeper.ts
// SAIA-Class 300 — deterministic activation gatekeeper engine.

export interface ActivationPacket {
  packetId: string;
  engineId: string;
  subsystemId: string;
  readinessStatus: "READY" | "NOT_READY" | "FAILED_CHECK";
  timestampIso: string;
}

export type ActivationGateStatus =
  | "ACTIVATION_ALLOWED"
  | "ACTIVATION_DENIED"
  | "FAILED_READINESS"
  | "TIMESTAMP_ERROR";

export interface ActivationGateRuling {
  rulingId: string;
  packetId: string;
  status: ActivationGateStatus;
  details: string;
  issuedAtIso: string;
  issuedByEngineId: string;
}

export interface ActivationGatekeeperConfig {
  engineId: string;
  requireReady: boolean;
}

export class UnifiedSystemActivationGatekeeper {
  private readonly config: ActivationGatekeeperConfig;

  constructor(config: ActivationGatekeeperConfig) {
    this.config = config;
  }

  public evaluate(packet: ActivationPacket): ActivationGateRuling {
    const status = this.resolveStatus(packet);

    return {
      rulingId: this.generateRulingId(packet),
      packetId: packet.packetId,
      status,
      details: this.describe(status),
      issuedAtIso: new Date().toISOString(),
      issuedByEngineId: this.config.engineId,
    };
  }

  private resolveStatus(packet: ActivationPacket): ActivationGateStatus {
    if (!packet.timestampIso) return "TIMESTAMP_ERROR";

    if (this.config.requireReady && packet.readinessStatus !== "READY") {
      return "FAILED_READINESS";
    }

    if (packet.readinessStatus === "READY") {
      return "ACTIVATION_ALLOWED";
    }

    return "ACTIVATION_DENIED";
  }

  private describe(status: ActivationGateStatus): string {
    switch (status) {
      case "ACTIVATION_ALLOWED":
        return "Subsystem activation permitted.";
      case "ACTIVATION_DENIED":
        return "Subsystem activation denied.";
      case "FAILED_READINESS":
        return "Subsystem failed readiness requirements.";
      case "TIMESTAMP_ERROR":
        return "Missing or invalid timestamp.";
    }
  }

  private generateRulingId(packet: ActivationPacket): string {
    return `ACTGATE-${this.config.engineId}-${packet.packetId}-${Date.now()}`;
  }
}

export const DEFAULT_ACTIVATION_GATEKEEPER_CONFIG: ActivationGatekeeperConfig = {
  engineId: "Unified-System-Activation-Gatekeeper-Class-300",
  requireReady: true,
};
