/** Calculator scenarios. Video scenarios wait for API support, hence `modality`. */

export type Modality = "text" | "video";

export type Scenario = {
  label: string;
  modality: Modality;
  outputTokenCount?: number;
  resolution?: string;
  duration?: number;
  withAudio?: boolean;
  extrapolateResolution?: boolean;
};

export const TEXT_SCENARIOS: Scenario[] = [
  {
    label: "✍️ Write an email",
    modality: "text",
    outputTokenCount: 250,
  },
  {
    label: "✍️ Small conversation with a chatbot",
    modality: "text",
    outputTokenCount: 400,
  },
  {
    label: "✍️ Write a 5-page report",
    modality: "text",
    outputTokenCount: 5000,
  },
  {
    label: "✍️ Assist application development",
    modality: "text",
    outputTokenCount: 100000,
  },
  {
    label: "✍️ Re-write the Lord Of The Rings trilogy",
    modality: "text",
    outputTokenCount: 500000,
  },
];
