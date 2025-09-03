import {
  BaseRoomConfig,
  RoomShell,
  RoomShellSliceState,
} from '@sqlrooms/room-shell';

import {z} from 'zod';
import { roomStore } from './store';



export interface colorMapScale {
  min: number;
  max: number;
}
/**
 * Room config schema is the persistable part of the app state meant for saving.
 */
export const RoomConfig = BaseRoomConfig.extend({
  // Add your room config here
});
export type RoomConfig = z.infer<typeof RoomConfig>;

/**
 * The whole room state.
 */
export type RoomState = RoomShellSliceState<RoomConfig> & {
  datasets: any[];
  lastAction: string;
  setDatasets: (setter: (prev: any[]) => any[]) => void;
  setLastAction: (action: string) => void;
  createOpacityHandler: (datasetIndex: number) => (newOpacity: number) => void;
  createColorMapHandler: (datasetIndex: number) => (newColorMap: string) => void;
  createColorMapScaleHandler: (datasetIndex: number) => (newScale: colorMapScale) => void;
  createVisibilityHandler: (datasetIndex: number) => (setter: any) => void;
  createLayerInfoHandler: (datasetIndex: number) => () => void;
  createRemoveLayerHandler: (datasetIndex: number) => () => void;
  createMoveUpHandler: (datasetIndex: number) => () => void;
  createMoveDownHandler: (datasetIndex: number) => () => void;
};

export const Room = () => (
  <RoomShell
    className="h-screen" 
    roomStore={roomStore}
  >
      <RoomShell.Sidebar/>
      <RoomShell.LayoutComposer />
      <RoomShell.LoadingProgress />
  </RoomShell>
);