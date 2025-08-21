import { createGlobalStyle } from "styled-components";

export const GlobalStyle = createGlobalStyle`
  /* Pure black canvas */
  html, body, #root {
    height: 100%;
    background: #000;
    margin: 0;
    padding: 0;
  }
  * { box-sizing: border-box; }
  body {
    font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
    color: #fff;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    overflow: hidden;
    touch-action: none;
  }

  /* Hide the video, we only need its pixels/dimensions */
  video[hidden] {
    display: none !important;
  }
`;
