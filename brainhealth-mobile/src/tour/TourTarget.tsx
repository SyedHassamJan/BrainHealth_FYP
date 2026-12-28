import { useEffect, useRef, type ReactNode, type ComponentRef } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { useTour } from './TourProvider';

type ViewRef = ComponentRef<typeof View>;

/** Marks an element the guided tour can point at. Renders a plain wrapper View. */
export function TourTarget({ id, children, style }: { id: string; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const ref = useRef<ViewRef>(null);
  const { register } = useTour();
  useEffect(() => register(id, ref), [id, register]);
  return (
    <View ref={ref} collapsable={false} style={style}>
      {children}
    </View>
  );
}
