import { VEDADataLayerCard } from '@teamimpact/veda-ui';

import  {
  useMemo,
} from 'react';
import DevseedUIThemeProvider from './providers'
import { useRoomStore } from './store';

const mockParentDataset = {
  id: 'no2',
  name: 'Nitrogen Dioxide'
};


export default function DataLayerCardSandbox() {
  const datasets = useRoomStore((state) => state.datasets);
  const lastAction = useRoomStore((state) => state.lastAction);
  const createOpacityHandler = useRoomStore((state) => state.createOpacityHandler);
  const createColorMapHandler = useRoomStore((state) => state.createColorMapHandler);
  const createColorMapScaleHandler = useRoomStore((state) => state.createColorMapScaleHandler);
  const createVisibilityHandler = useRoomStore((state) => state.createVisibilityHandler);
  const createRemoveLayerHandler = useRoomStore((state) => state.createRemoveLayerHandler);
  const createMoveUpHandler = useRoomStore((state) => state.createMoveUpHandler);
  const createMoveDownHandler = useRoomStore((state) => state.createMoveDownHandler);

  const handlers = useMemo(() => {
    return datasets.map((_, index) => ({
      setVisible: createVisibilityHandler(index),
      setColorMap: createColorMapHandler(index),
      setColorMapScale: createColorMapScaleHandler(index),
      onRemoveLayer: createRemoveLayerHandler(index),
      onMoveUp: createMoveUpHandler(index),
      onMoveDown: createMoveDownHandler(index),
      onOpacityChange: createOpacityHandler(index)
    }));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    // Not including datasets here 
    // we don't want to create handlers everytime there is a change on datasets
    datasets.length,
    createOpacityHandler,
    createColorMapHandler,
    createColorMapScaleHandler,
    createVisibilityHandler,
    createRemoveLayerHandler,
    createMoveUpHandler,
    createMoveDownHandler
  ]);

  // Generate props for each dataset
  const getDatasetProps = useMemo(() => 
    (dataset: any, index: number) => {
      const isVisible = dataset.settings.isVisible;
      const colorMap = dataset.settings.colorMap;
      const colorMapScale = dataset.settings.scale;
      const opacity = dataset.settings.opacity;

      return {
        dataset,
        isVisible,
        setVisible: handlers[index]?.setVisible,
        colorMap,
        setColorMap: handlers[index]?.setColorMap,
        colorMapScale,
        setColorMapScale: handlers[index]?.setColorMapScale,
        parentDataset: mockParentDataset,
        onRemoveLayer: handlers[index]?.onRemoveLayer,
        onMoveUp: handlers[index]?.onMoveUp,
        onMoveDown: handlers[index]?.onMoveDown,
        canMoveUp: index > 0,
        canMoveDown: index < datasets.length - 1,
        opacity,
        onOpacityChange: handlers[index]?.onOpacityChange
      };
    },
    [handlers, datasets.length]
  );

  return (
    
    <DevseedUIThemeProvider>
 
          <h1>Data Layer Card Presentational Component Sandbox</h1>

          <div style={{ marginBottom: '2rem' }}>
            <h3>Dataset Stack ({datasets.length} layers)</h3>
            <p style={{ color: '#666', fontSize: '0.9em' }}>
              Each layer card shows real CASA-GFED3 carbon flux data. Interact
              with any layer to see how state changes persist.
            </p>
          </div>

          {lastAction && (
            <div
              style={{
                padding: '0.5rem',
                background: '#e8f5e8',
                border: '1px solid #4caf50',
                borderRadius: '4px',
                fontSize: '0.9em',
                color: '#2e7d32',
                marginBottom: '2rem'
              }}
            >
              <strong>Last Action:</strong> {lastAction}
            </div>
          )}
              {datasets.map((dataset, index) => (
                <div
                  key={dataset.data.id}
                  style={{
                    border: '2px solid #e0e0e0',
                    borderRadius: '8px',
                    padding: '0.5rem',
                    background: 'white'
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.8em',
                      color: '#666',
                      marginBottom: '0.5rem',
                      fontWeight: 'bold'
                    }}
                  >
                    Layer {index + 1} of {datasets.length}
                  </div>
                  <VEDADataLayerCard
                    {...getDatasetProps(dataset, index)}
                  />
                </div>
              ))}
    </DevseedUIThemeProvider>
    
  );
}