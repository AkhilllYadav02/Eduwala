import { TrafficService, TrafficMetrics, TrafficTrend } from './traffic.service';
export declare class TrafficController {
    private trafficService;
    constructor(trafficService: TrafficService);
    getTrafficSources(): Promise<TrafficMetrics[]>;
    getTrafficTrends(): Promise<TrafficTrend[]>;
}
