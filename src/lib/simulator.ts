/** Deterministic seeded simulator scenario: Godavari flood near Bhadrachalam. */

import { SimulationState, Priority, SupplyType, Supplier, Shelter, Vehicle, RoadSegment, Polygon, ReliefEvent, EventType, DispatchPlan } from './types';

/** Generate initial deterministic simulation state for Bhadrachalam Godavari flood scenario. */
export function createInitialSimulationState(seed: number = 2026): SimulationState {
  const suppliers: Supplier[] = [
    {
      id: 'sup-1',
      name: 'Bhadrachalam Central Depot',
      location: { lat: 17.6684, lng: 80.8936 },
      inventory: { [SupplyType.MEDICAL]: 5000, [SupplyType.WATER]: 20000, [SupplyType.FOOD]: 15000, [SupplyType.SHELTER]: 1000 },
      capacity: 50000,
      active: true,
    },
    {
      id: 'sup-2',
      name: 'Kothagudem Logistics Hub',
      location: { lat: 17.5562, lng: 80.6225 },
      inventory: { [SupplyType.MEDICAL]: 3000, [SupplyType.WATER]: 15000, [SupplyType.FOOD]: 10000, [SupplyType.SHELTER]: 800 },
      capacity: 40000,
      active: true,
    },
    {
      id: 'sup-3',
      name: 'Palwancha Relief Annex',
      location: { lat: 17.6015, lng: 80.7182 },
      inventory: { [SupplyType.MEDICAL]: 2000, [SupplyType.WATER]: 10000, [SupplyType.FOOD]: 8000, [SupplyType.SHELTER]: 500 },
      capacity: 25000,
      active: true,
    },
  ];

  const shelters: Shelter[] = [
    {
      id: 'shelter-1',
      name: 'Sarapaka High School Relief Camp',
      location: { lat: 17.6432, lng: 80.8521 },
      peopleCount: 450,
      needs: { [SupplyType.MEDICAL]: 120, [SupplyType.WATER]: 1500, [SupplyType.FOOD]: 900, [SupplyType.SHELTER]: 50 },
      priority: Priority.CRITICAL,
      status: 'PENDING',
    },
    {
      id: 'shelter-2',
      name: 'Burgampadu Community Hall',
      location: { lat: 17.6891, lng: 80.9102 },
      peopleCount: 300,
      needs: { [SupplyType.MEDICAL]: 80, [SupplyType.WATER]: 1000, [SupplyType.FOOD]: 600, [SupplyType.SHELTER]: 30 },
      priority: Priority.HIGH,
      status: 'PENDING',
    },
    {
      id: 'shelter-3',
      name: 'Venkatapuram Panchayat Center',
      location: { lat: 17.7215, lng: 80.9543 },
      peopleCount: 600,
      needs: { [SupplyType.MEDICAL]: 200, [SupplyType.WATER]: 2500, [SupplyType.FOOD]: 1200, [SupplyType.SHELTER]: 80 },
      priority: Priority.CRITICAL,
      status: 'PENDING',
    },
    {
      id: 'shelter-4',
      name: 'Kunavaram Lowland Safe Zone',
      location: { lat: 17.5841, lng: 81.2312 },
      peopleCount: 250,
      needs: { [SupplyType.MEDICAL]: 50, [SupplyType.WATER]: 800, [SupplyType.FOOD]: 500, [SupplyType.SHELTER]: 20 },
      priority: Priority.MEDIUM,
      status: 'PENDING',
    },
  ];

  const vehicles: Vehicle[] = [
    { id: 'veh-1', name: 'AeroSwarm Drone 01', type: 'DRONE', location: { lat: 17.6684, lng: 80.8936 }, capacityKg: 120, currentLoadKg: 0, status: 'IDLE' },
    { id: 'veh-2', name: 'AeroSwarm Drone 02', type: 'DRONE', location: { lat: 17.6684, lng: 80.8936 }, capacityKg: 120, currentLoadKg: 0, status: 'IDLE' },
    { id: 'veh-3', name: 'HydroRescue Boat Alpha', type: 'BOAT', location: { lat: 17.6650, lng: 80.8900 }, capacityKg: 1500, currentLoadKg: 0, status: 'IDLE' },
    { id: 'veh-4', name: 'HydroRescue Boat Beta', type: 'BOAT', location: { lat: 17.5562, lng: 80.6225 }, capacityKg: 1500, currentLoadKg: 0, status: 'IDLE' },
    { id: 'veh-5', name: 'Swarm Heavy Truck 01', type: 'TRUCK', location: { lat: 17.5562, lng: 80.6225 }, capacityKg: 5000, currentLoadKg: 0, status: 'IDLE' },
  ];

  const segments: RoadSegment[] = [
    {
      id: 'seg-1',
      name: 'Godavari Bridge Approach (NH 30)',
      start: { lat: 17.6684, lng: 80.8936 },
      end: { lat: 17.6432, lng: 80.8521 },
      elevation: 38.5,
      riverProximity: 0.2,
      baseRisk: 0.3,
      currentRisk: 0.3,
      isBlocked: false,
    },
    {
      id: 'seg-2',
      name: 'Burgampadu Riverside Link',
      start: { lat: 17.6432, lng: 80.8521 },
      end: { lat: 17.6891, lng: 80.9102 },
      elevation: 36.2,
      riverProximity: 0.1,
      baseRisk: 0.6,
      currentRisk: 0.6,
      isBlocked: false,
    },
    {
      id: 'seg-3',
      name: 'Venkatapuram High Road',
      start: { lat: 17.6891, lng: 80.9102 },
      end: { lat: 17.7215, lng: 80.9543 },
      elevation: 45.0,
      riverProximity: 1.5,
      baseRisk: 0.15,
      currentRisk: 0.15,
      isBlocked: false,
    },
    {
      id: 'seg-4',
      name: 'Kunavaram Submerged Route',
      start: { lat: 17.6015, lng: 80.7182 },
      end: { lat: 17.5841, lng: 81.2312 },
      elevation: 34.1,
      riverProximity: 0.05,
      baseRisk: 0.8,
      currentRisk: 0.8,
      isBlocked: false,
    },
  ];

  const hazardPolygons: Polygon[] = [
    {
      id: 'poly-1',
      name: 'Godavari Overflow Zone A',
      riskLevel: 0.85,
      points: [
        { lat: 17.67, lng: 80.88 },
        { lat: 17.65, lng: 80.86 },
        { lat: 17.63, lng: 80.89 },
        { lat: 17.66, lng: 80.91 },
      ],
    },
  ];

  const initialEvent: ReliefEvent = {
    id: `evt-${seed}-0`,
    type: EventType.SIMULATION_RESET,
    timestamp: Date.now(),
    payload: { seed, message: 'Initialized Godavari flood scenario near Bhadrachalam' },
  };

  const initialApprovalQueue: DispatchPlan[] = [
    {
      id: `audit-${seed}-1`,
      vehicleId: 'veh-3',
      shelterId: 'shelter-1',
      supplierId: 'sup-1',
      supplyType: SupplyType.MEDICAL,
      quantity: 120,
      routeSegmentIds: ['seg-1'],
      maxRouteRisk: 0.78,
      needsApproval: true,
      approved: false,
      status: 'PENDING_AUDIT',
    },
    {
      id: `audit-${seed}-2`,
      vehicleId: 'veh-1',
      shelterId: 'shelter-3',
      supplierId: 'sup-1',
      supplyType: SupplyType.WATER,
      quantity: 1200,
      routeSegmentIds: ['seg-2', 'seg-3'],
      maxRouteRisk: 0.84,
      needsApproval: true,
      approved: false,
      status: 'PENDING_AUDIT',
    },
    {
      id: `audit-${seed}-3`,
      vehicleId: 'veh-4',
      shelterId: 'shelter-4',
      supplierId: 'sup-3',
      supplyType: SupplyType.FOOD,
      quantity: 500,
      routeSegmentIds: ['seg-4'],
      maxRouteRisk: 0.91,
      needsApproval: true,
      approved: false,
      status: 'PENDING_AUDIT',
    },
  ];

  return {
    version: 1,
    timestamp: Date.now(),
    rainfallMm: 120.5,
    riverLevelM: 48.2, // Danger mark 53m, warning 48m
    suppliers,
    shelters,
    vehicles,
    segments,
    hazardPolygons,
    dispatchPlans: [],
    eventLog: [initialEvent],
    approvalQueue: initialApprovalQueue,
  };
}
