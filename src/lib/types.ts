/** Domain types, const enums, and state interfaces for Relief Swarm emergency response coordination. */

export enum Priority {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
}

export enum SupplyType {
  MEDICAL = 'MEDICAL',
  WATER = 'WATER',
  FOOD = 'FOOD',
  SHELTER = 'SHELTER',
}

export enum EventType {
  SIMULATION_RESET = 'SIMULATION_RESET',
  RAINFALL_UPDATE = 'RAINFALL_UPDATE',
  HAZARD_DETECTED = 'HAZARD_DETECTED',
  DEMAND_REGISTERED = 'DEMAND_REGISTERED',
  SUPPLY_UPDATED = 'SUPPLY_UPDATED',
  ROUTE_CALCULATED = 'ROUTE_CALCULATED',
  DISPATCH_PROPOSED = 'DISPATCH_PROPOSED',
  AUDIT_REVIEWED = 'AUDIT_REVIEWED',
  MISSION_COMPLETED = 'MISSION_COMPLETED',
  HUMAN_APPROVAL = 'HUMAN_APPROVAL',
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Polygon {
  id: string;
  name: string;
  points: Coordinates[];
  riskLevel: number; // 0 to 1
}

export interface RoadSegment {
  id: string;
  name: string;
  start: Coordinates;
  end: Coordinates;
  elevation: number; // meters
  riverProximity: number; // km to Godavari
  baseRisk: number; // 0 to 1
  currentRisk: number; // 0 to 1
  isBlocked: boolean;
}

export interface Supplier {
  id: string;
  name: string;
  location: Coordinates;
  inventory: Record<SupplyType, number>;
  capacity: number;
  active: boolean;
}

export interface Shelter {
  id: string;
  name: string;
  location: Coordinates;
  peopleCount: number;
  needs: Record<SupplyType, number>; // quantity needed
  priority: Priority;
  status: 'PENDING' | 'DISPATCHED' | 'DELIVERED';
}

export interface Vehicle {
  id: string;
  name: string;
  type: 'DRONE' | 'BOAT' | 'TRUCK';
  location: Coordinates;
  capacityKg: number;
  currentLoadKg: number;
  status: 'IDLE' | 'EN_ROUTE' | 'RETURNING' | 'MAINTENANCE';
  currentMissionId?: string;
}

export interface DispatchPlan {
  id: string;
  vehicleId: string;
  shelterId: string;
  supplierId: string;
  supplyType: SupplyType;
  quantity: number;
  routeSegmentIds: string[];
  maxRouteRisk: number;
  needsApproval: boolean;
  approved: boolean;
  status: 'PENDING_AUDIT' | 'APPROVED' | 'REJECTED' | 'COMPLETED';
}

export interface ReliefEvent {
  id: string;
  type: EventType;
  timestamp: number;
  payload: Record<string, unknown>;
}

export interface SimulationState {
  version: number;
  timestamp: number;
  rainfallMm: number;
  riverLevelM: number;
  suppliers: Supplier[];
  shelters: Shelter[];
  vehicles: Vehicle[];
  segments: RoadSegment[];
  hazardPolygons: Polygon[];
  dispatchPlans: DispatchPlan[];
  eventLog: ReliefEvent[];
  approvalQueue: DispatchPlan[];
}
