import {useSql} from '@sqlrooms/duckdb';
import {
  BaseRoomConfig,
  createRoomShellSlice,
  createRoomStore,
  RoomShell,
  RoomShellSliceState,
  LayoutTypes, 
  MAIN_VIEW
} from '@sqlrooms/room-shell';
import {Spinner} from '@sqlrooms/ui';
import {z} from 'zod';
import { mockDatasets } from './mock-data';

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
  // Add your app state here
};

function DataSourcesPanel() {

  return <p>Data source panel</p>
}
function MainView () {
  return <p>Main</p>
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
    datasets: mockDatasets
  }),
);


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