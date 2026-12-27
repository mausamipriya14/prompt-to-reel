import type { ReactNode } from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { gold, dark, milk, Letter, impact, Stage } from "./Direction";

// The company, base/CTC context and the problem must all read on the first frame.
// Use an original local wordmark and a single documented offer for each episode.
export function InterviewHook({
  company,
  logo,
  salary,
  context,
  question,
  cashAt,
  questionAt,
  children,
}: {
  company: string;
  logo: string;
  salary: string;
  context: string;
  question: string;
  cashAt: number;
  questionAt: number;
  children: ReactNode;
}) {
  const f = useCurrentFrame();
  const hit = impact(f - cashAt),
    q = impact(f - questionAt);
  return (
    <>
      <Stage>
        {children}
        <g
          transform={`translate(520 ${490 - 16 * hit}) rotate(-4) scale(${1 + 0.054 * hit})`}
        >
          <Letter
            x={0}
            y={25}
            width={732}
            size={184}
            fill="#d4512f"
            outline={32}
            italic
          >
            {salary}
          </Letter>
          <Letter
            x={0}
            y={8}
            width={732}
            size={184}
            fill={gold}
            outline={16}
            italic
          >
            {salary}
          </Letter>
          <path
            d="M-332 44H340L312 123H-350Z"
            fill={dark}
            stroke={dark}
            strokeWidth="10"
          />
          <Letter x={-7} y={102} width={601} size={49} fill={milk} italic>
            {context}
          </Letter>
        </g>
        <g
          transform={`translate(517 ${1315 - q * 18}) rotate(-4) scale(${1 + 0.05 * q})`}
        >
          <path
            d="M-424 -78H449L400 75H-437Z"
            fill="#7358ec"
            stroke={dark}
            strokeWidth="19"
          />
          <path d="M-424 -77H449L440 -54H-426Z" fill="#c1aaff" />
          <Letter
            x={0}
            y={41}
            width={752}
            size={103}
            fill="white"
            outline={12}
            italic
          >
            {question}
          </Letter>
        </g>
      </Stage>
      <div
        style={{
          position: "absolute",
          top: 183,
          left: 237,
          width: 566,
          height: 158,
          borderRadius: 27,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "white",
          boxShadow: "0 11px 0 #14142a,0 0 0 9px #15132b",
          transform: `rotate(-4deg) translateY(${3 * Math.sin(f / 12)}px)`,
        }}
      >
        <Img
          src={staticFile(logo)}
          alt={company}
          style={{ width: 456, height: 104, objectFit: "contain" }}
        />
      </div>
    </>
  );
}
