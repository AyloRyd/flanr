'use client';

import type { MultiPolygon, SettlementType } from '@flanr/shared';
import { createContext, useContext } from 'react';
import type { Bounds } from '@/lib/map/layers';

/** A city selected in the workspace, with what the map knows of where it is. */
export interface Selection {
  cityId: number;
  position: [number, number] | null;
  settlementType: SettlementType | null;
  /** The box around the city's boundary, when the city panel has loaded it. */
  bounds: Bounds | null;
  /** The city's boundary, when the city panel has loaded it and the city has one. */
  boundary?: MultiPolygon | null;
}

export interface Workspace {
  selection: Selection | null;
  select: (selection: Selection | null) => void;
  /** Selects a city and opens its panel, at once with what is known of the city already. */
  openCity: (selection: Selection, name: string | null) => void;
  /** Shows the cities of a list that the user fills on the map, as its eye in the sidebar does. */
  showOnMap: (list: 'planned' | 'wishlist') => void;
}

export const WorkspaceContext = createContext<Workspace | null>(null);

/** The workspace, or null on a page outside it, such as the full city page. */
export function useOptionalWorkspace(): Workspace | null {
  return useContext(WorkspaceContext);
}

/** The workspace around the map, for the parts of it that pages render (FR-MAP-008). */
export function useWorkspace(): Workspace {
  const workspace = useContext(WorkspaceContext);
  if (!workspace) throw new Error('useWorkspace is used outside the map workspace');
  return workspace;
}
