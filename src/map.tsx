import React, {useMemo} from 'react';
import { ReactQueryProvider, VEDALayer, VEDAMap, VEDABasemap } from '@teamimpact/veda-ui';
import {Grid} from '@trussworks/react-uswds';
const mockSelectedDay = new Date('2017-12-01T00:00:00.000Z');

const idSuffix = 'suffix';
import { useRoomStore } from './store';

export default function VEDAMapLayers () {
const datasets = useRoomStore((state) => state.datasets);
  const layerDatasets = useMemo(() => {
    return [...datasets].reverse();
  }, [datasets]);

  return ( <ReactQueryProvider>
    <Grid style={{height: '400px'}} col={6}>
              <VEDAMap id="test-map" envMapboxToken={import.meta.env.VITE_MAPBOX_TOKEN}>
                <VEDABasemap 
                envMapboxToken={import.meta.env.VITE_MAPBOX_TOKEN} />
                  {layerDatasets.map((dataset, idx) => (
                    <VEDALayer
                      key={dataset.data.id}
                      id={`${dataset.data.id}${idSuffix}`}
                      dataset={dataset}
                      selectedDay={mockSelectedDay}
                      order={idx}
                    />
                  ))}
                </VEDAMap>
            </Grid>
      </ReactQueryProvider>)
}