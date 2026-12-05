export interface MiniProps {
  /**
   * Whether the loop runs. False while the miniature is off screen or the visitor asked for
   * reduced motion: hold still on the resting frame. `<Mini>` works this out; a miniature
   * only obeys it (pass it to useTimeline / useCycle; CSS animations pause by themselves).
   */
  playing: boolean;
}
