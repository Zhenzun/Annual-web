import { View as RNView, ViewProps as RNViewProps } from 'react-native';

interface ViewProps extends RNViewProps {
  children: React.ReactNode;
}

export function View({ children, style, ...props }: ViewProps) {
  return (
    <RNView style={style} {...props}>
      {children}
    </RNView>
  );
}