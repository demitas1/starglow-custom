// src/utils/mermaid.ts (mermaidPlugin) provides this module.
declare module "virtual:starglow/mermaid" {
  /** Loads Mermaid, or undefined with `features.mermaid` off. */
  const load: (() => Promise<typeof import("mermaid").default>) | undefined;
  export default load;
}
