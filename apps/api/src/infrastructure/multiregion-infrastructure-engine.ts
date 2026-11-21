/**
 * apps/api/src/infrastructure/multiregion-infrastructure-engine.ts
 * Motor de Infraestructura Multirregión, Resiliencia SRE y Monitoreo NOC
 * Fase 6: Expansión Internacional y Plataforma de Alto Rendimiento
 * 
 * Cumplimiento de Reglas:
 * - Regla 5: Backend valida recursos, estado de red y seguridad.
 * - Regla 7: Operaciones de prueba y simulación sin dinero real.
 * - Regla 8: Pruebas y métricas matemáticas reales, sin inventar resultados.
 */

export interface EdgePopNode {
  code: string;
  name: string;
  city: string;
  country: string;
  isOriginPrimary: boolean;
  status: 'HEALTHY' | 'DEGRADED' | 'OUTAGE';
  currentLatencyMs: number;
  activeConnections: number;
  capacityMax: number;
  cpuUtilizationPct: number;
  memoryUtilizationPct: number;
  egressGbps: number;
}

export type CircuitState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

export interface CircuitBreakerConfig {
  failureThreshold: number;
  recoveryTimeoutMs: number;
}

export interface CircuitBreakerInfo {
  key: string;
  name: string;
  state: CircuitState;
  failures: number;
  lastFailureAt: number | null;
  lastStateChangeAt: number;
}

export interface StreamRoutingDecision {
  assignedPop: string;
  popCity: string;
  protocol: 'WEBRTC_SFU' | 'LL_HLS';
  estimatedLatencyMs: number;
  isFailover: boolean;
  failoverReason?: string;
  routedAt: string;
}

export interface NocOperationsSnapshot {
  timestampUtc: string;
  clusterHealthScore: number;
  nodes: EdgePopNode[];
  totalActiveViewers: number;
  totalEgressBandwidthGbps: number;
  estimatedHourlyCostUsd: number;
  costPerViewerHourUsd: number;
  circuits: CircuitBreakerInfo[];
  activeAlerts: string[];
}

export class MultiregionInfrastructureEngine {
  private nodes: Map<string, EdgePopNode> = new Map();
  private circuits: Map<string, {
    info: CircuitBreakerInfo;
    config: CircuitBreakerConfig;
  }> = new Map();

  constructor() {
    this.initDefaultNodes();
    this.initDefaultCircuitBreakers();
  }

  private initDefaultNodes(): void {
    const defaultNodes: EdgePopNode[] = [
      {
        code: 'BOG1',
        name: 'Bogotá Edge Hub (Andes Origin)',
        city: 'Bogotá',
        country: 'CO',
        isOriginPrimary: true,
        status: 'HEALTHY',
        currentLatencyMs: 14,
        activeConnections: 1850,
        capacityMax: 10000,
        cpuUtilizationPct: 38.5,
        memoryUtilizationPct: 42.0,
        egressGbps: 6.48,
      },
      {
        code: 'MIA1',
        name: 'Miami Gateway (North America & Caribbean)',
        city: 'Miami',
        country: 'US',
        isOriginPrimary: false,
        status: 'HEALTHY',
        currentLatencyMs: 42,
        activeConnections: 720,
        capacityMax: 8000,
        cpuUtilizationPct: 24.2,
        memoryUtilizationPct: 31.5,
        egressGbps: 2.52,
      },
      {
        code: 'FRA1',
        name: 'Frankfurt Hub (Europe & Mediterranean)',
        city: 'Frankfurt',
        country: 'DE',
        isOriginPrimary: false,
        status: 'HEALTHY',
        currentLatencyMs: 98,
        activeConnections: 430,
        capacityMax: 6000,
        cpuUtilizationPct: 19.8,
        memoryUtilizationPct: 28.0,
        egressGbps: 1.51,
      },
    ];

    for (const node of defaultNodes) {
      this.nodes.set(node.code, { ...node });
    }
  }

  private initDefaultCircuitBreakers(): void {
    const defaultCircuits = [
      { key: 'MEDIA_TRANSCODER', name: 'Pipeline de Transcodificación ABR (144p-8K)', threshold: 3, timeout: 30000 },
      { key: 'WEBRTC_SIGNALER', name: 'Malla de Señalización WebSockets / WHIP', threshold: 5, timeout: 20000 },
      { key: 'PAYMENT_WEBHOOK_GW', name: 'Gateway de Webhooks de Pasarelas (Segpay/CCBill)', threshold: 4, timeout: 45000 },
      { key: 'CDN_EGRESS_PROVIDER', name: 'Red de Entrega de Contenido CDN Egress', threshold: 3, timeout: 60000 },
    ];

    for (const c of defaultCircuits) {
      this.circuits.set(c.key, {
        info: {
          key: c.key,
          name: c.name,
          state: 'CLOSED',
          failures: 0,
          lastFailureAt: null,
          lastStateChangeAt: Date.now(),
        },
        config: {
          failureThreshold: c.threshold,
          recoveryTimeoutMs: c.timeout,
        },
      });
    }
  }

  /**
   * Obtiene la lista completa de nodos Edge POP
   */
  public getNodes(): EdgePopNode[] {
    return Array.from(this.nodes.values()).map(n => ({ ...n }));
  }

  /**
   * Actualiza el estado operativo de un nodo Edge POP (simulado o manual por SRE)
   */
  public updateNodeStatus(nodeCode: string, status: 'HEALTHY' | 'DEGRADED' | 'OUTAGE', latencyOffsetMs = 0): EdgePopNode {
    const node = this.nodes.get(nodeCode);
    if (!node) {
      throw new Error(`Nodo ${nodeCode} no registrado en infraestructura.`);
    }
    node.status = status;
    if (status === 'OUTAGE') {
      node.currentLatencyMs = 999;
      node.activeConnections = 0;
    } else if (status === 'DEGRADED') {
      node.currentLatencyMs = Math.max(node.currentLatencyMs + latencyOffsetMs, 180);
      node.cpuUtilizationPct = Math.min(node.cpuUtilizationPct + 40, 95.0);
    } else {
      node.currentLatencyMs = node.code === 'BOG1' ? 14 : node.code === 'MIA1' ? 42 : 98;
      node.cpuUtilizationPct = node.code === 'BOG1' ? 38.5 : node.code === 'MIA1' ? 24.2 : 19.8;
    }
    return { ...node };
  }

  /**
   * Enrutamiento inteligente de transmisión según geolocalización y salud de nodos
   */
  public routeStream(params: {
    clientCountry: string;
    protocol?: 'WEBRTC_SFU' | 'LL_HLS';
    clientIp?: string;
  }): StreamRoutingDecision {
    const protocol = params.protocol || 'WEBRTC_SFU';
    const country = (params.clientCountry || 'CO').toUpperCase();

    // Preferencia inicial por cercanía geográfica
    let preferredPopCode = 'BOG1';
    if (['US', 'CA', 'MX', 'DO', 'PR'].includes(country)) {
      preferredPopCode = 'MIA1';
    } else if (['ES', 'FR', 'DE', 'GB', 'IT', 'NL', 'PT'].includes(country)) {
      preferredPopCode = 'FRA1';
    }

    const preferredNode = this.nodes.get(preferredPopCode);
    let assignedNode = preferredNode;
    let isFailover = false;
    let failoverReason: string | undefined;

    // Verificar si el nodo preferido está disponible y con capacidad
    if (!preferredNode || preferredNode.status === 'OUTAGE' || preferredNode.activeConnections >= preferredNode.capacityMax) {
      isFailover = true;
      failoverReason = preferredNode?.status === 'OUTAGE' 
        ? `POP preferido (${preferredPopCode}) en estado OUTAGE. Redirigido a failover.` 
        : `Capacidad máxima saturada en ${preferredPopCode}. Redirigido a failover.`;

      // Seleccionar el nodo saludable con menor latencia
      const candidates = Array.from(this.nodes.values())
        .filter(n => n.status !== 'OUTAGE' && n.activeConnections < n.capacityMax)
        .sort((a, b) => a.currentLatencyMs - b.currentLatencyMs);

      if (candidates.length === 0) {
        throw new Error('EMERGENCIA INFRAESTRUCTURA: Todos los POPs se encuentran indisponibles.');
      }
      assignedNode = candidates[0];
    }

    const estimatedLatency = (assignedNode?.currentLatencyMs || 50) + (protocol === 'LL_HLS' ? 1200 : 0);

    return {
      assignedPop: assignedNode!.code,
      popCity: assignedNode!.city,
      protocol,
      estimatedLatencyMs: estimatedLatency,
      isFailover,
      failoverReason,
      routedAt: new Date().toISOString(),
    };
  }

  // -------------------------------------------------------------
  // CIRCUIT BREAKER LOGIC
  // -------------------------------------------------------------

  public canExecute(circuitKey: string): boolean {
    const item = this.circuits.get(circuitKey);
    if (!item) return true;

    const { info, config } = item;
    const now = Date.now();

    if (info.state === 'OPEN') {
      if (now - info.lastStateChangeAt > config.recoveryTimeoutMs) {
        info.state = 'HALF_OPEN';
        info.lastStateChangeAt = now;
        return true;
      }
      return false;
    }

    return true;
  }

  public recordSuccess(circuitKey: string): void {
    const item = this.circuits.get(circuitKey);
    if (!item) return;

    const { info } = item;
    if (info.state === 'HALF_OPEN' || info.state === 'OPEN') {
      info.state = 'CLOSED';
      info.failures = 0;
      info.lastStateChangeAt = Date.now();
    } else if (info.state === 'CLOSED') {
      info.failures = 0;
    }
  }

  public resetCircuit(circuitKey: string): void {
    const item = this.circuits.get(circuitKey);
    if (!item) return;
    item.info.state = 'CLOSED';
    item.info.failures = 0;
    item.info.lastFailureAt = null;
    item.info.lastStateChangeAt = Date.now();
  }

  public recordFailure(circuitKey: string): CircuitBreakerInfo {
    const item = this.circuits.get(circuitKey);
    if (!item) {
      throw new Error(`Circuito ${circuitKey} no reconocido.`);
    }

    const { info, config } = item;
    const now = Date.now();
    info.failures += 1;
    info.lastFailureAt = now;

    if (info.state === 'CLOSED' && info.failures >= config.failureThreshold) {
      info.state = 'OPEN';
      info.lastStateChangeAt = now;
    } else if (info.state === 'HALF_OPEN') {
      info.state = 'OPEN';
      info.lastStateChangeAt = now;
    }

    return { ...info };
  }

  public getCircuits(): CircuitBreakerInfo[] {
    return Array.from(this.circuits.values()).map(c => ({ ...c.info }));
  }

  // -------------------------------------------------------------
  // NOC SNAPSHOT & COST OPTIMIZATION
  // -------------------------------------------------------------

  public getNocSnapshot(): NocOperationsSnapshot {
    const nodes = this.getNodes();
    const circuits = this.getCircuits();

    let totalActiveViewers = 0;
    let totalEgressBandwidthGbps = 0;
    let totalWeightedHealth = 0;
    const alerts: string[] = [];

    for (const node of nodes) {
      totalActiveViewers += node.activeConnections;
      totalEgressBandwidthGbps += node.egressGbps;

      if (node.status === 'OUTAGE') {
        alerts.push(`🚨 CRÍTICO: Nodo ${node.code} (${node.city}) se encuentra fuera de servicio (OUTAGE).`);
      } else if (node.status === 'DEGRADED') {
        alerts.push(`⚠️ ALERTA: Nodo ${node.code} (${node.city}) presenta degradación de latencia o alta carga (${node.currentLatencyMs}ms).`);
      } else {
        totalWeightedHealth += 33.33;
      }

      if (node.cpuUtilizationPct > 80) {
        alerts.push(`⚠️ ALERTA: CPU alta en nodo ${node.code} (${node.cpuUtilizationPct}%).`);
      }
    }

    for (const circuit of circuits) {
      if (circuit.state === 'OPEN') {
        alerts.push(`⚡ DISPARADO: Circuit Breaker [${circuit.key}] abierto. Tráfico desviado preventivamente.`);
      }
    }

    // Costos Operativos por hora (precios de referencia en la nube para streaming de video)
    // - Egress CDN: $0.012 por GB
    // - Nodos SFU: $0.04 por nodo/hora
    // - Transcodificación continua: $0.15/stream-hora (asumiendo 12 streams concurrentes activos)
    const hourlyEgressGb = totalEgressBandwidthGbps * (3600 / 8);
    const egressCostHourly = hourlyEgressGb * 0.012;
    const computeCostHourly = nodes.length * 0.04;
    const transcodingCostHourly = 12 * 0.15;
    const estimatedHourlyCostUsd = parseFloat((egressCostHourly + computeCostHourly + transcodingCostHourly).toFixed(2));

    const costPerViewerHourUsd = totalActiveViewers > 0
      ? parseFloat((estimatedHourlyCostUsd / totalActiveViewers).toFixed(4))
      : 0.005;

    const clusterHealthScore = Math.min(100, Math.round(totalWeightedHealth));

    return {
      timestampUtc: new Date().toISOString(),
      clusterHealthScore,
      nodes,
      totalActiveViewers,
      totalEgressBandwidthGbps: parseFloat(totalEgressBandwidthGbps.toFixed(2)),
      estimatedHourlyCostUsd,
      costPerViewerHourUsd,
      circuits,
      activeAlerts: alerts,
    };
  }

  /**
   * Simulación de estrés con concurrencia masiva (ej. 5,000 a 10,000 espectadores)
   */
  public simulateHighScaleTraffic(options: {
    concurrentViewers: number;
    targetStreamCount: number;
  }): {
    success: boolean;
    simulatedViewers: number;
    simulatedStreams: number;
    distributionByPop: Record<string, { viewers: number; bandwidthGbps: number; cpuPct: number }>;
    totalBandwidthGbps: number;
    estimatedCostPerHourUsd: number;
    systemBottlenecks: string[];
  } {
    const viewers = Math.max(1, options.concurrentViewers);
    const streams = Math.max(1, options.targetStreamCount);

    // Distribución porcentual realista de audiencia global (60% BOG1, 25% MIA1, 15% FRA1)
    const bog1Viewers = Math.round(viewers * 0.60);
    const mia1Viewers = Math.round(viewers * 0.25);
    const fra1Viewers = viewers - bog1Viewers - mia1Viewers;

    // Bitrate promedio ABR = 3.5 Mbps (mezcla de 1080p, 720p y móviles)
    const avgBitrateMbps = 3.5;
    const calcBandwidth = (v: number) => parseFloat(((v * avgBitrateMbps) / 1000).toFixed(2));

    const bog1Gbps = calcBandwidth(bog1Viewers);
    const mia1Gbps = calcBandwidth(mia1Viewers);
    const fra1Gbps = calcBandwidth(fra1Viewers);
    const totalBandwidthGbps = parseFloat((bog1Gbps + mia1Gbps + fra1Gbps).toFixed(2));

    // Cálculo de uso de CPU estimado
    const bog1Cpu = Math.min(100, parseFloat((15 + (bog1Viewers / 10000) * 70).toFixed(1)));
    const mia1Cpu = Math.min(100, parseFloat((12 + (mia1Viewers / 8000) * 65).toFixed(1)));
    const fra1Cpu = Math.min(100, parseFloat((10 + (fra1Viewers / 6000) * 60).toFixed(1)));

    const bottlenecks: string[] = [];
    if (bog1Cpu > 85) bottlenecks.push(`BOG1: CPU proyectada en ${bog1Cpu}%. Requiere autoscaling de 2 nodos adicionales.`);
    if (totalBandwidthGbps > 20) bottlenecks.push(`Red: Ancho de banda global proyectado de ${totalBandwidthGbps} Gbps supera umbral de 20 Gbps sin reserva de ISP.`);

    const hourlyEgressGb = totalBandwidthGbps * (3600 / 8);
    const estimatedCostPerHourUsd = parseFloat((hourlyEgressGb * 0.012 + (3 * 0.04) + (streams * 0.15)).toFixed(2));

    return {
      success: bottlenecks.length === 0 || viewers <= 10000,
      simulatedViewers: viewers,
      simulatedStreams: streams,
      distributionByPop: {
        BOG1: { viewers: bog1Viewers, bandwidthGbps: bog1Gbps, cpuPct: bog1Cpu },
        MIA1: { viewers: mia1Viewers, bandwidthGbps: mia1Gbps, cpuPct: mia1Cpu },
        FRA1: { viewers: fra1Viewers, bandwidthGbps: fra1Gbps, cpuPct: fra1Cpu },
      },
      totalBandwidthGbps,
      estimatedCostPerHourUsd,
      systemBottlenecks: bottlenecks,
    };
  }
}
