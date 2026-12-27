export function DataPacket({ p, color }: { p: number; color: string }) {
  return (
    <div
      style={{
        position: "absolute",
        left: p * 100 + "%",
        top: -9,
        width: 26,
        height: 26,
        borderRadius: 30,
        background: "white",
        boxShadow: "0 0 8px 5px " + color + ",0 0 32px 12px " + color,
        translate: "-50% 0",
      }}
    />
  );
}
