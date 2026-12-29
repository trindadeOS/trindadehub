import Svg, { Defs, LinearGradient, Stop, Rect, Path, Circle } from "react-native-svg";

type Props = { size?: number };

export function RabbitIcon({ size = 110 }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <LinearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#C4B5FD" />
          <Stop offset="100%" stopColor="#7C3AED" />
        </LinearGradient>
      </Defs>
      <Rect x={10} y={10} width={180} height={180} rx={48} fill="url(#bg)" />
      <Path d="M100,82 C94,58 88,34 80,16 C71,30 69,58 75,84 Z" fill="#0A0A0A" />
      <Path d="M88,88 C66,74 40,64 16,54 C32,72 58,86 82,96 Z" fill="#0A0A0A" />
      <Path
        d="M102,76 C134,76 156,98 158,120 C160,134 155,146 146,154
           C156,164 160,176 154,186 L62,186 C42,186 36,160 39,138
           C42,112 58,86 84,78 C90,76 96,75 102,76 Z"
        fill="#0A0A0A"
      />
      <Circle cx={130} cy={122} r={15} fill="#FFFFFF" />
    </Svg>
  );
}
