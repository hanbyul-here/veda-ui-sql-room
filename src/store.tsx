
import {
  BaseRoomConfig,
  createRoomShellSlice,
  createRoomStore,
  RoomShellSliceState,
  LayoutTypes, 
  MAIN_VIEW
} from '@sqlrooms/room-shell';

import { mockDatasets } from './mock-data';
import DataLayers from './dataLayer'
import MapAndLayers from './map';

import {z} from 'zod';

export interface colorMapScale {
  min: number;
  max: number;
}

// Define panel types
export const RoomPanelTypes = z.enum([
  'room-details',
  'data-sources',
  MAIN_VIEW,
] as const);
export type RoomPanelTypes = z.infer<typeof RoomPanelTypes>;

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


function DataSourcesPanel() {
  return <DataLayers />
}
function MainView () {
  return <MapAndLayers />
}


/**
 * Create the room store. You can combine your custom state and logic
 * with the slices from the SQLRooms modules.
 */
const {roomStore, useRoomStore} = createRoomStore<RoomConfig, RoomState>(
  (set, get, store) => ({
    ...createRoomShellSlice<RoomConfig>({
      config: {
        title: 'My SQLRooms Room',
        layout: {
          type: LayoutTypes.enum.mosaic,
          nodes: {
            direction: 'row',
            first: RoomPanelTypes.enum['data-sources'],
            second: MAIN_VIEW,
            splitPercentage: 30,
          },
        },
        dataSources: [],
      },
      room: {
        panels: {
          'data-sources': {
            title: 'Data Sources',
            icon: () => null,
            component: DataSourcesPanel,
            placement: 'sidebar',
          },
          [MAIN_VIEW]: {
            title: 'Main View',
            icon: () => null,
            component: MainView,
            placement: 'main',
          },
        },
      },
    })(set, get, store),
    datasets: mockDatasets,
    lastAction: '',
    setDatasets: (setter) => set((state) => ({ datasets: setter(state.datasets) })),
    setLastAction: (action) => set({ lastAction: action }),
    
    createOpacityHandler: (datasetIndex: number) => (newOpacity: number) => {
      const state = get();
      state.setDatasets((prev) => {
        const updated = prev.map((dataset, index) =>
          index === datasetIndex
            ? {
                ...dataset,
                settings: { ...dataset.settings, opacity: newOpacity }
              }
            : dataset
        );
        state.setLastAction(
          `Opacity changed to ${newOpacity}% for ${prev[datasetIndex].data.name}`
        );
        return updated;
      });
    },
    
    createColorMapHandler: (datasetIndex: number) => (newColorMap: string) => {
      const state = get();
      state.setDatasets((prev) => {
        const updated = prev.map((dataset, index) =>
          index === datasetIndex
            ? {
                ...dataset,
                settings: { ...dataset.settings, colorMap: newColorMap }
              }
            : dataset
        );
        state.setLastAction(
          `ColorMap changed to: ${newColorMap} for ${prev[datasetIndex].data.name}`
        );
        return updated;
      });
    },
    
    createColorMapScaleHandler: (datasetIndex: number) => (newScale: colorMapScale) => {
      const state = get();
      state.setDatasets((prev) => {
        const updated = prev.map((dataset, index) =>
          index === datasetIndex
            ? { ...dataset, settings: { ...dataset.settings, scale: newScale } }
            : dataset
        );
        state.setLastAction(
          `Scale changed to: ${newScale.min} - ${newScale.max} for ${prev[datasetIndex].data.name}`
        );
        return updated;
      });
    },
    
    createVisibilityHandler: (datasetIndex: number) => (setter: any) => {
      const state = get();
      state.setDatasets((prev) =>
        prev.map((dataset, index) => {
          if (index === datasetIndex) {
            const currentVisible = dataset.settings.isVisible;
            const newValue =
              typeof setter === 'function' ? setter(currentVisible) : setter;
            state.setLastAction(
              `Layer visibility: ${newValue ? 'shown' : 'hidden'} for ${
                dataset.data.name
              }`
            );
            return {
              ...dataset,
              settings: { ...dataset.settings, isVisible: newValue }
            };
          }
          return dataset;
        })
      );
    },
    
    createLayerInfoHandler: (datasetIndex: number) => () => {
      const state = get();
      state.setDatasets((prev) => {
        state.setLastAction(
          `Layer info clicked for ${
            prev[datasetIndex].data.name
          } - ${new Date().toLocaleTimeString()}`
        );
        return prev;
      });
    },
    
    createRemoveLayerHandler: (datasetIndex: number) => () => {
      const state = get();
      state.setDatasets((prev) => {
        const datasetName = prev[datasetIndex].data.name;
        state.setLastAction(
          `Removed layer: ${datasetName} - ${new Date().toLocaleTimeString()}`
        );
        return prev.filter((_, index) => index !== datasetIndex);
      });
    },
    
    createMoveUpHandler: (datasetIndex: number) => () => {
      if (datasetIndex > 0) {
        const state = get();
        state.setDatasets((prev) => {
          const datasetName = prev[datasetIndex].data.name;
          state.setLastAction(
            `Moved up: ${datasetName} - ${new Date().toLocaleTimeString()}`
          );
          const arr = [...prev];
          [arr[datasetIndex], arr[datasetIndex - 1]] = [
            arr[datasetIndex - 1],
            arr[datasetIndex]
          ];
          return arr;
        });
      }
    },
    
    createMoveDownHandler: (datasetIndex: number) => () => {
      const state = get();
      state.setDatasets((prev) => {
        if (datasetIndex < prev.length - 1) {
          const datasetName = prev[datasetIndex].data.name;
          state.setLastAction(
            `Moved down: ${datasetName} - ${new Date().toLocaleTimeString()}`
          );
          const arr = [...prev];
          [arr[datasetIndex], arr[datasetIndex + 1]] = [
            arr[datasetIndex + 1],
            arr[datasetIndex]
          ];
          return arr;
        }
        return prev;
      });
    },
    
  }),
);


export { roomStore, useRoomStore };