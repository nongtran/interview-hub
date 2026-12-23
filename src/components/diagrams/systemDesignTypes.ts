import type React from "react";

export interface SystemDesignDiagramMarkers {
  sky: string;
  green: string;
  amber: string;
  violet: string;
  pink: string;
}

export interface SystemDesignDiagramSpec {
  id: string;
  badge: string;
  title: string;
  caption: string;
  viewBox?: string;
  render: (m: SystemDesignDiagramMarkers) => React.ReactNode;
}
