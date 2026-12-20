export type Source = { label: string; url: string };
export type Person = {
  id: string; name: string; qid: string; born: number | null; died: number | null;
  field: "science" | "math" | "engineering" | "medicine" | "other";
  summary: string; showcase: boolean; needsReview: boolean; reviewNote?: string; sources: Source[];
};
export type Metric = { label: string; value: number; unit: string; year: number; note: string; source: Source };
export type Country = { id: string; numeric: string; name: string; qid: string; metric: Metric; people: Person[] };
