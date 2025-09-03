import { ReactQueryProvider, VEDALayer, VEDADataLayerCard, VEDAMap, VEDABasemap } from '@teamimpact/veda-ui';
import { GridContainer, Grid } from '@trussworks/react-uswds';
import React, {
  useState,
  useCallback,
  useMemo,
  useEffect,
  useRef
} from 'react';
import DevseedUIProvider from './providers';

import { mockDatasets } from './mock-data.js';

export interface colorMapScale {
  min: number;
  max: number;
}

const mockParentDataset = {
  id: 'no2',
  name: 'Nitrogen Dioxide'
};

const mockSelectedDay = new Date('2017-12-01T00:00:00.000Z');
const idSuffix = 'suffix';

export default function DataLayerCardSandbox() {
  // Use mockDatasets as state
  const [datasets, setDatasets] = useState(mockDatasets);
  const [lastAction, setLastAction] = useState('');
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Send message to iframe whenever datasets change
  useEffect(() => {
    if (datasets && iframeRef.current?.contentWindow) {
       
      console.log('sending it');
      iframeRef.current.contentWindow.postMessage(
        {
          plugin: 'data-layer-card',
          payload: {
            type: 'dataset-change',
            message: `Datasets updated (${datasets.length} layers)`,
            timestamp: Date.now(),
            datasets
          }
        },
        '*'
      );
    }
  }, [datasets]);

  // Memoized factory functions to create handlers for each dataset
  const createOpacityHandler = useCallback(
    (datasetIndex: number) => (newOpacity: number) => {
      setDatasets((prev) => {
        const updated = prev.map((dataset, index) =>
          index === datasetIndex
            ? {
                ...dataset,
                settings: { ...dataset.settings, opacity: newOpacity }
              }
            : dataset
        );
        setLastAction(
          `Opacity changed to ${newOpacity}% for ${prev[datasetIndex].data.name}`
        );
        return updated;
      });
    },
    []
  );

  const createColorMapHandler = useCallback(
    (datasetIndex: number) => (newColorMap: string) => {
      setDatasets((prev) => {
        const updated = prev.map((dataset, index) =>
          index === datasetIndex
            ? {
                ...dataset,
                settings: { ...dataset.settings, colorMap: newColorMap }
              }
            : dataset
        );
        setLastAction(
          `ColorMap changed to: ${newColorMap} for ${prev[datasetIndex].data.name}`
        );
        return updated;
      });
    },
    []
  );

  const createColorMapScaleHandler = useCallback(
    (datasetIndex: number) => (newScale: colorMapScale) => {
      setDatasets((prev) => {
        const updated = prev.map((dataset, index) =>
          index === datasetIndex
            ? { ...dataset, settings: { ...dataset.settings, scale: newScale } }
            : dataset
        );
        setLastAction(
          `Scale changed to: ${newScale.min} - ${newScale.max} for ${prev[datasetIndex].data.name}`
        );
        return updated;
      });
    },
    []
  );

  const createVisibilityHandler = useCallback(
    (datasetIndex: number) => (setter: any) => {
      setDatasets((prev) =>
        prev.map((dataset, index) => {
          if (index === datasetIndex) {
            const currentVisible = dataset.settings.isVisible;
            const newValue =
              typeof setter === 'function' ? setter(currentVisible) : setter;
            setLastAction(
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
    []
  );

  const createLayerInfoHandler = useCallback(
    (datasetIndex: number) => () => {
      setDatasets((prev) => {
        setLastAction(
          `Layer info clicked for ${
            prev[datasetIndex].data.name
          } - ${new Date().toLocaleTimeString()}`
        );
        return prev;
      });
    },
    []
  );

  const createRemoveLayerHandler = useCallback(
    (datasetIndex: number) => () => {
      setDatasets((prev) => {
        const datasetName = prev[datasetIndex].data.name;
        setLastAction(
          `Removed layer: ${datasetName} - ${new Date().toLocaleTimeString()}`
        );
        return prev.filter((_, index) => index !== datasetIndex);
      });
    },
    []
  );

  const createMoveUpHandler = useCallback(
    (datasetIndex: number) => () => {
      if (datasetIndex > 0) {
        setDatasets((prev) => {
          const datasetName = prev[datasetIndex].data.name;
          setLastAction(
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
    []
  );

  const createMoveDownHandler = useCallback(
    (datasetIndex: number) => () => {
      setDatasets((prev) => {
        if (datasetIndex < prev.length - 1) {
          const datasetName = prev[datasetIndex].data.name;
          setLastAction(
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
    []
  );

  const layerDatasets = useMemo(() => {
    return [...datasets].reverse();
  },datasets)
  // Memoized handlers for each dataset
  const handlers = useMemo(() => {
    return datasets.map((_, index) => ({
      onClickLayerInfo: createLayerInfoHandler(index),
      setVisible: createVisibilityHandler(index),
      setColorMap: createColorMapHandler(index),
      setColorMapScale: createColorMapScaleHandler(index),
      onRemoveLayer: createRemoveLayerHandler(index),
      onMoveUp: createMoveUpHandler(index),
      onMoveDown: createMoveDownHandler(index),
      onOpacityChange: createOpacityHandler(index)
    }));
  }, [
    datasets.length,
    createVisibilityHandler,
    createColorMapHandler,
    createColorMapScaleHandler,
    createLayerInfoHandler,
    createRemoveLayerHandler,
    createMoveUpHandler,
    createMoveDownHandler,
    createOpacityHandler
  ]);

  // Generate props for each dataset
  const getDatasetProps = useCallback(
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
        onClickLayerInfo: handlers[index]?.onClickLayerInfo,
        layerInfo: dataset.data.info,
        min: colorMapScale?.min ?? 0,
        max: colorMapScale?.max ?? 1,
        parentDataset: mockParentDataset,
        showLoadingConfigurableCmapSkeleton: false,
        showConfigurableCmap: true,
        showNonConfigurableCmap: false,
        onRemoveLayer: handlers[index]?.onRemoveLayer,
        onMoveUp: handlers[index]?.onMoveUp,
        onMoveDown: handlers[index]?.onMoveDown,
        canMoveUp: index > 0,
        canMoveDown: index < datasets.length - 1,
        opacity,
        onOpacityChange: handlers[index]?.onOpacityChange,
        datasetLegend: dataset.data.legend
      };
    },
    [handlers, datasets.length]
  );

  return (
    
    <DevseedUIProvider>
      <ReactQueryProvider>
        <div>
        <GridContainer>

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
          <Grid row gap={3}>
            <Grid col={6}>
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
            </Grid>

            <Grid style={{height: '400px'}} col={6}>
              <VEDAMap id="test-map" envMapboxToken='pk.eyJ1IjoiY292aWQtbmFzYSIsImEiOiJjbGNxaTJ0MGUwNGpyM29tYmVyZGxyYmcxIn0.YMLFLqCqng3WVp73GsBcEQ'>
                <VEDABasemap 
                envMapboxToken='pk.eyJ1IjoiY292aWQtbmFzYSIsImEiOiJjbGNxaTJ0MGUwNGpyM29tYmVyZGxyYmcxIn0.YMLFLqCqng3WVp73GsBcEQ' />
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
            
          </Grid>
        </GridContainer>
        </div>
      </ReactQueryProvider>
    </DevseedUIProvider>
    
  );
}