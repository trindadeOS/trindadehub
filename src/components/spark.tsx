import Svg, { Path } from "react-native-svg";

export function Spark({ size = 90 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Path
        d="M50 2 L58 42 L98 50 L58 58 L50 98 L42 58 L2 50 L42 42 Z"
        fill="#141414"
      />
    </Svg>
  );
}
